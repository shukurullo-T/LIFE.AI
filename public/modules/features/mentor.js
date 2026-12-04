export function createMentorView(ctx) {
  const {
    h, React, Icon, Button, Panel, Empty, Field,
    discipline, setDiscipline, reload, notice, api,
    mentorTab, setMentorTab,
    activeQuiz, setActiveQuiz, quizAnswers, setQuizAnswers, quizResult, setQuizResult,
    focusRemainingSec, startFocus, finishFocus,
  } = ctx;

  const subjects = discipline?.subjects || [];
  const focus = discipline?.focus || { activeSession: null, todayFocusMinutes: 0, completedCount: 0, suggestedBlockedApps: [], recentSessions: [] };
  const limits = discipline?.screenTime?.limits || [];

  const quizTypeLabels = [
    ['mcq', 'A, B, C, D variantli test'],
    ['en_uz', 'Inglizchadan o‘zbekchaga tarjima'],
    ['uz_en', 'O‘zbekchadan inglizchaga tarjima'],
    ['fill_blank', 'Bo‘sh joylarni to‘ldirish'],
    ['grammar', 'Grammatik testlar'],
    ['coding', 'Dasturlash savollari (JS/Node/SQL)'],
    ['logic', 'Mantiqiy savollar'],
  ];

  function fmtSec(totalSec) {
    const s = Math.max(0, Math.floor(totalSec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }

  return function renderMentor() {
    const tab = mentorTab || 'subjects';
    const dueTotal = subjects.reduce((sum, s) => sum + (s.dueReviewCount || 0), 0);

    return h(React.Fragment, null,
      h('div', { className: 'page-head' },
        h('div', null,
          h('div', { className: 'eyebrow' }, 'AI TA’LIM MURABBIYI & FOKUS'),
          h('h1', null, 'Ta’lim, AI Testlar va Fokus Rejimi'),
          h('p', null, 'Fanlaringiz, o‘rgangan so‘z/mavzularingiz, Spaced Repetition (1–3–7–14–30 kun) testlari va Pomodoro fokus sessiyalari.')
        ),
        h('div', { className: 'subtabs-bar' },
          h('button', { type: 'button', className: 'subtab-btn ' + (tab === 'subjects' ? 'active' : ''), onClick: () => setMentorTab('subjects') }, 'Fanlar & Materiallar'),
          h('button', { type: 'button', className: 'subtab-btn ' + (tab === 'quiz' ? 'active' : ''), onClick: () => setMentorTab('quiz') }, `AI Testlar (${dueTotal} takror)`),
          h('button', { type: 'button', className: 'subtab-btn ' + (tab === 'focus' ? 'active' : ''), onClick: () => setMentorTab('focus') }, focus.activeSession ? 'Fokus FAOL ●' : 'Fokus Rejimi')
        )
      ),

      tab === 'subjects' && h('div', { className: 'content-grid' },
        h(Panel, { title: 'Yangi fan qo‘shish', aside: h('span', { className: 'wope-badge green' }, `${subjects.length} ta fan`) },
          h('form', {
            className: 'form-stack',
            onSubmit: async e => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              try {
                await api('/api/discipline/subjects', {
                  method: 'POST',
                  body: {
                    name: fd.get('name'),
                    category: fd.get('category'),
                    dailyGoalMinutes: Number(fd.get('dailyGoalMinutes') || 45),
                    dailyGoalWords: Number(fd.get('dailyGoalWords') || 50),
                    currentLevel: fd.get('currentLevel'),
                  },
                });
                e.currentTarget.reset();
                await reload();
                notice('Fan va kunlik maqsad saqlandi!');
              } catch (err) {
                notice(err.message);
              }
            },
          },
            h(Field, { label: 'Fan nomi (masalan: Ingliz tili, IELTS, Matematika, Node.js)' },
              h('input', { name: 'name', required: true, placeholder: 'Ingliz tili' })
            ),
            h('div', { className: 'form-row-2' },
              h(Field, { label: 'Yo‘nalish' },
                h('select', { name: 'category', defaultValue: 'language' },
                  h('option', { value: 'language' }, 'Til o‘rganish (Ingliz tili / IELTS)'),
                  h('option', { value: 'coding' }, 'Dasturlash (JS / Node.js / IT)'),
                  h('option', { value: 'math' }, 'Matematika / Mantiq'),
                  h('option', { value: 'general' }, 'Boshqa fan')
                )
              ),
              h(Field, { label: 'Joriy daraja' },
                h('input', { name: 'currentLevel', defaultValue: 'B1 / O‘rta', placeholder: 'Boshlang‘ich, B1, Junior...' })
              )
            ),
            h('div', { className: 'form-row-2' },
              h(Field, { label: 'Kunlik o‘qish maqsadi (daqiqa)' },
                h('input', { name: 'dailyGoalMinutes', type: 'number', min: 10, max: 480, defaultValue: 45 })
              ),
              h(Field, { label: 'Kunlik so‘z / material maqsadi' },
                h('input', { name: 'dailyGoalWords', type: 'number', min: 5, max: 300, defaultValue: 50 })
              )
            ),
            h('div', { className: 'form-actions' },
              h('button', { type: 'submit', className: 'button primary' }, 'Fanni saqlash')
            )
          ),

          subjects.length > 0 && h(React.Fragment, null,
            h('div', { className: 'separator' }),
            h('h3', null, 'O‘rganilgan so‘z / mavzu / masala kiritish'),
            h('form', {
              className: 'form-stack',
              onSubmit: async e => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                const subjectId = String(fd.get('subjectId') || '');
                const itemType = String(fd.get('itemType') || 'word');
                const rawLines = String(fd.get('bulk') || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
                const items = rawLines.map(line => {
                  const sep = line.includes('=') ? '=' : line.includes('—') ? '—' : line.includes(':') ? ':' : '';
                  if (!sep) return { prompt: line, answer: 'Mustaqil takrorlash' };
                  const idx = line.indexOf(sep);
                  return { prompt: line.slice(0, idx).trim(), answer: line.slice(idx + 1).trim() };
                });
                try {
                  const res = await api('/api/discipline/study-items', {
                    method: 'POST',
                    body: { subjectId, itemType, items },
                  });
                  e.currentTarget.reset();
                  await reload();
                  notice(`${res.added?.length || 1} ta material xotiraga va takrorlash jadvaliga qo‘shildi!`);
                } catch (err) {
                  notice(err.message);
                }
              },
            },
              h('div', { className: 'form-row-2' },
                h(Field, { label: 'Fan tanlang' },
                  h('select', { name: 'subjectId', defaultValue: subjects[0]?.id },
                    subjects.map(s => h('option', { key: s.id, value: s.id }, s.name))
                  )
                ),
                h(Field, { label: 'Material turi' },
                  h('select', { name: 'itemType', defaultValue: 'word' },
                    h('option', { value: 'word' }, 'Yangi so‘z (Tarjima)'),
                    h('option', { value: 'topic' }, 'O‘rganilgan mavzu'),
                    h('option', { value: 'grammar' }, 'Grammatika qoidasi'),
                    h('option', { value: 'problem' }, 'Yechilgan masala'),
                    h('option', { value: 'code' }, 'Yozilgan kod / API')
                  )
                )
              ),
              h(Field, { label: 'Har bir qatorda 1 tadan kiriting («so‘z = tarjima/izoh» formatida)' },
                h('textarea', {
                  name: 'bulk',
                  rows: 4,
                  required: true,
                  placeholder: 'consistency = izchillik, barqarorlik\nasync/await = asinxron kodni kutish tuzilmasi',
                })
              ),
              h('div', { className: 'form-actions' },
                h('button', { type: 'submit', className: 'button primary' }, 'Materiallarni saqlash')
              )
            )
          )
        ),

        h(Panel, { title: 'Fanlar natijasi va Smart Baholash' },
          subjects.length
            ? h('div', { className: 'list-stack' },
                subjects.map(sub => h('div', { key: sub.id, className: 'discipline-card' },
                  h('div', { className: 'entry-top' },
                    h('div', null,
                      h('strong', null, sub.name),
                      h('span', { className: 'muted small', style: { marginLeft: '8px' } }, `${sub.currentLevel} · Maqsad: ${sub.dailyGoalMinutes} daq / ${sub.dailyGoalWords} ta`)
                    ),
                    h('button', {
                      type: 'button',
                      className: 'mini-icon',
                      onClick: async () => {
                        await api(`/api/discipline/subjects/${sub.id}`, { method: 'DELETE', body: {} });
                        await reload();
                      },
                    }, h(Icon, { name: 'trash', size: 15 }))
                  ),
                  h('div', { className: 'discipline-metrics-row' },
                    h('span', { className: 'badge' }, `Bugun: ${sub.todayCount} / ${sub.dailyGoalWords}`),
                    h('span', { className: 'badge' }, `Jami: ${sub.totalItems} ta`),
                    h('span', { className: 'badge' }, `Sifat: ${sub.masteryPct}%`),
                    sub.dueReviewCount > 0 && h('span', { className: 'badge warn' }, `Takrorlash: ${sub.dueReviewCount} ta`)
                  ),
                  h('p', { className: 'small', style: { marginTop: '8px' } }, sub.evaluation?.message),
                  h('p', { className: 'muted small' }, sub.evaluation?.qualityNote),
                  sub.evaluation?.recommendTest && h('div', { className: 'form-actions', style: { marginTop: '8px' } },
                    h(Button, { kind: 'outline', onClick: () => setMentorTab('quiz') }, 'Test yechib sifatni tekshirish →')
                  )
                ))
              )
            : Empty('Hali fan qo‘shilmagan', 'Chap tomonda Ingliz tili, IELTS, Matematika yoki Node.js fanini qo‘shing — AI har birini alohida kuzatadi.')
        )
      ),

      tab === 'quiz' && h('div', { className: 'content-grid' },
        h(Panel, { title: 'Avtomatik AI Test Generator', aside: h('span', { className: 'wope-badge green' }, 'SRS: 1-3-7-14-30 kun') },
          h('form', {
            className: 'form-stack',
            onSubmit: async e => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              try {
                setQuizResult(null);
                setQuizAnswers({});
                const res = await api('/api/discipline/quizzes/generate', {
                  method: 'POST',
                  body: {
                    subjectId: fd.get('subjectId') || '',
                    quizType: fd.get('quizType'),
                    count: Number(fd.get('count') || 5),
                  },
                });
                setActiveQuiz(res.quiz);
                notice(`${res.quiz.questions.length} ta savoldan iborat test tayyor!`);
              } catch (err) {
                notice(err.message);
              }
            },
          },
            h(Field, { label: 'Fan (ixtiyoriy)' },
              h('select', { name: 'subjectId', defaultValue: subjects[0]?.id || '' },
                h('option', { value: '' }, 'Barcha fanlar / Umumiy'),
                subjects.map(s => h('option', { key: s.id, value: s.id }, `${s.name} (${s.dueReviewCount} takror)`))
              )
            ),
            h(Field, { label: 'Test turi' },
              h('select', { name: 'quizType', defaultValue: 'mcq' },
                quizTypeLabels.map(([val, label]) => h('option', { key: val, value: val }, label))
              )
            ),
            h(Field, { label: 'Savollar soni' },
              h('select', { name: 'count', defaultValue: '5' },
                ['3', '5', '8', '10'].map(n => h('option', { key: n, value: n }, `${n} ta savol`))
              )
            ),
            h('p', { className: 'small muted' }, 'Tizim avval xato qilgan savollaringiz va Spaced Repetition (1, 3, 7, 14, 30 kun) muddati kelgan so‘zlarni birinchi navbatda chiqaradi.'),
            h('div', { className: 'form-actions' },
              h('button', { type: 'submit', className: 'button primary' }, 'Yangi test tuzish')
            )
          )
        ),

        h(Panel, { title: activeQuiz ? `Test: ${activeQuiz.subjectName}` : 'Test maydoni' },
          activeQuiz
            ? h('div', { className: 'form-stack' },
                activeQuiz.questions.map((q, idx) => h('div', { key: q.id, className: 'quiz-question-box' },
                  h('strong', null, `${idx + 1}. ${q.prompt}`),
                  q.options && q.options.length
                    ? h('div', { className: 'quiz-options' },
                        q.options.map((opt, oi) => h('label', { key: oi, className: 'quiz-opt ' + (quizAnswers[q.id] === opt ? 'selected' : '') },
                          h('input', {
                            type: 'radio',
                            name: `q_${q.id}`,
                            checked: quizAnswers[q.id] === opt,
                            onChange: () => setQuizAnswers(prev => ({ ...prev, [q.id]: opt })),
                          }),
                          h('span', null, `${String.fromCharCode(65 + oi)}) ${opt}`)
                        ))
                      )
                    : h('input', {
                        value: quizAnswers[q.id] || '',
                        onChange: e => setQuizAnswers(prev => ({ ...prev, [q.id]: e.target.value })),
                        placeholder: 'Javobingizni yozing...',
                        style: { marginTop: '8px' },
                      })
                )),
                !quizResult && h('div', { className: 'form-actions' },
                  h(Button, {
                    kind: 'primary',
                    onClick: async () => {
                      try {
                        const res = await api('/api/discipline/quizzes/submit', {
                          method: 'POST',
                          body: {
                            subjectId: activeQuiz.subjectId,
                            quizType: activeQuiz.quizType,
                            questions: activeQuiz.questions,
                            answers: quizAnswers,
                          },
                        });
                        setQuizResult(res.result);
                        await reload();
                        notice(`Natija: ${res.result.correctCount}/${res.result.totalQuestions} (${res.result.scorePct}%)`);
                      } catch (err) {
                        notice(err.message);
                      }
                    },
                  }, 'Javoblarni tekshirish')
                ),
                quizResult && h('div', { className: 'quiz-result-box' },
                  h('h3', null, `Natija: ${quizResult.correctCount} / ${quizResult.totalQuestions} (${quizResult.scorePct}%)`),
                  h('p', { className: 'small muted' }, 'To‘g‘ri javoblar keyingi SRS bosqichiga (1→3→7→14→30 kun) o‘tdi; xato javoblar ertangi takrorlashga belgilandi.'),
                  quizResult.evaluated.map((ev, i) => h('div', { key: ev.id, className: 'quiz-eval-line ' + (ev.isCorrect ? 'ok' : 'err') },
                    h('strong', null, `${i + 1}. ${ev.isCorrect ? '✅ To‘g‘ri' : '❌ Xato'}: ${ev.prompt}`),
                    !ev.isCorrect && h('p', { className: 'small' }, `Sizning javobingiz: «${ev.userAnswer || 'bo‘sh'}» · To‘g‘ri javob: «${ev.expected}»`),
                    ev.explanation && h('p', { className: 'muted small' }, `Izoh: ${ev.explanation}`)
                  ))
                )
              )
            : Empty('Test hali tuzilmagan', 'Chap tomondan fan va test turini tanlab «Yangi test tuzish» tugmasini bosing.')
        )
      ),

      tab === 'focus' && h('div', { className: 'content-grid' },
        h(Panel, { title: 'Pomodoro Fokus Taymeri', aside: h('span', { className: 'wope-badge green' }, `Bugun: ${focus.todayFocusMinutes} daq`) },
          focus.activeSession
            ? h('div', { className: 'focus-live-box' },
                h('div', { className: 'eyebrow' }, 'CHUQUR FOKUS FAOL'),
                h('div', { className: 'focus-clock' }, fmtSec(focusRemainingSec)),
                h('p', { className: 'muted small' },
                  `Mavzu: ${focus.activeSession.subjectName || 'Umumiy dars/ish'} · Cheklangan ilovalar: ${(focus.activeSession.blockedApps || []).join(', ') || 'yo‘q'}`
                ),
                h('div', { className: 'form-actions', style: { justifyContent: 'center', marginTop: '14px' } },
                  h(Button, {
                    kind: 'primary',
                    onClick: () => finishFocus(focus.activeSession.id, 'completed'),
                  }, 'Yakunlash va saqlash'),
                  h(Button, {
                    kind: 'danger',
                    onClick: () => {
                      const reason = window.prompt('Favqulodda chiqish sababi (ixtiyoriy):', 'Muhim ish chiqib qoldi');
                      if (reason !== null) finishFocus(focus.activeSession.id, 'emergency_exit', reason);
                    },
                  }, 'Favqulodda chiqish')
                )
              )
            : h('form', {
                className: 'form-stack',
                onSubmit: async e => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  const blockedApps = fd.getAll('blockedApps');
                  await startFocus({
                    durationMinutes: Number(fd.get('durationMinutes') || 25),
                    subjectName: fd.get('subjectName'),
                    blockedApps,
                  });
                },
              },
                h(Field, { label: 'Fokus davomiyligi' },
                  h('select', { name: 'durationMinutes', defaultValue: '25' },
                    h('option', { value: '25' }, '25 daqiqa (Klassik Pomodoro + 5 daq tanaffus)'),
                    h('option', { value: '45' }, '45 daqiqa (Chuqur o‘qish + 10 daq tanaffus)'),
                    h('option', { value: '60' }, '60 daqiqa (Intensiv dasturlash / IELTS)')
                  )
                ),
                h(Field, { label: 'Fokus mavzusi' },
                  h('input', { name: 'subjectName', placeholder: 'Masalan: Ingliz tili 50 ta so‘z yoki Node.js backend' })
                ),
                h(Field, { label: 'Fokus vaqtida cheklanadigan ilovalar (Windows Agent & Kengaytma)' },
                  h('div', { className: 'focus-apps-grid' },
                    (limits.length ? limits : [{ appName: 'instagram', displayName: 'Instagram', focusBlocked: true }, { appName: 'tiktok', displayName: 'TikTok', focusBlocked: true }, { appName: 'youtube', displayName: 'YouTube', focusBlocked: true }, { appName: 'games', displayName: 'O‘yinlar', focusBlocked: true }]).map(app =>
                      h('label', { key: app.appName, className: 'chip-check' },
                        h('input', { type: 'checkbox', name: 'blockedApps', value: app.displayName, defaultChecked: app.focusBlocked }),
                        h('span', null, app.displayName)
                      )
                    )
                  )
                ),
                h('div', { className: 'form-actions' },
                  h('button', { type: 'submit', className: 'button primary' }, 'Fokus rejimini boshlash')
                )
              )
        ),

        h(Panel, { title: 'Fokus statistikasi va oxirgi sessiyalar' },
          h('div', { className: 'discipline-metrics-row', style: { marginBottom: '12px' } },
            h('span', { className: 'badge' }, `Bugungi fokus: ${focus.todayFocusMinutes} daqiqa`),
            h('span', { className: 'badge' }, `Yakunlangan sessiyalar: ${focus.completedCount} ta`)
          ),
          focus.recentSessions?.length
            ? h('div', { className: 'list-stack' },
                focus.recentSessions.map(s => h('div', { key: s.id, className: 'task-line' },
                  h('div', { className: 'task-text' },
                    h('strong', null, `${s.subjectName || 'Fokus'} (${s.actualMinutes || s.durationMinutes} daq)`),
                    h('small', null, `${s.date} · ${s.status === 'completed' ? '✅ Yakunlandi' : s.status === 'emergency_exit' ? `⚠️ Favqulodda chiqish (${s.emergencyReason || 'sababsiz'})` : '⏳ Jarayonda'}`)
                  )
                ))
              )
            : Empty('Hali fokus sessiyasi yo‘q', '25, 45 yoki 60 daqiqalik birinchi fokus sessiyasini boshlang!')
        )
      )
    );
  };
}
