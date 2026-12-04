import { createServer } from 'node:http';
import { randomBytes, createHash, scryptSync, timingSafeEqual } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, extname, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createStorage } from './storage.js';
import { answer, detectAiProvider } from './assistant.js';
import { generateProceduralAvatar, computeProfileRank } from './profile-engine.js';
import { synthesizeUzbekSpeech, transcribeMuxlisaAudio, normalizeVoiceLabVoiceId, UZBEK_TTS_VOICES } from './tts-engine.js';
import {
  getDisciplineSettings,
  updateDisciplineSettings,
  rotateSyncToken,
  listAppLimits,
  upsertAppLimit,
  logScreenTimeEntries,
  getScreenTimeSummary,
  evaluateNotifications,
  listSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
  addStudyItems,
  generateQuiz,
  submitQuiz,
  getFocusState,
  startFocusSession,
  finishFocusSession,
  buildDailyReport,
} from './discipline.js';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
if(existsSync(join(root,'.env'))) for(const line of readFileSync(join(root,'.env'),'utf8').split(/\r?\n/)) { const match=line.match(/^([A-Z_]+)=(.*)$/); if(match && !process.env[match[1]]) process.env[match[1]]=match[2].replace(/^['"]|['"]$/g,''); }
const sha = value => createHash('sha256').update(value).digest('hex');
const cookie = req => (req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('life_session='))?.slice(13)||'';
const types=new Set(['journal','goal','task','memory','audio']);
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.png':'image/png'};
const str=(v,n=1000)=>String(v??'').trim().slice(0,n);
const num=(v,max)=>Math.max(0,Math.min(max,Number(v)||0));
function todayInTashkent() {
  const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tashkent',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).filter(part=>part.type!=='literal').map(part=>[part.type,part.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}
function hasExplicitWriteIntent(text,kind) {
  const query=text.toLowerCase().replace(/[‘’`]/g,"'");
  if(/(qoshma|qo'shma|yaratma|saqlama|yozma|kiritma|qilma|qoyma|qo'yma|emas|xohlamayman|don't|do not|never)/.test(query)) return false;
  if(kind==='task') return /(vazifa|topshiriq)/.test(query)&&/(qosh|qo'sh|yarat|saqla|belgila|yoz)/.test(query);
  return (/(kundalik|kundalig|jurnal|qayd)/.test(query)&&/(saqla|yoz|qayd|kirit)/.test(query)) || /(dars qil|o'qidim|oqidim|to'g'riladim|togrladim)/.test(query);
}
function validated(type,d) {
  if(!d||typeof d!=='object') throw Error('Ma’lumot noto‘g‘ri.');
  if(type==='journal') { const text=str(d.text,10000),date=str(d.date,10); if(!text||!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw Error('Sana va kundalik matnini kiriting.'); return {date,text,studyMinutes:num(d.studyMinutes,1440),workMinutes:num(d.workMinutes,1440),sportMinutes:num(d.sportMinutes,1440),sleepHours:num(d.sleepHours,24),mood:str(d.mood,32)}; }
  if(type==='goal') {const title=str(d.title,200); if(!title) throw Error('Maqsad nomini kiriting.'); return {title,progress:num(d.progress,100),dueDate:str(d.dueDate,10)};}
  if(type==='task') {const title=str(d.title,200),date=str(d.date,10); if(!title) throw Error('Vazifa nomini kiriting.'); if(date&&!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw Error('Vazifa sanasi noto‘g‘ri.'); return {title,date,done:d.done===true};}
  if(type==='memory') {const content=str(d.content,3000); if(!content) throw Error('Xotira matnini kiriting.'); return {content,category:str(d.category,60)||'Shaxsiy'};}
  if(type==='audio') {const data=str(d.data,6000000); if(!/^data:audio\/[a-z0-9.+-]+(?:;codecs=[a-z0-9,._-]+)?;base64,[a-z0-9+/=]+$/i.test(data)) throw Error('Ovoz formati noto‘g‘ri yoki yozuv juda katta.'); return {data,title:str(d.title,120)||'Ovozli yozuv'};}
  throw Error('Noma’lum tur.');
}
async function body(req) { let raw='',size=0; for await(const chunk of req){size+=chunk.length;if(size>6500000) throw Error('Ma’lumot hajmi juda katta.');raw+=chunk;} try{return JSON.parse(raw||'{}')}catch{throw Error('JSON noto‘g‘ri.')} }

export function makeApp({database=process.env.DATABASE_PATH||join(root,'data','life-ai.sqlite'),apiKey,model}={}) {
  const store=createStorage(database), attempts=new Map();
  let activeApiKey=apiKey!==undefined?apiKey:(store.getSetting('ai_api_key')||process.env.GEMINI_API_KEY||process.env.GROQ_API_KEY||process.env.OPENAI_API_KEY||'');
  let activeModel=model!==undefined?model:(store.getSetting('ai_model')||process.env.GEMINI_MODEL||process.env.OPENAI_MODEL||'gemini-2.5-pro');
  let muxlisaKey=store.getSetting('muxlisa_api_key')||process.env.MUXLISA_API_KEY||'';
  let voicelabKey=store.getSetting('voicelab_api_key')||process.env.VOICELAB_API_KEY||'';
  let ttsProvider=store.getSetting('tts_provider')||process.env.TTS_PROVIDER||(voicelabKey?'voicelab':'muxlisa');
  let ttsVoice=store.getSetting('tts_voice')||process.env.TTS_VOICE||(ttsProvider==='voicelab'?normalizeVoiceLabVoiceId(''):'0');
  if(ttsProvider==='voicelab') ttsVoice=normalizeVoiceLabVoiceId(ttsVoice);
  const saveEnvFile=()=>{
    if(database===':memory:') return;
    try {
      const envLines=[`PORT=${process.env.PORT||3000}`];
      if(activeApiKey) {
        if(activeApiKey.startsWith('AIza')) envLines.push(`GEMINI_API_KEY=${activeApiKey}`);
        else if(activeApiKey.startsWith('gsk_')) envLines.push(`GROQ_API_KEY=${activeApiKey}`);
        else envLines.push(`OPENAI_API_KEY=${activeApiKey}`);
      }
      envLines.push(`OPENAI_MODEL=${activeModel}`);
      if(muxlisaKey) envLines.push(`MUXLISA_API_KEY=${muxlisaKey}`);
      if(voicelabKey) envLines.push(`VOICELAB_API_KEY=${voicelabKey}`);
      envLines.push(`TTS_PROVIDER=${ttsProvider}`,`TTS_VOICE=${ttsVoice}`);
      writeFileSync(join(root,'.env'),envLines.join('\n')+'\n','utf8');
    } catch {}
  };
  const server=createServer(async(req,res)=>{
    const send=(status,data,headers={})=>{if(res.writableEnded)return;if(!res.headersSent)res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...headers});res.end(JSON.stringify(data));};
    try {
      const url=new URL(req.url,'http://localhost');
      res.setHeader('X-Content-Type-Options','nosniff'); res.setHeader('Referrer-Policy','no-referrer');
      res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'");
      if(url.pathname.startsWith('/api/')) {
        if(req.method==='GET'&&url.pathname==='/api/health') return send(200,{ok:true,service:'life-ai'});
        const authHeader=String(req.headers.authorization||'');
        const bearerToken=authHeader.startsWith('Bearer ')?authHeader.slice(7).trim():'';
        const isExtOrigin=req.headers.origin && (req.headers.origin.startsWith('chrome-extension://') || req.headers.origin.startsWith('moz-extension://'));
        if(!['GET','HEAD'].includes(req.method) && req.headers.origin && new URL(req.headers.origin).host!==req.headers.host && !(bearerToken && isExtOrigin)) return send(403,{error:'Manba tasdiqlanmadi.'});
        if(!['GET','HEAD'].includes(req.method) && !String(req.headers['content-type']||'').startsWith('application/json')) return send(415,{error:'JSON talab qilinadi.'});
        const token=cookie(req), user=token?store.userBySession(sha(token)):null;
        const syncUser=user||(bearerToken?store.userBySyncToken(sha(bearerToken)):null);
        if(url.pathname==='/api/sync/screen-time'&&req.method==='POST') {
          if(!syncUser) return send(401,{error:'Sinxronizatsiya tokeni yoki sessiya topilmadi.'});
          const data=await body(req);
          const result=logScreenTimeEntries(store,syncUser.id,data.entries||data,{platform:data.platform,source:data.source,deviceId:data.deviceId});
          const notif=evaluateNotifications(store,syncUser.id);
          const focus=getFocusState(store,syncUser.id);
          return send(200,{ok:true,...result,notifications:notif.newlyTriggered,focus});
        }
        if(url.pathname==='/api/sync/focus-status'&&req.method==='GET') {
          if(!syncUser) return send(401,{error:'Sinxronizatsiya tokeni yoki sessiya topilmadi.'});
          const focus=getFocusState(store,syncUser.id);
          return send(200,{ok:true,active:!!focus.activeSession,session:focus.activeSession,blockedApps:focus.activeSession?.blockedApps||focus.suggestedBlockedApps});
        }
        const startSession=(u)=>{const t=randomBytes(32).toString('hex');store.addSession(sha(t),u.id,Date.now()+30*86400000);return `life_session=${t}; HttpOnly; SameSite=Strict; Path=/; Max-Age=2592000`;};
        if(req.method==='GET'&&url.pathname==='/api/auth/me') return send(200,{user:user||null});
        if(req.method==='POST'&&['/api/auth/register','/api/auth/login'].includes(url.pathname)) {
          const ip=req.socket.remoteAddress||'local', now=Date.now(), history=(attempts.get(ip)||[]).filter(t=>now-t<600000); if(history.length>=15) return send(429,{error:'Ko‘p urinish. Birozdan so‘ng qayta urinib ko‘ring.'}); history.push(now);attempts.set(ip,history);
          const data=await body(req), email=str(data.email,254).toLowerCase(), password=String(data.password||''), name=str(data.name,80);
          if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||password.length<8||password.length>256) return send(400,{error:'To‘g‘ri email va kamida 8 belgili parol kiriting.'});
          if(url.pathname.endsWith('/register')) {
            if(!name||name.length<2) return send(400,{error:'Kamida 2 ta belgidan iborat ismingizni kiriting.'});
            if(store.userByEmail(email)) return send(409,{error:'Bu email allaqachon ro‘yxatdan o‘tgan. Kirish bo‘limidan kiring.'});
            if(store.userByName(name)) return send(409,{error:'Bu nom (ism) allaqachon band qilingan! Boshqa noyob nom tanlang.'});
            const salt=randomBytes(16).toString('hex');
            const u=store.createUser(email,name,salt,scryptSync(password,salt,64).toString('hex'));
            return send(201,{user:u},{'Set-Cookie':startSession(u)});
          }
          const u=store.userByEmail(email);const computed=scryptSync(password,u?.salt||'00000000000000000000000000000000',64);if(!u||!timingSafeEqual(computed,Buffer.from(u.password_hash,'hex')))return send(401,{error:'Email yoki parol noto‘g‘ri.'});const safe=store.userById(u.id); return send(200,{user:safe},{'Set-Cookie':startSession(safe)});
        }
        if(!user) return send(401,{error:'Avval akkauntga kiring.'});
        if(req.method==='POST'&&url.pathname==='/api/auth/logout') {store.deleteSession(sha(token));return send(200,{ok:true},{'Set-Cookie':'life_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'});}
        if(req.method==='GET'&&url.pathname==='/api/bootstrap') {
          const allRecords=store.list(user.id);
          const records=allRecords.map(r=>r.type==='audio'?{...r,data:{title:r.data.title}}:r);
          const goalsList=allRecords.filter(r=>r.type==='goal');
          const goalsAvg=goalsList.length?Math.round(goalsList.reduce((s,r)=>s+(Number(r.data.progress)||0),0)/goalsList.length):0;
          const profileRank=computeProfileRank({
            journals:allRecords.filter(r=>r.type==='journal').length,
            tasksDone:allRecords.filter(r=>r.type==='task'&&r.data.done).length,
            goalsAvg,
            memories:allRecords.filter(r=>r.type==='memory').length,
          });
          const aiProvider=detectAiProvider(activeApiKey,activeModel);
          const ttsConfig={
            provider:ttsProvider,
            voice:ttsVoice,
            selectedId:`${ttsProvider}:${ttsVoice}`,
            muxlisaConfigured:!!muxlisaKey,
            voicelabConfigured:!!voicelabKey,
            voices:UZBEK_TTS_VOICES,
          };
          const discipline={
            settings:getDisciplineSettings(store,user.id),
            screenTime:getScreenTimeSummary(store,user.id),
            notifications:evaluateNotifications(store,user.id),
            subjects:listSubjects(store,user.id),
            focus:getFocusState(store,user.id),
            dailyReport:buildDailyReport(store,user.id),
          };
          return send(200,{user,records,aiConfigured:!!activeApiKey,aiProvider,ttsConfig,profileRank,discipline});
        }
        if(req.method==='POST'&&url.pathname==='/api/tts-config') {
          const data=await body(req);
          if(data.selectedId&&String(data.selectedId).includes(':')) {
            const idx=String(data.selectedId).indexOf(':');
            const prov=String(data.selectedId).slice(0,idx);
            const v=String(data.selectedId).slice(idx+1);
            if(['muxlisa','voicelab'].includes(prov)) {
              ttsProvider=prov;
              ttsVoice=prov==='voicelab'?normalizeVoiceLabVoiceId(v):(v||'0');
              store.setSetting('tts_provider',ttsProvider);
              store.setSetting('tts_voice',ttsVoice);
            }
          }
          if(data.muxlisaKey!==undefined&&str(data.muxlisaKey,300)) {
            muxlisaKey=str(data.muxlisaKey,300);
            store.setSetting('muxlisa_api_key',muxlisaKey);
          }
          if(data.voicelabKey!==undefined&&str(data.voicelabKey,300)) {
            voicelabKey=str(data.voicelabKey,300);
            store.setSetting('voicelab_api_key',voicelabKey);
          }
          saveEnvFile();
          return send(200,{
            ok:true,
            ttsConfig:{
              provider:ttsProvider,
              voice:ttsVoice,
              selectedId:`${ttsProvider}:${ttsVoice}`,
              muxlisaConfigured:!!muxlisaKey,
              voicelabConfigured:!!voicelabKey,
              voices:UZBEK_TTS_VOICES,
            },
          });
        }
        if(req.method==='POST'&&url.pathname==='/api/tts') {
          const data=await body(req);
          const text=str(data.text,1800);
          if(!text) return send(400,{error:'O‘qish uchun matn kiriting.'});
          let prov=ttsProvider, voice=ttsVoice;
          if(data.selectedId&&String(data.selectedId).includes(':')) {
            const idx=String(data.selectedId).indexOf(':');
            const p=String(data.selectedId).slice(0,idx);
            const v=String(data.selectedId).slice(idx+1);
            if(['muxlisa','voicelab'].includes(p)) { prov=p; voice=p==='voicelab'?normalizeVoiceLabVoiceId(v):v; }
          }
          const result=await synthesizeUzbekSpeech({text,provider:prov,voice,muxlisaKey,voicelabKey});
          return send(200,result);
        }
        if(req.method==='POST'&&url.pathname==='/api/stt') {
          const data=await body(req);
          if(!data.audio) return send(400,{error:'Audio yuborilmadi.'});
          const result=await transcribeMuxlisaAudio(data.audio,muxlisaKey);
          return send(200,result);
        }
        if(req.method==='POST'&&url.pathname==='/api/ai-config') {
          const data=await body(req);
          const newKey=str(data.apiKey,300);
          const newModel=str(data.model,80)||'gemini-2.5-pro';
          if(newKey) {
            activeApiKey=newKey;
            store.setSetting('ai_api_key',newKey);
          }
          activeModel=newModel;
          store.setSetting('ai_model',newModel);
          saveEnvFile();
          const aiProvider=detectAiProvider(activeApiKey,activeModel);
          return send(200,{ok:true,aiConfigured:!!activeApiKey,aiProvider});
        }
        if(req.method==='GET'&&url.pathname==='/api/export') return send(200,{exportedAt:new Date().toISOString(),user,records:store.list(user.id)});
        if(req.method==='POST'&&url.pathname==='/api/chat') {
          const data=await body(req),text=str(data.text,4000);
          if(!text)return send(400,{error:'Xabar kiriting.'});
          const records=store.list(user.id);
          store.add(user.id,'message',{role:'user',content:text});
          const today=todayInTashkent();
          const actions={
            today,
            allowCreateTask:hasExplicitWriteIntent(text,'task'),
            allowSaveJournal:hasExplicitWriteIntent(text,'journal'),
            getGoals:()=>store.list(user.id,'goal').slice(0,25).map(record=>({id:record.id,title:record.data.title,progress:record.data.progress,dueDate:record.data.dueDate||null,createdAt:record.created_at.slice(0,10)})),
            getOpenTasks:()=>store.list(user.id,'task').filter(record=>!record.data.done).slice(0,30).map(record=>({id:record.id,title:record.data.title,date:record.data.date||null})),
            getRecentJournal:()=>store.list(user.id,'journal').slice(0,10).map(record=>({id:record.id,date:record.data.date,text:record.data.text,mood:record.data.mood,studyMinutes:record.data.studyMinutes,workMinutes:record.data.workMinutes,sportMinutes:record.data.sportMinutes,sleepHours:record.data.sleepHours})),
            getMemories:()=>store.list(user.id,'memory').slice(0,20).map(record=>({category:record.data.category,content:record.data.content})),
            createTask:({title,date})=>{const record=store.add(user.id,'task',validated('task',{title,date:date||'',done:false}));return {title:record.data.title,date:record.data.date||null};},
            completeTask:titleQuery=>{
              const open=store.list(user.id,'task').filter(r=>!r.data.done);
              const q=String(titleQuery||'').toLowerCase();
              const found=q?open.find(r=>r.data.title.toLowerCase().includes(q)):open[0];
              if(!found) return null;
              const updated=store.update(found.id,user.id,{...found.data,done:true});
              return {title:updated.data.title,done:true};
            },
            saveJournal:journal=>{const record=store.add(user.id,'journal',validated('journal',{...journal,date:journal.date||today}));return {id:record.id,date:record.data.date,text:record.data.text};},
            adjustJournal:({date,deltaMinutes,field='any'})=>{
              const targetDate=date||today;
              const dayEntries=store.list(user.id,'journal').filter(r=>r.data.date===targetDate);
              if(!dayEntries.length) return {ok:false,reason:'no_entries',date:targetDate};
              let remaining=Math.abs(Number(deltaMinutes)||0);
              const isSubtract=(Number(deltaMinutes)||0)<0;
              let changed=0;
              const fields=field==='study'?['studyMinutes']:field==='work'?['workMinutes']:field==='sport'?['sportMinutes']:['studyMinutes','workMinutes','sportMinutes'];
              if(isSubtract) {
                for(const entry of dayEntries) {
                  if(remaining<=0) break;
                  const next={...entry.data};
                  let entryModified=false;
                  for(const f of fields) {
                    const cur=Number(next[f])||0;
                    if(cur>0&&remaining>0) {
                      const cut=Math.min(cur,remaining);
                      next[f]=cur-cut;
                      remaining-=cut;
                      changed+=cut;
                      entryModified=true;
                    }
                  }
                  if(entryModified) store.update(entry.id,user.id,validated('journal',next));
                }
              } else if(remaining>0) {
                const entry=dayEntries[0];
                const f=fields[0];
                const next={...entry.data,[f]:Math.min(1440,(Number(entry.data[f])||0)+remaining)};
                store.update(entry.id,user.id,validated('journal',next));
                changed=remaining;
              }
              const afterEntries=store.list(user.id,'journal').filter(r=>r.data.date===targetDate);
              const totals={
                studyMinutes:afterEntries.reduce((s,e)=>s+(Number(e.data.studyMinutes)||0),0),
                workMinutes:afterEntries.reduce((s,e)=>s+(Number(e.data.workMinutes)||0),0),
                sportMinutes:afterEntries.reduce((s,e)=>s+(Number(e.data.sportMinutes)||0),0),
              };
              return {ok:true,date:targetDate,changedMinutes:changed,isSubtract,totals};
            },
            deleteJournal:date=>{
              const targetDate=date||today;
              const listAll=store.list(user.id,'journal');
              const match=date?listAll.find(r=>r.data.date===targetDate):listAll[0];
              if(!match) return {ok:false,date:targetDate};
              store.delete(match.id,user.id);
              return {ok:true,date:match.data.date,text:match.data.text};
            },
            createGoal:({title,progress})=>{const record=store.add(user.id,'goal',validated('goal',{title,progress:progress||0,dueDate:''}));return {title:record.data.title,progress:record.data.progress};},
            saveMemory:({content,category})=>{const record=store.add(user.id,'memory',validated('memory',{content,category:category||'Shaxsiy'}));return {content:record.data.content,category:record.data.category};},
            getDisciplineContext:()=>({
              settings:getDisciplineSettings(store,user.id),
              screenTime:getScreenTimeSummary(store,user.id,today),
              subjects:listSubjects(store,user.id),
              focus:getFocusState(store,user.id),
              dailyReport:buildDailyReport(store,user.id,today),
            }),
            getScreenTime:()=>getScreenTimeSummary(store,user.id,today),
            getDailyReport:()=>buildDailyReport(store,user.id,today),
            getSubjects:()=>listSubjects(store,user.id),
          };
          const consent=data.consent!==false;
          if(activeApiKey&&consent) {
            res.writeHead(200,{'Content-Type':'text/event-stream; charset=utf-8','Cache-Control':'no-cache, no-transform','Connection':'keep-alive','X-Accel-Buffering':'no'});
            res.flushHeaders();
            const sendEvent=(type,payload={})=>res.write(`data: ${JSON.stringify({type,...payload})}\n\n`);
            try {
              const result=await answer(text,records,activeApiKey,activeModel,true,actions,sendEvent);
              store.add(user.id,'message',{role:'assistant',content:result.text,mode:result.mode});
              sendEvent('complete',result);
            } catch {
              sendEvent('error',{error:'Javobni saqlab bo‘lmadi. Qayta urinib ko‘ring.'});
            }
            res.end();
            return;
          }
          const result=await answer(text,records,activeApiKey,activeModel,consent,actions);
          store.add(user.id,'message',{role:'assistant',content:result.text,mode:result.mode});
          return send(200,result);
        }
        if(req.method==='PATCH'&&url.pathname==='/api/profile') {
          const data=await body(req);
          const name=data.name!==undefined?str(data.name,80):user.name;
          if(!name||name.length<2)return send(400,{error:'Kamida 2 ta belgidan iborat ismingizni kiriting.'});
          const existingByName=store.userByName(name);
          if(existingByName&&existingByName.id!==user.id) return send(409,{error:'Bu nom (ism) allaqachon boshqa foydalanuvchi tomonidan band qilingan!'});
          const allowedAvatarTypes=new Set(['initial','emoji','preset','generated','image']);
          const avatarType=data.avatarType!==undefined?(allowedAvatarTypes.has(data.avatarType)?data.avatarType:'initial'):user.avatarType;
          const allowedBgs=new Set(['cosmic','emerald','sunset','ocean','gold','crimson','neon','midnight']);
          const avatarBg=data.avatarBg!==undefined?(allowedBgs.has(data.avatarBg)?data.avatarBg:'cosmic'):user.avatarBg;
          let avatarValue=data.avatarValue!==undefined?String(data.avatarValue??'').trim():user.avatarValue;
          if(avatarType==='emoji') {
            avatarValue=avatarValue.slice(0,16)||'🚀';
          } else if(avatarType==='image'||avatarType==='generated'||avatarType==='preset') {
            if(avatarValue.length>1500000) return send(400,{error:'Avatar rasmi hajmi juda katta (maksimum 1 MB).'});
            if(avatarValue&&!/^(data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);base64,[a-z0-9+/=]+|preset:[a-z0-9_-]+)$/i.test(avatarValue)) {
              return send(400,{error:'Avatar rasmi formati noto‘g‘ri.'});
            }
          } else {
            avatarValue='';
          }
          const bio=data.bio!==undefined?str(data.bio,240):user.bio;
          const title=data.title!==undefined?str(data.title,80):user.title;
          const updated=store.updateProfile(user.id,{name,avatarType,avatarValue,avatarBg,bio,title});
          return send(200,{ok:true,user:updated});
        }
        if(req.method==='POST'&&url.pathname==='/api/profile/generate-avatar') {
          const data=await body(req);
          const allowedStyles=new Set(['cosmic','cyber','pixel','geometric','aurora','bot']);
          const style=allowedStyles.has(data.style)?data.style:'cosmic';
          const allowedBgs=new Set(['cosmic','emerald','sunset','ocean','gold','crimson','neon','midnight']);
          const bg=allowedBgs.has(data.bg)?data.bg:'cosmic';
          const seed=str(data.seed||user.name||user.email,120)||'life-ai';
          const symbol=str(data.symbol,8);
          const allRecords=store.list(user.id);
          const goalsList=allRecords.filter(r=>r.type==='goal');
          const goalsAvg=goalsList.length?Math.round(goalsList.reduce((s,r)=>s+(Number(r.data.progress)||0),0)/goalsList.length):0;
          const stats={
            journals:allRecords.filter(r=>r.type==='journal').length,
            tasksDone:allRecords.filter(r=>r.type==='task'&&r.data.done).length,
            goalsAvg,
            memories:allRecords.filter(r=>r.type==='memory').length,
          };
          const generated=generateProceduralAvatar({style,seed,bg,symbol,stats});
          return send(200,generated);
        }
        if(req.method==='GET'&&url.pathname==='/api/discipline/overview') {
          return send(200,{
            settings:getDisciplineSettings(store,user.id),
            screenTime:getScreenTimeSummary(store,user.id),
            notifications:evaluateNotifications(store,user.id),
            subjects:listSubjects(store,user.id),
            focus:getFocusState(store,user.id),
            dailyReport:buildDailyReport(store,user.id),
          });
        }
        if(req.method==='PATCH'&&url.pathname==='/api/discipline/settings') {
          const data=await body(req);
          return send(200,{ok:true,settings:updateDisciplineSettings(store,user.id,data)});
        }
        if(req.method==='POST'&&url.pathname==='/api/discipline/sync-token') {
          await body(req);
          return send(200,{ok:true,...rotateSyncToken(store,user.id)});
        }
        if(req.method==='POST'&&url.pathname==='/api/discipline/screen-time/manual') {
          const data=await body(req);
          const result=logScreenTimeEntries(store,user.id,data.entries||data,{platform:data.platform||'manual',source:'manual',deviceId:'web-manual'});
          return send(200,{ok:true,...result,screenTime:getScreenTimeSummary(store,user.id),notifications:evaluateNotifications(store,user.id)});
        }
        if(req.method==='POST'&&url.pathname==='/api/discipline/screen-time/limits') {
          const data=await body(req);
          if(!str(data.appName,60)) return send(400,{error:'Ilova nomini kiriting.'});
          return send(200,{ok:true,limits:upsertAppLimit(store,user.id,data),screenTime:getScreenTimeSummary(store,user.id)});
        }
        if(req.method==='POST'&&url.pathname==='/api/discipline/notifications/check') {
          await body(req);
          return send(200,{ok:true,...evaluateNotifications(store,user.id)});
        }
        if(req.method==='GET'&&url.pathname==='/api/discipline/subjects') {
          return send(200,{subjects:listSubjects(store,user.id)});
        }
        if(req.method==='POST'&&url.pathname==='/api/discipline/subjects') {
          const data=await body(req);
          return send(201,{ok:true,subject:createSubject(store,user.id,data),subjects:listSubjects(store,user.id)});
        }
        const subMatch=url.pathname.match(/^\/api\/discipline\/subjects\/([a-f0-9-]+)$/);
        if(subMatch) {
          const subId=subMatch[1];
          if(req.method==='PATCH') {
            const data=await body(req);
            return send(200,{ok:true,subject:updateSubject(store,user.id,subId,data),subjects:listSubjects(store,user.id)});
          }
          if(req.method==='DELETE') {
            await body(req);
            return send(200,{ok:deleteSubject(store,user.id,subId),subjects:listSubjects(store,user.id)});
          }
        }
        if(req.method==='POST'&&url.pathname==='/api/discipline/study-items') {
          const data=await body(req);
          const added=addStudyItems(store,user.id,data);
          return send(201,{ok:true,added,subjects:listSubjects(store,user.id)});
        }
        if(req.method==='POST'&&url.pathname==='/api/discipline/quizzes/generate') {
          const data=await body(req);
          const quiz=await generateQuiz(store,user.id,{...data,apiKey:activeApiKey,model:activeModel});
          return send(200,{ok:true,quiz});
        }
        if(req.method==='POST'&&url.pathname==='/api/discipline/quizzes/submit') {
          const data=await body(req);
          const result=submitQuiz(store,user.id,data);
          return send(200,{ok:true,result,subjects:listSubjects(store,user.id),dailyReport:buildDailyReport(store,user.id)});
        }
        if(req.method==='POST'&&url.pathname==='/api/discipline/focus/start') {
          const data=await body(req);
          return send(200,{ok:true,focus:startFocusSession(store,user.id,data)});
        }
        if(req.method==='POST'&&url.pathname==='/api/discipline/focus/finish') {
          const data=await body(req);
          return send(200,{ok:true,focus:finishFocusSession(store,user.id,data),dailyReport:buildDailyReport(store,user.id)});
        }
        if(req.method==='GET'&&url.pathname==='/api/discipline/daily-report') {
          const targetDate=url.searchParams.get('date')||todayInTashkent();
          return send(200,{ok:true,report:buildDailyReport(store,user.id,targetDate)});
        }
        if(req.method==='DELETE'&&url.pathname==='/api/data') {await body(req);store.deleteRecords(user.id);return send(200,{ok:true});}
        if(req.method==='DELETE'&&url.pathname==='/api/account') {await body(req);store.deleteAccount(user.id);return send(200,{ok:true},{'Set-Cookie':'life_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'});}
        const match=url.pathname.match(/^\/api\/records\/(journal|goal|task|memory|audio)(?:\/([a-f0-9-]+))?$/);
        if(match) {const [,type,id]=match;if(!types.has(type))return send(404,{error:'Topilmadi.'});if(req.method==='GET'&&id){const r=store.get(id,user.id);return r&&r.type===type?send(200,r):send(404,{error:'Topilmadi.'});}if(req.method==='POST'&&!id){const data=validated(type,await body(req));return send(201,store.add(user.id,type,data));}if((req.method==='PUT'||req.method==='DELETE')&&id){const existing=store.get(id,user.id);if(!existing||existing.type!==type)return send(404,{error:'Topilmadi.'});if(req.method==='DELETE'){await body(req);store.delete(id,user.id);return send(200,{ok:true});}const data=validated(type,await body(req));return send(200,store.update(id,user.id,data));}}
        return send(404,{error:'Manzil topilmadi.'});
      }
      const requested=url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname),file=resolve(root,'public','.'+requested),publicRoot=resolve(root,'public');
      if(!(file===publicRoot||file.startsWith(publicRoot+'\\')||file.startsWith(publicRoot+'/'))||!existsSync(file))return send(404,{error:'Topilmadi.'});
      const bytes=readFileSync(file);res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream','Cache-Control':'no-cache'});res.end(bytes);
    }catch(error){if(!res.headersSent)send(400,{error:error.message||'Xatolik yuz berdi.'});else if(!res.writableEnded)res.end();}
  });
  return {server,store};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const {server}=makeApp();
  const port=Number(process.env.PORT||3000), host=process.env.HOST||'0.0.0.0';
  server.on('error',err=>console.error('LIFE AI server xatosi:',err.message));
  process.on('uncaughtException',err=>console.error('LIFE AI kutilmagan xato:',err.message));
  process.on('unhandledRejection',err=>console.error('LIFE AI va’da xatosi:',err));
  server.listen(port,host,()=>console.log(`LIFE AI server listening at http://127.0.0.1:${server.address().port} (va http://localhost:${server.address().port})`));
}
