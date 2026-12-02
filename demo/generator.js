import { defineRusLicensePlate } from '../dist/rus-license-plate.js';

defineRusLicensePlate();

const form = document.querySelector('#plate-form');
const numberInput = document.querySelector('#plate-number');
const typeSelect = document.querySelector('#plate-type');
const scaleSelect = document.querySelector('#png-scale');
const preview = document.querySelector('#plate-preview');
const placeholder = document.querySelector('#preview-placeholder');
const numberError = document.querySelector('#number-error');
const typeExample = document.querySelector('#type-example');
const resultSize = document.querySelector('#result-size');
const downloadStatus = document.querySelector('#download-status');
const svgButton = document.querySelector('#download-svg');
const pngButton = document.querySelector('#download-png');
const exampleButton = document.querySelector('#use-example');
const examples = new Map(
  [...document.querySelectorAll('.example rus-license-plate')]
    .map(plate => [plate.getAttribute('type'), plate.getAttribute('number')]),
);

let valid = false;
let saving = false;

function updateButtons() {
  svgButton.disabled = pngButton.disabled = !valid || saving;
}

function update() {
  const number = numberInput.value.replace(/\s+/g, '');
  const example = examples.get(typeSelect.value);
  typeExample.textContent = example;
  numberInput.placeholder = example;
  preview.type = typeSelect.value;
  preview.number = number;
  // An empty attribute uses the component's default number; the form must not.
  valid = Boolean(number) && preview.type === typeSelect.value;
  preview.hidden = !valid;
  placeholder.hidden = valid;
  placeholder.textContent = number ? 'Проверьте формат номера' : 'Введите номер для предпросмотра';
  numberInput.setAttribute('aria-invalid', String(Boolean(number) && !valid));
  numberError.textContent = number && !valid
    ? `Номер не подходит к выбранному оформлению. Пример: ${example}.`
    : '';
  if (valid) {
    const svg = getSvgDocument();
    const width = Number.parseFloat(svg.documentElement.getAttribute('width'));
    const height = Number.parseFloat(svg.documentElement.getAttribute('height'));
    const scale = Number(scaleSelect.value);
    resultSize.textContent = `PNG: ${width * scale} × ${height * scale} пикселей. SVG: любой размер.`;
  } else {
    resultSize.textContent = '';
  }
  if (!saving) downloadStatus.textContent = valid
    ? 'Выберите формат, чтобы сохранить картинку.'
    : 'Скачивание станет доступно после ввода номера подходящего формата.';
  updateButtons();
}

function getSvgBytes() {
  const source = preview.shadowRoot.querySelector('img').src;
  return Uint8Array.from(atob(source.split(',')[1]), char => char.charCodeAt(0));
}

function getSvgDocument() {
  return new DOMParser().parseFromString(new TextDecoder().decode(getSvgBytes()), 'image/svg+xml');
}

function saveFile(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  // Allow the browser to start reading the file before releasing the URL.
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

async function download(format) {
  if (!valid || saving) return;
  saving = true;
  updateButtons();
  downloadStatus.textContent = 'Готовим изображение…';
  // Capture the current result so edits during PNG conversion do not mix numbers.
  const filename = `nomer-${preview.number}-type-${typeSelect.value}.${format}`;
  const source = preview.shadowRoot.querySelector('img').src;
  const scale = Number(scaleSelect.value);
  try {
    let blob;
    if (format === 'svg') {
      blob = new Blob([getSvgBytes()], { type: 'image/svg+xml;charset=utf-8' });
    } else {
      const image = new Image();
      image.src = source;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth * scale;
      canvas.height = image.naturalHeight * scale;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas is unavailable');
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('PNG conversion failed');
    }
    saveFile(blob, filename);
    downloadStatus.textContent = `${format.toUpperCase()} готов: ${filename}. Если браузер спросит, выберите папку для сохранения.`;
  } catch (error) {
    console.error('Unable to download plate image:', error);
    downloadStatus.textContent = 'Не удалось сохранить картинку. Попробуйте ещё раз или скачайте SVG.';
  } finally {
    saving = false;
    updateButtons();
  }
}

form.addEventListener('submit', event => { event.preventDefault(); update(); });
numberInput.addEventListener('input', update);
typeSelect.addEventListener('change', update);
scaleSelect.addEventListener('change', update);
exampleButton.addEventListener('click', () => {
  numberInput.value = examples.get(typeSelect.value);
  update();
  numberInput.focus();
});
svgButton.addEventListener('click', () => download('svg'));
pngButton.addEventListener('click', () => download('png'));
exampleButton.disabled = false;
update();
