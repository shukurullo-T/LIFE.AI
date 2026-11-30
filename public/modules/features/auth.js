import { api } from '../services/api.js';
import { Icon, Field } from '../components/ui.js';

const { createElement: h, useState, useRef } = React;

function BrandMark() {
  return h('svg', {
    className: 'tg-logo-svg',
    width: 54,
    height: 36,
    viewBox: '0 0 54 36',
    fill: 'none',
    'aria-hidden': 'true',
  },
    h('path', { d: 'M3 4h5.5v28H3V4z', fill: 'currentColor' }),
    h('path', { d: 'M3 4c4.5 0 7.5 2.6 7.5 6.5H3V4z', fill: 'currentColor' }),
    h('rect', { x: 13, y: 3, width: 17, height: 30, rx: 8.5, fill: 'currentColor' }),
    h('circle', { cx: 21.5, cy: 13.5, r: 4.3, fill: '#111211' }),
    h('circle', { cx: 21.5, cy: 23, r: 4.3, fill: '#111211' }),
    h('path', { d: 'M18 17.5h12v1.6H18z', fill: '#111211' }),
    h('rect', { x: 34, y: 3, width: 17, height: 30, rx: 8.5, fill: 'currentColor' }),
    h('circle', { cx: 42.5, cy: 13.5, r: 4.3, fill: '#111211' }),
    h('circle', { cx: 42.5, cy: 23, r: 4.3, fill: '#111211' }),
    h('path', { d: 'M42.5 17.2h8.5v2.2h-8.5z', fill: '#111211' })
  );
}

function DiagonalArrow({ active }) {
  return h('svg', {
    className: 'tg-puck-arrow ' + (active ? 'is-active' : ''),
    width: 56,
    height: 56,
    viewBox: '0 0 56 56',
    fill: 'none',
    'aria-hidden': 'true',
  },
    h('path', {
      d: 'M18 38L38 18M21 18H38V35',
      stroke: 'currentColor',
      strokeWidth: 2.6,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    })
  );
}

export function Auth({ onAuth }) {
  const [mode, setMode] = useState('register');
  const [active, setActive] = useState(false);
  const [showFeatures, setShowFeatures] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [tilt, setTilt] = useState({ rx: 14, ry: -16, gx: 35, gy: 28 });
  const stageRef = useRef(null);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const form = new FormData(event.currentTarget);
    try {
      const result = await api('/api/auth/' + mode, { method: 'POST', body: Object.fromEntries(form) });
      onAuth(result.user);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  function openAuthMode(targetMode) {
    setMode(targetMode);
    setActive(true);
    setShowFeatures(false);
    setShowPassword(false);
    setError('');
  }

  function toggleSwitch() {
    setActive(prev => {
      const next = !prev;
      if (next) setShowFeatures(false);
      return next;
    });
    setError('');
  }

  function handleStageMove(event) {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Math.round((10 - ny * 24) * 10) / 10,
      ry: Math.round((-12 + nx * 26) * 10) / 10,
      gx: Math.round(50 + nx * 55),
      gy: Math.round(45 + ny * 55),
    });
  }

  function resetStageTilt() {
    setTilt({ rx: 14, ry: -16, gx: 35, gy: 28 });
  }

  const featuresList = [
    ['Kundalik & Tahlil', 'Kunlik o‘qish, ish, sport, uyqu va kayfiyat qaydlari hamda davriy hisobotlar.'],
    ['Maqsad & Vazifalar', 'Maqsadlar foizi, kunlik vazifalar va interaktiv kalendar boshqaruvi.'],
    ['AI Agent & Ovoz', 'Shaxsiy xotiraga ega o‘zbekcha AI suhbatdosh hamda ovozli yordamchi.'],
  ];

  return h('main', { className: 'tg-auth-shell' },
    h('div', { className: 'tg-frame' },
      h('header', { className: 'tg-header' },
        h('button', {
          type: 'button',
          className: 'tg-brand',
          onClick: () => { setActive(false); setShowFeatures(false); },
          'aria-label': 'LIFE AI bosh oynasi',
        },
          h(BrandMark),
          h('span', { className: 'tg-brand-divider', 'aria-hidden': 'true' }),
          h('span', { className: 'tg-brand-text' },
            h('strong', null, 'LIFE AI', h('sup', null, '®')),
            h('small', null, 'shaxsiy makon')
          )
        ),

        h('nav', { className: 'tg-nav', 'aria-label': 'Kirish navigatsiyasi' },
          h('button', {
            type: 'button',
            className: 'tg-nav-pill ' + (showFeatures ? 'is-selected' : ''),
            onClick: () => setShowFeatures(v => !v),
          },
            'IMKONIYATLAR',
            h('span', { className: 'tg-chevron ' + (showFeatures ? 'up' : '') }, '⌄')
          ),
          h('button', {
            type: 'button',
            className: 'tg-nav-pill ' + (active && mode === 'register' ? 'is-selected' : ''),
            onClick: () => openAuthMode('register'),
          }, 'RO‘YXATDAN O‘TISH'),
          h('button', {
            type: 'button',
            className: 'tg-nav-pill ' + (active && mode === 'login' ? 'is-selected' : ''),
            onClick: () => openAuthMode('login'),
          }, 'KIRISH'),
          h('button', {
            type: 'button',
            className: 'tg-nav-cta',
            onClick: () => (active ? setActive(false) : openAuthMode(mode)),
          },
            h('span', { className: 'tg-cta-circle', 'aria-hidden': 'true' }, '→'),
            h('span', null, active ? 'Yopish' : 'Boshlash')
          )
        )
      ),

      h('section', { className: 'tg-main' },
        h('div', { className: 'tg-left' },
          h('div', {
            ref: stageRef,
            className: 'tg-3d-stage',
            onMouseMove: handleStageMove,
            onMouseLeave: resetStageTilt,
            style: {
              '--rx': `${tilt.rx}deg`,
              '--ry': `${tilt.ry}deg`,
              '--gx': `${tilt.gx}%`,
              '--gy': `${tilt.gy}%`,
            },
          },
            h('button', {
              type: 'button',
              role: 'switch',
              'aria-checked': active,
              'aria-label': active ? 'LIFE AI kirish oynasini yopish' : 'LIFE AI tizimini faollashtirish',
              className: 'tg-switch-3d ' + (active ? 'is-on' : 'is-off'),
              onClick: toggleSwitch,
            },
              h('span', { className: 'tg-switch-floor-shadow', 'aria-hidden': 'true' }),
              h('span', { className: 'tg-capsule-extrusion layer-1', 'aria-hidden': 'true' }),
              h('span', { className: 'tg-capsule-extrusion layer-2', 'aria-hidden': 'true' }),
              h('span', { className: 'tg-capsule-extrusion layer-3', 'aria-hidden': 'true' }),
              h('span', { className: 'tg-capsule-extrusion layer-4', 'aria-hidden': 'true' }),
              h('span', { className: 'tg-capsule-body' },
                h('span', { className: 'tg-capsule-track' },
                  h('span', { className: 'tg-capsule-glare', 'aria-hidden': 'true' }),
                  h('span', { className: 'tg-track-marker marker-top', 'aria-hidden': 'true' }, 'ON'),
                  h('span', { className: 'tg-track-marker marker-bottom', 'aria-hidden': 'true' }, 'AI'),
                  h('span', { className: 'tg-puck-3d' },
                    h('span', { className: 'tg-puck-cast-shadow', 'aria-hidden': 'true' }),
                    h('span', { className: 'tg-puck-extrusion p-layer-1', 'aria-hidden': 'true' }),
                    h('span', { className: 'tg-puck-extrusion p-layer-2', 'aria-hidden': 'true' }),
                    h('span', { className: 'tg-puck-extrusion p-layer-3', 'aria-hidden': 'true' }),
                    h('span', { className: 'tg-puck-top' },
                      h(DiagonalArrow, { active })
                    )
                  )
                )
              )
            )
          ),
          h('div', { className: 'tg-3d-hint' },
            h('span', { className: 'tg-hint-dot ' + (active ? 'on' : '') }),
            h('span', null, active ? 'Tizim faollashtirildi — ma’lumotlaringizni kiriting' : '3D tugmani bosing yoki sichqonchani harakatlantiring')
          )
        ),

        h('div', { className: 'tg-center-line', 'aria-hidden': 'true' }),

        h('div', { className: 'tg-right' },
          h('div', { className: 'tg-hero-top' },
            h('p', { className: 'tg-eyebrow' }, 'Shaxsiy rivojlanish, kundalik, sun’iy intellekt'),
            h('h1', { className: 'tg-serif-title' },
              h('span', null, 'Hayotingizni'),
              h('span', null, 'bugundan'),
              h('span', null, 'faollashtiring')
            )
          ),

          showFeatures && h('div', { className: 'tg-features-box' },
            h('div', { className: 'tg-features-grid' },
              featuresList.map(([title, desc]) =>
                h('div', { key: title, className: 'tg-feature-card' },
                  h('strong', null, title),
                  h('p', null, desc)
                )
              )
            ),
            h('button', {
              type: 'button',
              className: 'tg-inline-trigger',
              onClick: () => openAuthMode('register'),
            },
              h('span', { className: 'tg-cta-circle', 'aria-hidden': 'true' }, '↗'),
              'Akkaunt yaratish va boshlash'
            )
          ),

          !active && !showFeatures && h('div', { className: 'tg-hero-actions' },
            h('button', {
              type: 'button',
              className: 'tg-inline-trigger',
              onClick: () => openAuthMode('register'),
            },
              h('span', { className: 'tg-cta-circle', 'aria-hidden': 'true' }, '↗'),
              'Shaxsiy makonni faollashtirish'
            ),
            h('button', {
              type: 'button',
              className: 'tg-ghost-trigger',
              onClick: () => openAuthMode('login'),
            }, 'Mavjud akkauntga kirish →')
          ),

          active && h('div', { className: 'tg-auth-panel' },
            h('div', { className: 'tg-auth-tabs' },
              h('button', {
                type: 'button',
                className: 'tg-auth-tab ' + (mode === 'register' ? 'active' : ''),
                onClick: () => openAuthMode('register'),
              }, 'Yangi akkaunt'),
              h('button', {
                type: 'button',
                className: 'tg-auth-tab ' + (mode === 'login' ? 'active' : ''),
                onClick: () => openAuthMode('login'),
              }, 'Kirish')
            ),
            h('form', { onSubmit: submit, className: 'tg-auth-form' },
              mode === 'register' && h(Field, { label: 'Ismingiz' },
                h('input', {
                  name: 'name',
                  placeholder: 'Masalan, Shukurullo',
                  required: true,
                  maxLength: 80,
                  autoComplete: 'name',
                })
              ),
              h(Field, { label: 'Email manzil' },
                h('input', {
                  name: 'email',
                  type: 'email',
                  placeholder: 'siz@email.com',
                  required: true,
                  autoComplete: 'email',
                })
              ),
              h(Field, { label: 'Parol' },
                h('div', { className: 'password-input-wrap' },
                  h('input', {
                    id: 'life-ai-password',
                    name: 'password',
                    type: showPassword ? 'text' : 'password',
                    placeholder: 'Kamida 8 ta belgi',
                    required: true,
                    minLength: 8,
                    autoComplete: mode === 'register' ? 'new-password' : 'current-password',
                  }),
                  h('button', {
                    type: 'button',
                    className: 'password-visibility',
                    onClick: () => setShowPassword(value => !value),
                    'aria-label': showPassword ? 'Parolni yashirish' : 'Parolni ko‘rsatish',
                    'aria-controls': 'life-ai-password',
                    'aria-pressed': showPassword,
                  }, h(Icon, { name: showPassword ? 'eyeOff' : 'eye', size: 18 }))
                )
              ),
              error && h('div', { className: 'error', role: 'alert', 'aria-live': 'polite' }, error),
              h('div', { className: 'tg-form-footer' },
                h('button', {
                  type: 'submit',
                  className: 'tg-submit-btn',
                  disabled: busy,
                },
                  h('span', { className: 'tg-cta-circle', 'aria-hidden': 'true' }, '→'),
                  h('span', null, busy ? 'Kuting...' : mode === 'register' ? 'Akkaunt yaratish' : 'Tizimga kirish')
                ),
                h('button', {
                  type: 'button',
                  className: 'tg-switch-mode-link',
                  onClick: () => openAuthMode(mode === 'register' ? 'login' : 'register'),
                }, mode === 'register' ? 'Akkauntingiz bormi? Kirish' : 'Yangi akkaunt ochish')
              )
            )
          ),

          h('div', { className: 'tg-bottom-cols' },
            h('p', { className: 'tg-col-primary' },
              'Biz sizga kunlik odatlarni shakllantirish, maqsadlarni kuzatish va kelajak rejalaringizni aniq chizishda hamrohlik qilamiz.'
            ),
            h('p', { className: 'tg-col-secondary' },
              '100% shaxsiy intellektual makon: kundalik qaydlar, vazifalar, ovozli muloqot, xotira va AI tahlil.'
            )
          )
        )
      )
    )
  );
}

