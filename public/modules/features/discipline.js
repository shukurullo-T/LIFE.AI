export function createDisciplineView(ctx) {
  const {
    h, React, Button, Panel, Empty, Field,
    discipline, reload, notice, api, speak,
    disciplineTab, setDisciplineTab,
    syncToken, setSyncToken,
    notifPermission, requestNotifPermission,
    displayHours,
  } = ctx;

  const settings = discipline?.settings || {
    mentorMode: 'balanced',
    sleepStart: '23:00',
    sleepEnd: '07:00',
    notificationsEnabled: true,
    maxNotificationsPerDay: 6,
    trackingConsent: false,
    hasSyncToken: false,
  };
  const screen = discipline?.screenTime || {
    date: '',
    daily: { totalMinutes: 0, categories: {} },
    weekly: { totalMinutes: 0, categories: {} },
    monthly: { totalMinutes: 0, categories: {} },
    apps: [],
    exceeded: [],
    limits: [],
    hasRealData: false,
  };
  const notifState = discipline?.notifications || { suppressed: null, notifications: [] };
  const report = discipline?.dailyReport;

  const [windowTab, setWindowTab] = React.useState('daily');
  const activeStats = windowTab === 'monthly' ? screen.monthly : windowTab === 'weekly' ? screen.weekly : screen.daily;

  const mentorModes = [
    ['strict', 'Strict Mentor', 'Talabchan, aniq va vaqt qadrini eslatuvchi murabbiy'],
    ['balanced', 'Balanced Mentor', 'Intizom va dam olish o‘rtasidagi muvozanat'],
    ['supportive', 'Supportive Mentor', 'Ruhlantiruvchi, tushunarli va bosimsiz yordamchi'],
  ];

  return function renderDiscipline() {
    const tab = disciplineTab || 'screentime';

    return h(React.Fragment, null,
      h('div', { className: 'page-head' },
        h('div', null,
          h('div', { className: 'eyebrow' }, 'INTIZOM, EKRAN VAQTI & KUNLIK HISOBOT'),
          h('h1', null, 'Aqlli Intizom Tizimi'),
          h('p', null, 'Ekran vaqti limitlari, aqlli ogohlantirishlar, 3 ta murabbiy rejimi va shaxsiy kunlik hisobot.')
        ),
        h('div', { className: 'subtabs-bar' },
          h('button', { type: 'button', className: 'subtab-btn ' + (tab === 'screentime' ? 'active' : ''), onClick: () => setDisciplineTab('screentime') }, 'Ekran vaqti & Limitlar'),
          h('button', { type: 'button', className: 'subtab-btn ' + (tab === 'report' ? 'active' : ''), onClick: () => setDisciplineTab('report') }, 'Kunlik Hisobot & Rejim'),
          h('button', { type: 'button', className: 'subtab-btn ' + (tab === 'devices' ? 'active' : ''), onClick: () => setDisciplineTab('devices') }, 'Qurilmalar & Agentlar')
        )
      ),

      tab === 'screentime' && h(React.Fragment, null,
        h('div', { className: 'privacy-banner' },
          h('strong', null, '🛡️ Maxfiylik kafolati: '),
          'LIFE AI faqat ilova nomi va foydalanish davomiyligini qayd etadi. Shaxsiy yozishmalar, parollar yoki boshqa insonlar ma’lumotlari hech qachon o‘qilmaydi va yashirin kuzatuv olib borilmaydi.'
        ),

        h('div', { className: 'content-grid' },
          h(Panel, {
            title: 'Ekran vaqti statistikasi',
            aside: h('div', { className: 'seg-inline' },
              [['daily', 'Kunlik'], ['weekly', 'Haftalik'], ['monthly', 'Oylik']].map(([k, lbl]) =>
                h('button', { key: k, type: 'button', className: 'seg-mini ' + (windowTab === k ? 'active' : ''), onClick: () => setWindowTab(k) }, lbl)
              )
            ),
          },
            h('div', { className: 'discipline-metrics-row', style: { marginBottom: '14px' } },
              h('span', { className: 'badge' }, `Jami ekran vaqti: ${displayHours(activeStats.totalMinutes)}`),
              h('span', { className: 'badge' }, `Ijtimoiy tarmoq: ${displayHours(activeStats.categories?.social || 0)}`),
              h('span', { className: 'badge' }, `Messenjer: ${displayHours(activeStats.categories?.messenger || 0)}`),
              h('span', { className: 'badge' }, `O‘yinlar: ${displayHours(activeStats.categories?.games || 0)}`),
              h('span', { className: 'badge ok' }, `Ta’lim / Kod: ${displayHours(activeStats.categories?.education || 0)}`)
            ),
            screen.exceeded?.length > 0 && h('div', { className: 'alert-banner' },
              `⚠️ Limit oshishi: ${screen.exceeded.map(a => `${a.appName} (${a.dailyMinutes}/${a.dailyLimitMinutes} daq)`).join(', ')}`
            ),
            screen.apps.length
              ? h('div', { className: 'list-stack' },
                  screen.apps.map(a => h('div', { key: a.appKey, className: 'discipline-card' },
                    h('div', { className: 'entry-top' },
                      h('strong', null, a.appName),
                      h('span', { className: 'badge ' + (a.exceeded ? 'warn' : '') },
                        `Bugun: ${a.dailyMinutes} daq` + (a.dailyLimitMinutes ? ` / Limit: ${a.dailyLimitMinutes} daq` : '')
                      )
                    ),
                    h('p', { className: 'muted small' },
                      `Haftalik: ${a.weeklyMinutes} daq · Oylik: ${a.monthlyMinutes} daq · Kategoriya: ${a.category} · Manba: ${a.sources.join(', ')}`
                    )
                  ))
                )
              : Empty('Hali haqiqiy ekran vaqti kiritilmagan', 'LIFE AI soxta raqamlar ko‘rsatmaydi. Pastdan faoliyatni qo‘lda kiriting yoki «Qurilmalar & Agentlar» bo‘limida Windows/Brauzer kuzatuvchisini ulang.')
          ),

          h(Panel, { title: 'Qo‘lda kiritish va Limitlar (Instagram: 30 daq)' },
            h('h3', null, 'Qo‘lda faoliyat / ekran vaqti kiritish'),
            h('p', { className: 'muted small' }, 'Avtomatik o‘lchab bo‘lmaydigan telefon yoki kitob/o‘qish vaqtini aniq qayd qiling.'),
            h('form', {
              className: 'form-stack',
              onSubmit: async e => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                try {
                  await api('/api/discipline/screen-time/manual', {
                    method: 'POST',
                    body: {
                      appName: fd.get('appName'),
                      category: fd.get('category'),
                      minutes: Number(fd.get('minutes') || 0),
                      platform: fd.get('platform'),
                    },
                  });
                  e.currentTarget.reset();
                  await reload();
                  notice('Ekran vaqti saqlandi va limitlar tekshirildi!');
                } catch (err) {
                  notice(err.message);
                }
              },
            },
              h('div', { className: 'form-row-2' },
                h(Field, { label: 'Ilova yoki faoliyat nomi' },
                  h('input', { name: 'appName', required: true, placeholder: 'Instagram, Telegram, YouTube, VS Code...' })
                ),
                h(Field, { label: 'Kategoriya' },
                  h('select', { name: 'category', defaultValue: 'social' },
                    h('option', { value: 'social' }, 'Ijtimoiy tarmoq (Instagram/TikTok/YouTube)'),
                    h('option', { value: 'messenger' }, 'Messenjer (Telegram/WhatsApp)'),
                    h('option', { value: 'games' }, 'O‘yinlar'),
                    h('option', { value: 'education' }, 'Ta’lim / Dasturlash')
                  )
                )
              ),
              h('div', { className: 'form-row-2' },
                h(Field, { label: 'Sarflangan vaqt (daqiqa)' },
                  h('input', { name: 'minutes', type: 'number', min: 1, max: 1440, defaultValue: 30, required: true })
                ),
                h(Field, { label: 'Qurilma' },
                  h('select', { name: 'platform', defaultValue: 'manual' },
                    h('option', { value: 'manual' }, 'Qo‘lda tasdiqlash'),
                    h('option', { value: 'android' }, 'Telefon (Android)'),
                    h('option', { value: 'ios' }, 'Telefon (iPhone)'),
                    h('option', { value: 'windows' }, 'Kompyuter (Windows)')
                  )
                )
              ),
              h('div', { className: 'form-actions' },
                h('button', { type: 'submit', className: 'button primary' }, 'Vaqtni qo‘shish')
              )
            ),

            h('div', { className: 'separator' }),
            h('h3', null, 'Ilova limitini sozlash'),
            h('form', {
              className: 'form-stack',
              onSubmit: async e => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                try {
                  await api('/api/discipline/screen-time/limits', {
                    method: 'POST',
                    body: {
                      appName: fd.get('limitApp'),
                      dailyLimitMinutes: Number(fd.get('dailyLimitMinutes') || 30),
                      focusBlocked: true,
                    },
                  });
                  await reload();
                  notice('Ilova limiti yangilandi!');
                } catch (err) {
                  notice(err.message);
                }
              },
            },
              h('div', { className: 'form-row-2' },
                h(Field, { label: 'Ilova' },
                  h('input', { name: 'limitApp', defaultValue: 'Instagram', required: true })
                ),
                h(Field, { label: 'Kunlik limit (daqiqa)' },
                  h('input', { name: 'dailyLimitMinutes', type: 'number', min: 5, max: 720, defaultValue: 30, required: true })
                )
              ),
              h('div', { className: 'form-actions' },
                h('button', { type: 'submit', className: 'button outline' }, 'Limitni saqlash')
              )
            ),
            screen.limits?.length > 0 && h('div', { className: 'discipline-metrics-row', style: { marginTop: '10px' } },
              screen.limits.map(l => h('span', { key: l.appName, className: 'badge' }, `${l.displayName}: ${l.dailyLimitMinutes} daq`))
            )
          )
        )
      ),

      tab === 'report' && h('div', { className: 'content-grid' },
        h(Panel, {
          title: 'Aqlli Kunlik Hisobot',
          aside: report && h(Button, {
            kind: 'outline',
            icon: 'volume',
            onClick: () => speak(
              `Bugungi hisobot. Yutuqlar: ${report.achievements.join(' ')}. Ertangi tavsiyalar: ${report.tomorrowTips.join(' ')}`
            ),
          }, 'Ovozda eshitish'),
        },
          report
            ? h('div', { className: 'list-stack' },
                h('div', { className: 'discipline-card' },
                  h('strong', null, '🏆 Bugungi yutuqlar'),
                  h('ul', { className: 'report-list' }, report.achievements.map((a, i) => h('li', { key: i }, a)))
                ),
                h('div', { className: 'discipline-card' },
                  h('strong', null, '🛠️ Yaxshilash mumkin bo‘lgan ishlar'),
                  h('ul', { className: 'report-list' }, report.improvements.map((a, i) => h('li', { key: i }, a)))
                ),
                h('div', { className: 'discipline-metrics-row' },
                  h('span', { className: 'badge' }, `Ekran vaqti: ${report.screenTime.totalMinutes} daq`),
                  h('span', { className: 'badge' }, `Ta’lim & Fokus: ${report.education.totalEducationMinutes} daq`),
                  h('span', { className: 'badge' }, `Yangi so‘z/material: ${report.education.newItemsCount} ta`),
                  h('span', { className: 'badge' }, `Testlar: ${report.quizzes.attemptsCount} ta (${report.quizzes.avgScorePct ?? '-'}%)`),
                  h('span', { className: 'badge' }, `Vazifalar: ${report.tasks.doneCount} bajarildi / ${report.tasks.openCount} ochiq`),
                  h('span', { className: 'badge' }, `Uyqu: ${report.restAndSleep.sleepHours || 0} soat`)
                ),
                h('div', { className: 'discipline-card' },
                  h('strong', null, '🚀 Ertangi kun uchun 3 ta muhim tavsiya'),
                  h('ol', { className: 'report-list' }, report.tomorrowTips.map((t, i) => h('li', { key: i }, t)))
                )
              )
            : Empty('Hisobot yuklanmoqda', '')
        ),

        h(Panel, { title: 'AI Murabbiy Rejimi & Aqlli Ogohlantirishlar' },
          h('h3', null, 'AI Shaxsiyat Rejimi (Personality System)'),
          h('div', { className: 'list-stack', style: { marginBottom: '14px' } },
            mentorModes.map(([id, title, desc]) => h('button', {
              key: id,
              type: 'button',
              className: 'persona-card ' + (settings.mentorMode === id ? 'active' : ''),
              onClick: async () => {
                await api('/api/discipline/settings', { method: 'PATCH', body: { mentorMode: id } });
                await reload();
                notice(`AI murabbiy rejimi: ${title}`);
              },
            },
              h('strong', null, title),
              h('span', { className: 'muted small' }, desc)
            ))
          ),

          h('div', { className: 'separator' }),
          h('h3', null, 'Aqlli Push Ogohlantirishlar & Uyqu Vaqti'),
          h('form', {
            className: 'form-stack',
            onSubmit: async e => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              await api('/api/discipline/settings', {
                method: 'PATCH',
                body: {
                  sleepStart: fd.get('sleepStart'),
                  sleepEnd: fd.get('sleepEnd'),
                  maxNotificationsPerDay: Number(fd.get('maxNotificationsPerDay') || 6),
                  notificationsEnabled: fd.get('notificationsEnabled') === 'on',
                },
              });
              await reload();
              notice('Ogohlantirish va uyqu vaqti sozlamalari saqlandi!');
            },
          },
            h('div', { className: 'form-row-2' },
              h(Field, { label: 'Uyqu boshlanishi (bezovta qilmaslik)' },
                h('input', { name: 'sleepStart', type: 'time', defaultValue: settings.sleepStart })
              ),
              h(Field, { label: 'Uyqu tugashi' },
                h('input', { name: 'sleepEnd', type: 'time', defaultValue: settings.sleepEnd })
              )
            ),
            h('div', { className: 'form-row-2' },
              h(Field, { label: 'Kunlik maksimal ogohlantirishlar' },
                h('input', { name: 'maxNotificationsPerDay', type: 'number', min: 1, max: 20, defaultValue: settings.maxNotificationsPerDay })
              ),
              h('label', { className: 'chip-check', style: { alignSelf: 'end', marginBottom: '6px' } },
                h('input', { type: 'checkbox', name: 'notificationsEnabled', defaultChecked: settings.notificationsEnabled }),
                h('span', null, 'Ogohlantirishlar yoqilgan')
              )
            ),
            h('div', { className: 'form-actions' },
              h('button', { type: 'submit', className: 'button primary' }, 'Saqlash'),
              h(Button, { kind: 'outline', onClick: requestNotifPermission },
                notifPermission === 'granted' ? 'Brauzer Push faol ✓' : 'Brauzer Push ruxsatini yoqish'
              )
            )
          ),
          notifState.suppressed === 'sleep_hours' && h('p', { className: 'small muted', style: { marginTop: '8px' } }, '😴 Hozir uyqu vaqti — bildirishnomalar vaqtincha to‘xtatilgan.'),
          notifState.notifications?.length > 0 && h('div', { className: 'list-stack', style: { marginTop: '12px' } },
            notifState.notifications.slice(0, 5).map(n => h('div', { key: n.id, className: 'discipline-card' },
              h('strong', null, n.title),
              h('p', { className: 'small' }, n.body)
            ))
          )
        )
      ),

      tab === 'devices' && h('div', { className: 'content-grid' },
        h(Panel, { title: 'Ruxsat va Yagona Akkaunt Sinxronizatsiyasi' },
          h('div', { className: 'setting-row' },
            h('div', null,
              h('strong', null, 'Ekran vaqti avtomatik sinxronizatsiyasi ruxsati'),
              h('p', { className: 'muted small' }, 'Faqat siz ruxsat bersangiz Desktop Agent, Brauzer kengaytmasi va mobil ilova ma’lumot yubora oladi.')
            ),
            h(Button, {
              kind: settings.trackingConsent ? 'primary' : 'outline',
              onClick: async () => {
                await api('/api/discipline/settings', { method: 'PATCH', body: { trackingConsent: !settings.trackingConsent } });
                await reload();
                notice(!settings.trackingConsent ? 'Sinxronizatsiya ruxsati yoqildi!' : 'Ruxsat o‘chirildi.');
              },
            }, settings.trackingConsent ? 'Ruxsat berilgan ✓' : 'Ruxsat berish')
          ),
          h('div', { className: 'separator' }),
          h('h3', null, 'Qurilma Sinxronizatsiya Tokeni (API Bearer)'),
          h('p', { className: 'muted small' }, 'Windows Desktop Agent, Brauzer Extension va Android/iOS ilovalarni yagona akkauntingizga ulash uchun token yarating.'),
          h('div', { className: 'form-actions' },
            h(Button, {
              kind: 'primary',
              onClick: async () => {
                const res = await api('/api/discipline/sync-token', { method: 'POST', body: {} });
                setSyncToken(res.token);
                await reload();
                notice('Yangi sinxronizatsiya tokeni yaratildi!');
              },
            }, settings.hasSyncToken ? 'Yangi token yaratish (yangilash)' : 'Sinxronizatsiya tokeni yaratish')
          ),
          syncToken && h('div', { className: 'token-box', style: { marginTop: '12px' } },
            h('small', { className: 'muted' }, 'Ushbu tokenni nusxalab oling (faqat bir marta ko‘rsatiladi):'),
            h('code', null, syncToken)
          )
        ),

        h(Panel, { title: 'Platformalar bo‘yicha ulash (Haqiqiy OS API)' },
          h('div', { className: 'list-stack' },
            h('div', { className: 'discipline-card' },
              h('strong', null, '🪟 Windows Desktop Agent'),
              h('p', { className: 'small muted' }, 'Loyihadagi clients/windows-agent/life-ai-agent.ps1 skriptini PowerShell’da token bilan ishga tushiring — faol oyna dasturi nomini (xabar matnisiz) har 60 soniyada sinxronlaydi va Fokus blokirovkani ko‘rsatadi.')
            ),
            h('div', { className: 'discipline-card' },
              h('strong', null, '🌐 Brauzer Extension (Chrome / Edge / Yandex)'),
              h('p', { className: 'small muted' }, 'chrome://extensions → Developer mode → Load unpacked → loyihadagi clients/browser-extension papkasini tanlang va tokenni kiriting.')
            ),
            h('div', { className: 'discipline-card' },
              h('strong', null, '📱 Android (UsageStatsManager) & iOS (Screen Time API)'),
              h('p', { className: 'small muted' }, 'clients/mobile-sync papkasida Android UsageStatsManager (Kotlin) va iOS FamilyControls/DeviceActivity (Swift) modullari hamda POST /api/sync/screen-time shartnomasi joylashgan.')
            )
          )
        )
      )
    );
  };
}
