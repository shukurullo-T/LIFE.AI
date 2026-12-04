import { api } from './modules/services/api.js';
import { Auth } from './modules/features/auth.js';
import { Icon, Button, Panel, Empty, Field, Logo, LifeAiMark, UserAvatar, AVATAR_BGS, AVATAR_EMOJIS, AVATAR_PRESETS } from './modules/components/ui.js';
import { today, months, weekdays, dateLabel, displayHours } from './modules/shared/dates.js';
import { nav, railPrimaryNav, plansFlyoutNav, railBottomNav } from './modules/shared/navigation.js';
import { createViews } from './modules/features/views.js';
import { createMentorView } from './modules/features/mentor.js';
import { createDisciplineView } from './modules/features/discipline.js';

const { createElement: h, useState, useEffect, useRef } = React;

function App() {
  const [user, setUser] = useState(null),
    [loaded, setLoaded] = useState(false),
    [records, setRecords] = useState([]),
    [page, setPage] = useState('home'),
    [toast, setToast] = useState(''),
    [mobile, setMobile] = useState(false),
    [plansOpen, setPlansOpen] = useState(false),
    [editing, setEditing] = useState(null),
    [busy, setBusy] = useState(false),
    [chatError, setChatError] = useState(''),
    [aiConfigured, setAiConfigured] = useState(false),
    [aiProvider, setAiProvider] = useState({ provider: 'gemini', label: 'Google Gemini 2.5 Pro', model: 'gemini-2.5-pro' }),
    [aiConsent, setAiConsent] = useState(localStorage.getItem('life-ai-consent') !== 'false'),
    [theme, setTheme] = useState(localStorage.getItem('life-theme') || 'dark'),
    [period, setPeriod] = useState('week'),
    [selectedDay, setSelectedDay] = useState(today()),
    [chatText, setChatText] = useState(''),
    [liveReply, setLiveReply] = useState(''),
    [voices, setVoices] = useState([]),
    [voiceURI, setVoiceURI] = useState(''),
    [ttsConfig, setTtsConfig] = useState({
      provider: 'voicelab',
      voice: 'voice_fa56cecf-9b0b-45ba-9ec3-494efb5b301f',
      selectedId: 'voicelab:voice_fa56cecf-9b0b-45ba-9ec3-494efb5b301f',
      muxlisaConfigured: true,
      voicelabConfigured: true,
      voices: [
        { id: 'voicelab:voice_fa56cecf-9b0b-45ba-9ec3-494efb5b301f', provider: 'voicelab', voice: 'voice_fa56cecf-9b0b-45ba-9ec3-494efb5b301f', label: 'VoiceLab.uz — Javohir (Erkak)' },
        { id: 'voicelab:voice_01J9NEUTRAL0000000000000001', provider: 'voicelab', voice: 'voice_01J9NEUTRAL0000000000000001', label: 'VoiceLab.uz — Gulnoza (Ayol)' },
        { id: 'muxlisa:0', provider: 'muxlisa', voice: '0', label: 'Muxlisa AI — Ayol ovozi (O‘zbekcha Pro)' },
        { id: 'muxlisa:1', provider: 'muxlisa', voice: '1', label: 'Muxlisa AI — Erkak ovozi (O‘zbekcha Pro)' },
      ],
    }),
    [autoGreet, setAutoGreet] = useState(localStorage.getItem('life-auto-greet') !== 'false'),
    [autoSpeakChat, setAutoSpeakChat] = useState(localStorage.getItem('life-auto-speak-chat') === 'true'),
    [speaking, setSpeaking] = useState(false),
    [transcribing, setTranscribing] = useState(false),
    [recording, setRecording] = useState(false),
    [audioURL, setAudioURL] = useState(''),
    [audioBlob, setAudioBlob] = useState(null),
    [listening, setListening] = useState(false),
    [profileRank, setProfileRank] = useState(null),
    [avatarStudio, setAvatarStudio] = useState({
      tab: 'emoji',
      genStyle: 'cosmic',
      genSeed: '',
      genSymbol: '🚀',
      engineName: 'Python 3 + C++17 + Node.js',
      generating: false,
    }),
    [discipline, setDiscipline] = useState(null),
    [mentorTab, setMentorTab] = useState('subjects'),
    [disciplineTab, setDisciplineTab] = useState('screentime'),
    [syncToken, setSyncToken] = useState(''),
    [activeQuiz, setActiveQuiz] = useState(null),
    [quizAnswers, setQuizAnswers] = useState({}),
    [quizResult, setQuizResult] = useState(null),
    [focusRemainingSec, setFocusRemainingSec] = useState(0),
    [notifPermission, setNotifPermission] = useState(typeof Notification !== 'undefined' ? Notification.permission : 'default');

  const recorder = useRef(null),
    stream = useRef(null),
    recognition = useRef(null),
    plansRef = useRef(null),
    ttsAudioRef = useRef(null);

  async function reload() {
    const data = await api('/api/bootstrap');
    setUser(data.user);
    setRecords(data.records);
    setAiConfigured(data.aiConfigured);
    if (data.aiProvider) setAiProvider(data.aiProvider);
    if (data.ttsConfig) setTtsConfig(data.ttsConfig);
    if (data.profileRank) setProfileRank(data.profileRank);
    if (data.discipline) setDiscipline(data.discipline);
  }

  useEffect(() => {
    const active = discipline?.focus?.activeSession;
    if (!active) {
      setFocusRemainingSec(0);
      return;
    }
    const calc = () => {
      const targetEnd = Date.parse(active.startedAt) + Number(active.durationMinutes || 25) * 60000;
      const rem = Math.max(0, Math.floor((targetEnd - Date.now()) / 1000));
      setFocusRemainingSec(rem);
    };
    calc();
    const id = setInterval(calc, 1000);
    return () => clearInterval(id);
  }, [discipline?.focus?.activeSession?.id]);

  function deliverPushNotifications(list) {
    if (!Array.isArray(list) || !list.length) return;
    const latest = list[0];
    notice(`🔔 ${latest.title}: ${latest.body}`);
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try {
        new Notification(`LIFE AI · ${latest.title}`, { body: latest.body });
      } catch {}
    }
  }

  async function requestNotifPermission() {
    if (typeof Notification === 'undefined') {
      notice('Bu brauzer Push bildirishnomalarni qo‘llamaydi.');
      return;
    }
    const res = await Notification.requestPermission();
    setNotifPermission(res);
    notice(res === 'granted' ? 'Brauzer Push ogohlantirishlari yoqildi!' : 'Push bildirishnomaga ruxsat berilmadi.');
  }

  async function startFocus({ durationMinutes, subjectName, blockedApps }) {
    try {
      const res = await api('/api/discipline/focus/start', {
        method: 'POST',
        body: { durationMinutes, subjectName, blockedApps },
      });
      setDiscipline(prev => (prev ? { ...prev, focus: res.focus } : prev));
      await reload();
      notice(`${durationMinutes} daqiqalik Fokus rejimi ishga tushdi!`);
    } catch (err) {
      notice(err.message);
    }
  }

  async function finishFocus(sessionId, status = 'completed', emergencyReason = '') {
    try {
      const res = await api('/api/discipline/focus/finish', {
        method: 'POST',
        body: { sessionId, status, emergencyReason },
      });
      setDiscipline(prev => (prev ? { ...prev, focus: res.focus, dailyReport: res.dailyReport } : prev));
      await reload();
      notice(status === 'completed' ? 'Fokus sessiyasi muvaffaqiyatli yakunlandi! Tanaffus qiling.' : 'Fokus rejimidan chiqildi.');
    } catch (err) {
      notice(err.message);
    }
  }

  useEffect(() => {
    if (!user) return;
    const id = setInterval(async () => {
      try {
        const res = await api('/api/discipline/notifications/check', { method: 'POST', body: {} });
        if (res.newlyTriggered?.length) deliverPushNotifications(res.newlyTriggered);
      } catch {}
    }, 120000);
    return () => clearInterval(id);
  }, [user?.id]);

  useEffect(() => {
    api('/api/auth/me')
      .then(x => (x.user ? reload() : null))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('life-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('life-ai-consent', aiConsent ? 'true' : 'false');
  }, [aiConsent]);

  useEffect(() => {
    localStorage.setItem('life-auto-greet', autoGreet ? 'true' : 'false');
  }, [autoGreet]);

  useEffect(() => {
    localStorage.setItem('life-auto-speak-chat', autoSpeakChat ? 'true' : 'false');
  }, [autoSpeakChat]);

  useEffect(() => {
    if (!user || !autoGreet) return;
    if (!ttsConfig?.voicelabConfigured && !ttsConfig?.muxlisaConfigured && !voiceURI) return;
    const greetKey = 'lifeai_greeted_' + user.id;
    if (sessionStorage.getItem(greetKey)) return;
    sessionStorage.setItem(greetKey, '1');
    const text = `Assalomu alaykum, ${user.name}! LIFE AIga xush kelibsiz!`;
    let cleanup = null;
    speak(text, {
      silentOnAutoplayBlock: true,
      onAutoplayBlocked: () => {
        const resume = () => {
          speak(text, { silentOnAutoplayBlock: true });
          window.removeEventListener('pointerdown', resume);
          window.removeEventListener('keydown', resume);
        };
        window.addEventListener('pointerdown', resume, { once: true });
        window.addEventListener('keydown', resume, { once: true });
        cleanup = () => {
          window.removeEventListener('pointerdown', resume);
          window.removeEventListener('keydown', resume);
        };
      },
    });
    return () => {
      if (cleanup) cleanup();
    };
  }, [user?.id, autoGreet, ttsConfig?.voicelabConfigured, ttsConfig?.muxlisaConfigured]);

  useEffect(() => {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
    if (!('speechSynthesis' in window)) return;
    const update = () => setVoices(speechSynthesis.getVoices());
    update();
    speechSynthesis.addEventListener('voiceschanged', update);
    return () => speechSynthesis.removeEventListener('voiceschanged', update);
  }, []);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (plansOpen && plansRef.current && !plansRef.current.contains(event.target)) {
        setPlansOpen(false);
      }
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setPlansOpen(false);
        setMobile(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [plansOpen]);

  useEffect(() => () => {
    if (stream.current) stream.current.getTracks().forEach(t => t.stop());
    if (recognition.current) recognition.current.stop();
  }, []);

  function notice(message) {
    setToast(message);
    setTimeout(() => setToast(''), 4000);
  }

  function stopMicrophone() {
    if (recorder.current?.state === 'recording') recorder.current.stop();
    if (stream.current) stream.current.getTracks().forEach(t => t.stop());
    stream.current = null;
    try {
      recognition.current?.stop();
    } catch {}
    setRecording(false);
    setListening(false);
  }

  function navigate(id) {
    if (id !== page) stopMicrophone();
    setPage(id);
    setEditing(null);
    setPlansOpen(false);
    setMobile(false);
  }

  const list = type => records.filter(r => r.type === type),
    journals = list('journal'),
    goals = list('goal'),
    tasks = list('task'),
    memories = list('memory'),
    messages = list('message').slice().reverse(),
    audios = list('audio');
  const done = tasks.filter(r => r.data.done).length,
    avg = goals.length ? Math.round(goals.reduce((s, r) => s + (Number(r.data.progress) || 0), 0) / goals.length) : 0;
  const todays = journals.filter(j => j.data.date === today()),
    studied = todays.reduce((s, j) => s + (Number(j.data.studyMinutes) || 0), 0);

  async function save(type, data, id) {
    try {
      await api('/api/records/' + type + (id ? '/' + id : ''), { method: id ? 'PUT' : 'POST', body: data });
      await reload();
      setEditing(null);
      notice('Saqlandi');
      return true;
    } catch (e) {
      notice(e.message);
      return false;
    }
  }

  async function remove(type, id) {
    if (!confirm('Ushbu yozuvni o‘chirmoqchimisiz?')) return;
    try {
      await api('/api/records/' + type + '/' + id, { method: 'DELETE', body: {} });
      await reload();
      notice('O‘chirildi');
    } catch (e) {
      notice(e.message);
    }
  }

  async function logout() {
    stopMicrophone();
    if (user?.id) sessionStorage.removeItem('lifeai_greeted_' + user.id);
    await api('/api/auth/logout', { method: 'POST', body: {} });
    setUser(null);
    setRecords([]);
    setPage('home');
  }

  async function sendChat(text = chatText) {
    if (!text.trim() || busy) return;
    setBusy(true);
    setChatError('');
    setChatText('');
    setLiveReply('');
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, consent: aiConsent }),
      });
      if (!response.ok) {
        let data = {};
        try {
          data = await response.json();
        } catch {}
        throw new Error(data.error || `So‘rov bajarilmadi (${response.status}).`);
      }
      const type = response.headers.get('content-type') || '';
      let result;
      if (type.includes('text/event-stream')) {
        const reader = response.body.getReader(),
          decoder = new TextDecoder();
        let buffer = '',
          liveText = '',
          completed = null;
        const consume = block => {
          const line = block.split(/\r?\n/).find(value => value.startsWith('data:'));
          if (!line) return;
          const event = JSON.parse(line.slice(5).trim());
          if (event.type === 'delta') {
            liveText += event.text || '';
            setLiveReply(liveText);
          } else if (event.type === 'reset') {
            liveText = '';
            setLiveReply('');
          } else if (event.type === 'complete') {
            completed = event;
          } else if (event.type === 'error') {
            throw new Error(event.error || 'AI javobida xatolik.');
          }
        };
        while (true) {
          const { value, done: streamDone } = await reader.read();
          buffer += decoder.decode(value || new Uint8Array(), { stream: !streamDone });
          const blocks = buffer.split(/\r?\n\r?\n/);
          buffer = blocks.pop() || '';
          for (const block of blocks) consume(block);
          if (streamDone) {
            if (buffer.trim()) consume(buffer);
            break;
          }
        }
        result = completed || { text: liveText, mode: 'ai' };
      } else {
        result = await response.json();
      }
      await reload();
      setLiveReply('');
      if (page === 'voice' || autoSpeakChat) speak(result.text);
    } catch (e) {
      const msg = e instanceof TypeError
        ? 'Backend serveriga ulanib bo‘lmadi. Renderda loyiha Web Service sifatida ishga tushganini tekshiring.'
        : e.message;
      setLiveReply('');
      setChatText(text);
      setChatError(msg);
      notice(msg);
    } finally {
      setBusy(false);
    }
  }

  async function speak(text, opts = {}) {
    if (!text) return;
    if (ttsAudioRef.current) {
      ttsAudioRef.current.pause();
      ttsAudioRef.current = null;
    }
    if ('speechSynthesis' in window) speechSynthesis.cancel();

    // If user chose a browser voice explicitly (starts with "browser:"), use Web Speech API
    if (voiceURI && voiceURI.startsWith('browser:')) {
      if (!('speechSynthesis' in window)) {
        if (!opts.silentOnAutoplayBlock) notice('Brauzeringiz ovozli o‘qishni qo‘llamaydi.');
        return;
      }
      const rawUri = voiceURI.slice(8);
      const u = new SpeechSynthesisUtterance(text);
      const v = voices.find(x => x.voiceURI === rawUri);
      if (v) u.voice = v;
      u.lang = v?.lang || 'uz-UZ';
      speechSynthesis.speak(u);
      return;
    }

    // Use LIFE AI Server Uzbek TTS (VoiceLab.uz / Muxlisa.uz)
    setSpeaking(true);
    try {
      const selectedId = ttsConfig?.selectedId || 'voicelab:voice_fa56cecf-9b0b-45ba-9ec3-494efb5b301f';
      const res = await api('/api/tts', { method: 'POST', body: { text, selectedId } });
      const player = new Audio(res.dataUri);
      ttsAudioRef.current = player;
      player.onended = () => setSpeaking(false);
      player.onerror = () => {
        setSpeaking(false);
        if (!opts.silentOnAutoplayBlock) notice('Ovozni ijro etib bo‘lmadi.');
      };
      try {
        await player.play();
      } catch (playErr) {
        setSpeaking(false);
        if (playErr?.name === 'NotAllowedError' && opts.silentOnAutoplayBlock) {
          if (typeof opts.onAutoplayBlocked === 'function') opts.onAutoplayBlocked();
          return;
        }
        throw playErr;
      }
    } catch (err) {
      setSpeaking(false);
      if (opts.silentOnAutoplayBlock) return;
      // Graceful fallback to browser speech synthesis if server TTS fails
      if ('speechSynthesis' in window) {
        const cleanTxt = String(text || '').replace(/[*_`#>]+/g, ' ');
        const u = new SpeechSynthesisUtterance(cleanTxt);
        const v = voices.find(x => x.lang.toLowerCase().startsWith('uz')) || voices[0];
        if (v) u.voice = v;
        u.lang = v?.lang || 'uz-UZ';
        speechSynthesis.speak(u);
      }
      notice(err?.message || 'Sof o‘zbekcha ovoz uchun «Ovoz sozlamalari»da VoiceLab.uz yoki Muxlisa.uz API kalitingizni kiriting.');
    }
  }

  function dictate() {
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Speech) {
      notice('Ovozdan matnga o‘tkazish bu brauzerda mavjud emas.');
      return;
    }
    if (listening) {
      recognition.current?.stop();
      return;
    }
    const r = new Speech();
    recognition.current = r;
    r.lang = 'uz-UZ';
    r.interimResults = false;
    r.onresult = e => setChatText(x => (x + ' ' + e.results[0][0].transcript).trim());
    r.onerror = () => {
      setListening(false);
      notice('Mikrofonga ruxsat yoki ovozni aniqlashni tekshiring.');
    };
    r.onend = () => setListening(false);
    try {
      r.start();
      setListening(true);
    } catch {
      notice('Mikrofonni ishga tushirib bo‘lmadi.');
    }
  }

  async function toggleRecord() {
    if (recording) {
      recorder.current?.stop();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      notice('Bu brauzerda ovoz yozish mavjud emas.');
      return;
    }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.current = s;
      const chunks = [],
        r = new MediaRecorder(s);
      recorder.current = r;
      r.ondataavailable = e => {
        if (e.data.size) chunks.push(e.data);
      };
      r.onstop = () => {
        s.getTracks().forEach(t => t.stop());
        stream.current = null;
        const b = new Blob(chunks, { type: r.mimeType || 'audio/webm' });
        setAudioBlob(b);
        setAudioURL(URL.createObjectURL(b));
        setRecording(false);
      };
      r.start();
      setRecording(true);
    } catch {
      notice('Mikrofonga ruxsat berilmadi.');
    }
  }

  async function transcribeRecordedAudio() {
    if (!audioBlob || transcribing) return;
    setTranscribing(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await api('/api/stt', { method: 'POST', body: { audio: reader.result } });
        if (res.text) {
          setChatText(x => (x + ' ' + res.text).trim());
          notice('Muxlisa AI ovozingizni o‘zbekcha matnga o‘girdi!');
        } else {
          notice('Matn aniqlanmadi, aniqroq gapirib qayta urinib ko‘ring.');
        }
      } catch (err) {
        notice(err.message);
      } finally {
        setTranscribing(false);
      }
    };
    reader.readAsDataURL(audioBlob);
  }

  async function saveAudio() {
    if (!audioBlob) return;
    if (audioBlob.size > 4 * 1024 * 1024) {
      notice('Yozuv 4 MB dan kichik bo‘lishi kerak.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      if (await save('audio', { data: reader.result, title: 'Ovozli yozuv ' + dateLabel(today()) })) {
        URL.revokeObjectURL(audioURL);
        setAudioURL('');
        setAudioBlob(null);
      }
    };
    reader.readAsDataURL(audioBlob);
  }

  async function playAudio(id) {
    try {
      const r = await api('/api/records/audio/' + id);
      new Audio(r.data.data).play().catch(() => notice('Ovozni eshittirib bo‘lmadi.'));
    } catch (e) {
      notice(e.message);
    }
  }

  if (!loaded) return h('div', { className: 'initial-loading' }, 'LIFE AI yuklanmoqda...');
  if (!user) return h(Auth, { onAuth: async u => { setUser(u); await reload(); } });

  const title = nav.find(x => x[0] === page)?.[1] || 'Bosh sahifa';
  const isPlanChild = ['goals', 'tasks', 'calendar'].includes(page);

  const topbar = h('header', { className: 'topbar' },
    h('div', { className: 'topbar-left' },
      h('button', {
        className: 'icon-button mobile-menu',
        onClick: () => setMobile(true),
        'aria-label': 'Menyuni ochish',
      }, h(Icon, { name: 'menu' })),
      h('div', { className: 'topbar-title-group' },
        h('div', { className: 'crumb' }, 'LIFE AI', h('span', null, '/'), isPlanChild ? 'Rejalar / ' + title : title),
        h('strong', null, title)
      )
    ),
    h('div', { className: 'topbar-right' },
      isPlanChild && h('div', { className: 'topbar-subnav' },
        plansFlyoutNav.map(([subId, subLabel]) =>
          h('button', {
            key: subId,
            type: 'button',
            className: 'subnav-pill ' + (page === subId ? 'active' : ''),
            onClick: () => navigate(subId),
          }, subLabel)
        )
      ),
      h('span', { className: 'top-date' }, dateLabel(today())),
      h('button', {
        className: 'icon-button theme-toggle',
        onClick: () => setTheme(theme === 'dark' ? 'light' : 'dark'),
        'aria-label': 'Rang rejimini almashtirish',
        title: theme === 'dark' ? 'Yorug‘ rejim' : 'Qorong‘i rejim',
      }, h(Icon, { name: theme === 'dark' ? 'sun' : 'moon', size: 18 })),
      h(UserAvatar, { user, size: 'md', onClick: () => navigate('user'), 'aria-label': 'Profil' })
    )
  );

  const sidebar = h('aside', { className: 'sidebar applore-rail ' + (mobile ? 'open' : ''), 'aria-label': 'Asosiy navigatsiya' },
    h('div', { className: 'rail-top' },
      h('button', {
        type: 'button',
        className: 'rail-brand-btn',
        onClick: () => navigate('home'),
        'aria-label': 'LIFE AI Bosh sahifa',
        title: 'LIFE AI',
      }, h(LifeAiMark, { size: 38 })),
      h('button', {
        className: 'icon-button sidebar-close',
        onClick: () => setMobile(false),
        'aria-label': 'Menyuni yopish',
      }, h(Icon, { name: 'close' }))
    ),

    h('nav', { className: 'rail-nav' },
      railPrimaryNav.map(([id, label]) => {
        if (id === 'plans') {
          return h('div', { key: 'plans', className: 'rail-flyout-anchor', ref: plansRef },
            h('button', {
              type: 'button',
              className: 'rail-item ' + ((isPlanChild || plansOpen) ? 'active' : ''),
              onClick: () => setPlansOpen(v => !v),
              'aria-expanded': plansOpen,
              'aria-haspopup': 'true',
            },
              h('span', { className: 'rail-icon-wrap' },
                h(Icon, { name: 'plans', size: 20 }),
                isPlanChild && h('i', { className: 'rail-dot' })
              ),
              h('span', { className: 'rail-label' }, label)
            ),
            plansOpen && h('div', { className: 'applore-flyout', role: 'menu', 'aria-label': 'Rejalar menyusi' },
              h('div', { className: 'flyout-header' },
                h('span', null, 'REJALAR VA VAQT'),
                h('small', null, `${done}/${tasks.length} vazifa`)
              ),
              plansFlyoutNav.map(([subId, subLabel, subDesc]) =>
                h('button', {
                  key: subId,
                  type: 'button',
                  role: 'menuitem',
                  className: 'flyout-item ' + (page === subId ? 'active' : ''),
                  onClick: () => navigate(subId),
                },
                  h('span', { className: 'flyout-item-icon' }, h(Icon, { name: subId, size: 18 })),
                  h('span', { className: 'flyout-item-copy' },
                    h('strong', null, subLabel),
                    h('small', null, subDesc)
                  ),
                  subId === 'goals' && h('span', { className: 'flyout-badge' }, `${avg}%`),
                  subId === 'tasks' && h('span', { className: 'flyout-badge' }, `${done}/${tasks.length}`)
                )
              )
            )
          );
        }

        return h('button', {
          key: id,
          type: 'button',
          className: 'rail-item ' + (page === id ? 'active' : ''),
          onClick: () => navigate(id),
        },
          h('span', { className: 'rail-icon-wrap' },
            h(Icon, { name: id, size: 20 }),
            id === 'chat' && h('span', { className: 'rail-ai-pip' }, 'AI')
          ),
          h('span', { className: 'rail-label' }, label)
        );
      })
    ),

    h('div', { className: 'rail-bottom' },
      railBottomNav.map(([id, label]) =>
        h('button', {
          key: id,
          type: 'button',
          className: 'rail-item ' + (page === id ? 'active' : ''),
          onClick: () => navigate(id),
        },
          id === 'user'
            ? h(UserAvatar, { user, size: 'sm', className: 'rail-avatar' })
            : h('span', { className: 'rail-icon-wrap' }, h(Icon, { name: id, size: 20 })),
          h('span', { className: 'rail-label' }, label)
        )
      )
    )
  );

  const views = createViews({
    h, React, Icon, Button, Panel, Empty, Field, LifeAiMark, UserAvatar, AVATAR_BGS, AVATAR_EMOJIS, AVATAR_PRESETS,
    profileRank, setProfileRank, avatarStudio, setAvatarStudio, nav, today, months, weekdays, dateLabel, displayHours,
    user, navigate, studied, done, tasks, goals, avg, journals, memories, messages, audios, editing, setEditing,
    save, remove, busy, chatError, setChatError, aiConfigured, aiProvider, aiConsent, setAiConsent, chatText, setChatText,
    sendChat, speak, speaking, transcribing, transcribeRecordedAudio, ttsConfig, setTtsConfig, autoGreet, setAutoGreet, autoSpeakChat, setAutoSpeakChat, dictate, voices, voiceURI, setVoiceURI, recording, listening, audioURL, audioBlob,
    toggleRecord, saveAudio, playAudio, liveReply, selectedDay, setSelectedDay, period, setPeriod, theme, setTheme,
    discipline, setDiscipline, mentorTab, setMentorTab, disciplineTab, setDisciplineTab, syncToken, setSyncToken,
    activeQuiz, setActiveQuiz, quizAnswers, setQuizAnswers, quizResult, setQuizResult,
    focusRemainingSec, startFocus, finishFocus, notifPermission, requestNotifPermission,
    api, reload, notice, logout, setUser, setRecords,
  });

  const renderMentor = createMentorView({
    h, React, Icon, Button, Panel, Empty, Field,
    discipline, setDiscipline, reload, notice, api,
    mentorTab, setMentorTab,
    activeQuiz, setActiveQuiz, quizAnswers, setQuizAnswers, quizResult, setQuizResult,
    focusRemainingSec, startFocus, finishFocus,
  });

  const renderDiscipline = createDisciplineView({
    h, React, Button, Panel, Empty, Field,
    discipline, reload, notice, api, speak,
    disciplineTab, setDisciplineTab,
    syncToken, setSyncToken,
    notifPermission, requestNotifPermission,
    displayHours,
  });

  const content =
    page === 'home' ? views.Dashboard()
    : page === 'journal' ? views.renderJournal()
    : page === 'goals' ? views.renderGoals()
    : page === 'tasks' ? views.renderTasks()
    : page === 'mentor' ? renderMentor()
    : page === 'discipline' ? renderDiscipline()
    : page === 'memory' ? views.renderMemory()
    : page === 'chat' ? views.renderChat()
    : page === 'voice' ? views.renderVoice()
    : page === 'calendar' ? views.renderCalendar()
    : page === 'analytics' ? views.renderAnalytics()
    : page === 'settings' ? views.renderSettings()
    : views.renderProfile();

  return h('div', { className: 'app-shell applore-layout' },
    mobile && h('div', { className: 'scrim', onClick: () => setMobile(false) }),
    sidebar,
    h('div', { className: 'main-shell' },
      topbar,
      h('main', { className: 'main-content' },
        content,
        h('footer', { className: 'app-footer' },
          h('span', null, 'LIFE AI · Shaxsiy rivojlanish va intellektual boshqaruv tizimi'),
          h('span', null, 'Node.js · Python · C++ Engine')
        )
      )
    ),
    toast && h('div', { className: 'toast', role: 'status' }, toast)
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(h(App));
