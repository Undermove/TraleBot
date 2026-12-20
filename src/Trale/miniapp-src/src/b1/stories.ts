// Все истории уровня B1 по модулям — для экзамена «Рубеж B1» (план, раздел 14.7). Только данные.
import type { StoryDef } from '../lessonkit/data'
import { STORIES as beforeChild } from './before-child/stories'
import { STORIES as beforeSuddenly } from './before-suddenly/stories'
import { STORIES as beforeRoad } from './before-road/stories'
import { STORIES as likeTaste } from './like-taste/stories'
import { STORIES as likeFeel } from './like-feel/stories'
import { STORIES as likeGift } from './like-gift/stories'
import { STORIES as ifThen } from './if-then/stories'
import { STORIES as ifDream } from './if-dream/stories'
import { STORIES as ifWhy } from './if-why/stories'

export const B1_STORIES: Record<string, StoryDef[]> = {
  'before-child': beforeChild,
  'before-suddenly': beforeSuddenly,
  'before-road': beforeRoad,
  'like-taste': likeTaste,
  'like-feel': likeFeel,
  'like-gift': likeGift,
  'if-then': ifThen,
  'if-dream': ifDream,
  'if-why': ifWhy,
}
