import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const script = readFileSync(new URL('./generator.js', import.meta.url), 'utf8')
  .replace(/^import .*?;\r?\n/, '');
const examples = [...html.matchAll(/<rus-license-plate number="([^"]+)" type="([^"]+)"/g)];

class Element extends EventTarget {
  attributes = new Map();
  value = '';
  disabled = false;
  hidden = false;

  getAttribute(name) { return this.attributes.get(name) ?? null; }
  setAttribute(name, value) {
    this.attributes.set(name, String(value));
    if (this.constructor.observedAttributes?.includes(name)) this.attributeChangedCallback();
  }
  attachShadow() {
    this.shadowRoot = {
      innerHTML: '',
      querySelector() { return { src: this.innerHTML.match(/src="([^"]+)"/)[1] }; },
    };
  }
  click() { if (!this.disabled) this.dispatchEvent(new Event('click')); }
  focus() {}
}

globalThis.HTMLElement = Element;
globalThis.customElements = { get() { return true; } };
const { RusLicensePlate, defineRusLicensePlate } = await import('../dist/rus-license-plate.js');

// Exercise the page handlers and production component without emulating layout
// or PNG encoding: canvas calls are recorded for assertions below.
function setup({ failPng = false } = {}) {
  const elements = new Map([...html.matchAll(/id="([^"]+)"/g)].map(([, id]) => [id, new Element()]));
  const get = id => elements.get(id);
  elements.set('plate-preview', new RusLicensePlate());
  get('plate-number').value = html.match(/id="plate-number"[^>]*value="([^"]+)"/)[1];
  get('plate-type').value = '1';
  get('png-scale').value = '2';
  const downloads = [];
  const urls = new Map();
  const draws = [];
  const canvases = [];
  const cleanups = [];
  const errors = [];
  const domParser = class {
    parseFromString(svg) {
      return { documentElement: { getAttribute: name => svg.match(new RegExp(name + '="([^"]+)"'))[1] } };
    }
  };
  const document = {
    querySelector: selector => get(selector.slice(1)),
    querySelectorAll: () => examples.map(([, number, type]) => ({
      getAttribute: name => name === 'number' ? number : type,
    })),
    body: { append() {} },
    createElement(tag) {
      if (tag === 'a') return {
        click() { downloads.push({ filename: this.download, blob: urls.get(this.href) }); },
        remove() {},
      };
      if (tag === 'canvas') {
        const canvas = {
          getContext: () => ({ drawImage: (...args) => draws.push(args) }),
          toBlob: callback => callback(failPng ? null : new Blob(['PNG test fixture'], { type: 'image/png' })),
        };
        canvases.push(canvas);
        return canvas;
      }
      throw new Error('Unexpected element: ' + tag);
    },
  };
  class Image {
    async decode() {
      const svg = atob(this.src.split(',')[1]);
      this.naturalWidth = Number.parseFloat(svg.match(/width="([^"]+)"/)[1]);
      this.naturalHeight = Number.parseFloat(svg.match(/height="([^"]+)"/)[1]);
    }
  }
  runInNewContext(script, {
    defineRusLicensePlate, document, DOMParser: domParser, TextDecoder,
    Uint8Array, atob, Blob, Image,
    URL: {
      createObjectURL(blob) { const url = 'blob:fixture-' + urls.size; urls.set(url, blob); return url; },
      revokeObjectURL(url) { urls.delete(url); },
    },
    setTimeout: callback => cleanups.push(callback),
    console: { error: (...args) => errors.push(args) },
  });
  return {
    get, downloads, draws, canvases, cleanups, urls, errors,
    enter(value) { get('plate-number').value = value; get('plate-number').dispatchEvent(new Event('input')); },
    select(type) { get('plate-type').value = type; get('plate-type').dispatchEvent(new Event('change')); },
  };
}

async function settled() {
  // Flush the image.decode() and canvas.toBlob() continuations.
  await new Promise(resolve => setImmediate(resolve));
}

test('generator supports every offered type and preserves all 18 examples', () => {
  const page = setup();
  const typeOptions = html.match(/<select id="plate-type"[\s\S]*?<\/select>/)[0];
  const options = [...typeOptions.matchAll(/<option value="([^"]+)">/g)].map(([, value]) => value);
  assert.equal(examples.length, 18);
  assert.deepEqual(options, examples.map(([, , type]) => type));
  for (const [, number, type] of examples) {
    page.select(type);
    page.get('use-example').click();
    assert.equal(page.get('plate-preview').type, type);
    assert.equal(page.get('plate-number').value, number);
    assert.equal(page.get('plate-preview').hidden, false);
    assert.equal(page.get('download-svg').disabled, false);
  }
});

test('empty or invalid numbers cannot export the component default or fallback', () => {
  const page = setup();
  for (const input of ['', '   ', '<script>', 'ABC']) {
    page.enter(input);
    assert.equal(page.get('plate-preview').hidden, true);
    assert.equal(page.get('download-svg').disabled, true);
    assert.equal(page.get('download-png').disabled, true);
    page.get('download-svg').click();
    assert.equal(page.downloads.length, 0);
  }
  page.enter(' в 456 сс 777 ');
  assert.equal(page.get('plate-preview').number, 'B456CC777');
  assert.equal(page.get('download-svg').disabled, false);
  page.select('4');
  assert.equal(page.get('download-svg').disabled, true);
  page.get('use-example').click();
  assert.equal(page.get('download-svg').disabled, false);
});

test('SVG download contains the exact standalone image and releases its URL later', async () => {
  const page = setup();
  page.enter('В456СС777');
  page.get('download-svg').click();
  const { filename, blob } = page.downloads[0];
  assert.equal(filename, 'nomer-B456CC777-type-1.svg');
  assert.equal(blob.type, 'image/svg+xml;charset=utf-8');
  const expected = atob(page.get('plate-preview').shadowRoot.querySelector('img').src.split(',')[1]);
  assert.equal(await blob.text(), expected);
  assert.match(await blob.text(), /@font-face/);
  assert.equal(page.urls.size, 1);
  page.cleanups.forEach(cleanup => cleanup());
  assert.equal(page.urls.size, 0);
});

test('PNG export requests correct canvas dimensions for all types and scales', async () => {
  const page = setup();
  for (const [, , type] of examples) {
    page.select(type);
    page.get('use-example').click();
    const { w, h } = page.get('plate-preview').nType;
    for (const scale of [1, 2, 3]) {
      page.get('png-scale').value = String(scale);
      page.get('png-scale').dispatchEvent(new Event('change'));
      page.get('download-png').click();
      assert.equal(page.get('download-png').disabled, true);
      await settled();
      const canvas = page.canvases.at(-1);
      assert.equal(canvas.width, w * scale);
      assert.equal(canvas.height, h * scale);
      assert.equal(page.downloads.at(-1).blob.type, 'image/png');
      assert.equal(page.get('download-png').disabled, false);
    }
  }
});

test('PNG export keeps the captured number when the form changes while saving', async () => {
  const page = setup();
  const original = page.get('plate-preview').shadowRoot.querySelector('img').src;
  page.get('download-png').click();
  page.select('4');
  page.get('use-example').click();
  await settled();
  assert.equal(page.downloads[0].filename, 'nomer-A123AA77-type-1.png');
  assert.equal(page.draws[0][0].src, original);
  assert.equal(page.canvases[0].width, 1040);
  assert.equal(page.canvases[0].height, 224);
});

test('PNG conversion failure shows a recovery message and restores download controls', async () => {
  const page = setup({ failPng: true });
  page.get('download-png').click();
  await settled();
  assert.equal(page.downloads.length, 0);
  assert.equal(page.errors.length, 1);
  assert.match(page.get('download-status').textContent, /Не удалось сохранить/);
  assert.equal(page.get('download-svg').disabled, false);
  assert.equal(page.get('download-png').disabled, false);
});
