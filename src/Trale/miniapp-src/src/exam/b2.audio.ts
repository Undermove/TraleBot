import CLIPS from './b2.clips.json'

// Что озвучивает сам экзамен «Рубеж B2»: фразы без записи в модулях и фразы, которым нужен свой голос («телефон», «хвастуны»).
// Имя записи — examClipId(фраза), для голоса не Нино — с приставкой голоса. Файлы — public/audio/exam-b2/.
//   node scripts/audio/gen-clips.mjs exam-b2 --data src/exam/b2.audio.ts
//   node scripts/audio/gen-clips.mjs exam-b2 --story all --data src/exam/b2.stories.ts
// Обновить список: EXAM_B2_CLIPS=1 npx vitest run src/exam/b2.test.ts (тест следит, что он не отстал).
export const DATA: { id: string; AUDIO: Record<string, string>; VOICES: Record<string, string> } = { id: 'exam-b2', AUDIO: CLIPS.audio, VOICES: CLIPS.voices }
