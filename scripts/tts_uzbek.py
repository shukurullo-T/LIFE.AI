#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
LIFE AI — Bepul Neyron O'zbekcha TTS Dvigateli (uz-UZ-MadinaNeural / uz-UZ-SardorNeural).
Matnni sof o'zbekcha MP3 audio (base64 data URI) ko'rinishida qaytaradi.
"""

import asyncio
import base64
import email.utils
import json
import re
import sys
import time
import urllib.request


def clean_markdown(text: str) -> str:
    text = re.sub(r"[*_`#>]+", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text[:1500]


def sync_clock_skew() -> None:
    """Sync edge_tts DRM clock skew against HTTP server Date header (handles local PC clock offset)."""
    try:
        from edge_tts import drm

        req = urllib.request.Request("https://www.bing.com", method="HEAD")
        with urllib.request.urlopen(req, timeout=5) as resp:
            date_hdr = resp.headers.get("Date")
            if date_hdr:
                srv_ts = email.utils.parsedate_to_datetime(date_hdr).timestamp()
                drm.DRM.clock_skew_seconds = srv_ts - time.time()
    except Exception:
        pass


async def synthesize(text: str, voice: str, rate: str) -> bytes:
    import edge_tts

    sync_clock_skew()
    communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate)
    chunks = []
    async for chunk in communicate.stream():
        if chunk.get("type") == "audio":
            chunks.append(chunk["data"])
    return b"".join(chunks)


def main() -> None:
    raw = sys.stdin.read().strip()
    payload = json.loads(raw) if raw else {}
    text = clean_markdown(str(payload.get("text") or "Assalomu alaykum! Men LIFE AI yordamchisiman."))
    voice = str(payload.get("voice") or "uz-UZ-MadinaNeural")
    if voice not in ("uz-UZ-MadinaNeural", "uz-UZ-SardorNeural"):
        voice = "uz-UZ-MadinaNeural"
    rate = str(payload.get("rate") or "+0%")

    audio_bytes = asyncio.run(synthesize(text, voice, rate))
    if not audio_bytes:
        raise RuntimeError("Audio yaratilmadi.")

    b64 = base64.b64encode(audio_bytes).decode("ascii")
    sys.stdout.write(
        json.dumps(
            {
                "ok": True,
                "provider": "neural",
                "voice": voice,
                "mime": "audio/mpeg",
                "dataUri": f"data:audio/mpeg;base64,{b64}",
            }
        )
    )


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        sys.stdout.write(json.dumps({"ok": False, "error": str(exc)}))
        sys.exit(1)
