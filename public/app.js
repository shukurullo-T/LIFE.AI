import { api } from './modules/services/api.js';
import { Auth } from './modules/features/auth.js';
import { Icon, Button, Panel, Empty, Field, Logo } from './modules/components/ui.js';
import { today, months, weekdays, dateLabel, displayHours } from './modules/shared/dates.js';
import { nav } from './modules/shared/navigation.js';
import { createViews } from './modules/features/views.js';

const { createElement: h, useState, useEffect, useRef } = React;
function App(){
  const [user,setUser]=useState(null),[loaded,setLoaded]=useState(false),[records,setRecords]=useState([]),[page,setPage]=useState('home'),[toast,setToast]=useState(''),[mobile,setMobile]=useState(false),[editing,setEditing]=useState(null),[busy,setBusy]=useState(false),[aiConfigured,setAiConfigured]=useState(false),[aiConsent,setAiConsent]=useState(false),[theme,setTheme]=useState(localStorage.getItem('life-theme')||'dark'),[period,setPeriod]=useState('week'),[selectedDay,setSelectedDay]=useState(today()),[chatText,setChatText]=useState(''),[liveReply,setLiveReply]=useState(''),[voices,setVoices]=useState([]),[voiceURI,setVoiceURI]=useState(''),[recording,setRecording]=useState(false),[audioURL,setAudioURL]=useState(''),[audioBlob,setAudioBlob]=useState(null),[listening,setListening]=useState(false);
  const recorder=useRef(null),stream=useRef(null),recognition=useRef(null);
  async function reload(){const data=await api('/api/bootstrap');setUser(data.user);setRecords(data.records);setAiConfigured(data.aiConfigured);}
  useEffect(()=>{api('/api/auth/me').then(x=>x.user?reload():null).catch(()=>{}).finally(()=>setLoaded(true));},[]);
  useEffect(()=>{document.documentElement.dataset.theme=theme;localStorage.setItem('life-theme',theme);},[theme]);
  useEffect(()=>{if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});if(!('speechSynthesis'in window))return;const update=()=>setVoices(speechSynthesis.getVoices());update();speechSynthesis.addEventListener('voiceschanged',update);return()=>speechSynthesis.removeEventListener('voiceschanged',update);},[]);
  useEffect(()=>()=>{if(stream.current)stream.current.getTracks().forEach(t=>t.stop());if(recognition.current)recognition.current.stop();},[]);
  function notice(message){setToast(message);setTimeout(()=>setToast(''),4000);}
  function stopMicrophone(){if(recorder.current?.state==='recording')recorder.current.stop();if(stream.current)stream.current.getTracks().forEach(t=>t.stop());stream.current=null;try{recognition.current?.stop();}catch{}setRecording(false);setListening(false);}
  function navigate(id){if(id!==page)stopMicrophone();setPage(id);setEditing(null);setMobile(false);}
  const list=type=>records.filter(r=>r.type===type), journals=list('journal'),goals=list('goal'),tasks=list('task'),memories=list('memory'),messages=list('message').slice().reverse(),audios=list('audio');
  const done=tasks.filter(r=>r.data.done).length, avg=goals.length?Math.round(goals.reduce((s,r)=>s+(Number(r.data.progress)||0),0)/goals.length):0;
  const todays=journals.filter(j=>j.data.date===today()),studied=todays.reduce((s,j)=>s+(Number(j.data.studyMinutes)||0),0);
  async function save(type,data,id){try{await api('/api/records/'+type+(id?'/'+id:''),{method:id?'PUT':'POST',body:data});await reload();setEditing(null);notice('Saqlandi');return true;}catch(e){notice(e.message);return false;}}
  async function remove(type,id){if(!confirm('Ushbu yozuvni o‘chirmoqchimisiz?'))return;try{await api('/api/records/'+type+'/'+id,{method:'DELETE',body:{}});await reload();notice('O‘chirildi');}catch(e){notice(e.message);}}
  async function logout(){stopMicrophone();await api('/api/auth/logout',{method:'POST',body:{}});setUser(null);setRecords([]);setPage('home');}
  async function sendChat(text=chatText){
    if(!text.trim()||busy)return;
    setBusy(true);setChatText('');setLiveReply('');
    try{
      const response=await fetch('/api/chat',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,consent:aiConsent})});
      if(!response.ok){let data={};try{data=await response.json();}catch{}throw new Error(data.error||`So‘rov bajarilmadi (${response.status}).`);}
      const type=response.headers.get('content-type')||'';
      let result;
      if(type.includes('text/event-stream')){
        const reader=response.body.getReader(),decoder=new TextDecoder();let buffer='',liveText='',completed=null;
        const consume=block=>{const line=block.split(/\r?\n/).find(value=>value.startsWith('data:'));if(!line)return;const event=JSON.parse(line.slice(5).trim());if(event.type==='delta'){liveText+=event.text||'';setLiveReply(liveText);}else if(event.type==='reset'){liveText='';setLiveReply('');}else if(event.type==='complete'){completed=event;}else if(event.type==='error'){throw new Error(event.error||'AI javobida xatolik.');}};
        while(true){const {value,done}=await reader.read();buffer+=decoder.decode(value||new Uint8Array(),{stream:!done});const blocks=buffer.split(/\r?\n\r?\n/);buffer=blocks.pop()||'';for(const block of blocks)consume(block);if(done){if(buffer.trim())consume(buffer);break;}}
        result=completed||{text:liveText,mode:'ai'};
      }else result=await response.json();
      await reload();setLiveReply('');if(page==='voice')speak(result.text);
    }catch(e){setLiveReply('');setChatText(text);notice(e instanceof TypeError?'Backend serveriga ulanib bo‘lmadi. Renderda loyiha Web Service sifatida ishga tushganini tekshiring.':e.message);}finally{setBusy(false);}
  }
  function speak(text){if(!('speechSynthesis'in window)){notice('Brauzeringiz ovozli o‘qishni qo‘llamaydi.');return;}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);const v=voices.find(x=>x.voiceURI===voiceURI)||voices.find(x=>x.lang.toLowerCase().startsWith('uz'));if(v)u.voice=v;u.lang=v?.lang||'uz-UZ';speechSynthesis.speak(u);}
  function dictate(){const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;if(!Speech){notice('Ovozdan matnga o‘tkazish bu brauzerda mavjud emas.');return;}if(listening){recognition.current?.stop();return;}const r=new Speech();recognition.current=r;r.lang='uz-UZ';r.interimResults=false;r.onresult=e=>setChatText(x=>(x+' '+e.results[0][0].transcript).trim());r.onerror=()=>{setListening(false);notice('Mikrofonga ruxsat yoki ovozni aniqlashni tekshiring.');};r.onend=()=>setListening(false);try{r.start();setListening(true);}catch{notice('Mikrofonni ishga tushirib bo‘lmadi.');}}
  async function toggleRecord(){if(recording){recorder.current?.stop();return;}if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){notice('Bu brauzerda ovoz yozish mavjud emas.');return;}try{const s=await navigator.mediaDevices.getUserMedia({audio:true});stream.current=s;const chunks=[],r=new MediaRecorder(s);recorder.current=r;r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};r.onstop=()=>{s.getTracks().forEach(t=>t.stop());stream.current=null;const b=new Blob(chunks,{type:r.mimeType||'audio/webm'});setAudioBlob(b);setAudioURL(URL.createObjectURL(b));setRecording(false);};r.start();setRecording(true);}catch{notice('Mikrofonga ruxsat berilmadi.');}}
  async function saveAudio(){if(!audioBlob)return;if(audioBlob.size>4*1024*1024){notice('Yozuv 4 MB dan kichik bo‘lishi kerak.');return;}const reader=new FileReader();reader.onload=async()=>{if(await save('audio',{data:reader.result,title:'Ovozli yozuv '+dateLabel(today())})){URL.revokeObjectURL(audioURL);setAudioURL('');setAudioBlob(null);}};reader.readAsDataURL(audioBlob);}
  async function playAudio(id){try{const r=await api('/api/records/audio/'+id);new Audio(r.data.data).play().catch(()=>notice('Ovozni eshittirib bo‘lmadi.'));}catch(e){notice(e.message);}}
  if(!loaded)return h('div',{className:'initial-loading'},'LIFE AI yuklanmoqda...');
  if(!user)return h(Auth,{onAuth:async u=>{setUser(u);await reload();}});
  const title=nav.find(x=>x[0]===page)?.[1]||'Bosh sahifa';
  const topbar=h('header',{className:'topbar'},h('div',{className:'topbar-left'},h('button',{className:'icon-button mobile-menu',onClick:()=>setMobile(true),'aria-label':'Menyuni ochish'},h(Icon,{name:'menu'})),h('div',null,h('div',{className:'crumb'},'LIFE AI  /  ',title),h('strong',null,title))),h('div',{className:'topbar-right'},h('span',{className:'top-date'},dateLabel(today())),h('button',{className:'icon-button',onClick:()=>setTheme(theme==='dark'?'light':'dark'),'aria-label':'Rang rejimini almashtirish'},h(Icon,{name:theme==='dark'?'sun':'moon'})),h('button',{className:'avatar',onClick:()=>navigate('user'),'aria-label':'Profil'},user.name.slice(0,1).toUpperCase())));
  const sidebar=h('aside',{className:'sidebar '+(mobile?'open':'')},h('div',{className:'sidebar-top'},h(Logo),h('button',{className:'icon-button sidebar-close',onClick:()=>setMobile(false),'aria-label':'Menyuni yopish'},h(Icon,{name:'close'}))),h('div',{className:'nav-label'},'ASOSIY MENYU'),h('nav',null,nav.map(([id,label],i)=>h(React.Fragment,{key:id},i===9&&h('div',{className:'nav-label secondary'},'BOSHQARUV'),h('button',{className:'nav-item '+(page===id?'active':''),onClick:()=>navigate(id)},h(Icon,{name:id}),h('span',null,label),id==='chat'&&h('span',{className:'nav-ai'},'AI'))))),h('div',{className:'side-bottom'},h('div',{className:'side-badge'},h('div',{className:'side-spark'},h(Icon,{name:'spark',size:18})),h('div',null,h('strong',null,'Har kun yangi imkoniyat'),h('p',null,'Kichik qadamlar katta natijalarga olib boradi.'))),h('button',{className:'side-profile',onClick:()=>navigate('user')},h('div',{className:'avatar'},user.name.slice(0,1).toUpperCase()),h('div',null,h('strong',null,user.name),h('small',null,'Shaxsiy profil')),h(Icon,{name:'user',size:17}))));
  const views = createViews({ h, React, Icon, Button, Panel, Empty, Field, nav, today, months, weekdays, dateLabel, displayHours, user, navigate, studied, done, tasks, goals, avg, journals, memories, messages, audios, editing, setEditing, save, remove, busy, aiConfigured, aiConsent, setAiConsent, chatText, setChatText, sendChat, speak, dictate, voices, voiceURI, setVoiceURI, recording, listening, audioURL, audioBlob, toggleRecord, saveAudio, playAudio, liveReply, selectedDay, setSelectedDay, period, setPeriod, theme, setTheme, api, reload, notice, logout, setUser, setRecords });
  const content = page === 'home' ? views.Dashboard() : page === 'journal' ? views.renderJournal() : page === 'goals' ? views.renderGoals() : page === 'tasks' ? views.renderTasks() : page === 'memory' ? views.renderMemory() : page === 'chat' ? views.renderChat() : page === 'voice' ? views.renderVoice() : page === 'calendar' ? views.renderCalendar() : page === 'analytics' ? views.renderAnalytics() : page === 'settings' ? views.renderSettings() : views.renderProfile();
  return h('div',{className:'app-shell'},mobile&&h('div',{className:'scrim',onClick:()=>setMobile(false)}),sidebar,h('div',{className:'main-shell'},topbar,h('main',{className:'main-content'},content,h('footer',null,h('span',null,'LIFE AI  ·  O‘zingiz uchun vaqt ajrating'),h('span',null,'Mahalliy MVP')))),toast&&h('div',{className:'toast',role:'status'},toast));
}

ReactDOM.createRoot(document.getElementById('root')).render(h(App));
