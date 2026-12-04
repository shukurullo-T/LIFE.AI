export function createViews(ctx) {
  const { h, React, Icon, Button, Panel, Empty, Field, LifeAiMark, UserAvatar, AVATAR_BGS, AVATAR_EMOJIS, AVATAR_PRESETS, profileRank, setProfileRank, avatarStudio, setAvatarStudio, nav, today, months, weekdays, dateLabel, displayHours, user, navigate, studied, done, tasks, goals, avg, journals, memories, messages, audios, liveReply, editing, setEditing, save, remove, busy, chatError, setChatError, aiConfigured, aiProvider, aiConsent, setAiConsent, chatText, setChatText, sendChat, speak, speaking, transcribing, transcribeRecordedAudio, ttsConfig, setTtsConfig, autoGreet, setAutoGreet, autoSpeakChat, setAutoSpeakChat, dictate, voices, voiceURI, setVoiceURI, recording, listening, audioURL, audioBlob, toggleRecord, saveAudio, playAudio, selectedDay, setSelectedDay, period, setPeriod, theme, setTheme, discipline, setMentorTab, setDisciplineTab, api, reload, notice, logout, setUser, setRecords } = ctx;
  function Stat({icon,label,value,sub,color}){return h('div',{className:'stat-card'},h('div',{className:'stat-top'},h('span',{className:'stat-icon '+color},h(Icon,{name:icon,size:19})),h('span',{className:'stat-spark'},'✧')),h('div',{className:'stat-label'},label),h('strong',{className:'stat-value'},value),h('div',{className:'stat-sub'},sub));}
  function WeekChart(){const days=Array.from({length:7},(_,i)=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-6+i);const key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;return {key,label:weekdays[d.getDay()],value:journals.filter(j=>j.data.date===key).reduce((s,j)=>s+(Number(j.data.studyMinutes)||0),0)}});const max=Math.max(60,...days.map(x=>x.value));return h('div',{className:'chart'},h('div',{className:'chart-grid'},h('span',null,displayHours(max)),h('span',null,displayHours(Math.round(max/2))),h('span',null,'0 d')),h('div',{className:'bars'},days.map(d=>h('div',{className:'bar-wrap',key:d.key,title:`${d.key}: ${displayHours(d.value)}`},h('div',{className:'bar-track'},h('div',{className:'bar',style:{height:`${Math.max(d.value?4:0,Math.round(d.value/max*100))}%`}})),h('span',null,d.label)))));}
  function TaskLine({item,key}){return h('div',{key,className:'task-line'},h('button',{className:'check-box '+(item.data.done?'checked':''),'aria-label':item.data.done?'Bajarilmadi deb belgilash':'Bajarildi deb belgilash',onClick:()=>save('task',{...item.data,done:!item.data.done},item.id)},item.data.done&&h(Icon,{name:'check',size:14})),h('div',{className:'task-text '+(item.data.done?'done':'')},h('strong',null,item.data.title),h('small',null,item.data.date?dateLabel(item.data.date):'Sana belgilanmagan')),h('button',{className:'mini-icon',onClick:()=>remove('task',item.id),'aria-label':'Vazifani o‘chirish'},h(Icon,{name:'trash',size:16})));}

  function Dashboard() {
    const todaysJournals = journals.filter(j => j.data.date === today());
    const todayWork = todaysJournals.reduce((s, j) => s + (Number(j.data.workMinutes) || 0), 0);
    const todaySport = todaysJournals.reduce((s, j) => s + (Number(j.data.sportMinutes) || 0), 0);
    const todaySleep = todaysJournals.reduce((s, j) => s + (Number(j.data.sleepHours) || 0), 0);
    const totalStudy = journals.reduce((s, j) => s + (Number(j.data.studyMinutes) || 0), 0);
    const totalWork = journals.reduce((s, j) => s + (Number(j.data.workMinutes) || 0), 0);
    const totalSport = journals.reduce((s, j) => s + (Number(j.data.sportMinutes) || 0), 0);
    const openTasks = tasks.filter(t => !t.data.done);
    const completionPct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

    return h(React.Fragment, null,
      /* 1. Greeting Header */
      h('div', { className: 'greeting-row applore-greeting' },
        h('div', { className: 'greeting-identity' },
          h(UserAvatar, { user, size: 'lg', onClick: () => navigate('user') }),
          h('div', null,
            h('div', { className: 'eyebrow' }, user.title || 'SHAXSIY INTELLEKTUAL BOSHQARUV'),
            h('h1', null, 'Salom, ', user.name),
            h('p', null, 'Bugungi unumdorlik, o‘qish va maqsadlaringiz yagona tizimda.')
          )
        ),
        h('div', { className: 'greeting-actions' },
          h('div', { className: 'today-chip' }, h('span', { className: 'dot' }), dateLabel(today())),
          h(Button, { kind: 'outline', icon: 'plus', onClick: () => navigate('journal') }, 'Kunni qayd etish')
        )
      ),

      /* 2. AI Assistant Hero Card with Minimalist Animated AI Orb */
      h('section', { className: 'applore-hero-card' },
        h('div', { className: 'applore-hero-content' },
          h('div', { className: 'applore-hero-badge' },
            h('span', { className: 'status-dot ' + (aiConfigured && aiConsent ? 'online' : '') }),
            aiConfigured && aiConsent ? 'LIFE AI AGENT · FAOL' : 'LIFE AI YORDAMCHI · TAYYOR'
          ),
          h('h2', null, 'Shaxsiy AI yordamchingiz bilan kuningizni rejalashtiring'),
          h('p', null,
            openTasks.length
              ? `Sizda hozir ${openTasks.length} ta bajarilmagan vazifa va ${goals.length} ta maqsad (${avg}% bajarilish) mavjud. Matn yoki ovoz orqali tahlil va kunlik reja oling.`
              : 'Fikrlaringizni kundalikka yozing, maqsadlaringizni belgilang va AI yordamchidan shaxsiy tavsiyalar oling.'
          ),
          h('div', { className: 'applore-hero-actions' },
            h(Button, { icon: 'chat', onClick: () => navigate('chat') }, 'Matnli AI suhbat'),
            h(Button, { kind: 'outline', icon: 'voice', onClick: () => navigate('voice') }, 'Ovozli suhbat'),
            h('button', {
              type: 'button',
              className: 'applore-quick-prompt',
              onClick: () => {
                setChatText('Bugungi kunim va vazifalarim asosida reja tuzib ber');
                navigate('chat');
              },
            }, '✦ Kunlik reja tuzish →')
          )
        ),
        h('div', { className: 'applore-orb-wrap', 'aria-hidden': 'true' },
          h('div', { className: 'applore-ai-orb' },
            h('span', { className: 'orb-ring r-1' }),
            h('span', { className: 'orb-ring r-2' }),
            h('span', { className: 'orb-ring r-3' }),
            h('div', { className: 'orb-center' },
              h(LifeAiMark, { size: 40 })
            )
          )
        )
      ),

      /* 3. Key Metrics Grid: Bugungi o'qish vaqti, Bajarilgan vazifalar, Maqsadlar rivojlanishi, Kunlik faoliyat */
      h('div', { className: 'stats-grid applore-stats' },
        Stat({
          icon: 'journal',
          label: 'Bugungi o‘qish vaqti',
          value: displayHours(studied),
          sub: `Jami o‘qish: ${displayHours(totalStudy)}`,
          color: 'purple',
        }),
        Stat({
          icon: 'tasks',
          label: 'Bajarilgan vazifalar',
          value: `${done} / ${tasks.length}`,
          sub: tasks.length ? `${completionPct}% vazifa yakunlangan` : 'Vazifalar kiritilmagan',
          color: 'teal',
        }),
        Stat({
          icon: 'goals',
          label: 'Maqsadlar rivojlanishi',
          value: `${avg}%`,
          sub: `${goals.length} ta faol maqsad`,
          color: 'amber',
        }),
        Stat({
          icon: 'analytics',
          label: 'Kunlik faoliyat',
          value: displayHours(studied + todayWork + todaySport),
          sub: `Ish: ${displayHours(todayWork)} · Sport: ${displayHours(todaySport)}`,
          color: 'blue',
        })
      ),

      /* 4. Middle Row: Haftalik statistika & Bugungi vazifalar ro'yxati */
      h('div', { className: 'dashboard-grid applore-mid-grid' },
        h(Panel, {
          title: 'Haftalik statistika',
          aside: h('button', { className: 'text-button', onClick: () => navigate('analytics') }, 'To‘liq hisobot →'),
        },
          h('p', { className: 'panel-sub' }, 'Oxirgi 7 kundagi o‘qish faolligi va umumiy balans'),
          WeekChart(),
          h('div', { className: 'applore-activity-strip' },
            h('div', { className: 'activity-pill' },
              h('span', null, 'Jami o‘qish'),
              h('strong', null, displayHours(totalStudy))
            ),
            h('div', { className: 'activity-pill' },
              h('span', null, 'Ish / Kod'),
              h('strong', null, displayHours(totalWork))
            ),
            h('div', { className: 'activity-pill' },
              h('span', null, 'Sport'),
              h('strong', null, displayHours(totalSport))
            ),
            h('div', { className: 'activity-pill' },
              h('span', null, 'Bugungi uyqu'),
              h('strong', null, `${todaySleep || 0} soat`)
            )
          )
        ),

        h(Panel, {
          title: 'Bugungi vazifalar ro‘yxati',
          aside: h('button', { className: 'text-button', onClick: () => navigate('tasks') }, `Hammasi (${tasks.length})`),
        },
          tasks.length
            ? h('div', { className: 'applore-task-list' },
                tasks.slice(0, 5).map(t => TaskLine({ key: t.id, item: t }))
              )
            : h(Empty, {
                icon: 'tasks',
                title: 'Vazifalar hali yo‘q',
                detail: 'Bugun bajarilishi kerak bo‘lgan ishlarni qo‘shing.',
              }),
          h(Button, {
            kind: 'outline',
            icon: 'plus',
            className: 'full',
            onClick: () => navigate('tasks'),
          }, 'Yangi vazifa qo‘shish')
        )
      ),

      /* 5. Bottom Row: Maqsadlar rivojlanishi & Kunlik faoliyat qaydlari */
      h('div', { className: 'dashboard-grid lower applore-lower-grid' },
        h(Panel, {
          title: 'Maqsadlar rivojlanishi',
          aside: h('button', { className: 'text-button', onClick: () => navigate('goals') }, 'Boshqarish →'),
        },
          goals.length
            ? h('div', { className: 'applore-goals-list' },
                goals.slice(0, 4).map(g =>
                  h('div', { className: 'goal-mini applore-goal-row', key: g.id },
                    h('div', { className: 'goal-row-head' },
                      h('div', null,
                        h('strong', null, g.data.title),
                        g.data.dueDate && h('small', { className: 'muted' }, ' · ' + dateLabel(g.data.dueDate))
                      ),
                      h('b', { className: Number(g.data.progress) >= 80 ? 'text-success' : '' }, `${g.data.progress}%`)
                    ),
                    h('div', { className: 'progress' },
                      h('i', { style: { width: `${g.data.progress}%` } })
                    )
                  )
                )
              )
            : h(Empty, {
                icon: 'goals',
                title: 'Maqsadlaringizni belgilang',
                detail: 'O‘sish ko‘rsatkichini kuzatish uchun maqsad qo‘shing.',
              })
        ),

        h(Panel, {
          title: 'Kunlik faoliyat qaydlari',
          aside: h('button', { className: 'text-button', onClick: () => navigate('journal') }, 'Kundalik →'),
        },
          journals.length
            ? h('div', { className: 'applore-journal-feed' },
                journals.slice(0, 3).map(j =>
                  h('article', { key: j.id, className: 'applore-feed-item' },
                    h('div', { className: 'feed-item-top' },
                      h('span', { className: 'entry-date' }, dateLabel(j.data.date)),
                      j.data.mood && h('span', { className: 'tag' }, j.data.mood)
                    ),
                    h('p', { className: 'preserve feed-item-text' }, j.data.text),
                    h('div', { className: 'entry-meta' },
                      `O‘qish: ${displayHours(j.data.studyMinutes)} · Ish: ${displayHours(j.data.workMinutes)} · Sport: ${displayHours(j.data.sportMinutes)}`
                    )
                  )
                )
              )
            : h(Empty, {
                icon: 'journal',
                title: 'Kundalik yozuvlar yo‘q',
                detail: 'Bugungi faoliyatingiz va fikrlaringizni yozib qoldiring.',
              })
        )
      ),

      /* 6. Discipline, Mentor & Focus Quick Strip */
      discipline && h('div', { className: 'dashboard-grid lower', style: { marginTop: '16px' } },
        h(Panel, {
          title: 'Intizom, Fokus & Ta’lim holati',
          aside: h('span', { className: 'wope-badge green' }, discipline.settings?.mentorInfo?.label || 'Balanced Mentor'),
        },
          h('div', { className: 'discipline-metrics-row', style: { marginBottom: '12px' } },
            h('span', { className: 'badge' }, `Bugungi fokus: ${discipline.focus?.todayFocusMinutes || 0} daq`),
            h('span', { className: 'badge' }, `Fanlar: ${(discipline.subjects || []).length} ta`),
            h('span', { className: 'badge' }, `Ekran vaqti: ${discipline.screenTime?.daily?.totalMinutes || 0} daq`),
            h('span', { className: 'badge' }, `Takrorlash (SRS): ${(discipline.subjects || []).reduce((s, x) => s + (x.dueReviewCount || 0), 0)} ta`)
          ),
          h('div', { className: 'form-actions' },
            h(Button, { kind: 'primary', onClick: () => { setMentorTab?.('focus'); navigate('mentor'); } }, 'Fokus rejimi (25/45/60)'),
            h(Button, { kind: 'outline', onClick: () => { setMentorTab?.('quiz'); navigate('mentor'); } }, 'AI Test yechish'),
            h(Button, { kind: 'outline', onClick: () => { setDisciplineTab?.('report'); navigate('discipline'); } }, 'Kunlik hisobot')
          )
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
  function renderRichText(content) {
    const str = String(content ?? '');
    const tokens = str.split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g);
    return tokens.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return h('strong', { key: idx }, part.slice(2, -2));
      }
      if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
        return h('em', { key: idx }, part.slice(1, -1));
      }
      return part;
    });
  }

  function renderChat() {
    const starterPrompts = [
      ['Bugungi kunimni tahlil qil', 'Kundalik yozuvlarim asosida bugungi o‘qish, ish va uyqu balansimni tahlil qilib ber.'],
      ['Maqsadlarimni eslat', 'Saqlangan maqsadlarim va ularning bajarilish foizi bo‘yicha qisqa sharh ber.'],
      ['Ertangi kun uchun reja tuz', 'Ochiq vazifalarim va maqsadlarimga mos ertangi kun rejasini tuzib ber.'],
      ['Ustuvor vazifani aniqlash', 'Bajarilmagan vazifalarim ichidan eng muhim 3 tasini ajratib ber.'],
    ];

    return h(React.Fragment, null,
      header('INTELLEKTUAL MULOQOT', 'AI bilan suhbat', 'Kundalik, reja va maqsadlaringiz bo‘yicha shaxsiy AI yordamchingiz bilan suhbatlashing.'),
      h('div', { className: 'chat-layout applore-chat-layout' },
        h('section', { className: 'panel chat-panel applore-chat-panel' },
          /* Chat Header */
          h('div', { className: 'applore-chat-header' },
            h('div', { className: 'chat-agent-identity' },
              h('div', { className: 'chat-agent-icon' }, h(LifeAiMark, { size: 28 })),
              h('div', null,
                h('strong', null, 'LIFE AI · ' + (aiProvider?.label || 'Gemini 2.5 Pro')),
                h('small', { className: 'muted' }, `Model: ${aiProvider?.model || 'gemini-2.5-pro'} · Avtomatik faol rejim`)
              )
            ),
            h('div', { className: 'chat-header-actions' },
              h('span', { className: 'status-pill is-online' },
                h('span', { className: 'dot' }),
                aiProvider?.label || 'Gemini 2.5 Pro'
              ),
              h(Button, { kind: 'outline', icon: 'voice', onClick: () => navigate('voice') }, 'Ovozli rejim')
            )
          ),

          /* Error Banner */
          chatError && h('div', { className: 'applore-chat-error', role: 'alert' },
            h('span', null, chatError),
            h('div', { className: 'chat-error-actions' },
              chatText && h('button', { type: 'button', className: 'text-button', onClick: () => sendChat(chatText) }, 'Qayta yuborish'),
              h('button', { type: 'button', className: 'mini-icon', onClick: () => setChatError(''), 'aria-label': 'Yopish' }, h(Icon, { name: 'close', size: 15 }))
            )
          ),

          /* Messages Stream */
          h('div', { className: 'chat-messages applore-messages', role: 'log', 'aria-live': 'polite' },
            messages.length
              ? messages.map(m =>
                  h('div', { className: 'message ' + m.data.role, key: m.id },
                    m.data.role === 'assistant'
                      ? h('div', { className: 'message-avatar assistant-avatar' }, h(LifeAiMark, { size: 22 }))
                      : h(UserAvatar, { user, size: 'sm', className: 'message-avatar' }),
                    h('div', { className: 'bubble' },
                      h('div', { className: 'message-head' },
                        h('span', { className: 'message-label' }, m.data.role === 'assistant' ? 'LIFE AI' : user.name),
                        m.data.mode && h('span', { className: 'message-mode-tag' }, m.data.mode === 'local' ? 'mahalliy' : m.data.mode === 'agent' ? 'agent amal' : 'AI'),
                        m.created_at && h('time', { className: 'message-time' }, m.created_at.slice(11, 16))
                      ),
                      h('p', { className: 'preserve' }, renderRichText(m.data.content)),
                      m.data.role === 'assistant' && h('div', { className: 'message-actions' },
                        h('button', {
                          type: 'button',
                          className: 'message-action-btn',
                          onClick: () => speak(m.data.content),
                          'aria-label': 'Javobni tinglash',
                        }, h(Icon, { name: 'volume', size: 14 }), ' Tinglash')
                      )
                    )
                  )
                )
              : h('div', { className: 'applore-chat-empty' },
                  h('div', { className: 'chat-empty-orb' }, h(LifeAiMark, { size: 44 })),
                  h('strong', null, 'LIFE AI bilan suhbatni boshlang'),
                  h('p', { className: 'muted' }, 'Quyidagi tayyor mavzulardan birini tanlang yoki o‘z savolingizni yozing:'),
                  h('div', { className: 'chat-starter-grid' },
                    starterPrompts.map(([shortTitle, fullPrompt]) =>
                      h('button', {
                        key: shortTitle,
                        type: 'button',
                        className: 'chat-starter-card',
                        onClick: () => sendChat(fullPrompt),
                      },
                        h('strong', null, shortTitle),
                        h('span', null, fullPrompt)
                      )
                    )
                  )
                ),

            /* Live Streaming Bubble */
            liveReply && h('div', { className: 'message assistant is-streaming' },
              h('div', { className: 'message-avatar assistant-avatar' }, h(LifeAiMark, { size: 22 })),
              h('div', { className: 'bubble' },
                h('div', { className: 'message-head' },
                  h('span', { className: 'message-label' }, 'LIFE AI'),
                  h('span', { className: 'streaming-badge' }, '● yozmoqda...')
                ),
                h('p', { className: 'preserve' }, renderRichText(liveReply))
              )
            ),

            /* Loading Indicator */
            busy && !liveReply && h('div', { className: 'applore-chat-loading' },
              h('span', { className: 'loading-pulse' }),
              h('span', null, 'LIFE AI javob tayyorlamoqda...')
            )
          ),

          /* Composer Bar */
          h('form', {
            className: 'chat-input applore-composer',
            onSubmit: e => {
              e.preventDefault();
              sendChat();
            },
          },
            h('input', {
              value: chatText,
              onChange: e => setChatText(e.target.value),
              placeholder: listening ? 'Tinglanmoqda... gapiring' : 'Xabaringizni yozing (masalan: Ertangi kun uchun reja tuz)...',
              maxLength: 4000,
              'aria-label': 'Xabar',
            }),
            h('button', {
              type: 'button',
              className: 'icon-button composer-mic ' + (listening ? 'is-listening' : ''),
              onClick: dictate,
              title: listening ? 'Tinglashni to‘xtatish' : 'Ovozdan matnga (Mikrofon)',
              'aria-label': 'Ovozdan matnga',
            }, h(Icon, { name: 'voice', size: 18 })),
            h('button', {
              type: 'submit',
              className: 'send-button composer-send',
              disabled: busy || !chatText.trim(),
              title: 'Xabar yuborish',
              'aria-label': 'Yuborish',
            }, h(Icon, { name: 'send', size: 17 }))
          )
        ),

        /* Right Side Context & Prompt Panel */
        h('aside', { className: 'chat-side applore-chat-side' },
          h(Panel, { title: 'AI Kontekst va Rozilik' },
            h('div', { className: 'chat-context-stats' },
              h('div', { className: 'ctx-stat' }, h('span', null, 'Maqsadlar'), h('strong', null, goals.length)),
              h('div', { className: 'ctx-stat' }, h('span', null, 'Ochiq vazifa'), h('strong', null, tasks.length - done)),
              h('div', { className: 'ctx-stat' }, h('span', null, 'Xotiralar'), h('strong', null, memories.length))
            ),
            h('div', { className: 'notice-box' },
              aiConfigured
                ? 'Rozilik bersangiz, AI agent maqsadlar, ochiq vazifalar va oxirgi kundaliklarni o‘qib shaxsiy javob beradi.'
                : 'Hozir kalitsiz mahalliy yordamchi ishlayapti. To‘liq AI agent uchun serverda OPENAI_API_KEY sozlanadi.'
            ),
            aiConfigured && h('label', { className: 'consent' },
              h('input', {
                type: 'checkbox',
                checked: aiConsent,
                onChange: e => setAiConsent(e.target.checked),
              }),
              ' AI xizmatiga ma’lumotlarimni yuborishga roziman'
            )
          ),
          h(Panel, { title: 'Tezkor so‘rovlar' },
            starterPrompts.map(([shortTitle, fullPrompt]) =>
              h('button', {
                className: 'prompt-button',
                key: shortTitle,
                onClick: () => setChatText(fullPrompt),
              }, '✦ ', shortTitle)
            )
          )
        )
      )
    );
  }
  function renderVoice() {
    const uzTtsVoices = ttsConfig?.voices || [];
    const currentSelection = voiceURI && voiceURI.startsWith('browser:')
      ? voiceURI
      : (ttsConfig?.selectedId || 'voicelab:voice_fa56cecf-9b0b-45ba-9ec3-494efb5b301f');

    async function handleVoiceSelect(val) {
      if (val.startsWith('browser:')) {
        setVoiceURI(val);
        return;
      }
      setVoiceURI('');
      try {
        const res = await api('/api/tts-config', { method: 'POST', body: { selectedId: val } });
        if (res.ttsConfig) setTtsConfig(res.ttsConfig);
        notice('O‘zbekcha ovoz tanlandi!');
      } catch (err) {
        notice(err.message);
      }
    }

    const lastAssistant = messages.filter(m => m.data.role === 'assistant').slice(-1)[0];

    return h(React.Fragment, null,
      header('OVOZLI MULOQOT', 'Ovozli yordamchi', 'Sof o‘zbekcha Neyron, Muxlisa.uz va VoiceLab.uz ovozlari bilan suhbatlashing.'),
      h('div', { className: 'content-grid' },
        h(Panel, {
          title: 'Ovoz bilan suhbat',
          aside: h('span', { className: 'status-pill is-online' }, h('span', { className: 'dot' }), speaking ? 'Gapirmoqda...' : 'O‘zbekcha TTS faol'),
        },
          h('div', { className: 'voice-orb ' + ((recording || listening || speaking) ? 'live' : '') },
            h('div', { className: 'voice-wave' },
              Array.from({ length: 9 }, (_, i) => h('i', { key: i, style: { height: (14 + (i % 3) * 10) + 'px', animationDelay: (i * 0.08) + 's' } }))
            )
          ),
          h('p', { className: 'center muted' },
            listening ? 'Tinglanmoqda...' : recording ? 'Ovoz yozilmoqda...' : speaking ? 'O‘zbekcha ovozda javob o‘qilmoqda...' : 'Boshlash uchun mikrofon tugmasini bosing.'
          ),
          h('div', { className: 'center voice-controls' },
            h(Button, { icon: 'voice', onClick: dictate }, listening ? 'Tinglashni to‘xtatish' : 'Ovozdan matnga'),
            h(Button, { kind: 'outline', onClick: toggleRecord }, recording ? 'Yozishni to‘xtatish' : 'Ovoz yozish')
          ),
          h('p', { className: 'small muted center' }, 'Matnga o‘tkazish brauzer mikrofonidan ishlaydi. Javoblar tanlangan sof o‘zbekcha ovozda o‘qib beriladi.'),
          lastAssistant && h('div', { className: 'voice-response' },
            h('div', { className: 'entry-top' },
              h('strong', null, 'Oxirgi javob'),
              h('button', {
                type: 'button',
                className: 'message-action-btn',
                disabled: speaking,
                onClick: () => speak(lastAssistant.data.content),
              }, h(Icon, { name: 'volume', size: 14 }), speaking ? ' O‘qilmoqda...' : ' Qayta tinglash')
            ),
            h('p', { className: 'preserve' }, renderRichText(lastAssistant.data.content))
          ),
          h('textarea', {
            value: chatText,
            onChange: e => setChatText(e.target.value),
            placeholder: 'Ovozdan olingan yoki yozilgan matn...',
            rows: 3,
          }),
          h('div', { className: 'form-actions' },
            h(Button, { disabled: busy, onClick: () => sendChat() }, busy ? 'Tayyorlanmoqda...' : 'Xabar yuborish')
          ),
          audioURL && h('div', { className: 'audio-preview' },
            h('audio', { controls: true, src: audioURL }),
            h('div', { className: 'form-actions' },
              ttsConfig?.muxlisaConfigured && h(Button, {
                icon: 'spark',
                disabled: transcribing,
                onClick: transcribeRecordedAudio,
              }, transcribing ? 'Matnga o‘girilmoqda...' : 'Muxlisa AI bilan matnga o‘girish'),
              h(Button, { kind: 'outline', onClick: saveAudio }, 'Yozuvni saqlash'),
              h(Button, { kind: 'outline', onClick: () => { URL.revokeObjectURL(audioURL); setAudioURL(''); setAudioBlob(null); } }, 'O‘chirish')
            )
          )
        ),

        h(Panel, {
          title: 'Ovoz sozlamalari (O‘zbekcha TTS)',
          aside: h('span', { className: 'wope-badge green' },
            ttsConfig?.provider === 'voicelab' && ttsConfig?.voicelabConfigured
              ? 'VoiceLab.uz Pro'
              : ttsConfig?.provider === 'muxlisa' && ttsConfig?.muxlisaConfigured
                ? 'Muxlisa.uz Pro'
                : 'O‘zbekcha TTS'
          ),
        },
          h(Field, { label: 'O‘zbekcha ovozni tanlang' },
            h('select', { value: currentSelection, onChange: e => handleVoiceSelect(e.target.value) },
              h('optgroup', { label: '🇺🇿 LIFE AI O‘zbekcha Ovozlar (Tavsiya etiladi)' },
                uzTtsVoices.map(v => h('option', { key: v.id, value: v.id }, v.label))
              ),
              voices.length > 0 && h('optgroup', { label: 'Qurilmadagi qo‘shimcha ovozlar' },
                voices.map(v => h('option', { key: v.voiceURI, value: 'browser:' + v.voiceURI }, `${v.name} (${v.lang})`))
              )
            )
          ),
          h('p', { className: 'small muted' },
            '🎙️ Sof o‘zbekcha studiya ovozi uchun ',
            h('a', { href: 'https://muxlisa.uz/en/cabinet', target: '_blank', rel: 'noreferrer', style: { color: 'var(--accent)' } }, 'muxlisa.uz/en/cabinet'),
            ' (9 ming so‘mlik obunangiz) yoki ',
            h('a', { href: 'https://voicelab.uz/app/home', target: '_blank', rel: 'noreferrer', style: { color: 'var(--accent)' } }, 'voicelab.uz/app/home'),
            ' saytidan API kalitni olib pastda bir marta saqlang — keyin avtomatik ishlaydi!'
          ),
          h('div', { className: 'form-actions' },
            h(Button, {
              kind: 'primary',
              icon: 'volume',
              disabled: speaking,
              onClick: () => speak('Assalomu alaykum! Men LIFE AI shaxsiy yordamchisiman. Bugungi kuningiz samarali va barakali o‘tsin!'),
            }, speaking ? 'Ovoz ijro etilmoqda...' : 'O‘zbekcha ovozni sinash')
          ),

          h('div', { className: 'separator' }),
          h('div', { className: 'setting-row' },
            h('div', null,
              h('strong', null, 'Kirganda ovozli salomlashish'),
              h('p', { className: 'muted small' }, 'Saytga kirganingizda tanlangan o‘zbekcha ovozda salom beradi.')
            ),
            h(Button, {
              kind: autoGreet ? 'primary' : 'outline',
              onClick: () => {
                setAutoGreet(!autoGreet);
                notice(!autoGreet ? 'Kirganda ovozli salomlashish yoqildi!' : 'Kirganda salomlashish o‘chirildi.');
              },
            }, autoGreet ? 'Yoqilgan ✓' : 'O‘chirilgan')
          ),
          h('div', { className: 'setting-row' },
            h('div', null,
              h('strong', null, 'AI chat javoblarini avtomatik o‘qish'),
              h('p', { className: 'muted small' }, 'AI suhbatdagi yangi javoblarni darhol ovozda aytib beradi.')
            ),
            h(Button, {
              kind: autoSpeakChat ? 'primary' : 'outline',
              onClick: () => {
                setAutoSpeakChat(!autoSpeakChat);
                notice(!autoSpeakChat ? 'AI javoblarini avtomatik o‘qish yoqildi!' : 'Avtomatik o‘qish o‘chirildi.');
              },
            }, autoSpeakChat ? 'Yoqilgan ✓' : 'O‘chirilgan')
          ),

          h('div', { className: 'separator' }),
          h('h3', null, 'Muxlisa.uz & VoiceLab.uz API ulash (Doimiy saqlanadi)'),
          h('form', {
            className: 'form-stack',
            onSubmit: async e => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const mKey = String(fd.get('muxlisaKey') || '').trim();
              const vKey = String(fd.get('voicelabKey') || '').trim();
              try {
                const payload = {};
                if (mKey) {
                  payload.muxlisaKey = mKey;
                  payload.selectedId = 'muxlisa:0';
                }
                if (vKey) {
                  payload.voicelabKey = vKey;
                  if (!mKey) payload.selectedId = 'voicelab:voice_fa56cecf-9b0b-45ba-9ec3-494efb5b301f';
                }
                const res = await api('/api/tts-config', { method: 'POST', body: payload });
                if (res.ttsConfig) setTtsConfig(res.ttsConfig);
                notice('Ovoz API kaliti bazaga doimiy saqlandi!');
                e.currentTarget.reset();
              } catch (err) {
                notice(err.message);
              }
            },
          },
            h(Field, { label: `Muxlisa.uz API Kaliti ${ttsConfig?.muxlisaConfigured ? '(✅ Ulangan)' : '(muxlisa.uz/en/cabinet)'}` },
              h('input', { name: 'muxlisaKey', type: 'password', placeholder: ttsConfig?.muxlisaConfigured ? '•••••••• (ulangan — yangilash uchun yozing)' : 'Muxlisa x-api-key kalitini kiriting...' })
            ),
            h(Field, { label: `VoiceLab.uz API Kaliti ${ttsConfig?.voicelabConfigured ? '(✅ Ulangan)' : '(voicelab.uz/app/home)'}` },
              h('input', { name: 'voicelabKey', type: 'password', placeholder: ttsConfig?.voicelabConfigured ? '•••••••• (ulangan — yangilash uchun yozing)' : 'VoiceLab / Aisha X-Api-Key kalitini kiriting...' })
            ),
            h('div', { className: 'form-actions' },
              h('button', { type: 'submit', className: 'button outline' }, 'API kalitni doimiy saqlash')
            )
          ),

          h('div', { className: 'separator' }),
          h('h3', null, 'Saqlangan yozuvlar'),
          audios.length
            ? audios.map(a => h('div', { className: 'task-line', key: a.id },
                h('div', { className: 'task-text' }, h('strong', null, a.data.title), h('small', null, dateLabel(a.created_at.slice(0, 10)))),
                h('button', { className: 'mini-icon', onClick: () => playAudio(a.id), 'aria-label': 'Tinglash' }, h(Icon, { name: 'volume' })),
                h('button', { className: 'mini-icon', onClick: () => remove('audio', a.id), 'aria-label': 'O‘chirish' }, h(Icon, { name: 'trash' }))
              ))
            : h('p', { className: 'muted small' }, 'Saqlangan ovozli yozuvlar yo‘q.')
        )
      )
    );
  }
  function renderCalendar(){const [y,m]=selectedDay.split('-').map(Number),first=new Date(y,m-1,1),days=new Date(y,m,0).getDate(),offset=(first.getDay()+6)%7;const monthName=months[first.getMonth()]+' '+first.getFullYear();function move(delta){const d=new Date(y,m-1+delta,1);setSelectedDay(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-01`);}return h(React.Fragment,null,header('KUNLARINGIZ','Kalendar','Sana bo‘yicha kundalik va vazifalaringizni ko‘ring.'),h('div',{className:'content-grid'},h(Panel,{title:monthName,aside:h('div',{className:'month-controls'},h(Button,{kind:'outline',onClick:()=>move(-1)},'Oldingi'),h(Button,{kind:'outline',onClick:()=>move(1)},'Keyingi'))},h('div',{className:'calendar-grid'},['Du','Se','Ch','Pa','Ju','Sh','Ya'].map(x=>h('span',{className:'weekday',key:x},x)),Array.from({length:offset},(_,i)=>h('span',{key:'blank'+i})),Array.from({length:days},(_,i)=>{const key=`${y}-${String(m).padStart(2,'0')}-${String(i+1).padStart(2,'0')}`,has=journals.some(j=>j.data.date===key)||tasks.some(t=>t.data.date===key);return h('button',{key,className:'calendar-day '+(selectedDay===key?'selected':'')+(key===today()?' is-today':''),onClick:()=>setSelectedDay(key)},i+1,has&&h('i'));}))),h(Panel,{title:dateLabel(selectedDay)},journals.filter(j=>j.data.date===selectedDay).map(j=>h('article',{className:'entry',key:j.id},h('span',{className:'tag'},'Kundalik'),h('p',{className:'preserve'},j.data.text))),tasks.filter(t=>t.data.date===selectedDay).map(t=>TaskLine({key:t.id,item:t})),!journals.some(j=>j.data.date===selectedDay)&&!tasks.some(t=>t.data.date===selectedDay)&&h(Empty,{icon:'calendar',title:'Bu kunda qayd yo‘q',detail:'Kundalik yoki vazifa qo‘shishingiz mumkin.'}))));}
  function renderAnalytics(){const span={day:1,week:7,month:30,year:365}[period],end=new Date();end.setHours(23,59,59,999);const start=new Date(end);start.setDate(start.getDate()-span+1);start.setHours(0,0,0,0);const valid=date=>{const d=new Date(date+'T12:00:00');return d>=start&&d<=end;};const js=journals.filter(j=>valid(j.data.date)),ts=tasks.filter(t=>valid(t.data.date||t.created_at.slice(0,10))),sum=k=>js.reduce((s,j)=>s+(Number(j.data[k])||0),0);return h(React.Fragment,null,header('RIVOJLANISH DINAMIKASI','Statistika','Hisobot faqat siz kiritgan ma’lumotlarga asoslanadi.'),h('div',{className:'periods'},[['day','Bugun'],['week','7 kun'],['month','30 kun'],['year','365 kun']].map(([k,v])=>h('button',{key:k,className:period===k?'active':'',onClick:()=>setPeriod(k)},v))),h('div',{className:'stats-grid'},Stat({icon:'journal',label:'O‘qish',value:displayHours(sum('studyMinutes')),sub:'Tanlangan davr',color:'purple'}),Stat({icon:'analytics',label:'Ish / dasturlash',value:displayHours(sum('workMinutes')),sub:'Tanlangan davr',color:'blue'}),Stat({icon:'tasks',label:'Vazifalar',value:`${ts.filter(t=>t.data.done).length} / ${ts.length}`,sub:'Joriy holati',color:'pink'}),Stat({icon:'goals',label:'Sport',value:displayHours(sum('sportMinutes')),sub:'Tanlangan davr',color:'teal'})),h('div',{className:'dashboard-grid'},h(Panel,{title:'O‘qish dinamikasi',aside:h('span',{className:'panel-caption'},'Oxirgi 7 kun')},WeekChart()),h(Panel,{title:'Davr hisoboti'},h('div',{className:'report-line'},h('span',null,'Kundalik yozuvlar'),h('b',null,js.length)),h('div',{className:'report-line'},h('span',null,'Qayd qilingan uyqu'),h('b',null,sum('sleepHours')+' soat')),h('div',{className:'report-line'},h('span',null,'Maqsadlar o‘rtacha holati'),h('b',null,avg+'%')),h('p',{className:'small muted'},'Uyqu va vaqt qiymatlari kiritilgan yozuvlarning yig‘indisidir. Vazifalar soni belgilangan davrdagi vazifalarning hozirgi holatini ko‘rsatadi.'))));}
  async function exportData(){try{const data=await api('/api/export');const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='life-ai-malumotlar.json';a.click();URL.revokeObjectURL(url);}catch(e){notice(e.message);}}
  function renderSettings(){return h(React.Fragment,null,header('SOZLAMALAR','Shaxsiy sozlamalar','Ko‘rinish, Gemini 2.5 Pro AI provayder va ma’lumotlaringizni boshqaring.'),h('div',{className:'content-grid'},h(Panel,{title:'Ko‘rinish va Gemini Pro Sozlamasi',aside:h('span',{className:'wope-badge green'},aiProvider?.label||'Gemini 2.5 Pro')},h('div',{className:'setting-row'},h('div',null,h('strong',null,'Rang rejimi'),h('p',{className:'muted small'},'Qurilmangizda saqlanadi.')),h(Button,{kind:'outline',icon:theme==='dark'?'sun':'moon',onClick:()=>setTheme(theme==='dark'?'light':'dark')},theme==='dark'?'Yorug‘ rejim':'Qorong‘i rejim')),h('div',{className:'separator'}),h('h3',null,'Google Gemini 2.5 Pro (Doimiy Avto-Ishlash)'),h('p',{className:'muted small'},'Kalitni bir marta kiritsangiz, u ham SQLite bazaga, ham .env fayliga doimiy saqlanadi — keyingi safar kirganingizda qayta kiritmasdan avtomatik ishlab ketadi.'),h('form',{className:'form-stack',onSubmit:async e=>{e.preventDefault();const fd=new FormData(e.currentTarget);try{const res=await api('/api/ai-config',{method:'POST',body:{apiKey:fd.get('apiKey'),model:fd.get('model')}});setAiConsent(true);await reload();notice(`${res.aiProvider?.label||'Gemini 2.5 Pro'} doimiy saqlandi va faollashdi!`);}catch(err){notice(err.message);}}},h(Field,{label:'AI Model Darajasi'},h('select',{name:'model',defaultValue:aiProvider?.model||'gemini-2.5-pro'},h('option',{value:'gemini-2.5-pro'},'⭐ Google Gemini 2.5 Pro (Chuqur Tahlil — Tavsiya etiladi)'),h('option',{value:'gemini-2.5-flash'},'⚡ Google Gemini 2.5 Flash (Tezkor)'),h('option',{value:'llama-3.3-70b-versatile'},'🚀 Groq Llama 3.3 70B Pro'),h('option',{value:'gpt-4o'},'🧠 OpenAI GPT-4o Pro'),h('option',{value:'gpt-4o-mini'},'💡 OpenAI GPT-4o Mini'))),h(Field,{label:'Gemini Pro API Kaliti (AIza... — bir marta kiritiladi)'},h('input',{name:'apiKey',type:'password',placeholder:'AIzaSy... (oldin kiritgan bo‘lsangiz bo‘sh qoldirishingiz mumkin)'})),h('div',{className:'form-actions'},h('button',{type:'submit',className:'button primary'},'Doimiy saqlash va Pro rejimni yoqish')))),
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
