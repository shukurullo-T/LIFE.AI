// Privacy-preserving browser tracker: tracks active domain duration ONLY.
const TICK_MINUTES = 1;

function mapDomain(hostname) {
  const h = String(hostname || '').toLowerCase().replace(/^www\./, '');
  if (h.includes('instagram.com')) return { appName: 'Instagram', category: 'social' };
  if (h.includes('tiktok.com')) return { appName: 'TikTok', category: 'social' };
  if (h.includes('youtube.com') || h.includes('youtu.be')) return { appName: 'YouTube', category: 'social' };
  if (h.includes('telegram.org') || h === 't.me') return { appName: 'Telegram', category: 'messenger' };
  if (h.includes('github.com') || h.includes('stackoverflow.com') || h.includes('developer.mozilla.org')) {
    return { appName: h, category: 'education' };
  }
  return { appName: h || 'browser', category: 'other' };
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.alarms.create('lifeAiSyncTick', { periodInMinutes: TICK_MINUTES });
});

chrome.alarms.onAlarm.addListener(async alarm => {
  if (alarm.name !== 'lifeAiSyncTick') return;
  const { serverUrl = 'http://127.0.0.1:3000', syncToken = '', enabled = false } = await chrome.storage.local.get([
    'serverUrl',
    'syncToken',
    'enabled',
  ]);
  if (!enabled || !syncToken) return;

  const tabs = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  const activeUrl = tabs?.[0]?.url || '';
  if (!activeUrl.startsWith('http')) return;

  const hostname = new URL(activeUrl).hostname;
  const { appName, category } = mapDomain(hostname);

  try {
    const res = await fetch(`${serverUrl}/api/sync/screen-time`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${syncToken}`,
      },
      body: JSON.stringify({
        platform: 'browser',
        source: 'browser_extension',
        deviceId: 'chrome-ext',
        entries: [{ appName, category, minutes: TICK_MINUTES }],
      }),
    });
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data.notifications)) {
      for (const n of data.notifications) {
        chrome.notifications.create({
          type: 'basic',
          title: `LIFE AI · ${n.title}`,
          message: n.body,
          iconUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
        });
      }
    }
    const activeFocus = data.focus?.activeSession;
    if (activeFocus && Array.isArray(activeFocus.blockedApps)) {
      const blocked = activeFocus.blockedApps.some(b => appName.toLowerCase().includes(b.toLowerCase()));
      if (blocked) {
        chrome.notifications.create({
          type: 'basic',
          title: 'LIFE AI · Fokus Rejimi Faol',
          message: `${appName} fokus vaqtida cheklangan ilovalar ro‘yxatida! Darsga qaytamizmi?`,
          iconUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
        });
      }
    }
  } catch {}
});
