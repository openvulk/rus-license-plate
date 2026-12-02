import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

// Test SVG generation without a browser. CSS isolation is provided by Shadow DOM.
globalThis.HTMLElement = class {
  attributes = new Map();

  getAttribute(name) {
    return this.attributes.get(name) ?? null;
  }

  setAttribute(name, value) {
    this.attributes.set(name, String(value));
    this.attributeChangedCallback();
  }

  attachShadow(options) {
    assert.equal(options.mode, 'open');
    this.shadowRoot = { innerHTML: '' };
  }
};

const { RusLicensePlate } = await import('./rus-license-plate.js');

function render(number, type) {
  const plate = new RusLicensePlate();
  plate.number = number;
  if (type !== undefined) plate.type = type;
  const data = plate.shadowRoot.innerHTML.match(/src="data:image\/svg\+xml;base64,([^"]+)"/);
  assert.ok(data);
  const svg = Buffer.from(data[1], 'base64').toString('utf8');
  const texts = [...svg.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].map(match => match[1]);
  return { plate, svg, texts };
}

test('all demo formats generate self-contained SVGs with one outer frame', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const examples = [...html.matchAll(/<rus-license-plate number="([^"]+)" type="([^"]+)"/g)];
  assert.equal(examples.length, 18);
  for (const [, number, type] of examples) {
    const { plate, svg, texts } = render(number, type);
    assert.equal(plate.type, type);
    assert.equal(texts.filter(text => text !== 'RUS').join(''), number);
    assert.equal((svg.match(/x="0" y="0" rx="15"/g) || []).length, 1);
    assert.doesNotMatch(svg, /undefined|\$\{|=>/);
    assert.match(svg, /@font-face/);
    assert.match(svg, /src: url\(data:application\/octet-stream;base64,/);
    assert.equal(plate.innerHTML, undefined);
  }
});

test('fallback preserves the entire number without treating it as a region', () => {
  for (const type of [undefined, 'z', '2', 'unknown', 'toString', 'constructor', '__proto__']) {
    const { plate, texts } = render('ABC-123', type);
    assert.equal(plate.type, 'z');
    assert.equal(plate.nReg, '');
    assert.deepEqual(texts, ['ABC-123']);
  }
  const { plate, texts } = render('A123AA77', '2');
  assert.equal(plate.type, 'z');
  assert.deepEqual(texts, ['A123AA77']);
});

test('normalizes lowercase Cyrillic and Latin letters', () => {
  for (const number of ['а123аа77', 'a123aa77', ' А123АА77 ']) {
    const { plate, texts } = render(number);
    assert.equal(plate.number, 'A123AA77');
    assert.equal(plate.type, '1');
    assert.deepEqual(texts, ['A', '123', 'AA', '77', 'RUS']);
  }
});

test('explicit type resolves formats that cannot be distinguished by number', () => {
  for (const type of ['3', '4', '5', '7', '8']) {
    const { plate, texts } = render('1234AB77', type);
    assert.equal(plate.type, type);
    assert.equal(texts.filter(text => text !== 'RUS').join(''), '1234AB77');
  }
});

test('attribute updates replace the previous number and region', () => {
  const { plate } = render('A123AA777', '1');
  assert.equal(plate.nReg, '777');
  plate.number = 'ABC';
  assert.equal(plate.type, 'z');
  assert.equal(plate.nReg, '');
  plate.number = 'B456CC77';
  assert.equal(plate.type, '1');
  assert.equal(plate.nReg, '77');
});

test('unsafe characters are removed before insertion into SVG or HTML', () => {
  const { plate, svg } = render('<>&"\'');
  assert.equal(plate.number, '');
  assert.equal(plate.type, 'z');
  assert.doesNotMatch(svg, /undefined/);
  assert.match(plate.shadowRoot.innerHTML, /alt=""/);
});
