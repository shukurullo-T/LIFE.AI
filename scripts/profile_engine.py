#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
LIFE AI — Python 3 Shaxsiy Profil va Procedural Avatar Generatori.
Node.js serveri bilan integratsiyalashgan holda SVG avatarlar,
rang palitralari va foydalanuvchi XP / darajasini hisoblaydi.
"""

import base64
import hashlib
import html
import json
import math
import sys

PALETTES = {
    "cosmic":   {"c1": "#150d33", "c2": "#4c2896", "accent": "#a88bff", "glow": "#69e5ad", "label": "Kosmik Binafsha"},
    "emerald":  {"c1": "#082016", "c2": "#176342", "accent": "#5ce1a0", "glow": "#b5ffd9", "label": "Zumrad Yashil"},
    "sunset":   {"c1": "#2a0e1b", "c2": "#942b45", "accent": "#ff8a65", "glow": "#ffd54f", "label": "Oltin Quyosh"},
    "ocean":    {"c1": "#071a2c", "c2": "#12527a", "accent": "#47d4ff", "glow": "#9beaff", "label": "Kiber Moviy"},
    "gold":     {"c1": "#241906", "c2": "#7c5812", "accent": "#ffd166", "glow": "#fff2b2", "label": "Qirollik Oltini"},
    "crimson":  {"c1": "#260810", "c2": "#7d152d", "accent": "#ff5c7c", "glow": "#ffb8c6", "label": "Qirmizi Olov"},
    "neon":     {"c1": "#16092b", "c2": "#581da3", "accent": "#f72585", "glow": "#4cc9f0", "label": "Neon Kiber"},
    "midnight": {"c1": "#0c0f17", "c2": "#222838", "accent": "#8fa1bd", "glow": "#d4e0f2", "label": "Tungi Grafit"},
}


def compute_rank(journals_count: int, tasks_done: int, goals_avg: int, memories_count: int) -> dict:
    xp = journals_count * 25 + tasks_done * 15 + goals_avg * 2 + memories_count * 10
    level = max(1, xp // 100 + 1)
    if level >= 10:
        badge = "LIFE AI Arxitektori"
    elif level >= 6:
        badge = "Intizom Ustasi"
    elif level >= 3:
        badge = "Faol Izlanuvchi"
    else:
        badge = "Yangi Boshlovchi"
    next_level_xp = level * 100
    progress_pct = min(100, int((xp % 100)))
    return {
        "xp": xp,
        "level": level,
        "badge": badge,
        "nextLevelXp": next_level_xp,
        "progressPct": progress_pct,
    }


def generate_avatar_svg(style: str, seed: str, bg: str, symbol: str = "") -> str:
    pal = PALETTES.get(bg, PALETTES["cosmic"])
    digest = hashlib.sha256(f"{style}:{seed}:{bg}:{symbol}".encode("utf-8")).digest()
    safe_symbol = html.escape(symbol.strip()[:4]) if symbol else ""

    parts = [
        "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 240' width='240' height='240'>",
        "<defs>",
        f"<linearGradient id='bg' x1='0%' y1='0%' x2='100%' y2='100%'>"
        f"<stop offset='0%' stop-color='{pal['c1']}'/>"
        f"<stop offset='100%' stop-color='{pal['c2']}'/></linearGradient>",
        f"<radialGradient id='aura' cx='50%' cy='42%' r='58%'>"
        f"<stop offset='0%' stop-color='{pal['accent']}' stop-opacity='0.52'/>"
        f"<stop offset='100%' stop-color='{pal['c1']}' stop-opacity='0'/></radialGradient>",
        f"<linearGradient id='ring' x1='0%' y1='0%' x2='100%' y2='100%'>"
        f"<stop offset='0%' stop-color='{pal['glow']}'/>"
        f"<stop offset='100%' stop-color='{pal['accent']}'/></linearGradient>",
        "</defs>",
        "<rect width='240' height='240' rx='54' fill='url(#bg)'/>",
        "<circle cx='120' cy='112' r='102' fill='url(#aura)'/>",
    ]

    if style == "pixel":
        cell = 22
        start = 43
        for row in range(7):
            for col in range(4):
                bit = digest[(row * 4 + col) % len(digest)] & 1
                if bit:
                    fill = pal["glow"] if (row + col) % 2 == 0 else pal["accent"]
                    x1 = start + col * cell
                    x2 = start + (6 - col) * cell
                    y = start + row * cell
                    parts.append(
                        f"<rect x='{x1}' y='{y}' width='{cell - 3}' height='{cell - 3}' rx='5' "
                        f"fill='{fill}' fill-opacity='0.9'/>"
                    )
                    if x2 != x1:
                        parts.append(
                            f"<rect x='{x2}' y='{y}' width='{cell - 3}' height='{cell - 3}' rx='5' "
                            f"fill='{fill}' fill-opacity='0.9'/>"
                        )

    elif style == "cyber":
        parts.append(
            "<polygon points='120,22 204,70 204,170 120,218 36,170 36,70' "
            "fill='none' stroke='url(#ring)' stroke-width='3' stroke-opacity='0.8'/>"
        )
        parts.append(
            f"<polygon points='120,44 184,81 184,159 120,196 56,159 56,81' "
            f"fill='{pal['c1']}' fill-opacity='0.45' stroke='{pal['glow']}' "
            f"stroke-width='2' stroke-dasharray='10 6' stroke-opacity='0.75'/>"
        )
        for i in range(6):
            angle = math.radians(i * 60 + (digest[i] % 30))
            cx = 120 + round(math.cos(angle) * 74, 1)
            cy = 120 + round(math.sin(angle) * 74, 1)
            parts.append(f"<circle cx='{cx}' cy='{cy}' r='5.5' fill='{pal['glow']}'/>")
            parts.append(
                f"<line x1='120' y1='120' x2='{cx}' y2='{cy}' "
                f"stroke='{pal['accent']}' stroke-width='1.5' stroke-opacity='0.4'/>"
            )

    elif style == "geometric":
        for i in range(5):
            rot = (digest[i] % 90) + i * 18
            size = 146 - i * 22
            pos = 120 - size / 2
            col = pal["glow"] if i % 2 == 0 else pal["accent"]
            parts.append(
                f"<rect x='{pos}' y='{pos}' width='{size}' height='{size}' rx='18' "
                f"fill='none' stroke='{col}' stroke-width='2.4' stroke-opacity='0.76' "
                f"transform='rotate({rot} 120 120)'/>"
            )

    elif style == "aurora":
        for i in range(4):
            y_base = 75 + i * 28
            c_left = 40 + (digest[i] % 50)
            c_right = 200 - (digest[i + 4] % 50)
            col = pal["glow"] if i % 2 == 0 else pal["accent"]
            parts.append(
                f"<path d='M 24 {y_base} Q {c_left} {y_base - 34}, 120 {y_base} T 216 {y_base}' "
                f"fill='none' stroke='{col}' stroke-width='5' stroke-linecap='round' stroke-opacity='0.72'/>"
            )
        parts.append(
            f"<circle cx='120' cy='120' r='78' fill='none' stroke='{pal['accent']}' "
            f"stroke-width='2' stroke-opacity='0.45'/>"
        )

    elif style == "bot":
        # Stylized AI Companion Bot Face
        parts.extend([
            f"<rect x='56' y='64' width='128' height='114' rx='34' fill='{pal['c1']}' "
            f"fill-opacity='0.82' stroke='url(#ring)' stroke-width='3.5'/>",
            f"<line x1='120' y1='34' x2='120' y2='64' stroke='{pal['glow']}' stroke-width='4' stroke-linecap='round'/>",
            f"<circle cx='120' cy='30' r='8' fill='{pal['glow']}'/>",
            f"<rect x='74' y='92' width='92' height='40' rx='16' fill='{pal['c2']}' stroke='{pal['accent']}' stroke-width='2'/>",
            f"<circle cx='98' cy='112' r='9' fill='{pal['glow']}'/>",
            f"<circle cx='142' cy='112' r='9' fill='{pal['glow']}'/>",
            f"<path d='M 96 150 Q 120 164 144 150' fill='none' stroke='{pal['accent']}' stroke-width='4' stroke-linecap='round'/>",
        ])

    else:
        # Default: Cosmic Galaxy Orbitals
        parts.extend([
            f"<circle cx='120' cy='120' r='86' fill='none' stroke='{pal['accent']}' "
            f"stroke-width='2' stroke-dasharray='12 8' stroke-opacity='0.55'/>",
            "<circle cx='120' cy='120' r='66' fill='none' stroke='url(#ring)' stroke-width='2.8' stroke-opacity='0.8'/>",
            f"<ellipse cx='120' cy='120' rx='88' ry='36' fill='none' stroke='{pal['glow']}' "
            f"stroke-width='2' stroke-opacity='0.5' transform='rotate({25 + (digest[0] % 40)} 120 120)'/>",
            f"<ellipse cx='120' cy='120' rx='88' ry='36' fill='none' stroke='{pal['accent']}' "
            f"stroke-width='2' stroke-opacity='0.5' transform='rotate({-35 - (digest[1] % 40)} 120 120)'/>",
        ])
        for i in range(8):
            angle = math.radians(i * 45 + (digest[i] % 40))
            rad = 86 if i % 2 == 0 else 66
            sx = 120 + round(math.cos(angle) * rad, 1)
            sy = 120 + round(math.sin(angle) * rad, 1)
            r_dot = 5.5 if i % 2 == 0 else 4
            col = pal["glow"] if i % 2 == 0 else pal["accent"]
            parts.append(f"<circle cx='{sx}' cy='{sy}' r='{r_dot}' fill='{col}'/>")

    if safe_symbol:
        parts.extend([
            f"<circle cx='120' cy='120' r='44' fill='{pal['c1']}' fill-opacity='0.84' "
            f"stroke='url(#ring)' stroke-width='2.6'/>",
            f"<text x='120' y='136' text-anchor='middle' font-size='42' fill='#ffffff' "
            f"font-family='Segoe UI Emoji, Apple Color Emoji, Inter, sans-serif'>{safe_symbol}</text>",
        ])

    parts.append("</svg>")
    svg_str = "".join(parts)
    b64 = base64.b64encode(svg_str.encode("utf-8")).decode("ascii")
    return f"data:image/svg+xml;base64,{b64}"


def main() -> None:
    raw = sys.stdin.read().strip()
    payload = json.loads(raw) if raw else {}

    style = str(payload.get("style") or "cosmic")
    seed = str(payload.get("seed") or "life-ai")
    bg = str(payload.get("bg") or "cosmic")
    symbol = str(payload.get("symbol") or "")

    stats = payload.get("stats") or {}
    rank = compute_rank(
        int(stats.get("journals", 0)),
        int(stats.get("tasksDone", 0)),
        int(stats.get("goalsAvg", 0)),
        int(stats.get("memories", 0)),
    )

    data_uri = generate_avatar_svg(style=style, seed=seed, bg=bg, symbol=symbol)
    result = {
        "ok": True,
        "engine": f"Python {sys.version.split()[0]} + C++17 Engine",
        "style": style,
        "bg": bg,
        "dataUri": data_uri,
        "rank": rank,
    }
    sys.stdout.write(json.dumps(result, ensure_ascii=False))


if __name__ == "__main__":
    main()
