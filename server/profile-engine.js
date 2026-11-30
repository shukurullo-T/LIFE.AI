import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pythonScript = join(root, 'scripts', 'profile_engine.py');
const cppSource = join(root, 'native', 'profile_engine.cpp');
const cppBinary = join(root, 'native', process.platform === 'win32' ? 'profile_engine.exe' : 'profile_engine');

const PALETTES = {
  cosmic: { c1: '#150d33', c2: '#4c2896', accent: '#a88bff', glow: '#69e5ad' },
  emerald: { c1: '#082016', c2: '#176342', accent: '#5ce1a0', glow: '#b5ffd9' },
  sunset: { c1: '#2a0e1b', c2: '#942b45', accent: '#ff8a65', glow: '#ffd54f' },
  ocean: { c1: '#071a2c', c2: '#12527a', accent: '#47d4ff', glow: '#9beaff' },
  gold: { c1: '#241906', c2: '#7c5812', accent: '#ffd166', glow: '#fff2b2' },
  crimson: { c1: '#260810', c2: '#7d152d', accent: '#ff5c7c', glow: '#ffb8c6' },
  neon: { c1: '#16092b', c2: '#581da3', accent: '#f72585', glow: '#4cc9f0' },
  midnight: { c1: '#0c0f17', c2: '#222838', accent: '#8fa1bd', glow: '#d4e0f2' },
};

let cppChecked = false;

function ensureCppBinary() {
  if (existsSync(cppBinary)) return true;
  if (cppChecked || !existsSync(cppSource)) return false;
  cppChecked = true;
  for (const compiler of ['g++', 'clang++']) {
    try {
      execFileSync(compiler, ['-O2', '-std=c++17', cppSource, '-o', cppBinary], {
        stdio: 'ignore',
        timeout: 8000,
      });
      if (existsSync(cppBinary)) return true;
    } catch {
      // Compiler not available in PATH; continue to Python/Node bridge
    }
  }
  return false;
}

export function computeProfileRank(stats = {}) {
  const journals = Number(stats.journals) || 0;
  const tasksDone = Number(stats.tasksDone) || 0;
  const goalsAvg = Number(stats.goalsAvg) || 0;
  const memories = Number(stats.memories) || 0;
  const xp = journals * 25 + tasksDone * 15 + goalsAvg * 2 + memories * 10;
  const level = Math.max(1, Math.floor(xp / 100) + 1);
  const badge =
    level >= 10
      ? 'LIFE AI Arxitektori'
      : level >= 6
        ? 'Intizom Ustasi'
        : level >= 3
          ? 'Faol Izlanuvchi'
          : 'Yangi Boshlovchi';
  return {
    xp,
    level,
    badge,
    nextLevelXp: level * 100,
    progressPct: Math.min(100, xp % 100),
  };
}

function escapeXml(text) {
  return String(text || '')
    .slice(0, 4)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fallbackNodeAvatar({ style = 'cosmic', seed = 'life-ai', bg = 'cosmic', symbol = '' }) {
  const pal = PALETTES[bg] || PALETTES.cosmic;
  const digest = createHash('sha256').update(`${style}:${seed}:${bg}:${symbol}`).digest();
  const safeSymbol = escapeXml(symbol);
  const svg = [
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 240' width='240' height='240'>",
    `<defs><linearGradient id='bg' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='${pal.c1}'/><stop offset='100%' stop-color='${pal.c2}'/></linearGradient></defs>`,
    "<rect width='240' height='240' rx='54' fill='url(#bg)'/>",
    `<circle cx='120' cy='120' r='82' fill='none' stroke='${pal.accent}' stroke-width='2.5' stroke-dasharray='10 8' stroke-opacity='0.65'/>`,
    `<circle cx='120' cy='120' r='58' fill='none' stroke='${pal.glow}' stroke-width='2.5' stroke-opacity='0.8'/>`,
    safeSymbol
      ? `<circle cx='120' cy='120' r='42' fill='${pal.c1}' fill-opacity='0.82' stroke='${pal.accent}' stroke-width='2.4'/><text x='120' y='136' text-anchor='middle' font-size='42' fill='#fff'>${safeSymbol}</text>`
      : `<circle cx='120' cy='120' r='${24 + (digest[0] % 16)}' fill='${pal.glow}' fill-opacity='0.45'/>`,
    '</svg>',
  ].join('');
  return `data:image/svg+xml;base64,${Buffer.from(svg, 'utf8').toString('base64')}`;
}

export function generateProceduralAvatar({ style = 'cosmic', seed = 'life-ai', bg = 'cosmic', symbol = '', stats = {} } = {}) {
  const rank = computeProfileRank(stats);

  // 1) Try native C++17 binary if compiled
  if (ensureCppBinary()) {
    try {
      const out = execFileSync(cppBinary, [style, seed, bg, symbol], {
        encoding: 'utf8',
        timeout: 4000,
      });
      const parsed = JSON.parse(out.trim());
      if (parsed?.dataUri) {
        return { ...parsed, engine: 'C++17 Native + Node.js', rank };
      }
    } catch {
      // Fall through to Python 3 engine
    }
  }

  // 2) Run Python 3 engine (scripts/profile_engine.py)
  if (existsSync(pythonScript)) {
    for (const pyCmd of ['python', 'python3']) {
      try {
        const inputJson = JSON.stringify({ style, seed, bg, symbol, stats });
        const out = execFileSync(pyCmd, [pythonScript], {
          input: inputJson,
          encoding: 'utf8',
          timeout: 5000,
        });
        const parsed = JSON.parse(out.trim());
        if (parsed?.dataUri) {
          return parsed;
        }
      } catch {
        // Continue to next command or Node fallback
      }
    }
  }

  // 3) Fallback to Node.js generator
  return {
    ok: true,
    engine: 'Node.js + C++17/Python Schema',
    style,
    bg,
    dataUri: fallbackNodeAvatar({ style, seed, bg, symbol }),
    rank,
  };
}
