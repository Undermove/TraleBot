import CLIPS from './b1.clips.json'

// Что озвучивает сам экзамен «Рубеж B1»: фразы, которые в нём звучат и для которых нет записи в папке модуля
// (имя записи — examClipId(фраза) из b1.ts), файлы — public/audio/exam-b1/. Голосовые и разговоры — b1.stories.ts.
//   node scripts/audio/gen-clips.mjs exam-b1 --data src/exam/b1.audio.ts
//   node scripts/audio/gen-clips.mjs exam-b1 --story all --data src/exam/b1.stories.ts
// Обновить список: EXAM_B1_CLIPS=1 npx vitest run src/exam/b1.test.ts (тест следит, что он не отстал).
// Ответы («что ответишь») читает Бомбора, вопросы и фразы — Нино.
export const DATA: { id: string; AUDIO: Record<string, string>; VOICES: Record<string, string> } = { id: 'exam-b1', AUDIO: CLIPS.audio, VOICES: CLIPS.voices }
