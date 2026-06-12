const fs = require('fs');

const genHalfCourt = (x, y, w, h, num) => {
  // Scale down 500x470 to wxh
  const scaleX = w / 500;
  const scaleY = h / 470;
  
  return `
    <g transform="translate(${x}, ${y}) scale(${scaleX}, ${scaleY})">
      <rect width="500" height="470" fill="none" stroke="#333" stroke-width="4"/>
      <rect x="170" y="0" width="160" height="190" fill="none" stroke="#333" stroke-width="4"/>
      <path d="M 170,190 A 80,80 0 0,0 330,190" fill="none" stroke="#333" stroke-width="4"/>
      <!-- Top circle (hoop) -->
      <circle cx="250" cy="53" r="15" fill="none" stroke="#333" stroke-width="4"/>
      <line x1="220" y1="40" x2="280" y2="40" stroke="#333" stroke-width="4"/>
      <!-- 3pt line: left line, arc, right line -->
      <line x1="36" y1="0" x2="36" y2="140" stroke="#333" stroke-width="4"/>
      <line x1="464" y1="0" x2="464" y2="140" stroke="#333" stroke-width="4"/>
      <path d="M 36,140 A 238,238 0 0,0 464,140" fill="none" stroke="#333" stroke-width="4"/>
      <!-- number -->
      <text x="25" y="445" font-family="Arial" font-size="40" fill="#333">${num}</text>
    </g>
  `;
};

let diagram = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 900" width="900" height="900">
  <rect width="900" height="900" fill="white"/>`;

const paddingX = 40;
const paddingY = 40;
const courtW = 240;
const courtH = (470/500)*courtW;

let num = 1;
for (let row=0; row<3; row++) {
  for (let col=0; col<3; col++) {
    const cx = paddingX + col*(courtW + paddingX);
    const cy = paddingY + row*(courtH + paddingY);
    diagram += genHalfCourt(cx, cy, courtW, courtH, num++);
  }
}

diagram += `</svg>`;

console.log(diagram);
