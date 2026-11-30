import { api } from '../services/api.js';
import { Icon, Logo, Field } from '../components/ui.js';

const { createElement: h, useState } = React;

export function Auth({ onAuth }) {
  const [mode, setMode] = useState('register');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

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

  function changeMode() {
    setMode(mode === 'register' ? 'login' : 'register');
    setShowPassword(false);
    setError('');
  }

  return h('main', { className: 'auth-shell' },
    h('div', { className: 'auth-left' }, h(Logo), h('div', { className: 'auth-copy' }, h('div', { className: 'eyebrow' }, h('span', { className: 'dot' }), ' SIZNING SHAXSIY MAKONINGIZ'), h('h1', null, 'Yaxshiroq kunlar', h('br'), h('span', null, 'shu yerdan boshlanadi.')), h('p', null, 'Fikrlaringizni yozing, maqsadlaringizni kuzating va har kuni o‘zingizga bir qadam yaqinlashing.'), h('div', { className: 'auth-orb' }, h('div', { className: 'orb-ring ring-a' }), h('div', { className: 'orb-ring ring-b' }), h('div', { className: 'orb-core' }, h(Icon, { name: 'spark', size: 42 }))), h('div', { className: 'auth-foot' }, 'O‘ZINGIZ UCHUN VAQT AJRATING  ·  LIFE AI'))),
    h('div', { className: 'auth-right' }, h('div', { className: 'auth-card' }, h('div', { className: 'mobile-logo' }, h(Logo)), h('div', { className: 'eyebrow' }, 'XUSH KELIBSIZ'), h('h2', null, mode === 'register' ? 'Yangi sahifa ochamiz' : 'Qaytganingizdan xursandmiz'), h('p', { className: 'muted' }, mode === 'register' ? 'Shaxsiy makoningizni yaratish uchun ro‘yxatdan o‘ting.' : 'Davom etish uchun akkauntingizga kiring.'),
      h('form', { onSubmit: submit, className: 'form-stack' },
        mode === 'register' && h(Field, { label: 'Ismingiz' }, h('input', { name: 'name', placeholder: 'Masalan, Shukurullo', required: true, maxLength: 80, autoComplete: 'name' })),
        h(Field, { label: 'Email manzil' }, h('input', { name: 'email', type: 'email', placeholder: 'siz@email.com', required: true, autoComplete: 'email' })),
        h(Field, { label: 'Parol' }, h('div', { className: 'password-input-wrap' }, h('input', { id: 'life-ai-password', name: 'password', type: showPassword ? 'text' : 'password', placeholder: 'Kamida 8 ta belgi', required: true, minLength: 8, autoComplete: mode === 'register' ? 'new-password' : 'current-password' }), h('button', { type: 'button', className: 'password-visibility', onClick: () => setShowPassword(value => !value), 'aria-label': showPassword ? 'Parolni yashirish' : 'Parolni ko‘rsatish', 'aria-controls': 'life-ai-password', 'aria-pressed': showPassword }, h(Icon, { name: showPassword ? 'eyeOff' : 'eye', size: 18 })))),
        error && h('div', { className: 'error', role: 'alert', 'aria-live': 'polite' }, error),
        h('button', { type: 'submit', className: 'button primary auth-submit', disabled: busy }, busy ? 'Kuting...' : mode === 'register' ? 'Akkaunt yaratish' : 'Kirish')),
      h('p', { className: 'auth-switch' }, mode === 'register' ? 'Akkauntingiz bormi? ' : 'Akkauntingiz yo‘qmi? ', h('button', { type: 'button', className: 'text-button', onClick: changeMode }, mode === 'register' ? 'Kirish' : 'Ro‘yxatdan o‘tish')),
      h('div', { className: 'privacy-note' }, h(Icon, { name: 'memory', size: 16 }), ' Ma’lumotlar LIFE AI serverida saqlanadi; bepul hostingda doimiy saqlanish kafolati yo‘q.'))));
}
