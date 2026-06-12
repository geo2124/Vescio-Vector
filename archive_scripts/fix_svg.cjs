const fs = require('fs');

const fullSvgStr = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 940 500'><rect width='940' height='500' fill='none' stroke='#333333' stroke-width='4'/><line x1='470' y1='0' x2='470' y2='500' stroke='#333333' stroke-width='4'/><circle cx='470' cy='250' r='20' fill='none' stroke='#333333' stroke-width='4'/><circle cx='470' cy='250' r='60' fill='none' stroke='#333333' stroke-width='4'/><rect x='0' y='170' width='190' height='160' fill='none' stroke='#333333' stroke-width='4'/><rect x='0' y='190' width='190' height='120' fill='none' stroke='#333333' stroke-width='4'/><path d='M 190,190 A 60,60 0 0,1 190,310' fill='none' stroke='#333333' stroke-width='4'/><path d='M 190,310 A 60,60 0 0,1 190,190' fill='none' stroke='#333333' stroke-width='4' stroke-dasharray='8,8'/><rect x='750' y='170' width='190' height='160' fill='none' stroke='#333333' stroke-width='4'/><rect x='750' y='190' width='190' height='120' fill='none' stroke='#333333' stroke-width='4'/><path d='M 750,310 A 60,60 0 0,1 750,190' fill='none' stroke='#333333' stroke-width='4'/><path d='M 750,190 A 60,60 0 0,1 750,310' fill='none' stroke='#333333' stroke-width='4' stroke-dasharray='8,8'/><line x1='0' y1='36' x2='140' y2='36' stroke='#333333' stroke-width='4'/><line x1='0' y1='464' x2='140' y2='464' stroke='#333333' stroke-width='4'/><path d='M 140,36 A 238,238 0 0,1 140,464' fill='none' stroke='#333333' stroke-width='4'/><line x1='940' y1='36' x2='800' y2='36' stroke='#333333' stroke-width='4'/><line x1='940' y1='464' x2='800' y2='464' stroke='#333333' stroke-width='4'/><path d='M 800,464 A 238,238 0 0,1 800,36' fill='none' stroke='#333333' stroke-width='4'/><line x1='40' y1='220' x2='40' y2='280' stroke='#333333' stroke-width='4'/><circle cx='55' cy='250' r='15' fill='none' stroke='#333333' stroke-width='4'/></svg>`;

const halfSvgStr = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 470 500'><rect width='470' height='500' fill='none' stroke='#333333' stroke-width='4'/><path d='M 470,230 A 20,20 0 0,0 470,270' fill='none' stroke='#333333' stroke-width='4'/><path d='M 470,190 A 60,60 0 0,0 470,310' fill='none' stroke='#333333' stroke-width='4'/><rect x='0' y='170' width='190' height='160' fill='none' stroke='#333333' stroke-width='4'/><rect x='0' y='190' width='190' height='120' fill='none' stroke='#333333' stroke-width='4'/><path d='M 190,190 A 60,60 0 0,1 190,310' fill='none' stroke='#333333' stroke-width='4'/><path d='M 190,310 A 60,60 0 0,1 190,190' fill='none' stroke='#333333' stroke-width='4' stroke-dasharray='8,8'/><line x1='0' y1='36' x2='140' y2='36' stroke='#333333' stroke-width='4'/><line x1='0' y1='464' x2='140' y2='464' stroke='#333333' stroke-width='4'/><path d='M 140,36 A 238,238 0 0,1 140,464' fill='none' stroke='#333333' stroke-width='4'/><line x1='40' y1='220' x2='40' y2='280' stroke='#333333' stroke-width='4'/><circle cx='55' cy='250' r='15' fill='none' stroke='#333333' stroke-width='4'/></svg>`;

const genHalfCourt = (x, y, w, h, num) => {
  const scaleX = w / 500;
  const scaleY = h / 470;
  return `
    <g transform="translate(${x}, ${y}) scale(${scaleX}, ${scaleY})">
      <rect width="500" height="470" fill="none" stroke="#333" stroke-width="4"/>
      <rect x="170" y="0" width="160" height="190" fill="none" stroke="#333" stroke-width="4"/>
      <path d="M 170,190 A 80,80 0 0,0 330,190" fill="none" stroke="#333" stroke-width="4"/>
      <circle cx="250" cy="53" r="15" fill="none" stroke="#333" stroke-width="4"/>
      <line x1="220" y1="40" x2="280" y2="40" stroke="#333" stroke-width="4"/>
      <line x1="36" y1="0" x2="36" y2="140" stroke="#333" stroke-width="4"/>
      <line x1="464" y1="0" x2="464" y2="140" stroke="#333" stroke-width="4"/>
      <path d="M 36,140 A 238,238 0 0,0 464,140" fill="none" stroke="#333" stroke-width="4"/>
      <text x="25" y="445" font-family="Arial" font-weight="bold" font-size="40" fill="#333">${num}</text>
    </g>
  `;
};

let diagramSvgLocal = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 900" width="900" height="900">
  <rect width="900" height="900" fill="none" stroke="none"/>`;

const paddingX = 40;
const paddingY = 40;
const courtW = 240;
const courtH = (470/500)*courtW;

let num = 1;
for (let row=0; row<3; row++) {
  for (let col=0; col<3; col++) {
    const cx = paddingX + col*(courtW + paddingX);
    const cy = paddingY + row*(courtH + paddingY);
    diagramSvgLocal += genHalfCourt(cx, cy, courtW, courtH, num++);
  }
}
diagramSvgLocal += `</svg>`;

const b64Full = Buffer.from(fullSvgStr).toString('base64');
const b64Half = Buffer.from(halfSvgStr).toString('base64');
const b64Diag = Buffer.from(diagramSvgLocal).toString('base64');

let content = fs.readFileSync('src/components/TacticalBoard.tsx', 'utf-8');
content = content.replace(/const fullSvg = ".*";/, `const fullSvg = "data:image/svg+xml;base64,${b64Full}";`);
content = content.replace(/const halfSvg = ".*";/, `const halfSvg = "data:image/svg+xml;base64,${b64Half}";`);
content = content.replace(/const diagramSvg = ".*";|const diagramSvg = halfSvg;/, `const diagramSvg = "data:image/svg+xml;base64,${b64Diag}";`);

fs.writeFileSync('src/components/TacticalBoard.tsx', content);
