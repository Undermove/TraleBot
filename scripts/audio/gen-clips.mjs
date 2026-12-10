#!/usr/bin/env node
// Озвучка модуля-игры: берёт тексты записей модуля (DATA.AUDIO из src/a2/<id>/data.ts), зовёт ElevenLabs
// (голос «Alice», модель eleven_v4, язык ka — как у «Города» и «Моего дня») и кладёт
// src/Trale/miniapp-src/public/audio/<id>/<запись>.m4a (mp3 → обрезка тишины, loudnorm → AAC моно 64k).
//
//   node scripts/audio/gen-clips.mjs past-yesterday            озвучить всё, чего ещё нет
//   node scripts/audio/gen-clips.mjs past-yesterday --dry      только показать, что будет озвучено
//   node scripts/audio/gen-clips.mjs past-yesterday --only gushin,viqavi
//   node scripts/audio/gen-clips.mjs past-yesterday --force    переозвучить (с --only — только их)
//   node scripts/audio/gen-clips.mjs lk-demo --data src/lessonkit/demo/data.ts
//
// Готовые файлы пропускаются — повторный запуск ничего не тратит. На ответ «слишком много запросов» (429) и на
// сбои сервера скрипт ждёт и повторяет. Ключ читается из ~/.config/elevenlabs/key, никуда не печатается и в
// репозиторий не попадает. Лимит ElevenLabs общий: модули озвучивать по очереди, не разом.
import { createRequire } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join, resolve } from 'node:path'
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'

const VOICE = 'Xb7hH8MSUJpSbSDYk0k2' // Alice
const MODEL = 'eleven_v4'
const LANG = 'ka'
const API = process.env.ELEVENLABS_URL ?? 'https://api.elevenlabs.io' // подмена — только для проверки повторов
const KEY_FILE = process.env.ELEVENLABS_KEY_FILE ?? join(homedir(), '.config', 'elevenlabs', 'key')
const TRIES = 7

const app = resolve(dirname(fileURLToPath(import.meta.url)), '../../src/Trale/miniapp-src')
const args = process.argv.slice(2)
const flag = (name) => args.includes(`--${name}`)
const value = (name) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : undefined }
const valued = new Set(['data', 'only', 'pause'])
const id = args.find((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--') && valued.has(args[i - 1].slice(2))))
if (!id) { console.error('Какой модуль озвучить? Пример: node scripts/audio/gen-clips.mjs past-yesterday'); process.exit(2) }

const dataFile = resolve(app, value('data') ?? `src/a2/${id}/data.ts`)
if (!existsSync(dataFile)) { console.error(`Нет файла данных: ${dataFile}`); process.exit(2) }
const only = value('only')?.split(',').map((s) => s.trim()).filter(Boolean)
const pause = Number(value('pause') ?? 400)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// Данные модуля — обычный TS-файл без DOM: читаем его через Vite мини-аппа
async function loadAudio() {
  const viteDir = dirname(createRequire(join(app, 'package.json')).resolve('vite/package.json'))
  if (!existsSync(viteDir)) throw new Error('Сначала npm ci в src/Trale/miniapp-src')
  const { createServer } = await import(pathToFileURL(join(viteDir, 'dist', 'node', 'index.js')).href)
  const server = await createServer({ root: app, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } })
  try {
    const mod = await server.ssrLoadModule(pathToFileURL(dataFile).pathname)
    const data = mod.DATA
    if (!data?.AUDIO) throw new Error(`${dataFile}: нет экспорта DATA с полем AUDIO`)
    if (data.id !== id) throw new Error(`${dataFile}: DATA.id = «${data.id}», а озвучивается «${id}»`)
    return data.AUDIO
  } finally { await server.close() }
}

async function speak(text, key) {
  for (let n = 1; ; n++) {
    let res
    try {
      res = await fetch(`${API}/v1/text-to-speech/${VOICE}?output_format=mp3_44100_128`, {
        method: 'POST', headers: { 'xi-api-key': key, 'content-type': 'application/json', accept: 'audio/mpeg' },
        body: JSON.stringify({ text, model_id: MODEL, language_code: LANG }),
      })
    } catch (e) { res = { ok: false, status: 0, headers: new Headers(), text: async () => String(e?.message ?? e) } }
    if (res.ok) return Buffer.from(await res.arrayBuffer())
    const retriable = res.status === 429 || res.status === 0 || res.status >= 500
    const body = (await res.text()).slice(0, 300)
    if (!retriable || n >= TRIES) throw new Error(`ElevenLabs ответил ${res.status}: ${body}`)
    // слишком много запросов или сбой сервера: ждём, сколько просит сервер, иначе — всё дольше
    const asked = Number(res.headers.get('retry-after'))
    const wait = Math.min(120_000, asked > 0 ? asked * 1000 : 4000 * 2 ** (n - 1))
    console.log(`    ${res.status === 429 ? 'слишком много запросов' : `сбой (${res.status})`} — пауза ${Math.round(wait / 1000)} с, попытка ${n + 1} из ${TRIES}`)
    await sleep(Number(process.env.GEN_CLIPS_WAIT_MS ?? wait))
  }
}

function toM4a(mp3, out) {
  const tmp = join(tmpdir(), `gen-clips-${process.pid}-${Date.now()}`)
  writeFileSync(`${tmp}.mp3`, mp3)
  // тишина в начале и в конце — прочь; громкость — к одной норме; моно AAC 64k, как у остальных записей
  const trim = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03'
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${tmp}.mp3`, '-af', `${trim},areverse,${trim},areverse,loudnorm=I=-16:TP=-1.5:LRA=11`,
    '-ac', '1', '-ar', '44100', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', `${tmp}.m4a`], { encoding: 'utf8' })
  rmSync(`${tmp}.mp3`, { force: true })
  if (r.status !== 0) { rmSync(`${tmp}.m4a`, { force: true }); throw new Error(`ffmpeg: ${r.error?.message ?? r.stderr}`) }
  // файл появляется на месте целиком: прерванный запуск не оставит половинку, которую потом «пропустят как готовую»
  writeFileSync(`${out}.part`, readFileSync(`${tmp}.m4a`)); rmSync(`${tmp}.m4a`, { force: true }); renameSync(`${out}.part`, out)
}

const audio = await loadAudio()
const outDir = join(app, 'public', 'audio', id)
const ids = Object.keys(audio).filter((k) => !only || only.includes(k))
const unknown = (only ?? []).filter((k) => !(k in audio))
if (unknown.length) { console.error(`Нет таких записей в данных модуля: ${unknown.join(', ')}`); process.exit(2) }
const bad = ids.filter((k) => !/^[a-z0-9_-]+$/i.test(k))
if (bad.length) { console.error(`Имя записи — латиница, цифры, «_» и «-»: ${bad.join(', ')}`); process.exit(2) }
const todo = ids.filter((k) => flag('force') || !existsSync(join(outDir, `${k}.m4a`)))
console.log(`${id}: записей ${ids.length}, готово ${ids.length - todo.length}, озвучить ${todo.length}`)
if (flag('dry')) { for (const k of todo) console.log(`  ${k}: ${audio[k]}`); process.exit(0) }
if (!todo.length) process.exit(0)

if (spawnSync('ffmpeg', ['-version']).status !== 0) { console.error('Нужен ffmpeg (brew install ffmpeg)'); process.exit(2) }
if (!existsSync(KEY_FILE)) { console.error(`Нет ключа ElevenLabs: ${KEY_FILE}`); process.exit(2) }
const key = readFileSync(KEY_FILE, 'utf8').replace(/\s+/g, '')
mkdirSync(outDir, { recursive: true })

let made = 0
for (const k of todo) {
  try {
    const mp3 = await speak(audio[k], key)
    toM4a(mp3, join(outDir, `${k}.m4a`))
    made++; console.log(`  ${k}: ${audio[k]}`)
  } catch (e) {
    console.error(`  ${k}: не получилось — ${e.message}`)
    console.error(`Озвучено ${made} из ${todo.length}. Запусти ещё раз — готовые файлы пропустятся.`)
    process.exit(1)
  }
  await sleep(pause)
}
console.log(`Готово: ${made} новых записей в ${outDir}`)
