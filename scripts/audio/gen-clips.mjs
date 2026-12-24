#!/usr/bin/env node
// Озвучка модуля-игры и историй на слух (ElevenLabs, модель eleven_v4, язык ka).
//
// ЗАПИСИ МОДУЛЯ (как раньше): берёт DATA.AUDIO из src/a2/<id>/data.ts (нет такого — из src/b1/ или src/b2/<id>/data.ts) и кладёт
// src/Trale/miniapp-src/public/audio/<id>/<запись>.m4a (mp3 → обрезка тишины, loudnorm −16 LUFS → AAC моно 64k).
// Голос записи — DATA.VOICES[запись] (см. VOICES ниже); записи без него читает Нино.
//
//   node scripts/audio/gen-clips.mjs past-yesterday            озвучить всё, чего ещё нет
//   node scripts/audio/gen-clips.mjs past-yesterday --dry      только показать, что будет озвучено
//   node scripts/audio/gen-clips.mjs past-yesterday --only gushin,viqavi
//   node scripts/audio/gen-clips.mjs past-yesterday --force    переозвучить (с --only — только их)
//   node scripts/audio/gen-clips.mjs lk-demo --data src/lessonkit/demo/data.ts
//
// ИСТОРИИ НА СЛУХ (B1): берёт STORIES из src/b1/<id>/stories.ts или src/b2/<id>/stories.ts (или из --data <файл>). Каждую реплику читает голос
// её героя (line.who → VOICES) через /with-timestamps; тишину режем по выравниванию символов (−30 мс до первого,
// +150 мс после последнего), громкость реплики — loudnorm −16 LUFS, реплики склеиваются с паузой 350 мс.
// Выход: public/audio/<id>/story-<storyId>.m4a (AAC моно 64k, +faststart) и story-<storyId>.json (StoryTiming:
// { dur, lines: [[начало, конец]…], words: [[[слово, начало, конец]…]…], bed? }, мс от начала файла).
// Если у истории есть фон — ещё story-<storyId>-bed.m4a (та же речь + фон на 24 дБ тише, вход/выход 600 мс).
//
//   node scripts/audio/gen-clips.mjs <id> --story all                  все истории модуля
//   node scripts/audio/gen-clips.mjs <id> --story saturday --force     переделать одну
//   node scripts/audio/gen-clips.mjs <id> --story all --dry            показать план без запросов
//   node scripts/audio/gen-clips.mjs <id> --story all --bed rain       фон не по месту истории, а дождь
//   node scripts/audio/gen-clips.mjs lk-demo --story all --data src/lessonkit/demo/stories.ts
//
// Фон по умолчанию — story.bed ?? story.place, если такой фон есть (BEDS); story.bed = false — без фона.
// Фоны лежат в public/audio/beds/<имя>.m4a; их синтезирует сам скрипт ffmpeg-фильтрами (CC0, сделано нами):
//
//   node scripts/audio/gen-clips.mjs --make-beds [--only rain,cafe] [--force]   (заодно переписывает beds/SOURCES.md)
//
// Готовые файлы пропускаются — повторный запуск ничего не тратит (у готовой истории без файла с фоном
// доделывается только фон, без запросов). На ответ «слишком много запросов» (429) и на сбои сервера скрипт ждёт
// и повторяет. Ключ читается из ~/.config/elevenlabs/key, никуда не печатается и в репозиторий не попадает.
// Лимит ElevenLabs общий: модули озвучивать по очереди, не разом.
import { createRequire } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join, resolve } from 'node:path'
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'

// Голоса героев. Отбор 20.12.2026: обе тестовые фразы («ბავშვობაში სოფელში ვცხოვრობდი», «შაბათს რვა საათზე
// ვიღვიძებ.») на eleven_v4 + распознавание scribe_v1 (ka). Почти все кандидаты распознаны на 100 %, поэтому
// дальше решали уверенность распознавания (средний logprob слов, ближе к 0 — чище) и характер голоса.
// Голоса из общей библиотеки ElevenLabs работают по id без добавления в аккаунт; если автор голос уберёт — заменить тут.
const VOICES = {
  nino: 'Xb7hH8MSUJpSbSDYk0k2', //    Alice (premade) — утверждённый голос всего курса, не менять. STT 1.00, logprob −0.004
  bombora: 'rCGWvP23pRalhFaroDEW', // levan — Calm & Confident (библиотека, родной ka): спокойный мужской. STT 1.00, −0.006
  cat: 'qAZH0aMXY8tw1QufPN0D', //     Flint — Deep, Raspy, Warm (библиотека): хрипотца, читает на 0.9. STT 1.00, −0.003
  old: '5u41aNhyCU6hXOcjPPv0', //     Carol — Relatable Grandma (библиотека): пожилой женский, тёплый. STT 1.00, −0.004
  grand: 'pqHfZKP75CvOlQylNhV4', //   Bill — Wise, Mature (premade, old): пожилой мужской. STT 1.00, −0.001
  kid: 'XjGYkUkzth8BPs29fmcV', //     Teddy Twinkle — little boy (библиотека): детский, ~250 Гц. STT 1.00, −0.001
  teller: 'SzUJcRX7n0b8LvwkrFqC', //  Georgie — Narration (библиотека, родной ka): ровный рассказчик. STT 1.00, −0.001
}
/** Настройки голоса сверх стандартных (кот говорит чуть медленнее). */
const VOICE_SETTINGS = { cat: { speed: 0.9 } }
const MODEL = 'eleven_v4'
const LANG = 'ka'
const API = process.env.ELEVENLABS_URL ?? 'https://api.elevenlabs.io' // подмена — только для проверки повторов
const KEY_FILE = process.env.ELEVENLABS_KEY_FILE ?? join(homedir(), '.config', 'elevenlabs', 'key')
const TRIES = 7
const RATE = 44100
const GAP_MS = 350 // пауза между репликами истории
const BED_DB = -24 // фон относительно речи
const BED_FADE = 0.6 // вход и выход фона, с
const PUNCT = /[.,!?…—–:;«»"“”„()]/ // знаки — не слова

const app = resolve(dirname(fileURLToPath(import.meta.url)), '../../src/Trale/miniapp-src')
const args = process.argv.slice(2)
const flag = (name) => args.includes(`--${name}`)
const value = (name) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : undefined }
const valued = new Set(['data', 'only', 'pause', 'story', 'bed'])
const id = args.find((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--') && valued.has(args[i - 1].slice(2))))
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const tmpBase = () => join(tmpdir(), `gen-clips-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`)
const bedsDir = join(app, 'public', 'audio', 'beds')

function ffmpeg(argv, what = 'ffmpeg') {
  const r = spawnSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...argv], { encoding: 'utf8', maxBuffer: 1 << 28 })
  if (r.status !== 0) throw new Error(`${what}: ${r.error?.message ?? r.stderr}`)
  return r
}
function probeDur(file) {
  const r = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' })
  return Number(r.stdout.trim())
}
/** Интегральная громкость файла, LUFS. */
function lufs(file) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], { encoding: 'utf8' })
  const m = [...r.stderr.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop()
  if (!m) throw new Error(`не измерить громкость ${file}`)
  return Number(m[1])
}
/** Файл появляется на месте целиком: прерванный запуск не оставит половинку, которую потом «пропустят как готовую». */
function place(tmpFile, out) { writeFileSync(`${out}.part`, readFileSync(tmpFile)); rmSync(tmpFile, { force: true }); renameSync(`${out}.part`, out) }

/* ───────── Фоны (beds): синтез ffmpeg-фильтрами ───────── */
// Каждый фон — несколько lavfi-источников и граф, который сводит их в [x] длиной L+F секунд. Потом бесшовная
// петля: первые F секунд плавно (равная мощность) смешиваются с хвостом [L, L+F) — конец файла переходит в начало
// без щелчка. Громкость файла — −30 LUFS (в истории скрипт всё равно ставит фон на 24 дБ ниже речи).
// Птица: короткие «чирики» с глиссандо вверх; u — время от начала трели, v — от начала чирика.
const bird = (phase, period, f0, sweep, n = 3, gap = 0.14) =>
  `st(0,mod(t+${phase},${period}));st(1,mod(ld(0),${gap}));lt(ld(0),${(n * gap).toFixed(2)})*lt(ld(1),0.08)*pow(sin(PI*ld(1)/0.08),2)*sin(2*PI*(${f0}*ld(1)+${sweep}*ld(1)*ld(1)))`
// Звон посуды: затухающий набор негармоничных обертонов с мягкой атакой.
const clink = (phase, period, f, decay = 28) =>
  `st(0,mod(t+${phase},${period}));exp(-${decay}*ld(0))*(1-exp(-2500*ld(0)))*(sin(2*PI*${f}*t)+0.55*sin(2*PI*${Math.round(f * 1.51)}*t)+0.3*sin(2*PI*${Math.round(f * 2.19)}*t))`
// Капля: короткий тон, падающий по высоте.
const drop = (phase, period, f) =>
  `st(0,mod(t+${phase},${period}));exp(-70*ld(0))*(1-exp(-4000*ld(0)))*sin(2*PI*(${f}*ld(0)-${Math.round(f * 2)}*ld(0)*ld(0)))`
const ev = (expr, d) => `aevalsrc='${expr}':s=${RATE}:d=${d}`
const BEDS = {
  train: { L: 26.25, F: 2.1, what: 'гул вагона (коричневый шум ниже 250 Гц, медленная волна) + стук колёс «та-дам» каждые 1.05 с (шумовые щелчки, ниже 700 Гц); петля кратна такту', src: (d) => [
    `anoisesrc=d=${d}:c=brown:r=${RATE}:a=0.7:seed=11`,
    ev('(random(0)*2-1)*(exp(-38*mod(t,1.05))*(1-exp(-600*mod(t,1.05)))+0.8*exp(-38*mod(t+0.88,1.05))*(1-exp(-600*mod(t+0.88,1.05))))', d),
  ], graph: '[0:a]lowpass=f=250,tremolo=f=0.35:d=0.15,volume=1.0[a];[1:a]lowpass=f=700,lowpass=f=900,highpass=f=60,volume=0.6[b];[a][b]amix=inputs=2:normalize=0[x]' },
  yard: { L: 26, F: 2, what: 'далёкий город (розовый шум 80–900 Гц) + две птицы: трели синусом с глиссандо вверх раз в 3.7 и 5.3 с', src: (d) => [
    `anoisesrc=d=${d}:c=pink:r=${RATE}:a=0.4:seed=21`,
    ev(`0.5*(${bird(0.3, 3.7, 3300, 9000)})+0.35*(${bird(1.9, 5.3, 4200, -7000, 4, 0.12)})`, d),
  ], graph: '[0:a]highpass=f=80,lowpass=f=900,volume=1.0[a];[1:a]volume=0.12[b];[a][b]amix=inputs=2:normalize=0[x]' },
  village: { L: 26, F: 2, what: 'ветер (коричневый шум ниже 500 Гц, медленная волна) + три птицы: трели с глиссандо вверх и вниз раз в 2.9, 4.1 и 6.7 с', src: (d) => [
    `anoisesrc=d=${d}:c=brown:r=${RATE}:a=0.6:seed=31`,
    ev(`0.45*(${bird(0.2, 2.9, 3600, 8000)})+0.35*(${bird(1.1, 4.1, 4800, -9000, 5, 0.1)})+0.3*(${bird(2.7, 6.7, 2900, 6000, 2, 0.2)})`, d),
  ], graph: '[0:a]lowpass=f=500,tremolo=f=0.12:d=0.5,volume=1.0[a];[1:a]volume=0.14[b];[a][b]amix=inputs=2:normalize=0[x]' },
  cafe: { L: 26, F: 2, what: 'гомон зала (розовый шум 200–1100 Гц с медленной волной) + редкий звон чашек раз в 4.3 и 6.7 с', src: (d) => [
    `anoisesrc=d=${d}:c=pink:r=${RATE}:a=0.5:seed=41`,
    ev(`0.5*(${clink(0.5, 4.3, 3150)})+0.4*(${clink(2.2, 6.7, 2480, 34)})`, d),
  ], graph: '[0:a]highpass=f=200,lowpass=f=1100,tremolo=f=1.3:d=0.25,volume=1.0[a];[1:a]volume=0.05[b];[a][b]amix=inputs=2:normalize=0[x]' },
  kitchen: { L: 26, F: 2, what: 'гул холодильника (синус 100+200 Гц) + тихий шум ниже 1500 Гц + ложка о чашку раз в 5.1 и 8.3 с', src: (d) => [
    `anoisesrc=d=${d}:c=pink:r=${RATE}:a=0.3:seed=51`,
    ev('0.05*sin(2*PI*100*t)+0.025*sin(2*PI*200*t)', d),
    ev(`0.5*(${clink(1.0, 5.1, 2600, 40)})+0.4*(${clink(3.3, 8.3, 3700, 36)})`, d),
  ], graph: '[0:a]highpass=f=60,lowpass=f=1500,volume=1.0[a];[1:a]volume=1.0[h];[2:a]volume=0.05[c];[a][h][c]amix=inputs=3:normalize=0[x]' },
  rain: { L: 26, F: 2, what: 'шелест дождя (розовый шум 400–6000 Гц) + редкие капли: короткие падающие тоны раз в 1.31, 1.87 и 2.53 с', src: (d) => [
    `anoisesrc=d=${d}:c=pink:r=${RATE}:a=0.5:seed=61`,
    ev(`0.5*(${drop(0, 1.31, 1900)})+0.4*(${drop(0.4, 1.87, 2600)})+0.35*(${drop(0.9, 2.53, 1500)})`, d),
  ], graph: '[0:a]highpass=f=400,lowpass=f=6000,volume=1.0[a];[1:a]volume=0.08[b];[a][b]amix=inputs=2:normalize=0[x]' },
}
const BED_NAMES = Object.keys(BEDS)
function bedArgs(name, out) {
  const b = BEDS[name], d = +(b.L + b.F).toFixed(3)
  const inputs = b.src(d).flatMap((s) => ['-f', 'lavfi', '-i', s])
  const loop = `[x]asplit=3[x1][x2][x3];[x1]atrim=0:${b.F},asetpts=PTS-STARTPTS,afade=t=in:d=${b.F}:curve=qsin[h1];` +
    `[x2]atrim=${b.L}:${d},asetpts=PTS-STARTPTS,afade=t=out:d=${b.F}:curve=qsin[h2];[h1][h2]amix=inputs=2:normalize=0[head];` +
    `[x3]atrim=${b.F}:${b.L},asetpts=PTS-STARTPTS[mid];[head][mid]concat=n=2:v=0:a=1[y]`
  return [...inputs, '-filter_complex', `${b.graph};${loop}`, '-map', '[y]', '-ac', '1', '-ar', String(RATE), out]
}
function makeBeds() {
  if (spawnSync('ffmpeg', ['-version']).status !== 0) { console.error('Нужен ffmpeg (brew install ffmpeg)'); process.exit(2) }
  mkdirSync(bedsDir, { recursive: true })
  const only = value('only')?.split(',').map((s) => s.trim()).filter(Boolean)
  const bad = (only ?? []).filter((n) => !BEDS[n])
  if (bad.length) { console.error(`Нет таких фонов: ${bad.join(', ')} (есть: ${BED_NAMES.join(', ')})`); process.exit(2) }
  for (const name of BED_NAMES) {
    const out = join(bedsDir, `${name}.m4a`)
    if ((only && !only.includes(name)) || (existsSync(out) && !flag('force'))) continue
    const tmp = tmpBase()
    ffmpeg(bedArgs(name, `${tmp}.wav`), `фон ${name}`)
    const gain = (-30 - lufs(`${tmp}.wav`)).toFixed(2)
    ffmpeg(['-i', `${tmp}.wav`, '-af', `volume=${gain}dB`, '-ac', '1', '-ar', String(RATE), '-c:a', 'aac', '-b:a', '48k', '-movflags', '+faststart', '-f', 'mp4', `${tmp}.m4a`], `фон ${name}`)
    rmSync(`${tmp}.wav`, { force: true }); place(`${tmp}.m4a`, out)
    console.log(`  ${name}.m4a: ${probeDur(out).toFixed(2)} с, ${Math.round(readFileSync(out).length / 1024)} КБ`)
  }
  // SOURCES.md — всегда по рецептам из этого файла, чтобы описание не разошлось с файлами
  const q = (s) => (/[\s;'[\]()*]/.test(s) ? `"${s}"` : s)
  const lines = ['# Фоны историй на слух', '', 'Все фоны синтезированы нами ffmpeg-фильтрами (никаких чужих записей). Лицензия: CC0 1.0 (сделано нами, TraleBot).',
    'Пересобрать: `node scripts/audio/gen-clips.mjs --make-beds --force` (рецепты — `BEDS` в scripts/audio/gen-clips.mjs).',
    'Каждый фон: `ffmpeg <команда ниже> x.wav` → громкость к −30 LUFS (`volume=…dB` по замеру ebur128) → AAC моно 48k. Конец петли бесшовно переходит в начало (первые F секунд смешаны с хвостом).', '']
  for (const name of BED_NAMES) {
    lines.push(`## ${name}.m4a — CC0, сделано нами`, '', `${BEDS[name].what}. Длина ${BEDS[name].L} с.`, '', '```', `ffmpeg ${bedArgs(name, `${name}.wav`).map(q).join(' ')}`, '```', '')
  }
  writeFileSync(join(bedsDir, 'SOURCES.md'), lines.join('\n'))
  console.log(`Фоны: ${bedsDir}`)
}

if (flag('make-beds')) { makeBeds(); process.exit(0) }
if (!id) { console.error('Какой модуль озвучить? Пример: node scripts/audio/gen-clips.mjs past-yesterday'); process.exit(2) }

const storyArg = value('story')
const pick = (...cands) => cands.map((c) => resolve(app, c)).find((f) => existsSync(f)) ?? resolve(app, cands[0])
const dataFile = value('data') ? resolve(app, value('data'))
  : storyArg ? pick(`src/b1/${id}/stories.ts`, `src/b2/${id}/stories.ts`)
  : pick(`src/a2/${id}/data.ts`, `src/b1/${id}/data.ts`, `src/b2/${id}/data.ts`)
if (!existsSync(dataFile)) { console.error(`Нет файла данных: ${dataFile}`); process.exit(2) }
const only = value('only')?.split(',').map((s) => s.trim()).filter(Boolean)
const pause = Number(value('pause') ?? 400)

// Данные модуля — обычный TS-файл без DOM: читаем его через Vite мини-аппа
async function loadModule() {
  const viteDir = dirname(createRequire(join(app, 'package.json')).resolve('vite/package.json'))
  if (!existsSync(viteDir)) throw new Error('Сначала npm ci в src/Trale/miniapp-src')
  const { createServer } = await import(pathToFileURL(join(viteDir, 'dist', 'node', 'index.js')).href)
  const server = await createServer({ root: app, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } })
  try { return await server.ssrLoadModule(pathToFileURL(dataFile).pathname) } finally { await server.close() }
}

/** POST в ElevenLabs с повторами на 429 и сбои сервера. */
async function post(path, body, key, accept) {
  for (let n = 1; ; n++) {
    let res
    try {
      res = await fetch(`${API}${path}`, { method: 'POST', headers: { 'xi-api-key': key, 'content-type': 'application/json', accept }, body: JSON.stringify(body) })
    } catch (e) { res = { ok: false, status: 0, headers: new Headers(), text: async () => String(e?.message ?? e) } }
    if (res.ok) return res
    const retriable = res.status === 429 || res.status === 0 || res.status >= 500
    const text = (await res.text()).slice(0, 300)
    if (!retriable || n >= TRIES) throw new Error(`ElevenLabs ответил ${res.status}: ${text}`)
    // слишком много запросов или сбой сервера: ждём, сколько просит сервер, иначе — всё дольше
    const asked = Number(res.headers.get('retry-after'))
    const wait = Math.min(120_000, asked > 0 ? asked * 1000 : 4000 * 2 ** (n - 1))
    console.log(`    ${res.status === 429 ? 'слишком много запросов' : `сбой (${res.status})`} — пауза ${Math.round(wait / 1000)} с, попытка ${n + 1} из ${TRIES}`)
    await sleep(Number(process.env.GEN_CLIPS_WAIT_MS ?? wait))
  }
}
function voiceOf(who = 'nino') {
  if (!VOICES[who]) throw new Error(`Нет голоса «${who}» (есть: ${Object.keys(VOICES).join(', ')})`)
  return VOICES[who]
}
const ttsBody = (text, who) => ({ text, model_id: MODEL, language_code: LANG, ...(VOICE_SETTINGS[who] ? { voice_settings: VOICE_SETTINGS[who] } : {}) })

async function speak(text, key, who = 'nino') {
  const res = await post(`/v1/text-to-speech/${voiceOf(who)}?output_format=mp3_44100_128`, ttsBody(text, who), key, 'audio/mpeg')
  return Buffer.from(await res.arrayBuffer())
}

function toM4a(mp3, out) {
  const tmp = tmpBase()
  writeFileSync(`${tmp}.mp3`, mp3)
  // тишина в начале и в конце — прочь; громкость — к одной норме; моно AAC 64k, как у остальных записей
  const trim = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03'
  try {
    ffmpeg(['-i', `${tmp}.mp3`, '-af', `${trim},areverse,${trim},areverse,loudnorm=I=-16:TP=-1.5:LRA=11`,
      '-ac', '1', '-ar', String(RATE), '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', `${tmp}.m4a`])
  } finally { rmSync(`${tmp}.mp3`, { force: true }) }
  place(`${tmp}.m4a`, out)
}

/* ───────── Истории ───────── */
/** Слова текста с позициями символов: разбиение по пробелам, знаки препинания отдельно не считаются и из слова убираются. */
function wordsOf(chars) {
  const out = []
  let cur = null
  chars.forEach((c, i) => {
    if (/\s/.test(c)) { if (cur) out.push(cur); cur = null; return }
    if (PUNCT.test(c)) return
    if (!cur) cur = { w: '', a: i, b: i }
    cur.w += c; cur.b = i
  })
  if (cur) out.push(cur)
  return out.filter((x) => /[\p{L}\p{N}]/u.test(x.w))
}

/** Реплика: синтез с выравниванием → PCM s16 моно (обрезка по выравниванию, loudnorm) + слова в мс от начала PCM. */
async function speakLine(line, key) {
  const res = await post(`/v1/text-to-speech/${voiceOf(line.who)}/with-timestamps?output_format=mp3_44100_128`, ttsBody(line.ka, line.who ?? 'nino'), key, 'application/json')
  const j = await res.json()
  const al = j.alignment ?? j.normalized_alignment
  if (!j.audio_base64 || !al?.characters?.length) throw new Error('в ответе нет audio_base64 или alignment')
  const chars = al.characters, st = al.character_start_times_seconds, en = al.character_end_times_seconds
  const words = wordsOf(chars)
  const expect = wordsOf([...line.ka]).map((x) => x.w)
  if (words.map((x) => x.w).join(' ') !== expect.join(' ')) throw new Error(`выравнивание не совпало с текстом: «${chars.join('')}» ≠ «${line.ka}»`)
  const solid = chars.map((c, i) => (/\s/.test(c) ? -1 : i)).filter((i) => i >= 0)
  const t0 = Math.max(0, st[solid[0]] - 0.03), t1 = en[solid.at(-1)] + 0.15
  const tmp = tmpBase()
  writeFileSync(`${tmp}.mp3`, Buffer.from(j.audio_base64, 'base64'))
  try {
    const len = t1 - t0
    ffmpeg(['-i', `${tmp}.mp3`, '-af', `atrim=start=${t0.toFixed(3)}:end=${t1.toFixed(3)},asetpts=PTS-STARTPTS,` +
      `afade=t=in:d=0.01,afade=t=out:st=${Math.max(0, len - 0.03).toFixed(3)}:d=0.03,loudnorm=I=-16:TP=-1.5:LRA=11`,
      '-ac', '1', '-ar', String(RATE), '-f', 's16le', `${tmp}.pcm`])
    const pcm = readFileSync(`${tmp}.pcm`)
    const lenMs = (pcm.length / 2 / RATE) * 1000
    const ms = (s) => Math.min(lenMs, Math.max(0, (s - t0) * 1000))
    return { pcm, lenMs, words: words.map((x) => [x.w, ms(st[x.a]), ms(en[x.b])]) }
  } finally { rmSync(`${tmp}.mp3`, { force: true }); rmSync(`${tmp}.pcm`, { force: true }) }
}

/** Реплики → один файл с паузами; тайминги — целые мс от начала файла. */
async function makeStory(story, outClean, key) {
  const gap = Buffer.alloc(Math.round((GAP_MS / 1000) * RATE) * 2)
  const chunks = [], lines = [], words = []
  let samples = 0
  for (const [i, line] of story.lines.entries()) {
    const r = await speakLine(line, key)
    if (i > 0) { chunks.push(gap); samples += gap.length / 2 }
    const off = (samples / RATE) * 1000
    chunks.push(r.pcm); samples += r.pcm.length / 2
    lines.push([Math.round(off), Math.round(off + r.lenMs)])
    words.push(r.words.map(([w, a, b]) => [w, Math.round(off + a), Math.round(off + b)]))
    console.log(`    ${i + 1}/${story.lines.length} ${line.who ?? 'nino'}: ${line.ka}`)
    await sleep(pause)
  }
  const tmp = tmpBase()
  writeFileSync(`${tmp}.pcm`, Buffer.concat(chunks))
  try {
    ffmpeg(['-f', 's16le', '-ar', String(RATE), '-ac', '1', '-i', `${tmp}.pcm`, '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', '-f', 'mp4', `${tmp}.m4a`])
  } finally { rmSync(`${tmp}.pcm`, { force: true }) }
  place(`${tmp}.m4a`, outClean)
  return { dur: Math.round((samples / RATE) * 1000), lines, words }
}

/** Речь + фон: фон зациклен на длину речи, на BED_DB ниже её громкости, плавный вход и выход. */
function mixBed(clean, bedName, out) {
  const bedFile = join(bedsDir, `${bedName}.m4a`)
  if (!existsSync(bedFile)) throw new Error(`нет фона ${bedFile} — сначала node scripts/audio/gen-clips.mjs --make-beds`)
  const dur = probeDur(clean)
  const gain = (lufs(clean) + BED_DB - lufs(bedFile)).toFixed(2)
  const tmp = tmpBase()
  // петля — ровно по длине рецепта (декодер AAC добавляет в конце несколько мс тишины — на стыке был бы щелчок)
  const loopLen = Math.round((BEDS[bedName]?.L ?? probeDur(bedFile)) * RATE)
  ffmpeg(['-i', clean, '-i', bedFile, '-filter_complex',
    `[1:a]aresample=${RATE},atrim=end_sample=${loopLen},asetpts=PTS-STARTPTS,aloop=loop=-1:size=${loopLen},` +
    `atrim=0:${dur.toFixed(3)},asetpts=PTS-STARTPTS,volume=${gain}dB,afade=t=in:d=${BED_FADE},afade=t=out:st=${Math.max(0, dur - BED_FADE).toFixed(3)}:d=${BED_FADE}[b];` +
    '[0:a][b]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95:level=false[m]',
    '-map', '[m]', '-ac', '1', '-ar', String(RATE), '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', '-f', 'mp4', `${tmp}.m4a`], `фон ${bedName}`)
  place(`${tmp}.m4a`, out)
}

async function runStories() {
  const stories = (await loadModule()).STORIES
  if (!Array.isArray(stories)) throw new Error(`${dataFile}: нет экспорта STORIES`)
  const list = storyArg === 'all' ? stories : stories.filter((s) => s.id === storyArg)
  if (!list.length) { console.error(`Нет истории «${storyArg}» (есть: ${stories.map((s) => s.id).join(', ')})`); process.exit(2) }
  const forced = value('bed')
  if (forced && !BEDS[forced]) { console.error(`Нет фона «${forced}» (есть: ${BED_NAMES.join(', ')})`); process.exit(2) }
  for (const s of list) {
    if (!/^[a-z0-9_-]+$/i.test(s.id)) { console.error(`id истории — латиница, цифры, «_» и «-»: ${s.id}`); process.exit(2) }
    for (const l of s.lines) voiceOf(l.who)
  }
  const outDir = join(app, 'public', 'audio', id)
  const bedOf = (s) => forced ?? (s.bed === false ? null : BEDS[s.bed ?? s.place] ? (s.bed ?? s.place) : null)
  const plan = list.map((s) => {
    const clean = join(outDir, `story-${s.id}.m4a`), json = join(outDir, `story-${s.id}.json`), bedOut = join(outDir, `story-${s.id}-bed.m4a`)
    const speech = flag('force') || !existsSync(clean) || !existsSync(json)
    const bed = bedOf(s)
    return { s, clean, json, bedOut, speech, bed, mix: !!bed && (speech || !existsSync(bedOut)) }
  })
  console.log(`${id}: историй ${list.length}, озвучить ${plan.filter((p) => p.speech).length}, свести с фоном ${plan.filter((p) => p.mix).length}`)
  if (flag('dry')) {
    for (const p of plan) {
      console.log(`  ${p.s.id} «${p.s.title}»: ${p.speech ? `озвучить ${p.s.lines.length} реплик` : 'речь готова'}; фон: ${p.bed ?? 'нет'}${p.bed && !p.mix ? ' (готов)' : ''}`)
      if (p.speech) for (const l of p.s.lines) console.log(`    ${(l.who ?? 'nino').padEnd(7)} ${l.ka}`)
    }
    return
  }
  if (!plan.some((p) => p.speech || p.mix)) return
  if (spawnSync('ffmpeg', ['-version']).status !== 0) { console.error('Нужен ffmpeg (brew install ffmpeg)'); process.exit(2) }
  const key = plan.some((p) => p.speech) ? readKey() : ''
  mkdirSync(outDir, { recursive: true })
  for (const p of plan) {
    console.log(`  ${p.s.id}:`)
    try {
      let timing = p.speech ? await makeStory(p.s, p.clean, key) : JSON.parse(readFileSync(p.json, 'utf8'))
      if (p.mix) { mixBed(p.clean, p.bed, p.bedOut); console.log(`    фон ${p.bed} → story-${p.s.id}-bed.m4a`) }
      timing = { dur: timing.dur, lines: timing.lines, words: timing.words, ...(p.bed && existsSync(p.bedOut) ? { bed: true } : {}) }
      writeFileSync(`${p.json}.part`, JSON.stringify(timing) + '\n'); renameSync(`${p.json}.part`, p.json)
      console.log(`    готово: ${(timing.dur / 1000).toFixed(1)} с`)
    } catch (e) {
      console.error(`  ${p.s.id}: не получилось — ${e.message}`)
      console.error('Запусти ещё раз — готовые истории пропустятся.')
      process.exit(1)
    }
  }
}

function readKey() {
  if (!existsSync(KEY_FILE)) { console.error(`Нет ключа ElevenLabs: ${KEY_FILE}`); process.exit(2) }
  return readFileSync(KEY_FILE, 'utf8').replace(/\s+/g, '')
}

if (storyArg) { await runStories(); process.exit(0) }

/* ───────── Записи модуля ───────── */
const mod = await loadModule()
const data = mod.DATA
if (!data?.AUDIO) { console.error(`${dataFile}: нет экспорта DATA с полем AUDIO`); process.exit(2) }
if (data.id !== id) { console.error(`${dataFile}: DATA.id = «${data.id}», а озвучивается «${id}»`); process.exit(2) }
const audio = data.AUDIO
const voices = data.VOICES ?? {}
const outDir = join(app, 'public', 'audio', id)
const ids = Object.keys(audio).filter((k) => !only || only.includes(k))
const unknown = (only ?? []).filter((k) => !(k in audio))
if (unknown.length) { console.error(`Нет таких записей в данных модуля: ${unknown.join(', ')}`); process.exit(2) }
const bad = ids.filter((k) => !/^[a-z0-9_-]+$/i.test(k))
if (bad.length) { console.error(`Имя записи — латиница, цифры, «_» и «-»: ${bad.join(', ')}`); process.exit(2) }
const badVoice = ids.filter((k) => voices[k] && !VOICES[voices[k]])
if (badVoice.length) { console.error(`Неизвестный голос у записей: ${badVoice.map((k) => `${k}=${voices[k]}`).join(', ')}`); process.exit(2) }
const todo = ids.filter((k) => flag('force') || !existsSync(join(outDir, `${k}.m4a`)))
console.log(`${id}: записей ${ids.length}, готово ${ids.length - todo.length}, озвучить ${todo.length}`)
const tag = (k) => (voices[k] && voices[k] !== 'nino' ? ` [${voices[k]}]` : '')
if (flag('dry')) { for (const k of todo) console.log(`  ${k}${tag(k)}: ${audio[k]}`); process.exit(0) }
if (!todo.length) process.exit(0)

if (spawnSync('ffmpeg', ['-version']).status !== 0) { console.error('Нужен ffmpeg (brew install ffmpeg)'); process.exit(2) }
const key = readKey()
mkdirSync(outDir, { recursive: true })

let made = 0
for (const k of todo) {
  try {
    const mp3 = await speak(audio[k], key, voices[k] ?? 'nino')
    toM4a(mp3, join(outDir, `${k}.m4a`))
    made++; console.log(`  ${k}${tag(k)}: ${audio[k]}`)
  } catch (e) {
    console.error(`  ${k}: не получилось — ${e.message}`)
    console.error(`Озвучено ${made} из ${todo.length}. Запусти ещё раз — готовые файлы пропустятся.`)
    process.exit(1)
  }
  await sleep(pause)
}
console.log(`Готово: ${made} новых записей в ${outDir}`)
