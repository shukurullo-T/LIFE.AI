import { randomBytes, randomUUID, createHash } from 'node:crypto';
import { detectAiProvider } from './assistant.js';

export const SRS_INTERVALS = [1, 3, 7, 14, 30];

export const MENTOR_MODES = {
  strict: {
    id: 'strict',
    label: 'Strict Mentor',
    uzLabel: 'Qat’iy murabbiy',
    description: 'Talabchan, aniq va vaqtni qadrlaydigan murabbiy — hurmat bilan intizomni ushlaydi.',
    promptTone: 'Strict Mentor (talabchan, aniq, qisqa va intizomga yo‘naltiruvchi; doimo hurmat bilan gapiradi, hech qachon haqorat qilmaydi va yolg‘on raqam to‘qimaydi).',
  },
  balanced: {
    id: 'balanced',
    label: 'Balanced Mentor',
    uzLabel: 'Muvozanatli murabbiy',
    description: 'Intizom, o‘qish va sog‘lom dam olish o‘rtasidagi muvozanatni saqlaydigan murabbiy.',
    promptTone: 'Balanced Mentor (intizom va dam olish muvozanatini saqlovchi, amaliy va hurmatli murabbiy).',
  },
  supportive: {
    id: 'supportive',
    label: 'Supportive Mentor',
    uzLabel: 'Qo‘llab-quvvatlovchi',
    description: 'Ruhlantiruvchi, yumshoq va bosqichma-bosqich olg‘a undovchi shaxsiy yordamchi.',
    promptTone: 'Supportive Mentor (tushunarli, ruhlantiruvchi, bosimsiz kichik qadamlar bilan ilhomlantiruvchi murabbiy).',
  },
};

export const DEFAULT_APP_LIMITS = [
  { appName: 'instagram', displayName: 'Instagram', category: 'social', dailyLimitMinutes: 30, focusBlocked: 1 },
  { appName: 'telegram', displayName: 'Telegram', category: 'messenger', dailyLimitMinutes: 45, focusBlocked: 0 },
  { appName: 'tiktok', displayName: 'TikTok', category: 'social', dailyLimitMinutes: 20, focusBlocked: 1 },
  { appName: 'youtube', displayName: 'YouTube', category: 'social', dailyLimitMinutes: 45, focusBlocked: 1 },
  { appName: 'games', displayName: 'Kompyuter / Mobil o‘yinlar', category: 'games', dailyLimitMinutes: 30, focusBlocked: 1 },
];

const APP_CATEGORY_RULES = [
  { test: /(instagram|tiktok|reels|shorts|facebook|threads|twitter|x\.com|snapchat)/i, category: 'social' },
  { test: /(youtube|netflix|twitch|kino|cinema|primevideo)/i, category: 'social' },
  { test: /(telegram|whatsapp|messenger|discord|viber|slack|signal)/i, category: 'messenger' },
  { test: /(game|steam|cs2|dota|pubg|valorant|roblox|minecraft|gta|fifa|clash|brawl|epicgames)/i, category: 'games' },
  { test: /(vscode|code|webstorm|pycharm|intellij|terminal|powershell|cmd|node|python|github|stackoverflow|duolingo|ielts|anki|coursera|udemy|quizlet|mdn|docs|english|ingliz|math|matematika|education|study|ta.?lim|dastur)/i, category: 'education' },
];

const BUILTIN_QUESTION_BANK = {
  grammar: [
    {
      id: 'gr-1',
      prompt: 'She ___ to the library every Tuesday to prepare for IELTS.',
      options: ['goes', 'go', 'going', 'gone'],
      answer: 'goes',
      explanation: 'Present Simple da 3-shaxs birlik (She) uchun fe’lga -s/-es qo‘shiladi: goes.',
    },
    {
      id: 'gr-2',
      prompt: 'If I ___ more time yesterday, I would have finished the Node.js module.',
      options: ['had had', 'have', 'had', 'would have'],
      answer: 'had had',
      explanation: 'Third Conditional (o‘tgan zamondagi noreal shart): If + Past Perfect (had had), would have + V3.',
    },
    {
      id: 'gr-3',
      prompt: 'By next month, I ___ working on this discipline system for three weeks.',
      options: ['will have been', 'am', 'was', 'have been'],
      answer: 'will have been',
      explanation: 'Future Perfect Continuous kelajakdagi ma’lum vaqtgacha davom etadigan jarayonni bildiradi.',
    },
    {
      id: 'gr-4',
      prompt: 'Neither the mentor nor the students ___ late for the focus session.',
      options: ['were', 'was', 'is', 'has been'],
      answer: 'were',
      explanation: 'Neither ... nor tuzilmasida fe’l yaqinroq egaga (students — ko‘plik) moslashadi: were.',
    },
  ],
  coding: [
    {
      id: 'cd-1',
      prompt: 'Node.js da asinxron funksiyada Promise xatosini ushlash uchun qaysi konstruksiya ishlatiladi?',
      options: ['try { await ... } catch (err) {}', 'if / else', 'switch / case', 'for...of'],
      answer: 'try { await ... } catch (err) {}',
      explanation: 'async/await ichida rad etilgan Promise xatolari try/catch bloki orqali ushlanadi.',
    },
    {
      id: 'cd-2',
      prompt: 'JavaScript da massivning har bir elementini yangi qiymatga aylantirib yangi massiv qaytaruvchi metod qaysi?',
      options: ['Array.prototype.map()', 'Array.prototype.forEach()', 'Array.prototype.push()', 'Array.prototype.join()'],
      answer: 'Array.prototype.map()',
      explanation: 'map() har bir elementni o‘zgartirib, bir xil uzunlikdagi yangi massiv qaytaradi; forEach() esa undefined qaytaradi.',
    },
    {
      id: 'cd-3',
      prompt: 'REST API da mavjud resursni qisman yangilash uchun odatda qaysi HTTP metodi ishlatiladi?',
      options: ['PATCH', 'GET', 'HEAD', 'OPTIONS'],
      answer: 'PATCH',
      explanation: 'PATCH resursning faqat yuborilgan maydonlarini qisman yangilash uchun qo‘llaniladi.',
    },
    {
      id: 'cd-4',
      prompt: 'SQLite da bir nechta o‘quvchilar bir vaqtda o‘qiy olishi va tez yozishi uchun qaysi journal rejimi tavsiya etiladi?',
      options: ['WAL (Write-Ahead Logging)', 'MEMORY', 'OFF', 'TRUNCATE'],
      answer: 'WAL (Write-Ahead Logging)',
      explanation: 'PRAGMA journal_mode = WAL o‘qish va yozish jarayonlarini bloklamasdan parallel ishlashini ta’minlaydi.',
    },
  ],
  logic: [
    {
      id: 'lg-1',
      prompt: 'Ketma-ketlikni davom ettiring: 2, 6, 12, 20, 30, ?',
      options: ['42', '40', '38', '44'],
      answer: '42',
      explanation: 'Farqlar: +4, +6, +8, +10, keyingi farq +12 bo‘ladi: 30 + 12 = 42.',
    },
    {
      id: 'lg-2',
      prompt: 'Agar barcha fokus sessiyalari samarali bo‘lsa va ba’zi darslar fokus sessiyasi bo‘lsa, qaysi xulosa albatta to‘g‘ri?',
      options: [
        'Ba’zi darslar samarali.',
        'Barcha samarali ishlar darsdir.',
        'Hech bir dars samarali emas.',
        'Fokus sessiyasi faqat kechqurun bo‘ladi.',
      ],
      answer: 'Ba’zi darslar samarali.',
      explanation: 'Agar X⊂Y va Z∩X≠∅ bo‘lsa, u holda Z∩Y≠∅ — ya’ni ba’zi darslar albatta samarali.',
    },
    {
      id: 'lg-3',
      prompt: 'Kuniga 25 daqiqalik 4 ta Pomodoro sessiyasi va har biridan keyin 5 daqiqa tanaffus qilinsa (oxirgisidan keyin tanaffussiz), jami qancha vaqt ketadi?',
      options: ['115 daqiqa', '120 daqiqa', '100 daqiqa', '125 daqiqa'],
      answer: '115 daqiqa',
      explanation: '4 × 25 = 100 daqiqa fokus + 3 × 5 = 15 daqiqa tanaffus = 115 daqiqa.',
    },
    {
      id: 'lg-4',
      prompt: 'Agar Spaced Repetition tizimida so‘z 1, 3, 7, 14, 30 kun oralig‘ida takrorlansa va siz 3-bosqichdan o‘tsangiz, navbatdagi oraliq necha kun?',
      options: ['14 kun', '7 kun', '1 kun', '21 kun'],
      answer: '14 kun',
      explanation: '1 -> 3 -> 7 -> 14 -> 30 ketma-ketligida 7 kundan keyingi bosqich 14 kun.',
    },
  ],
};

export function todayInTashkent() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tashkent',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const pick = type => parts.find(p => p.type === type)?.value || '00';
  return `${pick('year')}-${pick('month')}-${pick('day')}`;
}

export function tashkentHourMinute() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Tashkent',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date());
  const h = Number(parts.find(p => p.type === 'hour')?.value || 0);
  const m = Number(parts.find(p => p.type === 'minute')?.value || 0);
  return h * 60 + m;
}

function parseClockMinutes(hhmm, fallback) {
  const match = String(hhmm || '').match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return fallback;
  return Math.min(23, Number(match[1])) * 60 + Math.min(59, Number(match[2]));
}

export function isDuringSleepHours(sleepStart = '23:00', sleepEnd = '07:00', nowMins = tashkentHourMinute()) {
  const start = parseClockMinutes(sleepStart, 23 * 60);
  const end = parseClockMinutes(sleepEnd, 7 * 60);
  if (start === end) return false;
  if (start < end) return nowMins >= start && nowMins < end;
  return nowMins >= start || nowMins < end;
}

export function shiftIsoDate(baseIso, deltaDays) {
  const safe = /^\d{4}-\d{2}-\d{2}$/.test(String(baseIso || '')) ? baseIso : todayInTashkent();
  const [y, m, d] = safe.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays, 12, 0, 0));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
}

export function normalizeAppKey(appName) {
  const raw = String(appName || '').trim().toLowerCase();
  if (raw.includes('instagram')) return 'instagram';
  if (raw.includes('telegram') || raw === 't.me') return 'telegram';
  if (raw.includes('tiktok')) return 'tiktok';
  if (raw.includes('youtube') || raw === 'youtu.be') return 'youtube';
  if (/(game|steam|cs2|dota|pubg|valorant|roblox|minecraft|o'yin|oyin|o‘yin)/i.test(raw)) return 'games';
  return raw.replace(/[^a-z0-9._-]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'app';
}

export function classifyAppCategory(appName, explicitCategory = '') {
  const allowed = new Set(['social', 'games', 'messenger', 'education', 'productivity', 'entertainment', 'other']);
  if (explicitCategory && allowed.has(explicitCategory)) return explicitCategory;
  const target = String(appName || '');
  for (const rule of APP_CATEGORY_RULES) {
    if (rule.test.test(target)) return rule.category;
  }
  return 'other';
}

export function hashSyncToken(token) {
  return createHash('sha256').update(String(token || '')).digest('hex');
}

export function ensureDisciplineDefaults(store, userId) {
  const now = new Date().toISOString();
  const existingSettings = store.db.prepare('SELECT * FROM discipline_settings WHERE user_id=?').get(userId);
  if (!existingSettings) {
    store.db
      .prepare(
        'INSERT INTO discipline_settings (user_id, mentor_mode, sleep_start, sleep_end, notifications_enabled, max_notifications_per_day, tracking_consent, sync_token_hash, updated_at) VALUES (?,?,?,?,?,?,?,?,?)'
      )
      .run(userId, 'balanced', '23:00', '07:00', 1, 6, 0, '', now);
  }

  const limitCount = store.db.prepare('SELECT COUNT(*) AS cnt FROM screen_time_limits WHERE user_id=?').get(userId).cnt;
  if (limitCount === 0) {
    const stmt = store.db.prepare(
      'INSERT OR IGNORE INTO screen_time_limits (user_id, app_name, display_name, category, daily_limit_minutes, focus_blocked, updated_at) VALUES (?,?,?,?,?,?,?)'
    );
    for (const row of DEFAULT_APP_LIMITS) {
      stmt.run(userId, row.appName, row.displayName, row.category, row.dailyLimitMinutes, row.focusBlocked, now);
    }
  }
}

export function getDisciplineSettings(store, userId) {
  ensureDisciplineDefaults(store, userId);
  const row = store.db.prepare('SELECT * FROM discipline_settings WHERE user_id=?').get(userId);
  return {
    mentorMode: MENTOR_MODES[row.mentor_mode] ? row.mentor_mode : 'balanced',
    mentorInfo: MENTOR_MODES[row.mentor_mode] || MENTOR_MODES.balanced,
    sleepStart: row.sleep_start || '23:00',
    sleepEnd: row.sleep_end || '07:00',
    notificationsEnabled: Boolean(row.notifications_enabled),
    maxNotificationsPerDay: Number(row.max_notifications_per_day) || 6,
    trackingConsent: Boolean(row.tracking_consent),
    hasSyncToken: Boolean(row.sync_token_hash),
  };
}

export function updateDisciplineSettings(store, userId, patch = {}) {
  const cur = getDisciplineSettings(store, userId);
  const mentorMode = MENTOR_MODES[patch.mentorMode] ? patch.mentorMode : cur.mentorMode;
  const sleepStart = /^\d{1,2}:\d{2}$/.test(String(patch.sleepStart || '')) ? patch.sleepStart : cur.sleepStart;
  const sleepEnd = /^\d{1,2}:\d{2}$/.test(String(patch.sleepEnd || '')) ? patch.sleepEnd : cur.sleepEnd;
  const notificationsEnabled = patch.notificationsEnabled !== undefined ? (patch.notificationsEnabled ? 1 : 0) : (cur.notificationsEnabled ? 1 : 0);
  const maxNotificationsPerDay = patch.maxNotificationsPerDay !== undefined
    ? Math.max(1, Math.min(20, Number(patch.maxNotificationsPerDay) || 6))
    : cur.maxNotificationsPerDay;
  const trackingConsent = patch.trackingConsent !== undefined ? (patch.trackingConsent ? 1 : 0) : (cur.trackingConsent ? 1 : 0);

  store.db
    .prepare(
      'UPDATE discipline_settings SET mentor_mode=?, sleep_start=?, sleep_end=?, notifications_enabled=?, max_notifications_per_day=?, tracking_consent=?, updated_at=? WHERE user_id=?'
    )
    .run(mentorMode, sleepStart, sleepEnd, notificationsEnabled, maxNotificationsPerDay, trackingConsent, new Date().toISOString(), userId);
  return getDisciplineSettings(store, userId);
}

export function rotateSyncToken(store, userId) {
  ensureDisciplineDefaults(store, userId);
  const token = 'lai_' + randomBytes(24).toString('hex');
  const hash = hashSyncToken(token);
  store.db
    .prepare('UPDATE discipline_settings SET sync_token_hash=?, tracking_consent=1, updated_at=? WHERE user_id=?')
    .run(hash, new Date().toISOString(), userId);
  return { token, settings: getDisciplineSettings(store, userId) };
}

export function listAppLimits(store, userId) {
  ensureDisciplineDefaults(store, userId);
  return store.db
    .prepare('SELECT app_name, display_name, category, daily_limit_minutes, focus_blocked FROM screen_time_limits WHERE user_id=? ORDER BY daily_limit_minutes ASC, display_name ASC')
    .all(userId)
    .map(r => ({
      appName: r.app_name,
      displayName: r.display_name,
      category: r.category,
      dailyLimitMinutes: r.daily_limit_minutes,
      focusBlocked: Boolean(r.focus_blocked),
    }));
}

export function upsertAppLimit(store, userId, { appName, displayName, category, dailyLimitMinutes, focusBlocked }) {
  ensureDisciplineDefaults(store, userId);
  const key = normalizeAppKey(appName);
  const cleanName = String(displayName || appName || key).trim().slice(0, 60);
  const cat = classifyAppCategory(cleanName, category);
  const limit = Math.max(0, Math.min(720, Math.round(Number(dailyLimitMinutes) ?? 30)));
  const blocked = focusBlocked === undefined ? 1 : focusBlocked ? 1 : 0;
  store.db
    .prepare(
      'INSERT INTO screen_time_limits (user_id, app_name, display_name, category, daily_limit_minutes, focus_blocked, updated_at) VALUES (?,?,?,?,?,?,?) ON CONFLICT(user_id, app_name) DO UPDATE SET display_name=excluded.display_name, category=excluded.category, daily_limit_minutes=excluded.daily_limit_minutes, focus_blocked=excluded.focus_blocked, updated_at=excluded.updated_at'
    )
    .run(userId, key, cleanName, cat, limit, blocked, new Date().toISOString());
  return listAppLimits(store, userId);
}

export function logScreenTimeEntries(store, userId, entries, meta = {}) {
  const settings = getDisciplineSettings(store, userId);
  const sourceDefault = String(meta.source || 'manual').slice(0, 40);
  if (sourceDefault !== 'manual' && !settings.trackingConsent) {
    throw new Error('Avtomatik ekran vaqtini qayd etish uchun foydalanuvchi ruxsati (tracking_consent) yoqilmagan.');
  }

  const list = Array.isArray(entries) ? entries : [entries];
  const allowedPlatforms = new Set(['windows', 'browser', 'android', 'ios', 'manual']);
  const allowedSources = new Set(['desktop_agent', 'browser_extension', 'android_usagestats', 'ios_screentime', 'manual']);
  const platform = allowedPlatforms.has(meta.platform) ? meta.platform : 'manual';
  const source = allowedSources.has(sourceDefault) ? sourceDefault : 'manual';
  const deviceId = String(meta.deviceId || platform || 'web').replace(/[^a-z0-9._:-]+/gi, '').slice(0, 64) || 'web';
  const today = todayInTashkent();
  const stmt = store.db.prepare(
    'INSERT INTO screen_time_logs (id, user_id, device_id, platform, app_name, category, minutes, date, source, recorded_at) VALUES (?,?,?,?,?,?,?,?,?,?)'
  );
  const now = new Date().toISOString();
  let inserted = 0;

  for (const item of list.slice(0, 60)) {
    const rawApp = String(item?.appName || item?.app || '').trim().slice(0, 80);
    const minutes = Math.round(Number(item?.minutes || 0));
    if (!rawApp || !Number.isFinite(minutes) || minutes <= 0 || minutes > 1440) continue;
    const category = classifyAppCategory(rawApp, item?.category);
    const itemPlatform = allowedPlatforms.has(item?.platform) ? item.platform : platform;
    const itemSource = allowedSources.has(item?.source) ? item.source : source;
    const date = /^\d{4}-\d{2}-\d{2}$/.test(String(item?.date || '')) ? item.date : today;
    stmt.run(randomUUID(), userId, deviceId, itemPlatform, rawApp, category, minutes, date, itemSource, now);
    inserted += 1;
  }
  return { inserted };
}

export function getScreenTimeSummary(store, userId, refDate = todayInTashkent()) {
  const limits = listAppLimits(store, userId);
  const limitMap = new Map(limits.map(l => [l.appName, l]));
  const weekStart = shiftIsoDate(refDate, -6);
  const monthStart = shiftIsoDate(refDate, -29);

  const rows = store.db
    .prepare('SELECT app_name, category, minutes, date, platform, source FROM screen_time_logs WHERE user_id=? AND date>=? AND date<=?')
    .all(userId, monthStart, refDate);

  const byApp = new Map();
  const summarizeWindow = (filterFn) => {
    let total = 0;
    const cats = { social: 0, games: 0, messenger: 0, education: 0, productivity: 0, entertainment: 0, other: 0 };
    for (const r of rows) {
      if (!filterFn(r)) continue;
      total += r.minutes;
      cats[r.category] = (cats[r.category] || 0) + r.minutes;
    }
    return { totalMinutes: total, categories: cats };
  };

  for (const r of rows) {
    const key = normalizeAppKey(r.app_name);
    if (!byApp.has(key)) {
      const lim = limitMap.get(key);
      byApp.set(key, {
        appKey: key,
        appName: lim?.displayName || r.app_name,
        category: lim?.category || r.category,
        dailyMinutes: 0,
        weeklyMinutes: 0,
        monthlyMinutes: 0,
        dailyLimitMinutes: lim ? lim.dailyLimitMinutes : null,
        sources: new Set(),
      });
    }
    const bucket = byApp.get(key);
    if (r.date === refDate) bucket.dailyMinutes += r.minutes;
    if (r.date >= weekStart) bucket.weeklyMinutes += r.minutes;
    bucket.monthlyMinutes += r.minutes;
    bucket.sources.add(r.source);
  }

  const apps = Array.from(byApp.values())
    .map(a => ({
      ...a,
      sources: Array.from(a.sources),
      exceeded: a.dailyLimitMinutes > 0 && a.dailyMinutes > a.dailyLimitMinutes,
      overMinutes: a.dailyLimitMinutes > 0 ? Math.max(0, a.dailyMinutes - a.dailyLimitMinutes) : 0,
    }))
    .sort((a, b) => b.dailyMinutes - a.dailyMinutes || b.weeklyMinutes - a.weeklyMinutes);

  const exceeded = apps.filter(a => a.exceeded);

  return {
    date: refDate,
    daily: summarizeWindow(r => r.date === refDate),
    weekly: summarizeWindow(r => r.date >= weekStart),
    monthly: summarizeWindow(() => true),
    apps,
    exceeded,
    limits,
    hasRealData: rows.length > 0,
  };
}

export function evaluateNotifications(store, userId) {
  const settings = getDisciplineSettings(store, userId);
  const today = todayInTashkent();
  const recentLogs = store.db
    .prepare('SELECT id, app_name, title, body, category, sent_at FROM notification_logs WHERE user_id=? AND date=? ORDER BY sent_at DESC')
    .all(userId, today);

  if (!settings.notificationsEnabled) {
    return { suppressed: 'disabled', notifications: recentLogs, newlyTriggered: [] };
  }
  if (isDuringSleepHours(settings.sleepStart, settings.sleepEnd)) {
    return { suppressed: 'sleep_hours', notifications: recentLogs, newlyTriggered: [] };
  }
  if (recentLogs.length >= settings.maxNotificationsPerDay) {
    return { suppressed: 'daily_cap', notifications: recentLogs, newlyTriggered: [] };
  }

  const summary = getScreenTimeSummary(store, userId, today);
  const openTasks = store.list(userId, 'task').filter(t => !t.data.done);
  const goals = store.list(userId, 'goal');
  const alreadySentKeys = new Set(recentLogs.map(n => n.app_name || n.category));
  const newlyTriggered = [];

  const insertNotif = store.db.prepare(
    'INSERT INTO notification_logs (id, user_id, app_name, title, body, category, date, sent_at) VALUES (?,?,?,?,?,?,?,?)'
  );
  const now = new Date().toISOString();

  const buildPersonalizedMessage = (appDisplay, mins, limit) => {
    const englishTask = openTasks.find(t => /ingliz|english|ielts|so'z|so‘z/i.test(t.data.title));
    if (englishTask) {
      return `Bugungi «${englishTask.data.title}» vazifang hali bajarilmadi (${appDisplay}: ${mins}/${limit} daq). Uni boshlashga nima deysan?`;
    }
    if (openTasks.length) {
      return `Vaqtingni qadrlagin. «${openTasks[0].data.title}» vazifang kutmoqda — ${appDisplay} da ${mins} daqiqa bo‘ldi.`;
    }
    if (goals.length) {
      return `Sen katta maqsadlar qo‘ygansan («${goals[0].data.title}»). Bugungi kichik harakatlaring seni ularga yaqinlashtiradi.`;
    }
    return 'Kelajaging uchun bugun qanday foydali ish qila olasan?';
  };

  for (const app of summary.apps) {
    if (recentLogs.length + newlyTriggered.length >= settings.maxNotificationsPerDay) break;
    if (app.dailyLimitMinutes > 0 && app.dailyMinutes >= app.dailyLimitMinutes && !alreadySentKeys.has(app.appKey)) {
      const title = `${app.appName} limiti (${app.dailyLimitMinutes} daq) to‘ldi`;
      const body = buildPersonalizedMessage(app.appName, app.dailyMinutes, app.dailyLimitMinutes);
      const id = randomUUID();
      insertNotif.run(id, userId, app.appKey, title, body, 'screen_limit', today, now);
      newlyTriggered.push({ id, app_name: app.appKey, title, body, category: 'screen_limit', sent_at: now });
      alreadySentKeys.add(app.appKey);
    }
  }

  return {
    suppressed: null,
    notifications: [...newlyTriggered, ...recentLogs],
    newlyTriggered,
  };
}

export function listSubjects(store, userId) {
  const today = todayInTashkent();
  const rows = store.db.prepare('SELECT * FROM subjects WHERE user_id=? ORDER BY created_at DESC').all(userId);
  return rows.map(sub => {
    const items = store.db.prepare('SELECT * FROM study_items WHERE user_id=? AND subject_id=? ORDER BY created_at DESC').all(userId, sub.id);
    const todayItems = items.filter(i => i.created_date === today);
    const dueReview = items.filter(i => i.next_review_date <= today);
    const attempts = store.db.prepare('SELECT score_pct, correct_count, total_questions, date FROM quiz_attempts WHERE user_id=? AND subject_id=? ORDER BY created_at DESC LIMIT 10').all(userId, sub.id);
    const avgQuizScore = attempts.length
      ? Math.round(attempts.reduce((s, a) => s + Number(a.score_pct || 0), 0) / attempts.length)
      : null;
    const avgMastery = items.length
      ? Math.round(items.reduce((s, i) => s + Number(i.mastery_score || 0), 0) / items.length)
      : sub.mastery_pct;
    const evaluation = evaluateSubjectPerformance(sub, todayItems.length, avgMastery, avgQuizScore);
    return {
      id: sub.id,
      name: sub.name,
      category: sub.category,
      dailyGoalMinutes: sub.daily_goal_minutes,
      dailyGoalWords: sub.daily_goal_words,
      currentLevel: sub.current_level,
      masteryPct: avgMastery,
      totalItems: items.length,
      todayCount: todayItems.length,
      dueReviewCount: dueReview.length,
      avgQuizScore,
      evaluation,
      items: items.slice(0, 40),
    };
  });
}

export function createSubject(store, userId, payload = {}) {
  const name = String(payload.name || '').trim().slice(0, 80);
  if (!name) throw new Error('Fan nomini kiriting.');
  const category = String(payload.category || (/ingliz|ielts|english/i.test(name) ? 'language' : /js|node|python|kod|dastur/i.test(name) ? 'coding' : 'general')).slice(0, 40);
  const dailyGoalMinutes = Math.max(10, Math.min(480, Math.round(Number(payload.dailyGoalMinutes) || 45)));
  const dailyGoalWords = Math.max(5, Math.min(300, Math.round(Number(payload.dailyGoalWords) || 50)));
  const currentLevel = String(payload.currentLevel || 'Boshlang‘ich').trim().slice(0, 50);
  const id = randomUUID();
  const now = new Date().toISOString();
  store.db
    .prepare(
      'INSERT INTO subjects (id, user_id, name, category, daily_goal_minutes, daily_goal_words, current_level, mastery_pct, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)'
    )
    .run(id, userId, name, category, dailyGoalMinutes, dailyGoalWords, currentLevel, 0, now, now);
  return listSubjects(store, userId).find(s => s.id === id);
}

export function updateSubject(store, userId, subjectId, payload = {}) {
  const existing = store.db.prepare('SELECT * FROM subjects WHERE id=? AND user_id=?').get(subjectId, userId);
  if (!existing) throw new Error('Fan topilmadi.');
  const dailyGoalMinutes = payload.dailyGoalMinutes !== undefined
    ? Math.max(10, Math.min(480, Math.round(Number(payload.dailyGoalMinutes) || 45)))
    : existing.daily_goal_minutes;
  const dailyGoalWords = payload.dailyGoalWords !== undefined
    ? Math.max(5, Math.min(300, Math.round(Number(payload.dailyGoalWords) || 50)))
    : existing.daily_goal_words;
  const currentLevel = payload.currentLevel !== undefined ? String(payload.currentLevel).trim().slice(0, 50) : existing.current_level;
  store.db
    .prepare('UPDATE subjects SET daily_goal_minutes=?, daily_goal_words=?, current_level=?, updated_at=? WHERE id=? AND user_id=?')
    .run(dailyGoalMinutes, dailyGoalWords, currentLevel, new Date().toISOString(), subjectId, userId);
  return listSubjects(store, userId).find(s => s.id === subjectId);
}

export function deleteSubject(store, userId, subjectId) {
  return store.db.prepare('DELETE FROM subjects WHERE id=? AND user_id=?').run(subjectId, userId).changes > 0;
}

export function addStudyItems(store, userId, { subjectId, itemType = 'word', items }) {
  const sub = store.db.prepare('SELECT * FROM subjects WHERE id=? AND user_id=?').get(subjectId, userId);
  if (!sub) throw new Error('Fan topilmadi.');
  const list = Array.isArray(items) ? items : [items];
  const today = todayInTashkent();
  const nextReview = shiftIsoDate(today, 1);
  const now = new Date().toISOString();
  const allowedTypes = new Set(['word', 'topic', 'problem', 'code', 'grammar']);
  const type = allowedTypes.has(itemType) ? itemType : 'word';
  const stmt = store.db.prepare(
    'INSERT INTO study_items (id, user_id, subject_id, item_type, prompt, answer, notes, mastery_score, correct_count, wrong_count, interval_days, next_review_date, last_reviewed_at, created_date, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)'
  );
  const added = [];
  for (const raw of list.slice(0, 200)) {
    const prompt = String(raw?.prompt || '').trim().slice(0, 240);
    const answer = String(raw?.answer || '').trim().slice(0, 400);
    const notes = String(raw?.notes || '').trim().slice(0, 300);
    if (!prompt) continue;
    const id = randomUUID();
    stmt.run(id, userId, subjectId, type, prompt, answer || 'Mustaqil takrorlash', notes, 45, 0, 0, 1, nextReview, '', today, now);
    added.push({ id, prompt, answer: answer || 'Mustaqil takrorlash', itemType: type });
  }
  if (!added.length) throw new Error('Kamida bitta o‘rganilgan material yoki so‘z kiriting.');
  return added;
}

export function evaluateSubjectPerformance(subject, todayCount, avgMastery = 0, avgQuizScore = null) {
  const isLang = subject.category === 'language' || /ingliz|english|ielts/i.test(subject.name);
  const goalWords = Number(subject.daily_goal_words || 50);
  const ratio = goalWords > 0 ? todayCount / goalWords : 0;

  let tier = 'start';
  let message = '';
  let recommendTest = false;

  if (isLang && goalWords === 50) {
    if (todayCount <= 24) {
      tier = 'small_steps';
      message = `Bugun ${todayCount} ta so‘z/material qo‘shildi. Maqsad sari 5–10 tadan kichik qadamlar bilan davom eting — barqarorlik eng muhimi.`;
    } else if (todayCount <= 49) {
      tier = 'momentum';
      message = `Ajoyib boshlanish! ${todayCount} ta so‘z o‘rganildi. Kunlik 50 talik maqsadga juda yaqin qoldi, shu sur’atda davom eting!`;
    } else if (todayCount <= 99) {
      tier = 'goal_met';
      message = `Tabriklayman! Bugungi ${todayCount} ta so‘z bilan kunlik maqsad bajarildi. Endi o‘zlashtirish sifatini tekshirish uchun qisqa test yechib ko‘ring.`;
      recommendTest = true;
    } else {
      tier = 'high_mastery';
      message = `Zo‘r natija! ${todayCount} ta so‘z bilan yuqori marrani zabt etdingiz. Endi ularni takrorlash va miyaga singdirish uchun sifatli dam oling.`;
      recommendTest = true;
    }
  } else {
    if (todayCount === 0 || ratio < 0.5) {
      tier = 'small_steps';
      message = `Bugun ${todayCount}/${goalWords} ta material kiritildi. Kichik 15 daqiqalik mashg‘ulot bilan oldinga siljish mumkin.`;
    } else if (ratio < 1) {
      tier = 'momentum';
      message = `Yaxshi natija (${todayCount}/${goalWords})! Kunlik rejangizning asosiy qismi bajarildi, davom eting.`;
    } else {
      tier = 'goal_met';
      message = `Kunlik maqsad bajarildi (${todayCount}/${goalWords})! Mustahkamlash uchun qisqa test yeching va dam oling.`;
      recommendTest = true;
    }
  }

  const qualityNote = avgQuizScore !== null
    ? `Test aniqligi: ${avgQuizScore}% · O‘zlashtirish sifati: ${avgMastery}%.`
    : `O‘zlashtirish ko‘rsatkichi: ${avgMastery}% (test orqali sifatni o‘lchang).`;

  return { tier, todayCount, goalCount: goalWords, avgMastery, avgQuizScore, recommendTest, message, qualityNote };
}

function buildDistractors(target, pool, fallbackPool) {
  const candidates = [...pool, ...fallbackPool]
    .map(x => String(x || '').trim())
    .filter(x => x && x.toLowerCase() !== String(target || '').trim().toLowerCase());
  const unique = Array.from(new Set(candidates)).slice(0, 12);
  const picked = [];
  while (picked.length < 3 && unique.length) {
    const idx = Math.floor(Math.random() * unique.length);
    picked.push(unique.splice(idx, 1)[0]);
  }
  while (picked.length < 3) {
    picked.push(`Variant ${picked.length + 2}`);
  }
  const options = [target, ...picked];
  for (let i = options.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return options;
}

async function generateExternalAiQuestions({ subjectName, quizType, itemsSummary, apiKey, model, count = 4 }) {
  const provider = detectAiProvider(apiKey, model);
  if (!provider.configured || provider.provider === 'local') return null;

  const prompt = `O‘quvchi "${subjectName}" fanidan "${quizType}" turida ${count} ta test savoli yarat.
O‘rganilgan materiallar: ${itemsSummary || subjectName}.
Faqat JSON massiv qaytar: [{"prompt":"...","options":["A","B","C","D"],"answer":"...","explanation":"O‘zbekcha qisqa izoh"}].
"fill_blank" uchun "options": [] bo‘lishi mumkin.`;

  try {
    let raw = '';
    if (provider.provider === 'gemini' || provider.provider === 'groq') {
      const res = await fetch(provider.endpoint, {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: provider.model,
          messages: [
            { role: 'system', content: 'Sen LIFE AI test generatorisan. Faqat toza JSON array qaytar.' },
            { role: 'user', content: prompt },
          ],
          temperature: 0.4,
        }),
        signal: AbortSignal.timeout(18000),
      });
      if (!res.ok) return null;
      const data = await res.json();
      raw = data.choices?.[0]?.message?.content || '';
    } else {
      const res = await fetch('https://api.openai.com/v1/responses', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: provider.model, input: prompt, store: false }),
        signal: AbortSignal.timeout(18000),
      });
      if (!res.ok) return null;
      const data = await res.json();
      raw = data.output_text || '';
    }
    const jsonMatch = raw.match(/\[[\s\S]*\]/);
    if (!jsonMatch) return null;
    const parsed = JSON.parse(jsonMatch[0]);
    if (!Array.isArray(parsed) || !parsed.length) return null;
    return parsed.slice(0, count).map((q, idx) => ({
      id: `ai-${Date.now()}-${idx}`,
      studyItemId: null,
      quizType,
      prompt: String(q.prompt || ''),
      options: Array.isArray(q.options) ? q.options.map(String) : [],
      answer: String(q.answer || ''),
      explanation: String(q.explanation || 'AI tushuntirishi'),
    })).filter(q => q.prompt && q.answer);
  } catch {
    return null;
  }
}

export async function generateQuiz(store, userId, { subjectId = '', quizType = 'mcq', count = 5, apiKey = '', model = '' }) {
  const today = todayInTashkent();
  const safeCount = Math.max(2, Math.min(12, Number(count) || 5));
  const allowedTypes = new Set(['mcq', 'en_uz', 'uz_en', 'fill_blank', 'grammar', 'coding', 'logic']);
  const type = allowedTypes.has(quizType) ? quizType : 'mcq';

  const subjects = store.db.prepare('SELECT * FROM subjects WHERE user_id=?').all(userId);
  const subject = subjectId ? subjects.find(s => s.id === subjectId) : subjects[0];
  const allItems = subject
    ? store.db.prepare('SELECT * FROM study_items WHERE user_id=? AND subject_id=?').all(userId, subject.id)
    : store.db.prepare('SELECT * FROM study_items WHERE user_id=?').all(userId);

  // Prioritize: 1) previously answered wrong, 2) due for Spaced Repetition, 3) newest items
  const prioritized = [...allItems].sort((a, b) => {
    if (b.wrong_count !== a.wrong_count) return b.wrong_count - a.wrong_count;
    const aDue = a.next_review_date <= today ? 1 : 0;
    const bDue = b.next_review_date <= today ? 1 : 0;
    if (bDue !== aDue) return bDue - aDue;
    return b.created_at.localeCompare(a.created_at);
  });

  const questions = [];
  const answerPool = prioritized.map(i => i.answer);
  const promptPool = prioritized.map(i => i.prompt);
  const fallbackUz = ['intizom', 'tajriba', 'barqarorlik', 'maqsad', 'natija', 'tahlil'];
  const fallbackEn = ['discipline', 'consistency', 'focus', 'achieve', 'progress', 'knowledge'];

  if (['grammar', 'coding', 'logic'].includes(type)) {
    const bank = BUILTIN_QUESTION_BANK[type] || [];
    for (const q of bank.slice(0, safeCount)) {
      questions.push({ ...q, studyItemId: null, quizType: type });
    }
  } else {
    for (const item of prioritized.slice(0, safeCount)) {
      if (type === 'en_uz' || type === 'mcq') {
        const opts = buildDistractors(item.answer, answerPool, fallbackUz);
        questions.push({
          id: `q-${item.id}`,
          studyItemId: item.id,
          quizType: type,
          prompt: `«${item.prompt}» ning to‘g‘ri ma’nosi / javobi qaysi?`,
          options: opts,
          answer: item.answer,
          explanation: `«${item.prompt}» → «${item.answer}»${item.notes ? ` (${item.notes})` : ''}.`,
        });
      } else if (type === 'uz_en') {
        const opts = buildDistractors(item.prompt, promptPool, fallbackEn);
        questions.push({
          id: `q-${item.id}`,
          studyItemId: item.id,
          quizType: type,
          prompt: `«${item.answer}» so‘zining inglizcha / asl shakli qaysi?`,
          options: opts,
          answer: item.prompt,
          explanation: `«${item.answer}» → «${item.prompt}».`,
        });
      } else if (type === 'fill_blank') {
        const blanked = item.prompt.length > 3
          ? item.prompt[0] + '_'.repeat(Math.min(6, item.prompt.length - 2)) + item.prompt.slice(-1)
          : '____';
        questions.push({
          id: `q-${item.id}`,
          studyItemId: item.id,
          quizType: type,
          prompt: `Bo‘sh joyni to‘ldiring (${item.answer}): ${blanked}`,
          options: [],
          answer: item.prompt,
          explanation: `To‘liq javob: «${item.prompt}» (${item.answer}).`,
        });
      }
    }
  }

  if (questions.length < safeCount && apiKey) {
    const summary = prioritized.slice(0, 10).map(i => `${i.prompt}=${i.answer}`).join(', ');
    const aiQs = await generateExternalAiQuestions({
      subjectName: subject?.name || 'Umumiy ta’lim',
      quizType: type,
      itemsSummary: summary,
      apiKey,
      model,
      count: safeCount - questions.length,
    });
    if (aiQs) questions.push(...aiQs);
  }

  if (!questions.length) {
    const bank = BUILTIN_QUESTION_BANK[type === 'coding' ? 'coding' : type === 'logic' ? 'logic' : 'grammar'];
    questions.push(...bank.slice(0, safeCount).map(q => ({ ...q, studyItemId: null, quizType: type })));
  }

  return {
    quizId: randomUUID(),
    subjectId: subject?.id || null,
    subjectName: subject?.name || 'Umumiy bilish',
    quizType: type,
    questions: questions.map(q => ({
      id: q.id,
      studyItemId: q.studyItemId || null,
      quizType: q.quizType,
      prompt: q.prompt,
      options: q.options || [],
      answer: q.answer,
      explanation: q.explanation,
    })),
  };
}

export function submitQuiz(store, userId, { subjectId = null, quizType = 'mcq', questions = [], answers = {} }) {
  if (!Array.isArray(questions) || !questions.length) {
    throw new Error('Test savollari topilmadi.');
  }
  const today = todayInTashkent();
  const now = new Date().toISOString();
  let correctCount = 0;

  const evaluated = questions.map(q => {
    const userAns = String(answers[q.id] ?? q.userAnswer ?? '').trim();
    const expected = String(q.answer || '').trim();
    const isCorrect = userAns.toLowerCase() === expected.toLowerCase();
    if (isCorrect) correctCount += 1;

    if (q.studyItemId) {
      const item = store.db.prepare('SELECT * FROM study_items WHERE id=? AND user_id=?').get(q.studyItemId, userId);
      if (item) {
        let nextInterval = 1;
        if (isCorrect) {
          const curIdx = SRS_INTERVALS.indexOf(Number(item.interval_days));
          const nextIdx = curIdx >= 0 ? Math.min(SRS_INTERVALS.length - 1, curIdx + 1) : 1;
          nextInterval = SRS_INTERVALS[nextIdx];
        }
        const nextReview = shiftIsoDate(today, nextInterval);
        const newMastery = isCorrect
          ? Math.min(100, Number(item.mastery_score || 40) + 15)
          : Math.max(15, Number(item.mastery_score || 40) - 18);
        store.db
          .prepare(
            'UPDATE study_items SET mastery_score=?, correct_count=?, wrong_count=?, interval_days=?, next_review_date=?, last_reviewed_at=? WHERE id=? AND user_id=?'
          )
          .run(
            newMastery,
            Number(item.correct_count || 0) + (isCorrect ? 1 : 0),
            Number(item.wrong_count || 0) + (isCorrect ? 0 : 1),
            nextInterval,
            nextReview,
            now,
            item.id,
            userId
          );
      }
    }

    return {
      id: q.id,
      studyItemId: q.studyItemId || null,
      prompt: q.prompt,
      expected,
      userAnswer: userAns,
      isCorrect,
      explanation: q.explanation || '',
    };
  });

  const scorePct = Math.round((correctCount / evaluated.length) * 100);
  const id = randomUUID();
  store.db
    .prepare(
      'INSERT INTO quiz_attempts (id, user_id, subject_id, quiz_type, total_questions, correct_count, score_pct, questions_json, date, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)'
    )
    .run(id, userId, subjectId || null, quizType, evaluated.length, correctCount, scorePct, JSON.stringify(evaluated), today, now);

  return {
    id,
    date: today,
    quizType,
    totalQuestions: evaluated.length,
    correctCount,
    scorePct,
    wrongItems: evaluated.filter(e => !e.isCorrect),
    evaluated,
  };
}

export function getFocusState(store, userId) {
  const today = todayInTashkent();
  const active = store.db
    .prepare("SELECT * FROM focus_sessions WHERE user_id=? AND status='active' ORDER BY started_at DESC LIMIT 1")
    .get(userId);
  const rows = store.db
    .prepare('SELECT * FROM focus_sessions WHERE user_id=? ORDER BY started_at DESC LIMIT 30')
    .all(userId);
  const todayMinutes = rows
    .filter(r => r.date === today && r.status !== 'active')
    .reduce((s, r) => s + Number(r.actual_minutes || 0), 0);
  const limits = listAppLimits(store, userId);

  return {
    activeSession: active
      ? {
          id: active.id,
          durationMinutes: active.duration_minutes,
          blockedApps: JSON.parse(active.blocked_apps_json || '[]'),
          subjectName: active.subject_name,
          startedAt: active.started_at,
        }
      : null,
    todayFocusMinutes: todayMinutes,
    completedCount: rows.filter(r => r.status === 'completed').length,
    suggestedBlockedApps: limits.filter(l => l.focusBlocked).map(l => l.displayName),
    recentSessions: rows.slice(0, 10).map(r => ({
      id: r.id,
      durationMinutes: r.duration_minutes,
      actualMinutes: r.actual_minutes,
      subjectName: r.subject_name,
      status: r.status,
      emergencyReason: r.emergency_reason,
      date: r.date,
      startedAt: r.started_at,
    })),
  };
}

export function startFocusSession(store, userId, { durationMinutes = 25, blockedApps = [], subjectName = '' }) {
  const existing = store.db.prepare("SELECT id FROM focus_sessions WHERE user_id=? AND status='active'").get(userId);
  if (existing) {
    store.db.prepare("UPDATE focus_sessions SET status='completed', ended_at=? WHERE id=?").run(new Date().toISOString(), existing.id);
  }
  const duration = Math.max(5, Math.min(180, Math.round(Number(durationMinutes) || 25)));
  const blocked = Array.isArray(blockedApps) ? blockedApps.map(x => String(x).trim()).filter(Boolean).slice(0, 15) : [];
  const id = randomUUID();
  const now = new Date().toISOString();
  store.db
    .prepare(
      'INSERT INTO focus_sessions (id, user_id, duration_minutes, actual_minutes, blocked_apps_json, subject_name, status, emergency_reason, started_at, ended_at, date) VALUES (?,?,?,?,?,?,?,?,?,?,?)'
    )
    .run(id, userId, duration, 0, JSON.stringify(blocked), String(subjectName || '').trim().slice(0, 80), 'active', '', now, '', todayInTashkent());
  return getFocusState(store, userId);
}

export function finishFocusSession(store, userId, { sessionId = '', status = 'completed', actualMinutes = null, emergencyReason = '' }) {
  const row = sessionId
    ? store.db.prepare('SELECT * FROM focus_sessions WHERE id=? AND user_id=?').get(sessionId, userId)
    : store.db.prepare("SELECT * FROM focus_sessions WHERE user_id=? AND status='active' ORDER BY started_at DESC LIMIT 1").get(userId);
  if (!row) throw new Error('Faol fokus sessiyasi topilmadi.');
  const elapsedMs = Math.max(0, Date.now() - Date.parse(row.started_at));
  const computedMins = Math.max(1, Math.min(row.duration_minutes, Math.round(elapsedMs / 60000) || (status === 'completed' ? row.duration_minutes : 1)));
  const finalMins = actualMinutes !== null ? Math.max(0, Math.min(180, Math.round(Number(actualMinutes)))) : computedMins;
  const finalStatus = status === 'emergency_exit' ? 'emergency_exit' : 'completed';

  store.db
    .prepare('UPDATE focus_sessions SET status=?, actual_minutes=?, emergency_reason=?, ended_at=? WHERE id=? AND user_id=?')
    .run(finalStatus, finalMins, String(emergencyReason || '').trim().slice(0, 200), new Date().toISOString(), row.id, userId);
  return getFocusState(store, userId);
}

export function buildDailyReport(store, userId, targetDate = todayInTashkent()) {
  const settings = getDisciplineSettings(store, userId);
  const journals = store.list(userId, 'journal').filter(j => j.data.date === targetDate);
  const allTasks = store.list(userId, 'task');
  const todayTasksDone = allTasks.filter(t => t.data.done && (!t.data.date || t.data.date === targetDate));
  const openTasks = allTasks.filter(t => !t.data.done);

  const studyJournalMins = journals.reduce((s, j) => s + (Number(j.data.studyMinutes) || 0), 0);
  const sleepHours = journals.reduce((s, j) => s + (Number(j.data.sleepHours) || 0), 0);
  const screen = getScreenTimeSummary(store, userId, targetDate);
  const focus = getFocusState(store, userId);

  const todayStudyItems = store.db
    .prepare('SELECT si.*, sub.name AS subject_name FROM study_items si LEFT JOIN subjects sub ON sub.id=si.subject_id WHERE si.user_id=? AND si.created_date=?')
    .all(userId, targetDate);
  const dueReviews = store.db
    .prepare('SELECT COUNT(*) AS cnt FROM study_items WHERE user_id=? AND next_review_date<=?')
    .get(userId, targetDate).cnt;
  const todayQuizzes = store.db
    .prepare('SELECT * FROM quiz_attempts WHERE user_id=? AND date=? ORDER BY created_at DESC')
    .all(userId, targetDate);
  const avgQuizScore = todayQuizzes.length
    ? Math.round(todayQuizzes.reduce((s, q) => s + Number(q.score_pct || 0), 0) / todayQuizzes.length)
    : null;

  const totalEduMinutes = studyJournalMins + (screen.daily.categories.education || 0) + focus.todayFocusMinutes;

  const achievements = [];
  if (totalEduMinutes > 0) achievements.push(`Ta’lim va fokusga jami ${totalEduMinutes} daqiqa sarflandi.`);
  if (todayStudyItems.length > 0) achievements.push(`${todayStudyItems.length} ta yangi o‘quv materiali / so‘z o‘zlashtirildi.`);
  if (todayTasksDone.length > 0) achievements.push(`${todayTasksDone.length} ta vazifa muvaffaqiyatli yakunlandi.`);
  if (todayQuizzes.length > 0) achievements.push(`${todayQuizzes.length} ta test yechildi (o‘rtacha natija: ${avgQuizScore}%).`);
  if (!achievements.length) achievements.push('Bugungi hisobot uchun birinchi o‘qish, fokus yoki vazifa qaydingizni kiriting.');

  const improvements = [];
  if (screen.exceeded.length) {
    improvements.push(
      `Limitdan oshgan ilovalar: ${screen.exceeded.map(a => `${a.appName} (${a.dailyMinutes}/${a.dailyLimitMinutes} daq)`).join(', ')}.`
    );
  }
  if (openTasks.length) {
    improvements.push(`${openTasks.length} ta bajarilmagan vazifa qoldi — eng muhim 1 tasini birinchi o‘ringa qo‘ying.`);
  }
  if (sleepHours > 0 && sleepHours < 7) {
    improvements.push(`Uyqu vaqti ${sleepHours} soat — tiklanish uchun kamida 7–8 soat uyquga harakat qiling.`);
  }
  if (dueReviews > 0) {
    improvements.push(`Spaced Repetition jadvalida takrorlash vaqti kelgan ${dueReviews} ta material kutmoqda.`);
  }
  if (!improvements.length) improvements.push('Kunlik reja va intizom me’yorida ushlab turilibdi.');

  const tonePrefix = settings.mentorMode === 'strict'
    ? 'Aniq reja:'
    : settings.mentorMode === 'supportive'
      ? 'Yumshoq qadam:'
      : 'Muvozanatli tavsiya:';

  const tomorrowTips = [
    dueReviews > 0
      ? `${tonePrefix} Ertalab ${dueReviews} ta Spaced Repetition so‘zi/materiali bo‘yicha tezkor test yechib oling.`
      : `${tonePrefix} Ertalab 25 daqiqalik Fokus sessiyasi bilan kunni boshlang.`,
    openTasks.length
      ? `${tonePrefix} «${openTasks[0].data.title}» vazifasini kunning birinchi yarmida yakunlang.`
      : `${tonePrefix} Yangi kun uchun 2–3 ta aniq vazifa belgilab qo‘ying.`,
    screen.exceeded.length
      ? `${tonePrefix} ${screen.exceeded[0].appName} da Fokus rejimidan foydalanib, chalg‘ishni kamaytiring.`
      : `${tonePrefix} Darslar orasida 5–10 daqiqa tanaffus va ${settings.sleepStart} gacha dam olish tartibini saqlang.`,
  ];

  return {
    date: targetDate,
    mentorMode: settings.mentorMode,
    mentorInfo: settings.mentorInfo,
    achievements,
    improvements,
    screenTime: {
      totalMinutes: screen.daily.totalMinutes,
      socialMinutes: screen.daily.categories.social || 0,
      messengerMinutes: screen.daily.categories.messenger || 0,
      gamesMinutes: screen.daily.categories.games || 0,
      educationMinutes: screen.daily.categories.education || 0,
      exceeded: screen.exceeded,
      hasRealData: screen.hasRealData,
    },
    education: {
      journalStudyMinutes: studyJournalMins,
      focusMinutes: focus.todayFocusMinutes,
      totalEducationMinutes: totalEduMinutes,
      newItemsCount: todayStudyItems.length,
      dueReviewsCount: dueReviews,
    },
    quizzes: {
      attemptsCount: todayQuizzes.length,
      avgScorePct: avgQuizScore,
    },
    tasks: {
      doneCount: todayTasksDone.length,
      openCount: openTasks.length,
      openTitles: openTasks.slice(0, 5).map(t => t.data.title),
    },
    restAndSleep: {
      sleepHours,
      sleepWindow: `${settings.sleepStart}–${settings.sleepEnd}`,
      note: sleepHours >= 7 ? 'Uyqu va dam olish me’yorida.' : sleepHours > 0 ? 'Uyqu biroz kam — bugun ertaroq dam oling.' : 'Bugungi uyqu soati hali kiritilmagan.',
    },
    tomorrowTips,
  };
}
