// Все истории уровня B2 по модулям — для экзамена «Рубеж B2». Только данные.
import type { StoryDef } from '../lessonkit/data'
import { STORIES as sayTurnsOut } from './say-turns-out/stories'
import { STORIES as sayNever } from './say-never/stories'
import { STORIES as sayTold } from './say-told/stories'
import { STORIES as realWhich } from './real-which/stories'
import { STORIES as realSigns } from './real-signs/stories'
import { STORIES as realNews } from './real-news/stories'
import { STORIES as mindAgree } from './mind-agree/stories'
import { STORIES as mindShould } from './mind-should/stories'
import { STORIES as mindDebate } from './mind-debate/stories'

export const B2_STORIES: Record<string, StoryDef[]> = {
  'say-turns-out': sayTurnsOut,
  'say-never': sayNever,
  'say-told': sayTold,
  'real-which': realWhich,
  'real-signs': realSigns,
  'real-news': realNews,
  'mind-agree': mindAgree,
  'mind-should': mindShould,
  'mind-debate': mindDebate,
}
