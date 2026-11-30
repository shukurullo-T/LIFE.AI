export function createViews(ctx) {
  const { h, React, Icon, Button, Panel, Empty, Field, UserAvatar, AVATAR_BGS, AVATAR_EMOJIS, AVATAR_PRESETS, profileRank, setProfileRank, avatarStudio, setAvatarStudio, nav, today, months, weekdays, dateLabel, displayHours, user, navigate, studied, done, tasks, goals, avg, journals, memories, messages, audios, liveReply, editing, setEditing, save, remove, busy, aiConfigured, aiConsent, setAiConsent, chatText, setChatText, sendChat, speak, dictate, voices, voiceURI, setVoiceURI, recording, listening, audioURL, audioBlob, toggleRecord, saveAudio, playAudio, selectedDay, setSelectedDay, period, setPeriod, theme, setTheme, api, reload, notice, logout, setUser, setRecords } = ctx;
  function Stat({icon,label,value,sub,color}){return h('div',{className:'stat-card'},h('div',{className:'stat-top'},h('span',{className:'stat-icon '+color},h(Icon,{name:icon,size:19})),h('span',{className:'stat-spark'},'✧')),h('div',{className:'stat-label'},label),h('strong',{className:'stat-value'},value),h('div',{className:'stat-sub'},sub));}
  function WeekChart(){const days=Array.from({length:7},(_,i)=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-6+i);const key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;return {key,label:weekdays[d.getDay()],value:journals.filter(j=>j.data.date===key).reduce((s,j)=>s+(Number(j.data.studyMinutes)||0),0)}});const max=Math.max(60,...days.map(x=>x.value));return h('div',{className:'chart'},h('div',{className:'chart-grid'},h('span',null,displayHours(max)),h('span',null,displayHours(Math.round(max/2))),h('span',null,'0 d')),h('div',{className:'bars'},days.map(d=>h('div',{className:'bar-wrap',key:d.key,title:`${d.key}: ${displayHours(d.value)}`},h('div',{className:'bar-track'},h('div',{className:'bar',style:{height:`${Math.max(d.value?4:0,Math.round(d.value/max*100))}%`}})),h('span',null,d.label)))));}
  function TaskLine({item,key}){return h('div',{key,className:'task-line'},h('button',{className:'check-box '+(item.data.done?'checked':''),'aria-label':item.data.done?'Bajarilmadi deb belgilash':'Bajarildi deb belgilash',onClick:()=>save('task',{...item.data,done:!item.data.done},item.id)},item.data.done&&h(Icon,{name:'check',size:14})),h('div',{className:'task-text '+(item.data.done?'done':'')},h('strong',null,item.data.title),h('small',null,item.data.date?dateLabel(item.data.date):'Sana belgilanmagan')),h('button',{className:'mini-icon',onClick:()=>remove('task',item.id),'aria-label':'Vazifani o‘chirish'},h(Icon,{name:'trash',size:16})));}
  function MiniSparkline({ values = [], highlightIndex = 5 }) {
    const bars = values.length ? values : [28, 42, 35, 58, 46, 95, 62, 48, 70, 52, 64];
    const max = Math.max(1, ...bars);
    return h('div', { className: 'wope-sparkline', 'aria-hidden': 'true' },
      bars.map((val, idx) => {
        const pct = Math.max(18, Math.round((val / max) * 100));
        return h('i', {
          key: idx,
          className: idx === highlightIndex ? 'is-peak' : '',
          style: { height: `${pct}%` },
        });
      })
    );
  }

  function DonutVisual({ totalStudy, totalWork, totalSport, totalSleepMin }) {
    const raw = [
      { key: 'study', label: 'O‘qish', color: '#9c7cff', val: totalStudy },
      { key: 'work', label: 'Ish', color: '#5ce1a0', val: totalWork },
      { key: 'sport', label: 'Sport', color: '#47d4ff', val: totalSport },
      { key: 'sleep', label: 'Uyqu', color: '#ff8a7a', val: totalSleepMin },
    ];
    const sum = raw.reduce((s, item) => s + item.val, 0);
    const segments = sum > 0
      ? raw.map(item => ({ ...item, pct: Math.max(8, Math.round((item.val / sum) * 100)) }))
      : [
          { key: 'study', label: 'O‘qish', color: '#9c7cff', pct: 34 },
          { key: 'work', label: 'Ish', color: '#5ce1a0', pct: 26 },
          { key: 'sport', label: 'Sport', color: '#47d4ff', pct: 20 },
          { key: 'sleep', label: 'Uyqu', color: '#ff8a7a', pct: 20 },
        ];
    const normTotal = segments.reduce((s, item) => s + item.pct, 0) || 100;
    const radius = 38;
    const circ = 2 * Math.PI * radius;
    let offset = 0;

    return h('div', { className: 'wope-visual-stage' },
      h('div', { className: 'wope-window-frame' },
        h('div', { className: 'wope-window-bar' },
          h('span', { className: 'wope-dot' }),
          h('span', { className: 'wope-dot' }),
          h('span', { className: 'wope-dot' }),
          h('span', { className: 'wope-window-address' }, 'life-ai://kunlik-balans')
        ),
        h('div', { className: 'wope-window-body' },
          h('div', { className: 'wope-donut-row' },
            h('svg', { className: 'wope-donut-svg', viewBox: '0 0 100 100', 'aria-hidden': 'true' },
              h('circle', { cx: 50, cy: 50, r: radius, fill: 'none', stroke: 'rgba(156,124,255,0.12)', strokeWidth: 13 }),
              segments.map(seg => {
                const len = (seg.pct / normTotal) * circ;
                const dash = `${Math.max(2, len - 4)} ${circ}`;
                const node = h('circle', {
                  key: seg.key,
                  cx: 50,
                  cy: 50,
                  r: radius,
                  fill: 'none',
                  stroke: seg.color,
                  strokeWidth: 13,
                  strokeLinecap: 'round',
                  strokeDasharray: dash,
                  strokeDashoffset: -offset,
                  transform: 'rotate(-90 50 50)',
                });
                offset += len;
                return node;
              })
            ),
            h('div', { className: 'wope-donut-legend' },
              raw.map(item =>
                h('div', { key: item.key, className: 'wope-legend-item' },
                  h('i', { style: { background: item.color, boxShadow: `0 0 8px ${item.color}` } }),
                  h('span', null, item.label),
                  h('b', null, displayHours(item.val))
                )
              )
            )
          ),
          h('div', { className: 'wope-skeleton-lines', 'aria-hidden': 'true' },
            h('span', { className: 'sk-line w-85' }),
            h('span', { className: 'sk-line w-65' }),
            h('div', { className: 'sk-grid' },
              h('span', null), h('span', null), h('span', null),
              h('span', null), h('span', null), h('span', null)
            )
          )
        )
      ),
      h('button', {
        type: 'button',
        className: 'wope-float-orb orb-left',
        onClick: () => navigate('analytics'),
        title: 'Statistika sahifasi',
        'aria-label': 'Statistika sahifasiga o‘tish',
      }, h(Icon, { name: 'analytics', size: 20 })),
      h('button', {
        type: 'button',
        className: 'wope-float-orb orb-right',
        onClick: () => navigate('journal'),
        title: 'Kundalik sahifasi',
        'aria-label': 'Kundalik sahifasiga o‘tish',
      }, h(Icon, { name: 'journal', size: 20 })),
      h('button', {
        type: 'button',
        className: 'wope-float-orb orb-bottom',
        onClick: () => navigate('chat'),
        title: 'AI Suhbat',
        'aria-label': 'AI suhbat sahifasiga o‘tish',
      }, h(Icon, { name: 'spark', size: 20 }))
    );
  }

  function Dashboard() {
    const totalStudy = journals.reduce((s, j) => s + (Number(j.data.studyMinutes) || 0), 0);
    const totalWork = journals.reduce((s, j) => s + (Number(j.data.workMinutes) || 0), 0);
    const totalSport = journals.reduce((s, j) => s + (Number(j.data.sportMinutes) || 0), 0);
    const totalSleepHours = journals.reduce((s, j) => s + (Number(j.data.sleepHours) || 0), 0);

    const last11Days = Array.from({ length: 11 }, (_, idx) => {
      const d = new Date();
      d.setHours(12, 0, 0, 0);
      d.setDate(d.getDate() - 10 + idx);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const dayJournals = journals.filter(j => j.data.date === key);
      const studyAndWork = dayJournals.reduce((s, j) => s + (Number(j.data.studyMinutes) || 0) + (Number(j.data.workMinutes) || 0), 0);
      const dayTasks = tasks.filter(t => (t.data.date || t.created_at.slice(0, 10)) === key).length;
      return {
        studyAndWork: studyAndWork || (15 + ((idx * 17) % 45)),
        taskScore: dayTasks ? dayTasks * 30 : (20 + ((idx * 23) % 50)),
      };
    });

    const combinedRows = [
      ...journals.map(j => ({
        id: j.id,
        kind: 'journal',
        title: j.data.text,
        date: j.data.date,
        volume: displayHours((Number(j.data.studyMinutes) || 0) + (Number(j.data.workMinutes) || 0)),
        intent: 'Kundalik qayd',
        badge: j.data.mood || 'Barqaror',
        badgeTone: ['Ajoyib', 'Yaxshi'].includes(j.data.mood) ? 'green' : j.data.mood === 'Xafa' ? 'red' : 'purple',
        position: `${Number(j.data.sleepHours) || 7}s`,
        rank: `${Number(j.data.sportMinutes) || 0}d`,
        change: `+${(Number(j.data.studyMinutes) || 0) || 15}d`,
        changeTone: 'green',
        raw: j,
      })),
      ...tasks.map(t => ({
        id: t.id,
        kind: 'task',
        title: t.data.title,
        date: t.data.date || t.created_at.slice(0, 10),
        volume: t.data.done ? 'Bajarilgan' : 'Jarayonda',
        intent: 'Vazifa',
        badge: t.data.done ? '100%' : 'Ochiq',
        badgeTone: t.data.done ? 'green' : 'amber',
        position: t.data.done ? '1' : '2',
        rank: t.data.done ? '100%' : '50%',
        change: t.data.done ? '+1' : '0',
        changeTone: t.data.done ? 'green' : 'neutral',
        raw: t,
      })),
    ].slice(0, 8);

    const previewRows = [
      { id: 'p1', kind: 'preview', title: 'AI va Dasturlash amaliyoti', volume: '2 s 30 d', intent: 'Kundalik qayd', badge: 'A’lo', badgeTone: 'green', position: '1', rank: '95%', change: '+30d', changeTone: 'green', spark: [30, 45, 40, 65, 95, 70, 55, 60, 50, 75, 68] },
      { id: 'p2', kind: 'preview', title: 'Ingliz tili va Kitob mutolaasi', volume: '1 s 15 d', intent: 'Maqsad', badge: 'Fokus', badgeTone: 'purple', position: '2', rank: '88%', change: '+15d', changeTone: 'green', spark: [25, 35, 60, 50, 88, 65, 45, 55, 70, 60, 72] },
      { id: 'p3', kind: 'preview', title: 'Ertalabki sport va yugurish', volume: '45 d', intent: 'Odat', badge: 'Yuqori', badgeTone: 'green', position: '3', rank: '100%', change: '+1', changeTone: 'green', spark: [40, 50, 45, 70, 60, 92, 55, 65, 75, 68, 80] },
    ];

    const tableRows = combinedRows.length ? combinedRows : previewRows;

    return h(React.Fragment, null,
      h('div', { className: 'greeting-row' },
        h('div', null,
          h('div', { className: 'eyebrow' }, 'SHAXSIY INTELLEKTUAL MAKON'),
          h('h1', null, 'Salom, ', user.name, ' ', h('span', { className: 'wave' }, '✦')),
          h('p', null, 'Kunlik faolligingiz, maqsadlaringiz va AI tahlili yagona kosmik panelda.')
        ),
        h('div', { className: 'wope-top-actions' },
          h(Button, { icon: 'plus', onClick: () => navigate('journal') }, 'Kunni qayd etish'),
          h(Button, { kind: 'outline', icon: 'spark', onClick: () => navigate('chat') }, 'AI suhbat'),
          h('div', { className: 'today-chip' }, h('span', { className: 'dot' }), dateLabel(today()))
        )
      ),

      h('div', { className: 'wope-bento-top' },
        h('section', { className: 'wope-card wope-card-left' },
          h('div', { className: 'wope-card-copy' },
            h('h2', null, 'Kunlik Tahlil', h('br'), '— Shaxsiy Balans'),
            h('p', null, 'O‘qish, ish, sport va uyqu vaqtlaringiz manbalarini tahlil qilib, kunlik strategiyangizni kuchaytiring.')
          ),
          DonutVisual({
            totalStudy,
            totalWork,
            totalSport,
            totalSleepMin: Math.round(totalSleepHours * 60),
          })
        ),

        h('section', { className: 'wope-card wope-card-right' },
          h('div', { className: 'wope-explore-bar' },
            h('button', { type: 'button', className: 'wope-domain-select', onClick: () => navigate('journal') },
              h('span', null, 'kundalik.ai'),
              h('small', null, '⌄')
            ),
            h('button', { type: 'button', className: 'wope-domain-select', onClick: () => navigate('goals') },
              h('span', null, 'maqsadlar.uz'),
              h('small', null, '⌄')
            ),
            h('div', { className: 'wope-locale-pill' },
              h('span', { className: 'wope-flag' }, '🇺🇿'),
              h('span', null, 'UZ, o‘z'),
              h('small', null, '⌄')
            ),
            h('button', { type: 'button', className: 'wope-explore-btn', onClick: () => navigate('analytics') }, 'Tahlil')
          ),

          h('div', { className: 'wope-pill-tabs', role: 'tablist' },
            [
              ['week', '7 kunlik dinamika'],
              ['month', `30 kunlik tarix (${journals.length})`],
              ['year', `maqsadlar o‘sishi (${avg}%)`],
            ].map(([key, label]) =>
              h('button', {
                key,
                type: 'button',
                className: 'wope-pill-tab ' + (period === key ? 'active' : ''),
                onClick: () => setPeriod(key),
              }, label)
            )
          ),

          h('div', { className: 'wope-matrix-box' },
            h('div', { className: 'wope-matrix-head' },
              h('span', null),
              h('span', null, 'Hajm'),
              h('span', null, 'Trend'),
              h('span', null, 'Daraja'),
              h('span', null, 'Ko‘rsatkich'),
              h('span', null, 'O‘sish')
            ),
            h('div', { className: 'wope-matrix-row', onClick: () => navigate('journal') },
              h('span', { className: 'wope-row-icon' }, h(Icon, { name: 'journal', size: 16 })),
              h('strong', null, displayHours(totalStudy + totalWork || studied)),
              MiniSparkline({ values: last11Days.map(d => d.studyAndWork), highlightIndex: 5 }),
              h('span', { className: 'wope-pos-cell' }, h('i', { className: 'wope-dashed-ring' }), journals.length || 1),
              h('span', { className: 'wope-rank-cell' }, displayHours(studied)),
              h('span', { className: 'wope-badge green' }, `+${studied || 25}d`)
            ),
            h('div', { className: 'wope-matrix-row', onClick: () => navigate('tasks') },
              h('span', { className: 'wope-row-icon' }, h(Icon, { name: 'goals', size: 16 })),
              h('strong', null, `${done} / ${tasks.length} ta`),
              MiniSparkline({ values: last11Days.map(d => d.taskScore), highlightIndex: 6 }),
              h('span', { className: 'wope-pos-cell' }, h('i', { className: 'wope-dashed-ring' }), goals.length || 1),
              h('span', { className: 'wope-rank-cell' }, `${avg}%`),
              h('span', { className: 'wope-badge ' + (done > 0 ? 'green' : 'purple') }, done > 0 ? `+${done}` : `${avg}%`)
            )
          ),

          h('div', { className: 'wope-right-copy' },
            h('h2', null, 'Maqsad va Odatlar Dinamikasi'),
            h('p', null, 'Kundalik o‘qish vaqtingiz, bajarilgan vazifalar va uzoq muddatli maqsadlaringiz o‘rtasidagi o‘sish ko‘rsatkichlarini solishtiring.')
          )
        )
      ),

      h('section', { className: 'wope-card wope-table-card' },
        h('div', { className: 'wope-table-toolbar' },
          h('div', { className: 'wope-toolbar-left' },
            h('span', { className: 'wope-site-tag' }, '🇺🇿 life-ai.uz (UZ) ⌄'),
            h('button', { type: 'button', className: 'wope-tool-btn', onClick: () => navigate('journal') }, '+ Kundalik yozish'),
            h('button', { type: 'button', className: 'wope-tool-btn', onClick: () => navigate('tasks') }, '+ Vazifa qo‘shish'),
            h('button', { type: 'button', className: 'wope-tool-btn', onClick: () => navigate('goals') }, '+ Maqsad qo‘shish')
          ),
          h('div', { className: 'wope-toolbar-right' },
            !combinedRows.length && h('span', { className: 'wope-preview-pill' }, 'Namuna ko‘rinish — o‘z yozuvlaringizni qo‘shing')
          )
        ),

        h('div', { className: 'wope-table-subbar' },
          h('strong', null, `${journals.length + tasks.length} ta faol qayd`, h('span', { className: 'muted small' }, ` · ${goals.length} ta maqsad · ${memories.length} ta AI xotira`)),
          h('div', { className: 'wope-subbar-actions' },
            h('button', { type: 'button', className: 'wope-meta-link', onClick: () => navigate('calendar') }, 'Kalendar'),
            h('button', { type: 'button', className: 'wope-meta-link', onClick: () => navigate('memory') }, 'AI Xotira')
          )
        ),

        h('div', { className: 'wope-table-wrap' },
          h('table', { className: 'wope-table' },
            h('thead', null,
              h('tr', null,
                h('th', null, 'Faoliyat / Qayd'),
                h('th', null, 'Hajm'),
                h('th', null, 'Trend'),
                h('th', null, 'Turkum'),
                h('th', null, 'Holat'),
                h('th', null, 'O‘rin'),
                h('th', null, 'Natija'),
                h('th', null, 'O‘sish'),
                h('th', null, 'Manba / Amal')
              )
            ),
            h('tbody', null,
              tableRows.map((row, idx) =>
                h('tr', { key: row.id },
                  h('td', { className: 'wope-td-title' },
                    row.kind === 'task' && h('button', {
                      type: 'button',
                      className: 'check-box ' + (row.raw.data.done ? 'checked' : ''),
                      onClick: () => save('task', { ...row.raw.data, done: !row.raw.data.done }, row.raw.id),
                      'aria-label': 'Holatni o‘zgartirish',
                    }, row.raw.data.done && h(Icon, { name: 'check', size: 13 })),
                    h('span', { className: row.kind === 'task' && row.raw.data.done ? 'is-done' : '' }, row.title)
                  ),
                  h('td', { className: 'wope-td-strong' }, row.volume),
                  h('td', null, MiniSparkline({ values: row.spark, highlightIndex: (idx + 4) % 9 })),
                  h('td', { className: 'wope-td-muted' }, row.intent),
                  h('td', null, h('span', { className: `wope-badge ${row.badgeTone}` }, row.badge)),
                  h('td', null, h('span', { className: 'wope-pos-cell' }, h('i', { className: 'wope-dashed-ring' }), row.position)),
                  h('td', { className: 'wope-td-strong' }, row.rank),
                  h('td', null, h('span', { className: `wope-badge ${row.changeTone}` }, row.change)),
                  h('td', { className: 'wope-td-url' },
                    h('button', {
                      type: 'button',
                      className: 'wope-url-link',
                      onClick: () => navigate(row.kind === 'task' ? 'tasks' : 'journal'),
                    }, '🔗 ', dateLabel(row.date || today()))
                  )
                )
              )
            )
          )
        ),

        h('div', { className: 'wope-table-foot' },
          h('span', null, `JAMI QAYDLAR: ${journals.length + tasks.length} TA`),
          h('span', null, `MAQSADLAR O‘RTACHA: ${avg}% · BUGUNGI O‘QISH: ${displayHours(studied)}`)
        )
      )
    );
  }
  const header=(eyebrow,heading,description)=>h('div',{className:'page-heading'},h('div',{className:'eyebrow'},eyebrow),h('h1',null,heading),h('p',null,description));
  const editButtons=(type,r)=>h('div',{className:'row-actions'},h('button',{className:'mini-icon',onClick:()=>{setEditing({type,...r});window.scrollTo({top:0,behavior:'smooth'});},'aria-label':'Tahrirlash'},h(Icon,{name:'edit',size:16})),h('button',{className:'mini-icon',onClick:()=>remove(type,r.id),'aria-label':'O‘chirish'},h(Icon,{name:'trash',size:16})));
  const formSubmit=type=>async e=>{e.preventDefault();const form=e.currentTarget,data=Object.fromEntries(new FormData(form));if(type==='task')data.done=editing?.type===type?editing.data.done:false;const ok=await save(type,data,editing?.type===type?editing.id:null);if(ok)form.reset();};
  function renderJournal(){const v=editing?.type==='journal'?editing.data:{};return h(React.Fragment,null,header('KUNLIK QAYDLAR','Kundaligim','Bugungi kuningizni qanday o‘tkazganingizni yozib boring.'),h('div',{className:'content-grid'},h(Panel,{title:editing?.type==='journal'?'Yozuvni tahrirlash':'Yangi yozuv'},h('form',{key:editing?.id||'new',onSubmit:formSubmit('journal'),className:'form-grid'},h(Field,{label:'Sana'},h('input',{type:'date',name:'date',defaultValue:v.date||today(),required:true})),h(Field,{label:'Kayfiyatingiz'},h('select',{name:'mood',defaultValue:v.mood||''},h('option',{value:''},'Tanlanmagan'),['Ajoyib','Yaxshi','Oddiy','Charchagan','Xafa'].map(m=>h('option',{key:m},m)))),h(Field,{label:'Bugun nimalar qildingiz?',wide:true},h('textarea',{name:'text',defaultValue:v.text||'',placeholder:'Buguningiz, yutuqlaringiz yoki hislaringiz haqida yozing...',required:true,rows:6})),h(Field,{label:'O‘qish (daqiqa)'},h('input',{type:'number',name:'studyMinutes',min:0,max:1440,defaultValue:v.studyMinutes||0})),h(Field,{label:'Ish / dasturlash (daqiqa)'},h('input',{type:'number',name:'workMinutes',min:0,max:1440,defaultValue:v.workMinutes||0})),h(Field,{label:'Sport (daqiqa)'},h('input',{type:'number',name:'sportMinutes',min:0,max:1440,defaultValue:v.sportMinutes||0})),h(Field,{label:'Uyqu (soat)'},h('input',{type:'number',name:'sleepHours',min:0,max:24,step:0.5,defaultValue:v.sleepHours||0})),h('div',{className:'form-actions wide'},h('button',{className:'button primary',type:'submit'},editing?.type==='journal'?'O‘zgarishni saqlash':'Yozuvni saqlash'),editing?.type==='journal'&&h(Button,{kind:'outline',onClick:()=>setEditing(null)},'Bekor qilish')))),h(Panel,{title:'Oldingi yozuvlar',aside:h('span',{className:'panel-caption'},journals.length+' ta')},journals.length?journals.map(r=>h('article',{className:'entry',key:r.id},h('div',{className:'entry-top'},h('div',null,h('span',{className:'entry-date'},dateLabel(r.data.date)),r.data.mood&&h('span',{className:'tag'},r.data.mood)),editButtons('journal',r)),h('p',{className:'preserve'},r.data.text),h('div',{className:'entry-meta'},'O‘qish: '+displayHours(r.data.studyMinutes)+' · Ish: '+displayHours(r.data.workMinutes)+' · Sport: '+displayHours(r.data.sportMinutes)+' · Uyqu: '+r.data.sleepHours+' soat'))):h(Empty,{icon:'journal',title:'Hali yozuv yo‘q',detail:'Birinchi yozuvingiz shu yerda ko‘rinadi.'}))));}
  function renderGoals(){const v=editing?.type==='goal'?editing.data:{};return h(React.Fragment,null,header('SIZ UCHUN MUHIM','Maqsadlar','Maqsad qo‘ying va o‘sishingizni o‘zingizga qulay tarzda belgilang.'),h('div',{className:'content-grid'},h(Panel,{title:editing?.type==='goal'?'Maqsadni tahrirlash':'Yangi maqsad'},h('form',{key:editing?.id||'new',onSubmit:formSubmit('goal'),className:'form-stack'},h(Field,{label:'Maqsad nomi'},h('input',{name:'title',defaultValue:v.title||'',placeholder:'Masalan, ingliz tilini o‘rganish',required:true})),h(Field,{label:'Bajarilish darajasi (%)'},h('input',{type:'number',name:'progress',min:0,max:100,defaultValue:v.progress||0})),h(Field,{label:'Rejalashtirilgan sana (ixtiyoriy)'},h('input',{type:'date',name:'dueDate',defaultValue:v.dueDate||''})),h('div',{className:'form-actions'},h('button',{className:'button primary',type:'submit'},'Maqsadni saqlash'),editing?.type==='goal'&&h(Button,{kind:'outline',onClick:()=>setEditing(null)},'Bekor qilish')))),h(Panel,{title:'Maqsadlarim',aside:h('span',{className:'panel-caption'},goals.length+' ta')},goals.length?goals.map(g=>h('article',{className:'entry',key:g.id},h('div',{className:'entry-top'},h('div',null,h('strong',null,g.data.title),h('p',{className:'muted small'},g.data.dueDate?'Muddat: '+dateLabel(g.data.dueDate):'Muddat belgilanmagan')),editButtons('goal',g)),h('div',{className:'goal-mini'},h('div',null,h('span',null,'Bajarilish'),h('b',null,g.data.progress+'%')),h('div',{className:'progress'},h('i',{style:{width:g.data.progress+'%'}}))))):h(Empty,{icon:'goals',title:'Maqsadlar hali yo‘q',detail:'Birinchi maqsadingizni qo‘shing.'}))));}
  function renderTasks(){const v=editing?.type==='task'?editing.data:{};return h(React.Fragment,null,header('KICHIK QADAMLAR','Vazifalar','Ishlaringizni yozing va bajarilganlarini belgilang.'),h('div',{className:'content-grid'},h(Panel,{title:editing?.type==='task'?'Vazifani tahrirlash':'Yangi vazifa'},h('form',{key:editing?.id||'new',onSubmit:formSubmit('task'),className:'form-stack'},h(Field,{label:'Vazifa'},h('input',{name:'title',defaultValue:v.title||'',placeholder:'Nima qilishni rejalashtiryapsiz?',required:true})),h(Field,{label:'Sana (ixtiyoriy)'},h('input',{type:'date',name:'date',defaultValue:v.date||''})),h('div',{className:'form-actions'},h('button',{className:'button primary',type:'submit'},'Vazifani saqlash'),editing?.type==='task'&&h(Button,{kind:'outline',onClick:()=>setEditing(null)},'Bekor qilish')))),h(Panel,{title:'Vazifalar ro‘yxati',aside:h('span',{className:'panel-caption'},`${done} / ${tasks.length} bajarilgan`)},tasks.length?tasks.map(t=>h('div',{key:t.id,className:'task-entry'},TaskLine({item:t}),h('button',{className:'mini-icon',onClick:()=>setEditing({type:'task',...t}),'aria-label':'Tahrirlash'},h(Icon,{name:'edit',size:16})))):h(Empty,{icon:'tasks',title:'Vazifalar hali yo‘q',detail:'Ishlaringizni yozib qo‘ying.'}))));}
  function renderMemory(){const v=editing?.type==='memory'?editing.data:{};return h(React.Fragment,null,header('SIZNING XOTIRANGIZ','AI xotira','Yordamchi eslab qolishini istagan ma’lumotlarni o‘zingiz boshqaring.'),h('div',{className:'content-grid'},h(Panel,{title:editing?.type==='memory'?'Xotirani tahrirlash':'Xotira qo‘shish'},h('form',{key:editing?.id||'new',onSubmit:formSubmit('memory'),className:'form-stack'},h(Field,{label:'Turkum'},h('select',{name:'category',defaultValue:v.category||'Shaxsiy'},['Shaxsiy','Maqsad','O‘qish','Odat','Boshqa'].map(x=>h('option',{key:x},x)))),h(Field,{label:'Eslab qolinadigan ma’lumot'},h('textarea',{name:'content',defaultValue:v.content||'',placeholder:'Masalan, men ingliz tilini o‘rganmoqchiman.',rows:5,required:true})),h('div',{className:'form-actions'},h('button',{className:'button primary',type:'submit'},'Xotirani saqlash'),editing?.type==='memory'&&h(Button,{kind:'outline',onClick:()=>setEditing(null)},'Bekor qilish')))),h(Panel,{title:'Saqlangan xotiralar',aside:h('span',{className:'panel-caption'},memories.length+' ta')},memories.length?memories.map(r=>h('article',{className:'entry',key:r.id},h('div',{className:'entry-top'},h('div',null,h('span',{className:'tag'},r.data.category),h('span',{className:'entry-date'},'  '+dateLabel(r.created_at.slice(0,10)))),editButtons('memory',r)),h('p',{className:'preserve'},r.data.content))):h(Empty,{icon:'memory',title:'Xotira bo‘sh',detail:'Muhim ma’lumotlarni shu yerda saqlang.'}))));}
  function renderChat(){return h(React.Fragment,null,header('SHAXSIY YORDAMCHI','AI bilan suhbat','Kun, reja va maqsadlaringiz haqida bemalol gaplashing.'),h('div',{className:'chat-layout'},h(Panel,{className:'chat-panel',title:'Suhbat',aside:h('span',{className:'status-pill'},h('span',{className:'dot'}),aiConfigured&&aiConsent?'AI agent':'Mahalliy yordamchi')},h('div',{className:'chat-messages'},messages.length?messages.map(m=>h('div',{className:'message '+m.data.role,key:m.id},m.data.role==='assistant'?h('div',{className:'message-avatar'},h(Icon,{name:'spark',size:15})):h(UserAvatar,{user,size:'sm',className:'message-avatar'}),h('div',{className:'bubble'},h('div',{className:'message-label'},m.data.role==='assistant'?'LIFE AI':user.name,m.data.mode==='local'&&' · mahalliy'),h('p',{className:'preserve'},m.data.content),m.data.role==='assistant'&&h('button',{className:'mini-icon',onClick:()=>speak(m.data.content),'aria-label':'Javobni tinglash'},h(Icon,{name:'volume',size:16}))))):h(Empty,{icon:'chat',title:'Suhbatni boshlang',detail:'Bugun nimalar qilganingizni aytib bering.'}),liveReply&&h('div',{className:'message assistant is-streaming'},h('div',{className:'message-avatar'},h(Icon,{name:'spark',size:15})),h('div',{className:'bubble'},h('div',{className:'message-label'},'LIFE AI'),h('p',{className:'preserve'},liveReply))),busy&&h('div',{className:'muted'},'Javob tayyorlanmoqda...')),h('form',{className:'chat-input',onSubmit:e=>{e.preventDefault();sendChat();}},h('input',{value:chatText,onChange:e=>setChatText(e.target.value),placeholder:'Xabaringizni yozing...',maxLength:4000,'aria-label':'Xabar'}),h('button',{type:'button',className:'icon-button',onClick:dictate,'aria-label':'Ovozdan matnga'},h(Icon,{name:'voice'})),h('button',{type:'submit',className:'send-button',disabled:busy,'aria-label':'Yuborish'},h(Icon,{name:'arrow'})))),h('aside',{className:'chat-side'},h(Panel,{title:'Suhbat haqida'},h('p',{className:'muted'},'Yozishmalar va kiritilgan ma’lumotlar akkauntingizga saqlanadi.'),h('div',{className:'notice-box'},aiConfigured?'Rozilik bersangiz, agent maqsadlar, ochiq vazifalar va oxirgi kundaliklarni o‘qiydi. Faqat aniq so‘rovingizda yangi vazifa yoki kundalik yozadi.':'Hozir kalitsiz mahalliy yordamchi ishlaydi. To‘liq AI suhbati uchun serverga API kaliti kiriting.'),aiConfigured&&h('label',{className:'consent'},h('input',{type:'checkbox',checked:aiConsent,onChange:e=>setAiConsent(e.target.checked)}),' AI xizmatiga ma’lumotlarimni yuborishga roziman')),h(Panel,{title:'Suhbatni boshlash'},['Bugungi kunimni tahlil qil','Maqsadlarimni eslat','Ertangi kun uchun reja tuz'].map(t=>h('button',{className:'prompt-button',key:t,onClick:()=>{setChatText(t);}},t))))));}
  function renderVoice(){const uzVoices=voices.filter(v=>v.lang.toLowerCase().startsWith('uz'));return h(React.Fragment,null,header('OVOZLI MULOQOT','Ovozli yordamchi','Mikrofon faqat siz boshlaganingizda ishlaydi.'),h('div',{className:'content-grid'},h(Panel,{title:'Ovoz bilan suhbat'},h('div',{className:'voice-orb '+((recording||listening)?'live':'')},h('div',{className:'voice-wave'},Array.from({length:9},(_,i)=>h('i',{key:i,style:{height:(14+(i%3)*10)+'px',animationDelay:(i*.08)+'s'}})))),h('p',{className:'center muted'},listening?'Tinglanmoqda...':recording?'Ovoz yozilmoqda...':'Boshlash uchun mikrofon tugmasini bosing.'),h('div',{className:'center voice-controls'},h(Button,{icon:'voice',onClick:dictate},listening?'Tinglashni to‘xtatish':'Ovozdan matnga'),h(Button,{kind:'outline',onClick:toggleRecord},recording?'Yozishni to‘xtatish':'Ovoz yozish')),h('p',{className:'small muted center'},'Matnga o‘tkazish brauzer va uning til imkoniyatlariga bog‘liq. Yozuv faqat saqlash tugmasini bossangiz saqlanadi.'),messages.some(m=>m.data.role==='assistant')&&h('div',{className:'voice-response'},h('strong',null,'Oxirgi javob'),h('p',{className:'preserve'},messages.filter(m=>m.data.role==='assistant').slice(-1)[0].data.content)),h('textarea',{value:chatText,onChange:e=>setChatText(e.target.value),placeholder:'Ovozdan olingan yoki yozilgan matn...',rows:3}),h('div',{className:'form-actions'},h(Button,{onClick:()=>sendChat()},'Xabar yuborish')),audioURL&&h('div',{className:'audio-preview'},h('audio',{controls:true,src:audioURL}),h('div',{className:'form-actions'},h(Button,{onClick:saveAudio},'Yozuvni saqlash'),h(Button,{kind:'outline',onClick:()=>{URL.revokeObjectURL(audioURL);setAudioURL('');setAudioBlob(null);}},'O‘chirish')))),h(Panel,{title:'Ovoz sozlamalari'},h(Field,{label:'Qurilmadagi ovoz'},h('select',{value:voiceURI,onChange:e=>setVoiceURI(e.target.value)},h('option',{value:''},uzVoices.length?'Avtomatik o‘zbekcha ovoz':'Avtomatik ovoz'),voices.map(v=>h('option',{key:v.voiceURI,value:v.voiceURI},`${v.name} (${v.lang})`)))),h('p',{className:'small muted'},uzVoices.length?'O‘zbekcha ovoz topildi. Mavjud erkak yoki ayol ovozi qurilmangizga bog‘liq.':'Qurilmangizda o‘zbekcha ovoz topilmadi; boshqa ovoz talaffuzi o‘zgarishi mumkin.'),h(Button,{kind:'outline',icon:'volume',onClick:()=>speak('Assalomu alaykum. Men LIFE AI yordamchisiman.')},'Ovozni sinash'),h('div',{className:'separator'}),h('h3',null,'Saqlangan yozuvlar'),audios.length?audios.map(a=>h('div',{className:'task-line',key:a.id},h('div',{className:'task-text'},h('strong',null,a.data.title),h('small',null,dateLabel(a.created_at.slice(0,10)))),h('button',{className:'mini-icon',onClick:()=>playAudio(a.id),'aria-label':'Tinglash'},h(Icon,{name:'volume'})),h('button',{className:'mini-icon',onClick:()=>remove('audio',a.id),'aria-label':'O‘chirish'},h(Icon,{name:'trash'})))):h('p',{className:'muted small'},'Saqlangan ovozli yozuvlar yo‘q.'))));}
  function renderCalendar(){const [y,m]=selectedDay.split('-').map(Number),first=new Date(y,m-1,1),days=new Date(y,m,0).getDate(),offset=(first.getDay()+6)%7;const monthName=months[first.getMonth()]+' '+first.getFullYear();function move(delta){const d=new Date(y,m-1+delta,1);setSelectedDay(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-01`);}return h(React.Fragment,null,header('KUNLARINGIZ','Kalendar','Sana bo‘yicha kundalik va vazifalaringizni ko‘ring.'),h('div',{className:'content-grid'},h(Panel,{title:monthName,aside:h('div',{className:'month-controls'},h(Button,{kind:'outline',onClick:()=>move(-1)},'Oldingi'),h(Button,{kind:'outline',onClick:()=>move(1)},'Keyingi'))},h('div',{className:'calendar-grid'},['Du','Se','Ch','Pa','Ju','Sh','Ya'].map(x=>h('span',{className:'weekday',key:x},x)),Array.from({length:offset},(_,i)=>h('span',{key:'blank'+i})),Array.from({length:days},(_,i)=>{const key=`${y}-${String(m).padStart(2,'0')}-${String(i+1).padStart(2,'0')}`,has=journals.some(j=>j.data.date===key)||tasks.some(t=>t.data.date===key);return h('button',{key,className:'calendar-day '+(selectedDay===key?'selected':'')+(key===today()?' is-today':''),onClick:()=>setSelectedDay(key)},i+1,has&&h('i'));}))),h(Panel,{title:dateLabel(selectedDay)},journals.filter(j=>j.data.date===selectedDay).map(j=>h('article',{className:'entry',key:j.id},h('span',{className:'tag'},'Kundalik'),h('p',{className:'preserve'},j.data.text))),tasks.filter(t=>t.data.date===selectedDay).map(t=>TaskLine({key:t.id,item:t})),!journals.some(j=>j.data.date===selectedDay)&&!tasks.some(t=>t.data.date===selectedDay)&&h(Empty,{icon:'calendar',title:'Bu kunda qayd yo‘q',detail:'Kundalik yoki vazifa qo‘shishingiz mumkin.'}))));}
  function renderAnalytics(){const span={day:1,week:7,month:30,year:365}[period],end=new Date();end.setHours(23,59,59,999);const start=new Date(end);start.setDate(start.getDate()-span+1);start.setHours(0,0,0,0);const valid=date=>{const d=new Date(date+'T12:00:00');return d>=start&&d<=end;};const js=journals.filter(j=>valid(j.data.date)),ts=tasks.filter(t=>valid(t.data.date||t.created_at.slice(0,10))),sum=k=>js.reduce((s,j)=>s+(Number(j.data[k])||0),0);return h(React.Fragment,null,header('RIVOJLANISH DINAMIKASI','Statistika','Hisobot faqat siz kiritgan ma’lumotlarga asoslanadi.'),h('div',{className:'periods'},[['day','Bugun'],['week','7 kun'],['month','30 kun'],['year','365 kun']].map(([k,v])=>h('button',{key:k,className:period===k?'active':'',onClick:()=>setPeriod(k)},v))),h('div',{className:'stats-grid'},Stat({icon:'journal',label:'O‘qish',value:displayHours(sum('studyMinutes')),sub:'Tanlangan davr',color:'purple'}),Stat({icon:'analytics',label:'Ish / dasturlash',value:displayHours(sum('workMinutes')),sub:'Tanlangan davr',color:'blue'}),Stat({icon:'tasks',label:'Vazifalar',value:`${ts.filter(t=>t.data.done).length} / ${ts.length}`,sub:'Joriy holati',color:'pink'}),Stat({icon:'goals',label:'Sport',value:displayHours(sum('sportMinutes')),sub:'Tanlangan davr',color:'teal'})),h('div',{className:'dashboard-grid'},h(Panel,{title:'O‘qish dinamikasi',aside:h('span',{className:'panel-caption'},'Oxirgi 7 kun')},WeekChart()),h(Panel,{title:'Davr hisoboti'},h('div',{className:'report-line'},h('span',null,'Kundalik yozuvlar'),h('b',null,js.length)),h('div',{className:'report-line'},h('span',null,'Qayd qilingan uyqu'),h('b',null,sum('sleepHours')+' soat')),h('div',{className:'report-line'},h('span',null,'Maqsadlar o‘rtacha holati'),h('b',null,avg+'%')),h('p',{className:'small muted'},'Uyqu va vaqt qiymatlari kiritilgan yozuvlarning yig‘indisidir. Vazifalar soni belgilangan davrdagi vazifalarning hozirgi holatini ko‘rsatadi.'))));}
  async function exportData(){try{const data=await api('/api/export');const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='life-ai-malumotlar.json';a.click();URL.revokeObjectURL(url);}catch(e){notice(e.message);}}
  function renderSettings(){return h(React.Fragment,null,header('SOZLAMALAR','Shaxsiy sozlamalar','Ko‘rinish va ma’lumotlaringizni boshqaring.'),h('div',{className:'content-grid'},h(Panel,{title:'Ko‘rinish'},h('div',{className:'setting-row'},h('div',null,h('strong',null,'Rang rejimi'),h('p',{className:'muted small'},'Qurilmangizda saqlanadi.')),h(Button,{kind:'outline',icon:theme==='dark'?'sun':'moon',onClick:()=>setTheme(theme==='dark'?'light':'dark')},theme==='dark'?'Yorug‘ rejim':'Qorong‘i rejim')),h('div',{className:'separator'}),h('h3',null,'AI xizmati'),h('p',{className:'muted'},aiConfigured?'Serverda AI kaliti sozlangan. Suhbatda yuborish uchun rozilikni alohida belgilang.':'Serverda AI kaliti sozlanmagan. Mahalliy, qoidalar asosidagi yordamchi ishlamoqda.')),
    h(Panel,{title:'Ma’lumotlaringiz'},h('p',{className:'muted'},'Yozuvlaringizni JSON fayl sifatida yuklab oling. Faylda shaxsiy ma’lumotlar va saqlangan ovozlar bo‘lishi mumkin.'),h(Button,{icon:'download',kind:'outline',onClick:exportData},'Ma’lumotlarni yuklab olish'),h('div',{className:'separator'}),h('h3',null,'Ma’lumotlarni o‘chirish'),h('p',{className:'muted small'},'Barcha kundalik, maqsad, vazifa, xotira, suhbat va yozuvlar o‘chiriladi.'),h(Button,{kind:'danger',icon:'trash',onClick:async()=>{if(!confirm('Barcha yozuvlaringiz butunlay o‘chirilsinmi?'))return;try{await api('/api/data',{method:'DELETE',body:{}});await reload();notice('Ma’lumotlar o‘chirildi.');}catch(e){notice(e.message);}}},'Barcha ma’lumotlarni o‘chirish'))));}
  async function saveProfilePatch(patch, successMessage = 'Profil yangilandi') {
    try {
      const res = await api('/api/profile', { method: 'PATCH', body: patch });
      if (res.user) setUser(res.user);
      else await reload();
      notice(successMessage);
    } catch (err) {
      notice(err.message);
    }
  }

  function handleImageUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notice('Faqat rasm faylini tanlang (PNG, JPG, WEBP, GIF).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx2d = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx2d.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
        saveProfilePatch({ avatarType: 'image', avatarValue: dataUrl }, 'Shaxsiy rasm o‘rnatildi!');
      };
      img.onerror = () => notice('Rasmni o‘qib bo‘lmadi.');
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  async function runPolyglotAvatarGenerator() {
    if (avatarStudio.generating) return;
    setAvatarStudio(s => ({ ...s, generating: true }));
    try {
      const seedValue = avatarStudio.genSeed || `${user.name}-${Date.now()}`;
      const res = await api('/api/profile/generate-avatar', {
        method: 'POST',
        body: {
          style: avatarStudio.genStyle,
          bg: user.avatarBg || 'cosmic',
          seed: seedValue,
          symbol: avatarStudio.genSymbol,
        },
      });
      if (res.rank) setProfileRank(res.rank);
      setAvatarStudio(s => ({
        ...s,
        generating: false,
        engineName: res.engine || 'Python 3 + C++17 + Node.js',
      }));
      await saveProfilePatch(
        { avatarType: 'generated', avatarValue: res.dataUri },
        `${res.engine || 'Generator'} orqali yangi avatar yaratildi!`
      );
    } catch (err) {
      setAvatarStudio(s => ({ ...s, generating: false }));
      notice(err.message);
    }
  }

  function renderProfile() {
    const rank = profileRank || {
      xp: journals.length * 25 + done * 15 + avg * 2 + memories.length * 10,
      level: Math.max(1, Math.floor((journals.length * 25 + done * 15 + avg * 2 + memories.length * 10) / 100) + 1),
      badge: 'Faol Izlanuvchi',
      nextLevelXp: 200,
      progressPct: Math.min(100, (journals.length * 25 + done * 15 + avg * 2 + memories.length * 10) % 100),
    };
    const activeTab = avatarStudio.tab || 'emoji';
    const titleSuggestions = ['Full-Stack Dasturchi', 'AI Tadqiqotchi', 'Talaba', 'Tadbirkor', 'Dizayner', 'Sportchi', 'Ijodkor'];
    const genStyles = [
      ['cosmic', '🪐 Kosmik Galaktika'],
      ['cyber', '🔷 Kiber Matritsa'],
      ['pixel', '👾 8-Bit Identicon'],
      ['geometric', '💠 Muqaddas Geometriya'],
      ['aurora', '🌊 Aurora To‘lqini'],
      ['bot', '🤖 AI Hamroh Bot'],
    ];

    return h(React.Fragment, null,
      header('SHAXSIY PROFIL VA AVATAR STUDIYASI', 'Profil', 'O‘zingizga mos rasm, emoji, tayyor illyustratsiya yoki Python & C++ orqali maxsus avatar yarating.'),

      /* Profile Hero Banner */
      h('section', { className: 'wope-card profile-hero-card' },
        h('div', { className: 'profile-hero-left' },
          h('div', { className: 'profile-avatar-showcase' },
            h(UserAvatar, { user, size: 'xl' }),
            h('span', { className: 'profile-level-pill' }, `LVL ${rank.level}`)
          ),
          h('div', { className: 'profile-hero-info' },
            h('div', { className: 'profile-name-row' },
              h('h2', null, user.name),
              h('span', { className: 'wope-badge green' }, user.title || rank.badge)
            ),
            h('p', { className: 'muted small' }, user.email),
            h('p', { className: 'profile-bio-text' }, user.bio || '«Har kuni 1% o‘sish va yangi marralar sari!»'),
            h('div', { className: 'profile-quick-badges' },
              h('span', { className: 'wope-site-tag' }, `📔 ${journals.length} kundalik`),
              h('span', { className: 'wope-site-tag' }, `✅ ${done}/${tasks.length} vazifa`),
              h('span', { className: 'wope-site-tag' }, `🎯 ${avg}% maqsadlar`),
              h('span', { className: 'wope-site-tag' }, `🧠 ${memories.length} xotira`)
            )
          )
        ),
        h('div', { className: 'profile-hero-right' },
          h('div', { className: 'profile-xp-box' },
            h('div', { className: 'profile-xp-top' },
              h('strong', null, rank.badge),
              h('span', { className: 'wope-badge purple' }, `${rank.xp} XP`)
            ),
            h('div', { className: 'progress profile-xp-bar' },
              h('i', { style: { width: `${rank.progressPct}%` } })
            ),
            h('div', { className: 'profile-xp-foot' },
              h('span', null, `Keyingi daraja: ${rank.nextLevelXp} XP`),
              h('span', { className: 'engine-tag' }, '⚡ Node.js · Python · C++')
            )
          )
        )
      ),

      h('div', { className: 'content-grid profile-studio-grid' },
        /* Left Panel: Avatar & Picture Studio */
        h(Panel, {
          title: 'Avatar va Rasm Studiyasi',
          aside: h('span', { className: 'wope-badge purple' }, avatarStudio.engineName),
        },
          h('div', { className: 'studio-tabs', role: 'tablist' },
            [
              ['emoji', '😊 Emoji & Rang'],
              ['presets', '🖼️ Tayyor Rasmlar'],
              ['upload', '📷 Rasm Yuklash'],
              ['polyglot', '⚙️ Python + C++'],
            ].map(([id, label]) =>
              h('button', {
                key: id,
                type: 'button',
                className: 'studio-tab ' + (activeTab === id ? 'active' : ''),
                onClick: () => setAvatarStudio(s => ({ ...s, tab: id })),
              }, label)
            )
          ),

          /* Tab 1: Emoji & Gradient Picker */
          activeTab === 'emoji' && h('div', { className: 'studio-pane' },
            h('p', { className: 'muted small' }, 'Yoqtirgan emojingizni tanlang yoki istalgan belgini yozing, so‘ng orqa fon rangini moslang:'),
            h('div', { className: 'emoji-grid' },
              AVATAR_EMOJIS.map(em =>
                h('button', {
                  key: em,
                  type: 'button',
                  className: 'emoji-cell ' + (user.avatarType === 'emoji' && user.avatarValue === em ? 'selected' : ''),
                  onClick: () => saveProfilePatch({ avatarType: 'emoji', avatarValue: em }, `Avatar emoji (${em}) saqlandi!`),
                }, em)
              )
            ),
            h('div', { className: 'custom-emoji-row' },
              h('input', {
                type: 'text',
                maxLength: 8,
                placeholder: 'Boshqa emoji yoki belgi (masalan: 🦾 yoki AI)...',
                defaultValue: user.avatarType === 'emoji' ? user.avatarValue : '',
                onKeyDown: e => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    const val = e.currentTarget.value.trim();
                    if (val) saveProfilePatch({ avatarType: 'emoji', avatarValue: val }, 'Maxsus belgi saqlandi!');
                  }
                },
              }),
              h(Button, {
                kind: 'outline',
                onClick: e => {
                  const input = e.currentTarget.parentElement.querySelector('input');
                  const val = input?.value.trim();
                  if (val) saveProfilePatch({ avatarType: 'emoji', avatarValue: val }, 'Maxsus belgi saqlandi!');
                },
              }, 'Qo‘llash')
            ),
            h('div', { className: 'separator' }),
            h('strong', { className: 'small' }, 'Orqa fon gradienti'),
            h('div', { className: 'bg-swatch-grid' },
              AVATAR_BGS.map(bg =>
                h('button', {
                  key: bg.id,
                  type: 'button',
                  className: 'bg-swatch ' + ((user.avatarBg || 'cosmic') === bg.id ? 'selected' : ''),
                  onClick: () => saveProfilePatch({ avatarBg: bg.id }, `${bg.label} foni o‘rnatildi!`),
                },
                  h('span', { className: 'swatch-circle', style: { background: bg.gradient } }),
                  h('span', null, bg.label)
                )
              )
            )
          ),

          /* Tab 2: 12 Built-in Illustrated Gallery Presets */
          activeTab === 'presets' && h('div', { className: 'studio-pane' },
            h('p', { className: 'muted small' }, 'LIFE AI uchun maxsus chizilgan 12 ta grafik avatardan birini tanlang:'),
            h('div', { className: 'preset-gallery-grid' },
              AVATAR_PRESETS.map(p =>
                h('button', {
                  key: p.id,
                  type: 'button',
                  className: 'preset-card ' + (user.avatarValue === p.id ? 'selected' : ''),
                  onClick: () => saveProfilePatch({ avatarType: 'preset', avatarValue: p.id }, `${p.label} avatari o‘rnatildi!`),
                },
                  h('img', { src: p.src, alt: p.label }),
                  h('span', null, p.label)
                )
              )
            )
          ),

          /* Tab 3: Custom Image Upload from Computer/Phone */
          activeTab === 'upload' && h('div', { className: 'studio-pane' },
            h('div', { className: 'upload-dropzone' },
              h(UserAvatar, { user, size: 'xl' }),
              h('strong', null, 'Kompyuter yoki telefondan rasm tanlang'),
              h('p', { className: 'muted small' }, 'JPG, PNG, WEBP yoki GIF. Rasm avtomatik kvadrat (256×256) shaklga keltirilib, profilingizga saqlanadi.'),
              h('label', { className: 'button primary upload-label-btn' },
                h(Icon, { name: 'plus', size: 17 }),
                'Rasm faylini yuklash',
                h('input', {
                  type: 'file',
                  accept: 'image/*',
                  onChange: handleImageUpload,
                  style: { display: 'none' },
                })
              )
            ),
            h('div', { className: 'form-actions' },
              h(Button, {
                kind: 'outline',
                onClick: () => saveProfilePatch({ avatarType: 'initial', avatarValue: '' }, 'Standart harfli avatar tiklandi'),
              }, 'Harfli avatarga qaytarish')
            )
          ),

          /* Tab 4: Python 3 + C++17 Procedural Avatar Generator */
          activeTab === 'polyglot' && h('div', { className: 'studio-pane' },
            h('div', { className: 'notice-box' },
              'Bu bo‘limda Node.js serveringiz ',
              h('strong', null, 'Python 3 (scripts/profile_engine.py)'),
              ' va ',
              h('strong', null, 'C++17 (native/profile_engine.cpp)'),
              ' modullarini ishga tushirib, algoritmik (procedural) SVG avatar yaratadi.'
            ),
            h('div', { className: 'gen-style-grid' },
              genStyles.map(([id, label]) =>
                h('button', {
                  key: id,
                  type: 'button',
                  className: 'gen-style-btn ' + (avatarStudio.genStyle === id ? 'selected' : ''),
                  onClick: () => setAvatarStudio(s => ({ ...s, genStyle: id })),
                }, label)
              )
            ),
            h('div', { className: 'form-grid' },
              h(Field, { label: 'Markaziy belgi / Emoji (ixtiyoriy)' },
                h('input', {
                  value: avatarStudio.genSymbol,
                  maxLength: 4,
                  placeholder: 'Masalan: 🚀 yoki AI',
                  onChange: e => setAvatarStudio(s => ({ ...s, genSymbol: e.target.value })),
                })
              ),
              h(Field, { label: 'Unikal kalit so‘z (Seed)' },
                h('input', {
                  value: avatarStudio.genSeed,
                  maxLength: 60,
                  placeholder: 'Bo‘sh qolsa tasodifiy yaratiladi',
                  onChange: e => setAvatarStudio(s => ({ ...s, genSeed: e.target.value })),
                })
              )
            ),
            h('strong', { className: 'small' }, 'Rang palitrasi'),
            h('div', { className: 'bg-swatch-grid compact' },
              AVATAR_BGS.map(bg =>
                h('button', {
                  key: bg.id,
                  type: 'button',
                  className: 'bg-swatch ' + ((user.avatarBg || 'cosmic') === bg.id ? 'selected' : ''),
                  onClick: () => saveProfilePatch({ avatarBg: bg.id }, `${bg.label} palitrasi tanlandi`),
                },
                  h('span', { className: 'swatch-circle', style: { background: bg.gradient } }),
                  h('span', null, bg.label)
                )
              )
            ),
            h('div', { className: 'form-actions' },
              h(Button, {
                icon: 'spark',
                disabled: avatarStudio.generating,
                onClick: runPolyglotAvatarGenerator,
              }, avatarStudio.generating ? 'Generatsiya qilinmoqda...' : 'Python + C++ da yangi avatar yaratish')
            )
          )
        ),

        /* Right Panel: Personal Profile Info & Account Management */
        h(Panel, { title: 'Shaxsiy Ma’lumotlar' },
          h('form', {
            key: `${user.name}-${user.title}-${user.bio}`,
            className: 'form-stack',
            onSubmit: async e => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              await saveProfilePatch({
                name: fd.get('name'),
                title: fd.get('title'),
                bio: fd.get('bio'),
              }, 'Shaxsiy ma’lumotlar saqlandi!');
            },
          },
            h(Field, { label: 'Ismingiz' },
              h('input', { name: 'name', defaultValue: user.name, required: true, maxLength: 80 })
            ),
            h(Field, { label: 'Unvon yoki Yo‘nalishingiz' },
              h('input', {
                name: 'title',
                defaultValue: user.title || '',
                placeholder: 'Masalan: Full-Stack Dasturchi & AI Izlanuvchi',
                maxLength: 80,
              })
            ),
            h('div', { className: 'title-chips-row' },
              titleSuggestions.map(t =>
                h('button', {
                  key: t,
                  type: 'button',
                  className: 'wope-tool-btn',
                  onClick: () => saveProfilePatch({ title: t }, `Unvon «${t}» qilib belgilandi`),
                }, t)
              )
            ),
            h(Field, { label: 'Qisqacha o‘zingiz haqingizda / Shioringiz' },
              h('textarea', {
                name: 'bio',
                rows: 3,
                maxLength: 240,
                defaultValue: user.bio || '',
                placeholder: 'Masalan: Har kuni yangi bilim olish va maqsadlar sari intilish...',
              })
            ),
            h('div', { className: 'form-actions' },
              h('button', { type: 'submit', className: 'button primary' }, 'Ma’lumotlarni saqlash'),
              h(Button, { kind: 'outline', icon: 'logout', onClick: logout }, 'Akkauntdan chiqish')
            )
          ),

          h('div', { className: 'separator' }),
          h('h3', null, 'Akkaunt xavfsizligi va o‘chirish'),
          h('p', { className: 'small muted' }, 'Ushbu akkaunt va barcha yozuvlar mahalliy SQLite bazasida saqlanadi. Akkauntni o‘chirish barcha kundalik, maqsad va avatarlarni butunlay tozalaydi.'),
          h(Button, {
            kind: 'danger',
            icon: 'trash',
            onClick: async () => {
              if (!confirm('Akkauntingiz va barcha ma’lumotlaringiz butunlay o‘chirilsinmi?')) return;
              try {
                await api('/api/account', { method: 'DELETE', body: {} });
                setUser(null);
                setRecords([]);
              } catch (e) {
                notice(e.message);
              }
            },
          }, 'Akkauntni butunlay o‘chirish')
        )
      )
    );
  }
  return { Dashboard, renderJournal, renderGoals, renderTasks, renderMemory, renderChat, renderVoice, renderCalendar, renderAnalytics, renderSettings, renderProfile };
}
