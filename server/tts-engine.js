export const UZBEK_TTS_VOICES = [
  { id: 'muxlisa:0', provider: 'muxlisa', voice: '0', label: 'Muxlisa AI — Ayol ovozi (O‘zbekcha Pro)' },
  { id: 'muxlisa:1', provider: 'muxlisa', voice: '1', label: 'Muxlisa AI — Erkak ovozi (O‘zbekcha Pro)' },
  { id: 'voicelab:Gulnoza', provider: 'voicelab', voice: 'Gulnoza', label: 'VoiceLab.uz — Gulnoza (Ayol)' },
  { id: 'voicelab:Jahongir', provider: 'voicelab', voice: 'Jahongir', label: 'VoiceLab.uz — Jahongir (Erkak)' },
];

function stripMarkdown(text) {
  return String(text || '')
    .replace(/[*_`#>•]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 1200);
}

async function synthesizeMuxlisa(text, speaker, apiKey) {
  if (!apiKey) throw new Error('Muxlisa.uz API kaliti kiritilmagan.');
  const speakerNum = Number(speaker) === 1 ? 1 : 0;

  const response = await fetch('https://service.muxlisa.uz/api/v2/tts', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
    },
    body: JSON.stringify({
      text,
      speaker: speakerNum,
    }),
    signal: AbortSignal.timeout(25000),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Muxlisa.uz xatosi (${response.status}): ${errText.slice(0, 120) || 'Kalit yoki balansni tekshiring.'}`);
  }

  const contentType = response.headers.get('content-type') || 'audio/wav';
  if (contentType.includes('application/json')) {
    const json = await response.json();
    const audioUrl = json.audio_url || json.url || json.audio;
    if (audioUrl && String(audioUrl).startsWith('http')) {
      const audioRes = await fetch(audioUrl, { signal: AbortSignal.timeout(15000) });
      const buf = Buffer.from(await audioRes.arrayBuffer());
      const mime = audioRes.headers.get('content-type') || 'audio/mpeg';
      return { ok: true, provider: 'muxlisa', mime, dataUri: `data:${mime};base64,${buf.toString('base64')}` };
    }
    if (audioUrl && String(audioUrl).startsWith('data:audio/')) {
      return { ok: true, provider: 'muxlisa', mime: 'audio/wav', dataUri: audioUrl };
    }
    throw new Error('Muxlisa.uz audio qaytarmadi.');
  }

  const buf = Buffer.from(await response.arrayBuffer());
  const mime = contentType.split(';')[0] || 'audio/wav';
  return {
    ok: true,
    provider: 'muxlisa',
    mime,
    dataUri: `data:${mime};base64,${buf.toString('base64')}`,
  };
}

async function synthesizeVoiceLab(text, model, apiKey) {
  if (!apiKey) throw new Error('VoiceLab.uz API kaliti kiritilmagan.');
  const form = new FormData();
  form.append('transcript', text);
  form.append('language', 'uz');
  form.append('model', model || 'Gulnoza');
  form.append('mood', 'Neutral');
  form.append('speed', '1.0');

  const response = await fetch('https://back.aisha.group/api/v1/tts/post/', {
    method: 'POST',
    headers: {
      'X-Api-Key': apiKey,
      'Accept-Language': 'uz',
    },
    body: form,
    signal: AbortSignal.timeout(25000),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`VoiceLab.uz xatosi (${response.status}): ${errText.slice(0, 120) || 'Kalit yoki balansni tekshiring.'}`);
  }

  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    const json = await response.json();
    const audioUrl = json.audio_path || json.audio_url || json.url || json.file;
    if (audioUrl && String(audioUrl).startsWith('http')) {
      const audioRes = await fetch(audioUrl, { signal: AbortSignal.timeout(15000) });
      const buf = Buffer.from(await audioRes.arrayBuffer());
      const mime = audioRes.headers.get('content-type') || 'audio/mpeg';
      return { ok: true, provider: 'voicelab', mime, dataUri: `data:${mime};base64,${buf.toString('base64')}` };
    }
    throw new Error('VoiceLab.uz audio manzili topilmadi.');
  }

  const buf = Buffer.from(await response.arrayBuffer());
  const mime = contentType.split(';')[0] || 'audio/wav';
  return {
    ok: true,
    provider: 'voicelab',
    mime,
    dataUri: `data:${mime};base64,${buf.toString('base64')}`,
  };
}

export async function transcribeMuxlisaAudio(dataUri, apiKey) {
  if (!apiKey) throw new Error('Muxlisa.uz API kaliti kiritilmagan.');
  const match = String(dataUri || '').match(/^data:(audio\/[a-z0-9.+-]+)(?:;[^;,]+)*;base64,([a-z0-9+/=]+)$/i);
  if (!match) throw new Error('Audio formati noto‘g‘ri.');
  const mime = match[1];
  const ext = mime.includes('wav') ? 'wav' : mime.includes('ogg') ? 'ogg' : mime.includes('mp4') ? 'm4a' : 'webm';
  const bytes = Buffer.from(match[2], 'base64');

  const form = new FormData();
  form.append('audio', new Blob([bytes], { type: mime }), `voice.${ext}`);

  const response = await fetch('https://service.muxlisa.uz/api/v2/stt', {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
    },
    body: form,
    signal: AbortSignal.timeout(30000),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Muxlisa STT xatosi (${response.status}): ${errText.slice(0, 120)}`);
  }

  const ct = response.headers.get('content-type') || '';
  if (ct.includes('application/json')) {
    const data = await response.json();
    const text = String(data.text || data.result || data.transcript || '').trim();
    return { ok: true, provider: 'muxlisa', text };
  }
  const text = (await response.text()).trim();
  return { ok: true, provider: 'muxlisa', text };
}

export async function synthesizeUzbekSpeech({ text, provider = 'muxlisa', voice = '0', muxlisaKey = '', voicelabKey = '' }) {
  const cleanText = stripMarkdown(text);
  if (!cleanText) throw new Error('O‘qish uchun matn bo‘sh.');

  if (provider === 'voicelab' && voicelabKey) {
    return await synthesizeVoiceLab(cleanText, voice, voicelabKey);
  }
  if (muxlisaKey) {
    return await synthesizeMuxlisa(cleanText, voice, muxlisaKey);
  }
  if (voicelabKey) {
    return await synthesizeVoiceLab(cleanText, voice, voicelabKey);
  }
  throw new Error('O‘zbekcha ovoz uchun Muxlisa.uz yoki VoiceLab.uz API kalitini kiriting.');
}
