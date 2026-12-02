export class RusLicensePlate extends HTMLElement {
  templates = {
    svg: () => {
      return `<svg version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" x="0px" y="0px" width="${this.nType.w}px" height="${this.nType.h}px" viewBox="0 0 ${this.nType.w} ${this.nType.h}">`
      + `<style>@font-face {font-family: 'GOST-R'; src: url(data:application/octet-stream;base64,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) format('woff2');}`
      + `text {font-family: 'GOST-R', sans-serif;text-anchor: middle;letter-spacing: 0.1em;}</style>`;
    },
    plateRect: () => {
      return `<rect width="${this.nType.w}" height="${this.nType.h}" x="0" y="0" rx="15" ry="15" fill="${this.nType.f}" stroke="${this.nType.c}" stroke-width="1px" />` 
      + `<rect width="${this.nType.w-10}" height="${this.nType.h-10}" x="5" y="5" rx="12" ry="12" fill="${this.nType.c}" stroke="${this.nType.c}" stroke-width="4px" />`;
    },
    rus: (x = 0, y = 0, size = 26) => {
      return `<text x="${x}" y="${y}" font-size="${size}" fill="${this.nType.c}">RUS</text>`;
    },
    rusFlag: (x, y, scale = 1) => {
      return `<g transform="translate(${x} ${y}) scale(${scale})">${this.templates.rus()}<rect width="40" height="7" x="30" y="-19" fill="#ffffff" stroke="black" stroke-width="1px"/><rect width="40" height="7" x="30" y="-12" fill="#0000e7" stroke="black" stroke-width="1px"/><rect width="40" height="7" x="30" y="-5" fill="#e70303" stroke="black" stroke-width="1px"/></g>`;
    },
    plate1: (mainBg = this.nType.f, regionBg = this.nType.f) => {
      const margin = (this.nReg.length === 2) ? 0 : 19;
      return `<rect width="${this.nType.w-137-margin}" height="96" x="8" y="8" rx="9" ry="9" fill="${mainBg}" stroke="${this.nType.c}" stroke-width="0px" />`
      + `<rect width="${116+margin}" height="96" x="${this.nType.w-124-margin}" y="8" rx="9" ry="9" fill="${regionBg}" stroke="${this.nType.c}" stroke-width="0px" />`;
    },
    plate1A: (regW = 104, regH = 70) => {
      const margin = (this.nReg.length === 2) ? 0 : 19;
      return `<rect width="${regW+margin}" height="${regH}" x="${this.nType.w-regW-8-margin}" y="${this.nType.h-regH-8}" rx="9" ry="9" fill="${this.nType.f}" stroke="${this.nType.c}" stroke-width="0px" />`
      + `<path d="M30,8 h${this.nType.w-17-30} q9,0 9,9 v${this.nType.h-(regH+38)} q0,9 -9,9 h-${regW-14+margin} A 10 10 0 0 0 ${this.nType.w-(regW+12)-margin},${this.nType.h-regH-4} 
      v${regH-13} q0,9 -9,9 h-${this.nType.w-38-regW-margin} q-9,0 -9,-9 v-${this.nType.h-34} q0,-9 9,-9 z" fill="${this.nType.f}"/>`;
    },
  }
  
  nPart = [];
  nReg = '';
  nType = null;

  nTypes = {
    '1': {
      w: 520, h:112, f: '#ffffff', c: '#000000',
      re: /^([A-Z])([0-9]{3})([A-Z]{2})([0-9]{2,3})$/,
      render: {
        plate: this.templates.plate1,
        number: () => {
          const margin = this.getMargin();
          return this.renderText(this.nPart[1], 60, 90, 76)
          + this.renderText(this.nPart[2], 180-margin/2, 90, 76)
          + this.renderText(this.nPart[3], 320-margin, 90, 76)
          + this.renderText(this.nReg, 454-margin/2, 70, 60)
          + this.templates.rusFlag(this.nType.w-89, this.nType.h-17);
        },
      },
    },
    '1А': {
      w: 290, h:170, f: '#ffffff', c: '#000000',
      re: /^([A-Z])([0-9]{3})([A-Z]{2})([0-9]{2,3})$/,
      render: {
        plate: () => this.templates.plate1A(104,70),
        number: () => {
          const margin = this.getMargin();
          return this.renderText(this.nPart[1], 70, 75, 76)
          + this.renderText(this.nPart[2], 180, 75, 58)
          + this.renderText(this.nPart[3], 90-margin/2, 150, 76)
          + this.renderText(this.nReg, 230-margin/2, 137, 45)
          + this.templates.rusFlag(this.nType.w-76, this.nType.h-15, 0.75);
        },
      },
    },
    '1Б': {
      w: 520, h:112, f: '#fec224', c: '#000000',
      re: /^([A-Z]{2})([0-9]{3})([0-9]{2,3})$/,
      render: {
        plate: this.templates.plate1,
        number: () => {
          const margin = this.getMargin();
          return this.renderText(this.nPart[1], 100, 90, 76)
          + this.renderText(this.nPart[2], 270-margin/2, 90, 76)
          + this.renderText(this.nReg, 454-margin/2, 70, 60)
          + this.templates.rusFlag(this.nType.w-89, this.nType.h-17);
        },
      },
    },
    '2': {
      w: 520, h:112, f: '#ffffff', c: '#000000',
      re: /^([A-Z]{2})([0-9]{4})([0-9]{2,3})$/,
      render: {
        plate: this.templates.plate1,
        number: () => {
          const margin = this.getMargin();
          return this.renderText(this.nPart[1], 80, 90, 76)
          + this.renderText(this.nPart[2], 260-margin/2, 90, 76)
          + this.renderText(this.nReg, 454-margin/2, 70, 60)
          + this.templates.rusFlag(this.nType.w-89, this.nType.h-17);
        },
      },
    },
    '3': {
      w: 288, h:206, f: '#ffffff', c: '#000000',
      re: /^([0-9]{4})([A-Z]{2})([0-9]{2,3})$/,
      render: {
        plate: () => this.templates.plate1A(120,90),
        number: () => {
          const margin = this.getMargin();
          return this.renderText(this.nPart[1], 140, 90, 76)
          + this.renderText(this.nPart[2], 80, 180, 76)
          + this.renderText(this.nReg, 225-margin/2, 170, 58)
          + this.templates.rusFlag(this.nType.w-76, this.nType.h-15, 0.75);
        },
      },
    },
    '4': {
      w: 245, h:185, f: '#ffffff', c: '#000000',
      re: /^([0-9]{4})([A-Z]{2})([0-9]{2})$/,
      render: {
        plate: () => {
          return this.templates.plate1A(100,85) 
          + this.renderRusUnder(100, 120, 80)
        },
        number: () => {
          return this.renderText(this.nPart[1], 125, 75, 58)
          + this.renderText(this.nPart[2], 75, 165, 76)
          + this.renderText(this.nReg, 190, 165, 58)
          + this.templates.rusFlag(155, 98, 0.8);
        },
      },
    },
    '4Б': {
      w: 190, h:145, f: '#ffffff', c: '#000000',
      re: /^([A-Z]{2})([0-9]{2})([A-Z]{2})([0-9]{2})$/,
      render: {
        plate: () => {
          return this.templates.plate1A(75,65) 
          + this.renderRusUnder()
        },
        number: () => {
          return this.renderText(this.nPart[1], 58, 60, 60)
          + this.renderText(this.nPart[2], 145, 60, 45)
          + this.renderText(this.nPart[3], 58, 125, 58)
          + this.renderText(this.nReg, 145, 125, 45)
          + this.templates.rusFlag(120, 75, 0.6);
        },
      },
    },
    '5': {
      w: 520, h:112, f: '#000000', c: '#ffffff',
      re: /^([0-9]{4})([A-Z]{2})([0-9]{2,3})$/,
      render: {
        plate: this.templates.plate1,
        number: () => {
          const margin = this.getMargin();
          return this.renderText(this.nPart[1], 140, 90, 76)
          + this.renderText(this.nPart[2], 320-margin/2, 90, 76)
          + this.renderText(this.nReg, 454-margin/2, 70, 60)
          + this.templates.rus(this.nType.w-65, this.nType.h-17);
        },
      },
    },
    '6': {
      w: 520, h:112, f: '#000000', c: '#ffffff',
      re: /^([A-Z]{2})([0-9]{4})([0-9]{2,3})$/,
      render: {
        plate: this.templates.plate1,
        number: () => {
          const margin = this.getMargin();
          return this.renderText(this.nPart[1], 85, 90, 76)
          + this.renderText(this.nPart[2], 265-margin/2, 90, 76)
          + this.renderText(this.nReg, 454-margin/2, 70, 60)
          + this.templates.rus(this.nType.w-65, this.nType.h-17);
        },
      },
    },
    '7': {
      w: 288, h:206, f: '#000000', c: '#ffffff',
      re: /^([0-9]{4})([A-Z]{2})([0-9]{2,3})$/,
      render: {
        plate: () => this.templates.plate1A(120,90),
        number: () => {
          const margin = this.getMargin();
          return this.renderText(this.nPart[1], 140, 90, 76)
          + this.renderText(this.nPart[2], 80, 180, 76)
          + this.renderText(this.nReg, 225-margin/2, 180, 58)
        },
      },
    },
    '8': {
      w: 190, h:145, f: '#000000', c: '#ffffff',
      re: /^([0-9]{4})([A-Z]{2})([0-9]{2})$/,
      render: {
        plate: () => {
          return this.templates.plate1A(75,65) 
          + this.renderRusUnder(50);
        },
        number: () => {
          return this.renderText(this.nPart[1], 100, 60, 45)
          + this.renderText(this.nPart[2], 58, 125, 58)
          + this.renderText(this.nReg, 145, 125, 45)
          + this.templates.rus(122, 77, 18);
        },
      },
    },
    '9': {
      w: 520, h:112, f: '#f04a24', c: '#ffffff',
      re: /^([0-9]{3})([A-Z]{2})([0-9])([0-9]{2,3})$/,
      render: {
        plate: this.templates.plate1,
        number: () => {
          const margin = this.getMargin();
          return this.renderText(this.nPart[1], 115, 90, 76)
          + this.renderText(this.nPart[2], 260-margin/2, 90, 76)
          + this.renderText(this.nPart[3], 350-margin, 90, 76)
          + this.renderText(this.nReg, 454-margin/2, 70, 60)
          + this.templates.rusFlag(this.nType.w-89, this.nType.h-17);
        },
      },
    },
    '10': {
      w: 520, h:112, f: '#f04a24', c: '#ffffff',
      re: /^([0-9]{3})([A-Z])([0-9]{3})([0-9]{2,3})$/,
      render: {
        plate: this.templates.plate1,
        number: () => {
          const margin = this.getMargin();
          return this.renderText(this.nPart[1], 115, 90, 76)
          + this.renderText(this.nPart[2], 230-margin/2, 90, 76)
          + this.renderText(this.nPart[3], 320-margin, 90, 58)
          + this.renderText(this.nReg, 454-margin/2, 70, 60)
          + this.templates.rusFlag(this.nType.w-89, this.nType.h-17);
        },
      },
    },
    '11': {
      w: 190, h:145, f: '#f04a24', c: '#ffffff',
      re: /^([A-Z])([0-9]{3})([0-9]{2})([0-9]{2})$/,
      render: {
        plate: () => {
          return this.templates.plate1A(75, 65)
          + this.renderRusUnder()
        },
        number: () => {
          return this.renderText(this.nPart[1], 40, 60, 58)
          + this.renderText(this.nPart[2], 120, 60, 45)
          + this.renderText(this.nPart[3], 55, 125, 45)
          + this.renderText(this.nReg, 145, 125, 45)
          + this.templates.rusFlag(120, 77, 0.6);
        },
      },
    },
    '15': {
      w: 520, h:112, f: '#ffffff', c: '#000000',
      re: /^([A-Z]{2})([0-9]{3})([A-Z])([0-9]{2,3})$/,
      render: {
        plate: () => {
          return this.templates.plate1(this.nType.f, '#fefe00');
        },
        number: () => {
          const margin = this.getMargin();
          return this.renderText(this.nPart[1], 80, 90, 76)
          + this.renderText(this.nPart[2], 230-margin/2, 90, 76)
          + this.renderText(this.nPart[3], 350-margin, 90, 76)
          + this.renderText(this.nReg, 454-margin/2, 70, 60)
          + this.templates.rusFlag(this.nType.w-89, this.nType.h-17);
        },
      },
    },
    '20': {
      w: 520, h:112, f: '#014cba', c: '#ffffff',
      re: /^([A-Z])([0-9]{4})([0-9]{2,3})$/,
      render: {
        plate: this.templates.plate1,
        number: () => {
          const margin = this.getMargin();
          return this.renderText(this.nPart[1], 80, 90, 76)
          + this.renderText(this.nPart[2], 240-margin/2, 90, 76)
          + this.renderText(this.nReg, 454-margin/2, 70, 60)
          + this.templates.rus(this.nType.w-65, this.nType.h-17);
        },
      },
    },
    '21': {
      w: 520, h:112, f: '#014cba', c: '#ffffff',
      re: /^([0-9]{3})([A-Z])([0-9]{2,3})$/,
      render: {
        plate: this.templates.plate1,
        number: () => {
          const margin = this.getMargin();
          return this.renderText(this.nPart[1], 160, 90, 76)
          + this.renderText(this.nPart[2], 300-margin/2, 90, 76)
          + this.renderText(this.nReg, 454-margin/2, 70, 60)
          + this.templates.rus(this.nType.w-65, this.nType.h-17);
        },
      },
    },
    '22': {
      w: 190, h:145, f: '#014cba', c: '#ffffff',
      re: /^([0-9]{4})([A-Z])([0-9]{2})$/,
      render: {
        plate: () => {
          return this.templates.plate1A(75, 65)
          + this.renderRusUnder(50)
        },
        number: () => {
          return this.renderText(this.nPart[1], 95, 60, 45)
          + this.renderText(this.nPart[2], 60, 125, 58)
          + this.renderText(this.nReg, 145, 125, 45)
          + this.templates.rus(125, 80, 18);
        },
      },
    },
    'z': {
      w: 520, h:112, f: '#ffffff', c: '#000000', 
      re: /^([-A-Z0-9 ]+)$/,
      render: {
        plate: () => {
          return `<rect width="${this.nType.w-16}" height="96" x="8" y="8" rx="9" ry="9" fill="#ffffff" stroke="black" stroke-width="0px" />`
        },
        number: () => {
          return this.renderText(this.nPart[0], 260, 90, 76);
        },
      },
    },
  }

  constructor() {
    super();
    this.attachShadow({mode: 'open'});
  }

  static get observedAttributes() {
    return ['number', 'type'];
  }

  connectedCallback() {
    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  get number() {
    return this.getNumber();
  }

  set number(val) {
    this.setAttribute('number', val);
  }

  get type() {
    return this.getNumberAndType();
  }

  set type(val) {
    this.setAttribute('type', val);
  }

  getMargin() {
    return (this.nReg.length === 2) ? 0 : 14;
  }

  renderText(text, x, y, size) {
    return `<text x="${x}" y="${y}" font-size="${size}" fill="${this.nType.c}">${text}</text>`;
  }

  renderRusUnder(w = 70, x = 100, y = 60) {
    return `<rect width="${w}" height="25" x="${x}" y="${y}" fill="${this.nType.f}" />`;
  }

  getNumber() {
    const map = {
      'А': 'A', 'В': 'B', 'С': 'C', 'Д': 'D', 'Е': 'E', 
      'К': 'K', 'М': 'M', 'Н': 'H', 'О': 'O', 'Р': 'P', 
      'Т': 'T', 'У': 'Y', 'Х': 'X'
    };
    const number = this.getAttribute('number') || 'А123АА77';
    return number
    .trim()
    .toUpperCase()
    .replace(/[А-Я]/g, char => map[char] || char)
    .replace(/[^-A-Z0-9 ]+/g, '');
  }

  getNumberAndType() {
    this.nPart = [];
    this.nReg = '';
    this.nType = null;
    const number = this.getNumber();
    let nType = this.getAttribute('type');
    if (!nType) {
      const f = Object.entries(this.nTypes).find(([key, type]) => !!number.match(type.re));
      nType = (f && f[0]) ? f[0] : null;
    }
    const parts = Object.hasOwn(this.nTypes, nType)
      ? number.match(this.nTypes[nType].re)
      : null;
    if (nType === 'z' || !parts) {
      nType = 'z';
      this.nType = this.nTypes.z;
      this.nPart = [number];
    } else {
      this.nType = this.nTypes[nType];
      this.nReg = parts.pop();
      this.nPart = parts;
    }
    return nType;
  }

  render() {
    this.getNumberAndType();
    const svg = this.templates.svg() 
      + this.templates.plateRect()
      + this.nType.render.plate()
      + this.nType.render.number()
      + `</svg>`;

    const svgBase64 = btoa(unescape(encodeURIComponent(svg)));
    const dataUri = `data:image/svg+xml;base64,${svgBase64}`;
    
    this.shadowRoot.innerHTML = `<style>:host{display: inline-block}img {max-width: 100%;max-height: 100%}</style>` 
    + `<img src="${dataUri}" alt="${this.getNumber()}">`;
  }
}

export function defineRusLicensePlate() {
  if (!customElements.get('rus-license-plate')) {
    customElements.define('rus-license-plate', RusLicensePlate);
  }
}
