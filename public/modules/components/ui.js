const icons = {
  home: 'M3 10.5 12 3l9 7.5V20H5v-9.5 M9 20v-6h6v6', chat: 'M4 5h16v11H9l-5 4V5z',
  voice: 'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0V5z M6 10v1a6 6 0 0 0 12 0v-1 M12 17v3 M9 20h6',
  journal: 'M5 4h14v16H5z M8 8h8 M8 12h8 M8 16h5', goals: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10 M12 10v4 M10 12h4',
  tasks: 'M4 5h3v3H4z M10 6.5h10 M4 11h3v3H4z M10 12.5h10 M4 17h3v3H4z M10 18.5h10',
  calendar: 'M4 6h16v14H4z M8 3v6 M16 3v6 M4 10h16', analytics: 'M4 20V10h3v10 M10 20V4h4v16 M17 20v-7h3v7',
  memory: 'M12 3a4 4 0 0 0-4 3 4 4 0 0 0-3 6 4 4 0 0 0 3 6 4 4 0 0 0 4 3 M12 3a4 4 0 0 1 4 3 4 4 0 0 1 3 6 4 4 0 0 1-3 6 4 4 0 0 1-4 3z M12 3v18',
  settings: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M19 5l-2 2 M7 17l-2 2', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M4 21a8 8 0 0 1 16 0',
  plus: 'M12 5v14 M5 12h14', arrow: 'M5 12h14 M13 6l6 6-6 6', spark: 'M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3 M19 15l.7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7L19 15',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M19 5l-2 2 M7 17l-2 2', moon: 'M20 15A8 8 0 0 1 9 4a8 8 0 1 0 11 11z',
  check: 'M5 12l4 4L19 6', trash: 'M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13', edit: 'M4 20l4-.8L19 8l-3-3L5 16z M14 7l3 3',
  logout: 'M10 4H5v16h5 M14 8l4 4-4 4 M8 12h10', menu: 'M4 6h16 M4 12h16 M4 18h16', close: 'M5 5l14 14 M19 5 5 19',
  volume: 'M4 10h4l5-4v12l-5-4H4z M16 9a4 4 0 0 1 0 6', download: 'M12 4v11 M8 11l4 4 4-4 M4 19h16',
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  eyeOff: 'M3 3l18 18 M10.6 10.6a2 2 0 0 0 2.8 2.8 M9.9 5.2A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a15.5 15.5 0 0 1-3.1 3.7 M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10 10 0 0 0 4-.8',
  plans: 'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z M8 9h8 M8 13h5 M15 16l2 2 3-3',
  chevronRight: 'M9 6l6 6-6 6',
  send: 'M21 3 10 14 M21 3l-6.5 18-4.5-7-7-4.5L21 3z',
  mentor: 'M12 3 2 8l10 5 10-5-10-5z M6 10.5v5.5c0 1.8 2.7 3 6 3s6-1.2 6-3v-5.5',
  discipline: 'M12 3a9 9 0 1 0 9 9 A9 9 0 0 0 12 3z M12 7v5l3.5 2',
};

const h = React.createElement;

function makeSvgPreset(c1, c2, accent, glow, innerSvg) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200' width='200' height='200'><defs><linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='${c1}'/><stop offset='100%' stop-color='${c2}'/></linearGradient><radialGradient id='r' cx='50%' cy='40%' r='55%'><stop offset='0%' stop-color='${accent}' stop-opacity='0.48'/><stop offset='100%' stop-color='${c1}' stop-opacity='0'/></radialGradient></defs><rect width='200' height='200' rx='46' fill='url(#g)'/><circle cx='100' cy='92' r='84' fill='url(#r)'/>${innerSvg}</svg>`;
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}

export const AVATAR_BGS = [
  { id: 'cosmic', label: 'Kosmik Binafsha', gradient: 'linear-gradient(145deg, #6b54b7, #261c4a)' },
  { id: 'emerald', label: 'Zumrad Yashil', gradient: 'linear-gradient(145deg, #279b68, #0c3323)' },
  { id: 'sunset', label: 'Oltin Quyosh', gradient: 'linear-gradient(145deg, #e0533c, #521527)' },
  { id: 'ocean', label: 'Kiber Moviy', gradient: 'linear-gradient(145deg, #2193b0, #0b2b40)' },
  { id: 'gold', label: 'Qirollik Oltini', gradient: 'linear-gradient(145deg, #d49b27, #3d2908)' },
  { id: 'crimson', label: 'Qirmizi Olov', gradient: 'linear-gradient(145deg, #c92a49, #3b0a16)' },
  { id: 'neon', label: 'Neon Kiber', gradient: 'linear-gradient(145deg, #b5179e, #240b47)' },
  { id: 'midnight', label: 'Tungi Grafit', gradient: 'linear-gradient(145deg, #4b566b, #141821)' },
];

export const AVATAR_EMOJIS = [
  '🚀', '🧠', '🦁', '⚡', '🔥', '💎', '👑', '🦊', '🤖', '🪐', '🎯', '💻',
  '📚', '🧘', '🎨', '🦅', '🐺', '🌟', '🍀', '⚔️', '🛡️', '🧬', '🔮', '🎧',
  '☕', '🏆', '🌙', '☀️', '🌊', '🏔️', '🐉', '🦄', '🕶️', '🎩', '💡', '🧿',
];

export const AVATAR_PRESETS = [
  {
    id: 'preset:cyber_ai',
    label: 'Kiber AI',
    src: makeSvgPreset('#140d30', '#482491', '#a58aff', '#65e8ae', "<polygon points='100,26 164,63 164,137 100,174 36,137 36,63' fill='none' stroke='#65e8ae' stroke-width='3.5'/><circle cx='100' cy='100' r='34' fill='#140d30' stroke='#a58aff' stroke-width='3.5'/><circle cx='88' cy='96' r='6' fill='#65e8ae'/><circle cx='112' cy='96' r='6' fill='#65e8ae'/><path d='M86 114 Q100 124 114 114' fill='none' stroke='#a58aff' stroke-width='3.5' stroke-linecap='round'/>"),
  },
  {
    id: 'preset:astronaut',
    label: 'Astronavt',
    src: makeSvgPreset('#0a192f', '#1a4a75', '#47d4ff', '#a8f0ff', "<circle cx='100' cy='102' r='54' fill='#e6f1ff' stroke='#47d4ff' stroke-width='4'/><rect x='64' y='74' width='72' height='46' rx='22' fill='#0d233a' stroke='#47d4ff' stroke-width='3'/><ellipse cx='86' cy='90' rx='10' ry='5' fill='#a8f0ff' fill-opacity='0.75' transform='rotate(-20 86 90)'/><circle cx='46' cy='50' r='4' fill='#a8f0ff'/><circle cx='158' cy='44' r='5' fill='#47d4ff'/>"),
  },
  {
    id: 'preset:phoenix',
    label: 'Olovli Feniks',
    src: makeSvgPreset('#2b0c18', '#8c233e', '#ff8a5b', '#ffd86b', "<path d='M100 32 C134 62 156 96 128 144 C116 162 84 162 72 144 C44 96 66 62 100 32 Z' fill='none' stroke='#ffd86b' stroke-width='4'/><path d='M100 54 C122 76 132 104 100 148 C68 104 78 76 100 54 Z' fill='#ff8a5b' fill-opacity='0.75'/><circle cx='100' cy='92' r='12' fill='#ffd86b'/>"),
  },
  {
    id: 'preset:crystal',
    label: 'Zumrad Kristall',
    src: makeSvgPreset('#072117', '#176644', '#58e39f', '#b8ffda', "<polygon points='100,24 152,78 132,164 68,164 48,78' fill='#104730' fill-opacity='0.75' stroke='#58e39f' stroke-width='3.5'/><polyline points='48,78 100,98 152,78' fill='none' stroke='#b8ffda' stroke-width='2.5'/><line x1='100' y1='24' x2='100' y2='164' stroke='#b8ffda' stroke-width='2.5'/>"),
  },
  {
    id: 'preset:crown',
    label: 'Qirollik Toji',
    src: makeSvgPreset('#241906', '#785410', '#ffd166', '#fff3b8', "<path d='M44 138 L58 72 L86 102 L100 58 L114 102 L142 72 L156 138 Z' fill='#ffd166' fill-opacity='0.85' stroke='#fff3b8' stroke-width='3.5' stroke-linejoin='round'/><circle cx='58' cy='62' r='6' fill='#fff3b8'/><circle cx='100' cy='48' r='7' fill='#fff3b8'/><circle cx='142' cy='62' r='6' fill='#fff3b8'/>"),
  },
  {
    id: 'preset:quantum',
    label: 'Kvant Galaktika',
    src: makeSvgPreset('#130a2b', '#4d1e8c', '#f72585', '#4cc9f0', "<ellipse cx='100' cy='100' rx='68' ry='26' fill='none' stroke='#4cc9f0' stroke-width='3' transform='rotate(30 100 100)'/><ellipse cx='100' cy='100' rx='68' ry='26' fill='none' stroke='#f72585' stroke-width='3' transform='rotate(-30 100 100)'/><ellipse cx='100' cy='100' rx='68' ry='26' fill='none' stroke='#b8a4ff' stroke-width='3' transform='rotate(90 100 100)'/><circle cx='100' cy='100' r='16' fill='#4cc9f0'/>"),
  },
  {
    id: 'preset:samurai',
    label: 'Kiber Qalqon',
    src: makeSvgPreset('#1f0812', '#6e132c', '#ff4d6d', '#ffb3c1', "<path d='M100 28 L160 54 V104 C160 142 134 166 100 178 C66 166 40 142 40 104 V54 Z' fill='#2b0b17' fill-opacity='0.8' stroke='#ff4d6d' stroke-width='4'/><path d='M70 96 L92 118 L134 76' fill='none' stroke='#ffb3c1' stroke-width='6' stroke-linecap='round' stroke-linejoin='round'/>"),
  },
  {
    id: 'preset:compass',
    label: 'Yulduzli Kompas',
    src: makeSvgPreset('#0b1528', '#1d3f6e', '#64b5f6', '#bbdefb', "<circle cx='100' cy='100' r='64' fill='none' stroke='#64b5f6' stroke-width='3' stroke-dasharray='8 6'/><polygon points='100,32 116,84 168,100 116,116 100,168 84,116 32,100 84,84' fill='#64b5f6' fill-opacity='0.8' stroke='#bbdefb' stroke-width='2.5'/><circle cx='100' cy='100' r='10' fill='#0b1528' stroke='#bbdefb' stroke-width='3'/>"),
  },
  {
    id: 'preset:zen',
    label: 'Zen Harmoniya',
    src: makeSvgPreset('#0d1f22', '#1f545c', '#68d9cd', '#c2f7f0', "<circle cx='100' cy='100' r='58' fill='none' stroke='#c2f7f0' stroke-width='3.5'/><path d='M44 112 Q72 88 100 112 T156 112' fill='none' stroke='#68d9cd' stroke-width='5' stroke-linecap='round'/><path d='M54 132 Q78 112 100 132 T146 132' fill='none' stroke='#c2f7f0' stroke-width='4' stroke-linecap='round'/><circle cx='100' cy='72' r='14' fill='#ffd166'/>"),
  },
  {
    id: 'preset:rocket',
    label: 'Yulduzli Parvoz',
    src: makeSvgPreset('#14112e', '#372c78', '#9d84ff', '#65e8ae', "<path d='M100 34 C124 62 128 98 124 134 L76 134 C72 98 76 62 100 34 Z' fill='#f3f0ff' stroke='#9d84ff' stroke-width='3.5'/><polygon points='76,112 52,142 76,134' fill='#ff6b8b'/><polygon points='124,112 148,142 124,134' fill='#ff6b8b'/><circle cx='100' cy='86' r='14' fill='#372c78' stroke='#65e8ae' stroke-width='3.5'/><path d='M86 138 L100 168 L114 138 Z' fill='#ffd166'/>"),
  },
  {
    id: 'preset:alchemist',
    label: 'Muqaddas Geometriya',
    src: makeSvgPreset('#1d1128', '#522873', '#d08bff', '#ffd166', "<polygon points='100,32 162,142 38,142' fill='none' stroke='#ffd166' stroke-width='3.5'/><polygon points='100,168 162,58 38,58' fill='none' stroke='#d08bff' stroke-width='3.5'/><circle cx='100' cy='100' r='32' fill='none' stroke='#ffffff' stroke-width='2.5'/>"),
  },
  {
    id: 'preset:minimal',
    label: 'Neon Impuls',
    src: makeSvgPreset('#0e111a', '#252d42', '#79aaff', '#68d9cd', "<polyline points='26,104 64,104 82,58 104,146 124,84 138,104 174,104' fill='none' stroke='#68d9cd' stroke-width='5.5' stroke-linecap='round' stroke-linejoin='round'/><circle cx='100' cy='100' r='70' fill='none' stroke='#79aaff' stroke-width='2.5' stroke-opacity='0.5'/>"),
  },
];

export function resolveAvatarImage(user) {
  if (!user) return '';
  const type = user.avatarType || 'initial';
  const val = user.avatarValue || '';
  if ((type === 'image' || type === 'generated') && val.startsWith('data:image/')) {
    return val;
  }
  if (type === 'preset' || val.startsWith('preset:')) {
    const found = AVATAR_PRESETS.find(p => p.id === val);
    return found ? found.src : AVATAR_PRESETS[0].src;
  }
  return '';
}

export function UserAvatar({ user, size = 'md', className = '', onClick, ...props }) {
  const safeUser = user || { name: 'U', avatarType: 'initial', avatarValue: '', avatarBg: 'cosmic' };
  const bgObj = AVATAR_BGS.find(b => b.id === safeUser.avatarBg) || AVATAR_BGS[0];
  const imgSrc = resolveAvatarImage(safeUser);
  const isEmoji = safeUser.avatarType === 'emoji' && safeUser.avatarValue;
  const tag = onClick ? 'button' : 'div';

  const content = imgSrc
    ? h('img', { className: 'avatar-media', src: imgSrc, alt: safeUser.name || 'Avatar' })
    : isEmoji
      ? h('span', { className: 'avatar-emoji' }, safeUser.avatarValue)
      : (safeUser.name || 'U').slice(0, 1).toUpperCase();

  return h(
    tag,
    {
      ...(onClick ? { type: 'button', onClick } : {}),
      className: `avatar avatar-${size} ${imgSrc ? 'has-image' : ''} ${className}`.trim(),
      style: imgSrc ? undefined : { background: bgObj.gradient },
      ...props,
    },
    content
  );
}

export function Icon({ name, size = 19 }) {
  return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.65, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true' }, h('path', { d: icons[name] || icons.spark }));
}

export function Button({ children, icon, kind = 'primary', className = '', ...props }) {
  return h('button', { type: 'button', className: `button ${kind} ${className}`, ...props }, icon && h(Icon, { name: icon, size: 17 }), children);
}

export function Panel({ title, aside, children, className = '' }) {
  return h('section', { className: 'panel ' + className }, title && h('div', { className: 'panel-head' }, h('h2', null, title), aside), children);
}

export function Empty({ title, detail, icon = 'spark' }) {
  return h('div', { className: 'empty' }, h('div', { className: 'empty-icon' }, h(Icon, { name: icon, size: 22 })), h('strong', null, title), h('p', null, detail));
}

export function Field({ label, children, wide }) {
  return h('label', { className: 'field ' + (wide ? 'wide' : '') }, h('span', null, label), children);
}

export function LifeAiMark({ size = 38, className = '' }) {
  return h('svg', {
    className: ('la-mark-svg ' + className).trim(),
    width: size,
    height: Math.round(size * 0.82),
    viewBox: '0 0 220 180',
    fill: 'none',
    'aria-hidden': 'true',
  },
    h('defs', null,
      h('linearGradient', { id: 'la-b', x1: '12%', y1: '95%', x2: '88%', y2: '5%' },
        h('stop', { offset: '0%', stopColor: '#00d8ff' }),
        h('stop', { offset: '50%', stopColor: '#0072ff' }),
        h('stop', { offset: '100%', stopColor: '#1b46f2' })
      ),
      h('linearGradient', { id: 'la-f', x1: '0%', y1: '50%', x2: '100%', y2: '50%' },
        h('stop', { offset: '0%', stopColor: '#0a2499' }),
        h('stop', { offset: '50%', stopColor: '#2f27d8' }),
        h('stop', { offset: '100%', stopColor: '#5c26ed' })
      ),
      h('linearGradient', { id: 'la-pl', x1: '25%', y1: '0%', x2: '75%', y2: '100%' },
        h('stop', { offset: '0%', stopColor: '#8b46ff' }),
        h('stop', { offset: '100%', stopColor: '#4e23d6' })
      ),
      h('linearGradient', { id: 'la-pr', x1: '15%', y1: '0%', x2: '90%', y2: '100%' },
        h('stop', { offset: '0%', stopColor: '#4714be' }),
        h('stop', { offset: '55%', stopColor: '#7422ee' }),
        h('stop', { offset: '100%', stopColor: '#a833ff' })
      ),
      h('linearGradient', { id: 'la-sp', x1: '0%', y1: '100%', x2: '100%', y2: '0%' },
        h('stop', { offset: '0%', stopColor: '#3f37e6' }),
        h('stop', { offset: '100%', stopColor: '#9e47ff' })
      )
    ),
    h('g', { transform: 'translate(0, 6)' },
      h('path', { d: 'M 65 30 H 92 L 58 128 C 53 142 44 152 31 152 C 16 152 10 138 15 120 L 40 48 C 45 36 53 30 65 30 Z', fill: 'url(#la-b)' }),
      h('path', { d: 'M 80 116 L 114 50 C 122 36 140 35 151 48 L 118 116 Z', fill: 'url(#la-pl)' }),
      h('path', { d: 'M 31 152 H 100 C 110 152 117 146 122 136 L 134 114 H 56 L 49 135 C 45 145 39 152 31 152 Z', fill: 'url(#la-f)' }),
      h('path', { d: 'M 151 48 C 155 53 159 59 162 66 L 200 152 H 162 L 145 116 H 118 Z', fill: 'url(#la-pr)' }),
      h('path', {
        d: 'M 22 112 H 94 L 100 105 L 108 126 L 119 78 L 129 115 L 136 108 L 143 112 L 180 112',
        fill: 'none',
        stroke: '#ffffff',
        strokeWidth: 4.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }),
      h('path', { d: 'M 174 12 Q 174 36 198 36 Q 174 36 174 60 Q 174 36 150 36 Q 174 36 174 12 Z', fill: 'url(#la-sp)' }),
      h('rect', { x: 184, y: 12, width: 7, height: 7, rx: 1.8, fill: '#7a42f5' }),
      h('rect', { x: 193, y: 4, width: 7, height: 7, rx: 1.8, fill: '#8f54ff' }),
      h('rect', { x: 196, y: 15, width: 7, height: 7, rx: 1.8, fill: '#b47cff' })
    )
  );
}

export function Logo() {
  return h('div', { className: 'logo' },
    h('div', { className: 'logo-mark la-brand-icon' }, h(LifeAiMark, { size: 42 })),
    h('div', { className: 'la-wordmark' },
      h('b', null, 'LIFE ', h('span', { className: 'la-ai-gradient' }, 'ΛI')),
      h('small', null, 'PERSONAL INTELLIGENCE')
    )
  );
}
