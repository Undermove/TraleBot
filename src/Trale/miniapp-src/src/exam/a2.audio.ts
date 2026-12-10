import CLIPS from './a2.clips.json'

// Что озвучивает сам экзамен «Рубеж A2»: фразы, которые в нём звучат и для которых нет записи в папке модуля.
// Имя записи — examClipId(фраза) из a2.ts, файлы — public/audio/exam-a2/.
//   node scripts/audio/gen-clips.mjs exam-a2 --data src/exam/a2.audio.ts
// Список лежит отдельным файлом, потому что скрипт озвучки читает данные без браузера, а a2.ts тянет «Город».
// Обновить список: EXAM_A2_CLIPS=1 npx vitest run src/exam/a2.test.ts (тест следит, что он не отстал).
// Когда модули A2 вольются со своими записями, список сократится до того, чего у модулей нет.
export const DATA: { id: string; AUDIO: Record<string, string> } = { id: 'exam-a2', AUDIO: CLIPS }
