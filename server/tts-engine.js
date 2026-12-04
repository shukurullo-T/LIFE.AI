export const VOICELAB_VOICE_ALIASES = {
  Jahongir: 'voice_fa56cecf-9b0b-45ba-9ec3-494efb5b301f',
  Javohir: 'voice_fa56cecf-9b0b-45ba-9ec3-494efb5b301f',
  Gulnoza: 'voice_01J9NEUTRAL0000000000000001',
  Sardor: 'voice_xdQMoRJkjHbPIB-jounXzKq8',
  Dilnoza: 'voice_f7179d1c-07ab-4b3d-b5be-84dcf2935388',
  Madina: 'voice_4ef06e6b-2229-4023-ad66-c2a7a2b736ff',
  Amir: 'voice_8bae02c6-d078-4757-9d62-0fce6da23cf7',
  Abdulhay: 'voice_M-p5iz9z_kPWNm_C0cFqbC6X',
};

export function normalizeVoiceLabVoiceId(voice) {
  const raw = String(voice || '').trim();
  if (!raw) return VOICELAB_VOICE_ALIASES.Javohir;
  if (raw.startsWith('voice_')) return raw;
  return VOICELAB_VOICE_ALIASES[raw] || VOICELAB_VOICE_ALIASES.Javohir;
}

export const UZBEK_TTS_VOICES = [
  { id: 'voicelab:voice_fa56cecf-9b0b-45ba-9ec3-494efb5b301f', provider: 'voicelab', voice: 'voice_fa56cecf-9b0b-45ba-9ec3-494efb5b301f', label: 'VoiceLab.uz — Javohir (Erkak)' },
  { id: 'voicelab:voice_01J9NEUTRAL0000000000000001', provider: 'voicelab', voice: 'voice_01J9NEUTRAL0000000000000001', label: 'VoiceLab.uz — Gulnoza (Ayol)' },
  { id: 'voicelab:voice_xdQMoRJkjHbPIB-jounXzKq8', provider: 'voicelab', voice: 'voice_xdQMoRJkjHbPIB-jounXzKq8', label: 'VoiceLab.uz — Sardor (Erkak)' },
  { id: 'voicelab:voice_f7179d1c-07ab-4b3d-b5be-84dcf2935388', provider: 'voicelab', voice: 'voice_f7179d1c-07ab-4b3d-b5be-84dcf2935388', label: 'VoiceLab.uz — Dilnoza (Ayol)' },
  { id: 'voicelab:voice_4ef06e6b-2229-4023-ad66-c2a7a2b736ff', provider: 'voicelab', voice: 'voice_4ef06e6b-2229-4023-ad66-c2a7a2b736ff', label: 'VoiceLab.uz — Madina (Ayol)' },
  { id: 'voicelab:voice_8bae02c6-d078-4757-9d62-0fce6da23cf7', provider: 'voicelab', voice: 'voice_8bae02c6-d078-4757-9d62-0fce6da23cf7', label: 'VoiceLab.uz — Amir (Erkak)' },
  { id: 'voicelab:voice_M-p5iz9z_kPWNm_C0cFqbC6X', provider: 'voicelab', voice: 'voice_M-p5iz9z_kPWNm_C0cFqbC6X', label: 'VoiceLab.uz — Abdulhay Otaxo‘jayev (Erkak)' },
  { id: 'muxlisa:0', provider: 'muxlisa', voice: '0', label: 'Muxlisa AI — Ayol ovozi (O‘zbekcha Pro)' },
  { id: 'muxlisa:1', provider: 'muxlisa', voice: '1', label: 'Muxlisa AI — Erkak ovozi (O‘zbekcha Pro)' },
];

function stripMarkdown(text) {
  return String(text || '')
    .replace(/[*_`#>•]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 1000);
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

async function synthesizeVoiceLab(text, voice, apiKey) {
  if (!apiKey) throw new Error('VoiceLab.uz API kaliti kiritilmagan.');

  if (apiKey.startsWith('vlk_')) {
    const voiceId = normalizeVoiceLabVoiceId(voice);
    const response = await fetch('https://api.voicelab.uz/v1/tts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        text,
        language: 'uz',
        voice_id: voiceId,
        use_cache: true,
      }),
      signal: AbortSignal.timeout(25000),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      throw new Error(`VoiceLab.uz xatosi (${response.status}): ${errText.slice(0, 140) || 'Kalit yoki balansni tekshiring.'}`);
    }

    const contentType = response.headers.get('content-type') || 'audio/wav';
    const buf = Buffer.from(await response.arrayBuffer());
    const mime = contentType.split(';')[0] || 'audio/wav';
    return {
      ok: true,
      provider: 'voicelab',
      mime,
      dataUri: `data:${mime};base64,${buf.toString('base64')}`,
    };
  }

  // Legacy Aisha Group endpoint support when non-vlk_ key is used
  const form = new FormData();
  form.append('transcript', text);
  form.append('language', 'uz');
  form.append('model', voice || 'Gulnoza');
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

export async function synthesizeUzbekSpeech({ text, provider = 'voicelab', voice = 'voice_fa56cecf-9b0b-45ba-9ec3-494efb5b301f', muxlisaKey = '', voicelabKey = '' }) {
  const cleanText = stripMarkdown(text);
  if (!cleanText) throw new Error('O‘qish uchun matn bo‘sh.');

  if (provider === 'voicelab' && voicelabKey) {
    return await synthesizeVoiceLab(cleanText, voice, voicelabKey);
  }
  if (provider === 'muxlisa' && muxlisaKey) {
    return await synthesizeMuxlisa(cleanText, voice, muxlisaKey);
  }
  if (voicelabKey) {
    return await synthesizeVoiceLab(cleanText, voice, voicelabKey);
  }
  if (muxlisaKey) {
    return await synthesizeMuxlisa(cleanText, voice, muxlisaKey);
  }
  throw new Error('O‘zbekcha ovoz uchun VoiceLab.uz yoki Muxlisa.uz API kalitini kiriting.');
}
