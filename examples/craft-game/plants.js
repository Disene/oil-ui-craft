// Original botanical marks. Reuse each print on both cards and keep the line work crisp at any size.
(() => {
  'use strict';
  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const stamp = (name, shape) => `<symbol id="${name}" viewBox="0 0 100 100">
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">${shape}</g></symbol>`;
  const leaf = (x, y, angle, size, color) => `
    <g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})">
      <path d="M0 0 Q-20 -17 0 -44 Q19 -21 0 0" fill="${color}"/>
      <path d="M0 0 Q19 -21 0 -44 Q-4 -23 0 0" fill="#193a32" opacity=".23"/>
      <path d="M0 2 Q-3 -22 0 -39 ${repeat(5, i => `M-1 ${-5 - i * 5} l-6 -8 m6 7 l7 -8`)}"
            stroke="#f5edbc" stroke-width=".72" opacity=".7"/>
    </g>`;
  const fruit = (x, y, color) => `<circle cx="${x}" cy="${y}" r="4.5" fill="${color}"/>
    <circle cx="${x - 1}" cy="${y - 1.8}" r="1.3" fill="#ffe8ad"/>`;

  const laurel = stamp('laurel', `
    <path d="M30 94 Q48 50 66 23 M41 69 L32 49 M46 59 L71 46" stroke="#695835" stroke-width="2"/>
    ${leaf(35, 83, -35, 1.02, '#336551')}
    ${leaf(36, 81, 68, 1.15, '#5e8251')}
    ${leaf(45, 60, -29, 1.14, '#749353')}
    ${leaf(52, 48, 69, 1, '#355c49')}
    ${leaf(53, 45, 27, 1, '#487653')}
    ${fruit(52, 55, '#983d24') + fruit(42, 65, '#ce6334') + fruit(54, 66, '#b64524')}`);

  const pine = stamp('pine', `
    <path stroke="#795737" stroke-width="3" d="M36 94 Q44 76 46 60 T64 28 M44 71 L25 50 M45 68 L73 50"/>
    ${[[26, 52, -42], [71, 52, 41], [56, 36, 21], [45, 69, -17]].map(([x, y, angle]) =>
      `<g transform="translate(${x} ${y}) rotate(${angle})">${repeat(39, i => `
        <path d="M0 0 Q-2 -12 0 ${-21 - (i * 17) % 15}" transform="rotate(${i * 3 - 57})"
          stroke="${['#294b40', '#2c6962', '#70916f'][i % 3]}" stroke-width="1.14"/>`)}</g>`).join('')}
    <g transform="translate(57 77) rotate(-25)">
      <ellipse rx="9" ry="13" fill="#784327"/>
      ${repeat(5, i => `<path d="M-7 ${i * 4 - 9} q3 6 7 0 q3 6 7 0" stroke="#d49859" stroke-width="1.6"/>`)}
    </g>`);

  const fan = (x, y, angle, size, color) => `
    <g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})">
      <path stroke="#ae741b" stroke-width="1.6" d="M0 19 L0 0"/>
      <path fill="${color}" d="M0 1 Q-6 -11 -28 -16 Q-29 -25 -21 -25 Q-21 -32 -14 -31 Q-10 -37 -3 -35 L0 -24 L4 -36 Q10 -36 13 -32 Q22 -31 22 -25 Q31 -22 28 -15 Q12 -15 0 1"/>
      <path stroke="#fff1ad" opacity=".75" stroke-width=".8" d="${repeat(23, i => `M0 1 Q${i - 11} -14 ${(i - 11) * 2.3} ${-33 + Math.abs(i - 11) ** 2 * .126}`)}"/>
    </g>`;
  const ginkgo = stamp('ginkgo', `
    <path d="M48 94 Q50 61 59 37 M50 72 L35 53" stroke="#99632b" stroke-width="2"/>
    ${fan(57, 43, 14, 1.02, '#cd8119') + fan(36, 60, -49, .95, '#eca71f') + fan(61, 68, 54, .95, '#cf971c')}`);

  const flower = (x, y, scale, colors) => `<g transform="translate(${x} ${y}) scale(${scale})">
    ${repeat(16, i => `<g transform="rotate(${i * 137.5}) scale(${1 - i * .035})">
      <path fill="${colors[i % 3]}" d="M0 6 Q-17 -3 -13 -19 Q-12 -27 -3 -24 Q4 -30 11 -23 Q19 -16 0 6"/>
      <path d="M0 3 Q-2 -8 -9 -20 M0 1 V-21 M0 3 L9 -19" stroke="#ffe1c3" opacity=".42"/>
    </g>`)}
    <circle r="6" fill="#e9a91d"/>
    ${repeat(10, i => `<circle cx="6" r="1.4" transform="rotate(${36 * i})" fill="#ffe498"/>`)}
  </g>`;
  const camellia = stamp('camellia', `
    <path d="M37 94 L55 45" stroke="#465732" stroke-width="2"/>
    ${leaf(45, 73, -53, 1.05, '#476749') + leaf(44, 76, 78, 1.03, '#255545') + leaf(55, 45, 54, .96, '#749353')}
    ${flower(47, 39, 1.18, ['#af3834', '#cb4237', '#e3644e'])}`);

  const fern = stamp('fern', `
    <g transform="translate(32 94) rotate(24)">
      <path d="M0 0 Q-14 -48 0 -88" stroke="#536e39" stroke-width="2"/>
      ${repeat(13, i => {
        const x = -28 * (i / 13) * (1 - i / 13);
        const y = -14 - i * 5.35;
        const size = .17 + Math.sin((i + 2) / 15 * Math.PI) * .44;
        return leaf(x, y, -55, size, '#467249') + leaf(x, y - 1, 57, size, '#85a44e');
      })}
      ${leaf(-1, -81, 16, .32, '#729439')}
    </g>`);
  const violet = stamp('violet', `
    <path d="M46 94 Q43 55 61 27 M46 79 L25 40" stroke="#4e7245" stroke-width="2"/>
    ${leaf(47, 88, -58, .91, '#52825b') + leaf(46, 86, 62, 1.04, '#487653')}
    ${flower(64, 30, .89, ['#514577', '#7d72ae', '#665c9a'])}
    ${flower(28, 48, .75, ['#634c8e', '#8f77b1', '#75588f'])}`);

  const reverse = stamp('reverse', `
    <g transform="translate(50 50)">
      ${repeat(4, i => `<g transform="rotate(${90 * i})" stroke="#c7cfa5" stroke-width=".86">
        <path d="M0 -44 C-12 -33 -9 -22 0 -11 C9 -22 12 -33 0 -44Z M0 -39 V-15"/>
        <path d="M9 -11 Q11 -30 32 -32 Q28 -13 9 -11Z M5 -5 L29 -29"/>
        <circle cx="15" cy="-34" r="1.7" fill="#daa564" stroke="none"/>
        <circle cx="-15" cy="-34" r="1.7" fill="#daa564" stroke="none"/>
        <path d="M0 -5 L-4 -12 L0 -20 L4 -12Z" fill="#d9d5a5" stroke="none"/>
      </g>`)}
      <circle r="4" fill="#efba6e"/>
    </g>`);
  document.getElementById('press').innerHTML = laurel + pine + ginkgo + violet + fern + camellia + reverse;
})();
