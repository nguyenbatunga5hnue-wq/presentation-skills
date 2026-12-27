/* All drawings, as SVG strings. Original art: thick ink outline, bone, blood red, moss and ember. */
{
const INK = '#1b0c14', BONE = '#f6ead3', RED = '#d5273e';
const svg = (w, h, body, cls = '') => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><g stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" fill="none">${body}</g></svg>`;
const eye = (x, y, r, dx = 0, dy = 0) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${BONE}"/><g class="pupil"><circle cx="${x + dx}" cy="${y + dy}" r="${r * .48}" fill="${RED}" stroke="none"/><circle cx="${x + dx}" cy="${y + dy}" r="${r * .22}" fill="${INK}" stroke="none"/></g>`;
const teeth = (x1, x2, y, n, h) => { const s = (x2 - x1) / n; let d = `M${x1} ${y}`; for (let i = 0; i < n; i++) d += `l${s / 2} ${h}l${s / 2} ${-h}`; return `<path d="${d}z" fill="${BONE}" stroke-width="4"/>`; };
const weak = (x, y) => `<g class="weak"><circle cx="${x}" cy="${y}" r="34" stroke="#ffd34d" stroke-width="7"/><circle cx="${x}" cy="${y}" r="12" fill="#ffd34d" stroke="none"/></g>`;

const seg = (x, y, r, c, d) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><path d="M${x - r * .75} ${y + r * .45}a${r} ${r} 0 0 0 ${r * 1.5} 0q${-r * .75} ${r * .45} ${-r * 1.5} 0z" fill="${d}" stroke="none"/>`;
const worm = svg(440, 420, `
  <g class="limb">${seg(372, 330, 38, '#7d9a3a', '#5d7728')}${seg(318, 346, 48, '#8fae4b', '#69842f')}${seg(250, 346, 56, '#7d9a3a', '#5d7728')}</g>
  ${seg(178, 318, 66, '#8fae4b', '#69842f')}
  <path d="M130 368l-14 22M160 382l-4 22M232 398l-4 14M268 398l6 14M318 392l4 14" stroke-width="9"/>
  <g class="head">
    <path d="M118 78C96 40 62 44 54 14M112 60C96 56 82 62 70 54M268 78c22-38 56-34 64-64M274 60c16-4 30 2 42-6" stroke-width="13"/>
    <path d="M118 78C96 40 62 44 54 14M112 60C96 56 82 62 70 54M268 78c22-38 56-34 64-64M274 60c16-4 30 2 42-6" stroke="#7b4a33" stroke-width="5"/>
    <path d="M78 178C76 96 128 58 194 58s116 40 114 122c-2 78-52 112-116 112S80 258 78 178z" fill="#a4c35a"/>
    <path d="M84 206c8 58 52 86 108 86s104-28 114-86c-20 34-60 48-112 48s-92-14-110-48z" fill="#7d9a3a" stroke="none"/>
    <path d="M112 118q18-28 46-34" stroke="#d3e694" stroke-width="9"/>
    <path d="M112 128l62 22M276 128l-62 22" stroke-width="11"/>
    ${eye(142, 166, 32, 5, 5)}${eye(246, 166, 32, -5, 5)}
    <g class="jaw"><path d="M118 216q76 34 152 0q-6 58-76 58t-76-58z" fill="#5b0f20"/>${teeth(128, 260, 220, 6, 20)}<path d="M160 264q34-22 68 0q-34 16-68 0z" fill="${RED}" stroke="none"/></g>
  </g>
  <g class="bits" stroke-width="3" font-family="Georgia,serif" font-weight="700" font-size="22">
    <g transform="rotate(-14 60 300)"><path d="M36 282h40v36H36z" fill="${BONE}"/><text x="48" y="308" fill="${INK}" stroke="none">A</text></g>
    <g transform="rotate(12 96 350)"><path d="M56 338h34v32H56z" fill="${BONE}"/><text x="66" y="361" fill="${INK}" stroke="none">b</text></g></g>
  ${weak(178, 318)}`, 'boss-svg');

const flame = (x, y, s, c = '#ffb02e') => `<path d="M${x} ${y}c${-22 * s} ${-14 * s} ${-18 * s} ${-42 * s} ${2 * s} ${-68 * s}c${2 * s} ${20 * s} ${22 * s} ${24 * s} ${20 * s} ${48 * s}c0 ${14 * s} ${-10 * s} ${22 * s} ${-22 * s} ${20 * s}z" fill="${c}"/>`;
const salamander = svg(460, 420, `
  <g class="limb"><path d="M290 330c60 34 130 6 128-60c-2-44-44-54-60-30c-12 20 6 34 18 26" stroke-width="46"/><path d="M290 330c60 34 130 6 128-60c-2-44-44-54-60-30c-12 20 6 34 18 26" stroke="#d9481f" stroke-width="34"/>${flame(384, 250, .9)}</g>
  <path d="M108 300c0-60 50-84 112-84s110 26 110 86c0 62-50 90-110 90s-112-28-112-92z" fill="#e85d25"/>
  <path d="M152 318c0-34 30-48 68-48s68 14 68 48c0 36-30 62-68 62s-68-26-68-62z" fill="#ffcf7d" stroke-width="4"/>
  <path d="M176 312h88M172 334h96M182 356h76" stroke="#d98a3a" stroke-width="4"/>
  <path d="M120 344c-34 6-52 26-50 46h56M320 344c34 6 52 26 50 46h-56" fill="#d9481f"/>
  <path d="M84 390v-14M100 390v-14M342 390v-14M358 390v-14" stroke-width="5"/>
  <g class="head">
    <g class="flames">${flame(122, 92, .95, '#ff7a1f')}${flame(178, 66, 1.05)}${flame(232, 58, 1.2, '#ff7a1f')}${flame(286, 70, 1.05)}${flame(338, 98, .9, '#ff7a1f')}</g>
    <path d="M56 168C60 96 130 62 220 62s162 36 166 106c4 66-72 98-166 98S52 236 56 168z" fill="#f0702c"/>
    <path d="M58 184c14 54 82 82 162 82s150-30 164-84c-30 30-86 44-162 44S86 214 58 184z" fill="#c23d18" stroke="none"/>
    <path d="M104 104q34-24 74-26" stroke="#ffb877" stroke-width="9"/>
    <circle cx="206" cy="92" r="9" fill="${INK}" stroke="none"/><circle cx="246" cy="100" r="13" fill="${INK}" stroke="none"/><circle cx="222" cy="118" r="7" fill="${INK}" stroke="none"/>
    <path d="M92 112l68 24M348 112l-68 24" stroke-width="11"/>
    ${eye(128, 152, 32, 5, 4)}${eye(312, 152, 32, -5, 4)}
    <path d="M206 168l-4 8M234 168l4 8" stroke-width="7"/>
    <g class="jaw"><path d="M86 200q134 38 268 0q-26 60-134 60T86 200z" fill="#5b0f20"/>${teeth(104, 336, 206, 10, 17)}<path d="M176 250q44-22 88 0q-44 14-88 0z" fill="#ffb02e" stroke="none"/></g>
  </g>${weak(220, 326)}`, 'boss-svg');

/* small bird diving to the left-down: wren for the worm, hawk for the salamander */
const wren = svg(260, 200, `<g class="wing"><path d="M150 82C168 30 214 12 250 10c-6 24-10 30-24 40c10 0 14 2 18 6c-14 20-30 28-48 34c8 2 10 6 10 10c-20 10-38 8-56-4z" fill="#8a5a34"/></g>
  <path d="M206 128l46 4-40 22z" fill="#6f4527"/><path d="M70 104c4-40 40-54 78-44c40 10 66 40 68 70c-20 34-66 44-104 30c-26-10-44-30-42-56z" fill="#b87a45"/>
  <path d="M84 126c20 6 60 0 78 34c-28 8-66 0-78-34z" fill="${BONE}" stroke="none"/><path d="M78 92L8 112l68 16z" fill="#ffd34d"/><path d="M14 112h54" stroke-width="4"/>
  <circle cx="106" cy="92" r="11" fill="${INK}" stroke="none"/><circle cx="109" cy="88" r="4" fill="#fff" stroke="none"/><path d="M92 72q18-12 34-2" stroke="${BONE}" stroke-width="6"/>`);
const hawk = svg(300, 230, `<g class="wing"><path d="M164 96C176 36 230 8 292 6c-4 22-10 28-22 36c10 0 14 4 16 8c-12 14-20 18-32 22c8 2 12 6 12 10c-14 12-26 14-38 16c6 4 8 8 6 12c-24 8-52 4-70-14z" fill="#5c3b2a"/></g>
  <path d="M226 150l66 20-20 6 14 16-72-14z" fill="#5c3b2a"/><path d="M58 104c2-42 40-62 84-54c50 10 88 54 96 100c-34 34-92 34-130 10c-30-18-50-32-50-56z" fill="#8b5a3a"/>
  <path d="M74 134c40 0 90 10 108 44c-46 8-92-8-108-44z" fill="${BONE}"/><path d="M100 150l8 8M122 154l8 10M146 162l6 8" stroke="#8b5a3a" stroke-width="5"/>
  <path d="M70 86C34 82 12 100 14 128c10-10 20-12 30-10c10 2 20 2 26-4z" fill="#ffd34d"/>
  <circle cx="98" cy="92" r="17" fill="#ffd34d"/><circle cx="96" cy="93" r="7" fill="${INK}" stroke="none"/><path d="M72 66l52 14" stroke-width="10"/>
  <path d="M110 180l-14 32M110 180l4 34M150 190l-10 30M150 190l10 28" stroke="#ffd34d" stroke-width="9"/>`);

const hero = (c = RED, s = 120) => `<svg class="hero" viewBox="0 0 160 180" width="${s}" aria-hidden="true"><g stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">
  <path d="M34 160C30 112 50 96 80 96s50 16 46 64c-14 12-78 12-92 0z" fill="${c}"/><path d="M40 156q40 16 80 0" fill="none" stroke="${INK}" stroke-opacity=".35"/>
  <path d="M52 44C40 14 44 4 54 4s16 14 18 36M108 44c12-30 8-40-2-40S90 18 88 40" fill="${BONE}"/>
  <path d="M34 72c0-28 20-42 46-42s46 14 46 42-20 40-46 40-46-12-46-40z" fill="${BONE}"/>
  <path d="M30 104q50 26 100 0l-6 16q-44 18-88 0z" fill="${c}"/>
  <ellipse cx="62" cy="72" rx="9" ry="13" fill="${INK}" stroke="none"/><ellipse cx="98" cy="72" rx="9" ry="13" fill="${INK}" stroke="none"/><circle cx="65" cy="67" r="3.5" fill="#fff" stroke="none"/><circle cx="101" cy="67" r="3.5" fill="#fff" stroke="none"/>
  <path d="M73 88q7 6 14 0" fill="none" stroke-width="5"/>
  <path d="M52 130q14-8 28 0q14-8 28 0v26q-14-8-28 0q-14-8-28 0z" fill="#f3d9a4"/><path d="M80 130v26" stroke-width="4"/></g></svg>`;

const W = (b) => svg(100, 100, b, 'wicon');
const weapon = {
  dao: W(`<path d="M22 78L70 20q14 18 0 34L34 84z" fill="#dfe6ea"/><path d="M34 72l30-34" stroke="#9fb0b8" stroke-width="4"/><path d="M14 72l22 20" stroke-width="13"/><path d="M14 72l22 20" stroke="${RED}" stroke-width="5"/>`),
  keo: W(`<path d="M34 66L72 10l8 8-34 54z" fill="#dfe6ea"/><path d="M66 66L28 10l-8 8 34 54z" fill="#c3d0d6"/><circle cx="28" cy="78" r="13" fill="none" stroke-width="13"/><circle cx="72" cy="78" r="13" fill="none" stroke-width="13"/><circle cx="28" cy="78" r="13" stroke="${RED}" stroke-width="5"/><circle cx="72" cy="78" r="13" stroke="${RED}" stroke-width="5"/>`),
  kinh: W(`<path d="M62 62l26 26" stroke-width="16"/><path d="M62 62l26 26" stroke="#b87a45" stroke-width="7"/><circle cx="42" cy="42" r="28" fill="#bfe6e4"/><path d="M28 38q4-12 16-14" stroke="#fff"/>`),
  duoc: W(`<path d="M42 54h18l-6 40h-6z" fill="#8a5a34"/><path d="M34 46h34l-4 14H38z" fill="#5c3b2a"/><g class="flames"><path d="M51 46c-22 0-22-20-6-42c2 12 22 18 20 32c0 6-6 10-14 10z" fill="#ff9a2e"/><path d="M51 44c-8 0-8-8-2-18c2 6 10 8 8 14z" fill="#ffe27a" stroke="none"/></g>`),
  guong: W(`<path d="M50 70v24" stroke-width="14"/><path d="M50 70v24" stroke="#ffd34d" stroke-width="6"/><ellipse cx="50" cy="40" rx="28" ry="33" fill="#ffd34d"/><ellipse cx="50" cy="40" rx="18" ry="23" fill="#bfe6e4" stroke-width="4"/><path d="M42 44l14-16" stroke="#fff"/>`),
  song: W(`<path d="M8 78C10 40 34 18 60 22c22 4 28 24 14 32c-6-10-22-8-22 6s16 18 40 18z" fill="#3aa6a0"/><path d="M22 70c4-20 16-32 32-34" stroke="#bfe6e4"/>`),
  khien: W(`<path d="M50 8q18 12 36 12q2 50-36 72Q12 70 14 20q18 0 36-12z" fill="${RED}"/><path d="M50 22q10 7 22 9q0 32-22 46z" fill="#a01a30" stroke="none"/><path d="M34 48l12 12 22-24" stroke="${BONE}" stroke-width="9"/>`),
  chimsau: wren.replace('<svg class=""', '<svg class="wicon"'),
  dieuhau: hawk.replace('<svg class=""', '<svg class="wicon"')
};

const imp = (k = 0) => { const c = ['#8e5aa8', '#3aa6a0', '#d98a3a', '#c2475f'][k % 4]; return svg(180, 180, `<path d="M44 60L26 18l36 20M136 60l18-42-36 20" fill="${c}"/><path d="M28 104c0-46 28-68 62-68s62 22 62 68-24 62-62 62-62-16-62-62z" fill="${c}"/><path d="M32 122c8 30 28 44 58 44s50-14 58-44c-16 18-36 24-58 24s-42-6-58-24z" fill="${INK}" fill-opacity=".28" stroke="none"/>${eye(68, 90, 18, 2, 2)}${eye(112, 90, 18, -2, 2)}<path d="M62 124q28 16 56 0" fill="none"/>${teeth(70, 110, 127, 4, 9)}`, 'imp'); };

/* silhouettes for bosses not taught yet */
const shade = {
  nhen: 'M50 34a20 20 0 1 1 0 40a20 20 0 1 1 0-40M34 46L10 30M32 56H6M36 66L12 84M66 46l24-16M68 56h26M64 66l24 18',
  cu: 'M24 24l12 8q14-6 28 0l12-8v40q-6 26-26 26T24 64z', qua: 'M10 40l22-6q8-14 24-10q22 6 20 34l16 22-24-6q-28 8-38-18z',
  coc: 'M14 72q-2-26 16-32q0-16 12-14q8 4 8 12q0-8 8-12q12-2 12 14q18 6 16 32q-36 16-72 0z', cao: 'M16 16l20 16h28l20-16-4 38-30 32-30-32z',
  ran: 'M20 84h56q14-10 0-20H40q-16-10 0-20h26q14-14-4-24q-20-6-30 4', muc: 'M50 8q26 18 20 42H30Q24 26 50 8M34 52q-4 20-14 34M44 52v38M56 52v38M66 52q4 20 14 34',
  bachtuoc: 'M22 44q0-30 28-30t28 30v10H22zM26 54q-2 24-18 28M38 54q0 24-10 36M50 54v36M62 54q0 24 10 36M74 54q2 24 18 28', lord: 'M14 78l-6-46 22 18 20-34 20 34 22-18-6 46z'
};
const locked = (id, c = '#2c1a2c') => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${shade[id] || shade.lord}" fill="${c}" stroke="${c}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
const heart = (on) => `<svg class="heart ${on ? '' : 'off'}" viewBox="0 0 40 36" aria-hidden="true"><path d="M20 33C4 22 3 14 4 10C6 2 16 2 20 10C24 2 34 2 36 10C37 14 36 22 20 33z" fill="${on ? RED : 'none'}" stroke="${on ? INK : '#8a7180'}" stroke-width="3"/></svg>`;
const lock = `<svg class="lockic" viewBox="0 0 40 44" aria-hidden="true"><path d="M11 20v-7a9 9 0 0 1 18 0v7" fill="none" stroke="${BONE}" stroke-width="5"/><rect x="5" y="19" width="30" height="22" rx="4" fill="${BONE}"/><circle cx="20" cy="29" r="4" fill="${INK}"/></svg>`;
const chest = `<svg class="chest" viewBox="0 0 320 260" aria-hidden="true"><g stroke="${INK}" stroke-width="7" stroke-linejoin="round"><path d="M40 130h240v110H40z" fill="#7b4a33"/><path d="M40 176h240v64H40z" fill="#5c3424" stroke="none"/><path d="M40 130h240v110H40z" fill="none"/><path d="M76 130v110M244 130v110" stroke="#ffd34d" stroke-width="14"/><g class="lid"><path d="M40 130c0-60 30-86 120-86s120 26 120 86z" fill="#94593b"/><path d="M76 128c0-44 8-66 22-76M244 128c0-44-8-66-22-76" fill="none" stroke="#ffd34d" stroke-width="14"/></g><path d="M138 116h44v44h-44z" fill="#ffd34d"/><circle cx="160" cy="136" r="7" fill="${INK}"/></g></svg>`;

/* scenery, three depth layers and a light in the middle */
const tree = (x, h, c) => `<path d="M${x} 720V${720 - h}l${-h * .16} ${-h * .16}M${x} ${720 - h * .7}l${h * .18} ${-h * .2}M${x} ${720 - h * .9}l${h * .1} ${-h * .22}M${x} ${720 - h * .55}l${-h * .2} ${-h * .14}" stroke="${c}" stroke-width="${h * .055}" fill="none" stroke-linecap="round"/>`;
const scenes = {
  forest: `<rect width="1280" height="720" fill="#26343a"/><circle cx="640" cy="270" r="330" fill="#38504e"/><circle cx="640" cy="270" r="220" fill="#527067"/>
    ${[60, 190, 330, 480, 820, 960, 1090, 1220].map((x, i) => tree(x, 560 + (i * 53) % 140, '#2b3d40')).join('')}${[10, 130, 1150, 1262].map((x, i) => tree(x, 680 + i * 10, '#1b2429')).join('')}
    <path d="M0 520q320-60 640-30t640 10v220H0z" fill="#1f2b2a"/><ellipse cx="640" cy="590" rx="470" ry="74" fill="#33463c"/><ellipse cx="640" cy="590" rx="380" ry="54" fill="none" stroke="#6f8a5c" stroke-width="4" stroke-dasharray="26 16"/>`,
  cave: `<rect width="1280" height="720" fill="#331522"/><circle cx="640" cy="330" r="380" fill="#5a1f28"/><circle cx="640" cy="350" r="250" fill="#8a3127"/>
    <path d="M0 0h1280v70l-60 120-50-90-70 150-80-170-90 60-80-60-120 40-150-40-110 70-90-60-70 150-70-140-60 80L60 90 0 190z" fill="#210d18"/>
    <path d="M0 720V430l70 50 60-90 80 130h860l70-140 70 100 70-60v300z" fill="#210d18"/><ellipse cx="640" cy="600" rx="470" ry="74" fill="#47202a"/><path d="M60 690q160-40 300-10t300 0 300 4 280-20" stroke="#ff7a1f" stroke-width="12" fill="none"/>`,
  hall: `<rect width="1280" height="720" fill="#2f1626"/><path d="M0 0h1280v470H0z" fill="#421d30"/>${[120, 400, 680, 960, 1240].map(x => `<path d="M${x - 100} 470V190q0-110 100-140q100 30 100 140v280z" fill="#351728"/>`).join('')}<path d="M0 470h1280v250H0z" fill="#26111f"/>`
};
const scene = (k) => `<svg class="scene" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${scenes[k]}</svg>`;
window.ART = { boss: { worm, salamander }, predator: { chimsau: wren, dieuhau: hawk }, hero, weapon, imp, locked, heart, lock, chest, scene };
}
