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
};

const h = React.createElement;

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

export function Logo() {
  return h('div', { className: 'logo' }, h('div', { className: 'logo-mark' }, h(Icon, { name: 'spark', size: 18 })), h('div', null, h('b', null, 'LIFE ', h('span', null, 'AI')), h('small', null, 'PERSONAL INTELLIGENCE')));
}
