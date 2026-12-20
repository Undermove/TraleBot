// Данные модуля «Для кого»: слова, фразы, вопросы финала и тексты записей. Только данные — ни DOM, ни набора:
// этот файл читают разминки других модулей, экзамен и скрипт озвучки (scripts/audio/gen-clips.mjs like-gift).
// Грузинский — только копией из таблицы 17.6 плана B1 (строки ✔, ✔¹, ✔п; «Проверка 20.12»: с дательным «маме» —
// только у-форма, დედას საჩუქარი ვუყიდე; «для мамы» — დედისთვის … ვიყიდე) и из таблиц соседних модулей (repo).
// Снимок — material.json рядом: тест сверяет каждую строку. ⚑ — фраза составная (список — material.json, compose).
// Голоса: «я» во фразах — Бомбора (он). Мама Бомборы — голос old. Вопросы и поздравления — Нино.
import type { ModuleData, PhraseData, QuestionData, Word } from '../../lessonkit/data'
import { audioOf, voicesOf } from '../../lessonkit/clips'

/** Кому подарок: себе (Бомбора), мне (Бомборе дарят), тебе (ученику), ему (коту), маме, Нино, Тамаре (гостья). */
export type To = 'self' | 'me' | 'you' | 'he' | 'mom' | 'nino' | 'tamar'
/** Когда: сейчас (готовлю), сделал (купил), сделаю (куплю). */
export type When = 'now' | 'past' | 'future'
const B = 'bombora' as const

const WORDS: Record<string, Word> = {
  // ── часть I. Для себя и для тебя ──
  vistvis: { ka: 'ვისთვის?', ru: 'для кого?', ic: 'forwhom' },
  chemtvis: { ka: 'ჩემთვის', ru: 'для меня', ic: 'gift_red', to: 'self', voice: B },
  shentvis: { ka: 'შენთვის', ru: 'для тебя', ic: 'gift_blue', to: 'you', voice: B },
  es_shentvis: { ka: 'ეს შენთვის', ru: 'это тебе', ic: 'gift_gold', to: 'you', voice: B }, // ✔п
  es_shentvisaa: { ka: 'ეს შენთვისაა', ru: 'это для тебя', ic: 'gift_green', to: 'you', voice: B }, // ✔п
  mistvis: { ka: 'მისთვის', ru: 'для него', ic: 'gift_violet', to: 'he', voice: B },
  dedistvis: { ka: 'დედისთვის', ru: 'для мамы', ic: 'gift_pink', to: 'mom', voice: B },
  ninostvis: { ka: 'ნინოსთვის', ru: 'для Нино', ic: 'gift_teal', to: 'nino', voice: B }, // ✔п
  sachukari: { ka: 'საჩუქარი', ru: 'подарок', ic: 'gift' },
  vimzadeb: { ka: 'ვიმზადებ', ru: 'я готовлю (себе)', ic: 'cook_self', to: 'self', when: 'now', voice: B },
  vumzadeb: { ka: 'ვუმზადებ', ru: 'я готовлю (ему)', ic: 'cook_him', to: 'he', when: 'now', voice: B },
  p_tamar: { ka: 'მე თამარს საჭმელს ვუმზადებ', ru: 'я готовлю Тамаре еду', ic: 'food_tamar', to: 'tamar', when: 'now', voice: B }, // ✔¹ Tatoeba #11652435
  vitser: { ka: 'ვიწერ', ru: 'я записываю (себе)', ic: 'note_self', to: 'self', when: 'now', voice: B },
  vutser: { ka: 'ვუწერ', ru: 'я пишу (ему)', ic: 'letter_him', to: 'he', when: 'now', voice: B },
  p_deda_tserili: { ka: 'დედას ვუწერ წერილს', ru: 'я пишу маме письмо', ic: 'letter_mom', to: 'mom', when: 'now', voice: B }, // ✔¹
  viketeb: { ka: 'ვიკეთებ', ru: 'я делаю (себе)', ic: 'make_self', to: 'self', when: 'now', voice: B },
  vuketeb: { ka: 'ვუკეთებ', ru: 'я делаю (ему)', ic: 'make_him', to: 'he', when: 'now', voice: B },
  p_sauzme: { ka: 'საუზმეს ვიკეთებ', ru: 'я делаю себе завтрак', ic: 'breakfast', to: 'self', when: 'now', voice: B }, // ✔¹
  p_mas_sachukars: { ka: 'მას ვუკეთებ საჩუქარს', ru: 'я делаю ему подарок', ic: 'craft', to: 'he', when: 'now', voice: B }, // ✔¹
  // ── часть II. Подарки ──
  viqide: { ka: 'ვიყიდე', ru: 'я купил (себе)', ic: 'bag_self', to: 'self', when: 'past', voice: B },
  vuqide: { ka: 'ვუყიდე', ru: 'я купил (ему)', ic: 'bag_him', to: 'he', when: 'past', voice: B }, // ✔п
  giqide: { ka: 'გიყიდე', ru: 'я купил тебе', ic: 'bag_you', to: 'you', when: 'past', voice: B },
  miqida: { ka: 'მიყიდა', ru: 'он купил мне', ic: 'bag_me', to: 'me', when: 'past', voice: B },
  uqida: { ka: 'უყიდა', ru: 'он купил ему', ic: 'bag_other', when: 'past' }, // ✔п
  p_shen_sachukari: { ka: 'შენ საჩუქარი გიყიდე', ru: 'я купил тебе подарок', ic: 'gift_you', to: 'you', when: 'past', voice: B }, // ⚑ (Tatoeba #8484306 — в составе фразы)
  p_dedas_qvavilebi: { ka: 'დედას ყვავილები ვუყიდე', ru: 'я купил маме цветы', ic: 'flowers_mom', to: 'mom', when: 'past', voice: B }, // ✔п
  p_dedas_sachukari: { ka: 'დედას საჩუქარი ვუყიდე', ru: 'я купил маме подарок', ic: 'gift_mom', to: 'mom', when: 'past', voice: B }, // ✔п (FIX 20.12)
  p_dedistvis_sachukari: { ka: 'დედისთვის საჩუქარი ვიყიდე', ru: 'я купил подарок для мамы', ic: 'gift_mom2', to: 'mom', when: 'past', voice: B }, // ⚑ (схема Tatoeba #8459592)
  p_ninostvis_torti: { ka: 'ნინოსთვის ტორტი ვიყიდე', ru: 'я купил торт для Нино', ic: 'cake_nino', to: 'nino', when: 'past', voice: B }, // ⚑
  p_mamam: { ka: 'მამამ მიყიდა მე წიგნი', ru: 'папа купил мне книгу', ic: 'book_me', to: 'me', when: 'past', voice: B }, // ✔¹ Tatoeba #8090891
  vachuqe: { ka: 'ვაჩუქე', ru: 'я подарил', ic: 'give', when: 'past', voice: B }, // ✔п
  gachuqe: { ka: 'გაჩუქე', ru: 'я подарил тебе', ic: 'give_you', to: 'you', when: 'past', voice: B }, // ✔п
  machuqa: { ka: 'მაჩუქა', ru: 'он подарил мне', ic: 'give_me', to: 'me', when: 'past', voice: B },
  achuqa: { ka: 'აჩუქა', ru: 'он подарил (ей)', ic: 'give_her', when: 'past' },
  p_nino_tsigni: { ka: 'ნინოს წიგნი ვაჩუქე', ru: 'я подарил Нино книгу', ic: 'book_gift', to: 'nino', when: 'past', voice: B }, // ✔п
  p_ninom_machuqa: { ka: 'ნინომ მაჩუქა', ru: 'Нино подарила мне', ic: 'scarf_me', to: 'me', when: 'past', voice: B }, // ⚑
  sharpi: { ka: 'შარფი', ru: 'шарф', ic: 'scarf' }, // ✔п
  sachukrad: { ka: 'საჩუქრად', ru: 'в подарок', ic: 'gift_orange' },
  p_qvavilebi_mivetsi: { ka: 'ყვავილები ვიყიდე და საჩუქრად მივეცი', ru: 'я купил цветы и подарил', ic: 'flowers_hand', voice: B }, // ✔п
  viqidi: { ka: 'ვიყიდი', ru: 'я куплю (себе)', ic: 'cart_self', to: 'self', when: 'future', voice: B },
  vuqidi: { ka: 'ვუყიდი', ru: 'я куплю (ему)', ic: 'cart_him', to: 'he', when: 'future', voice: B },
  p_dedas_vuqidi: { ka: 'დედას ვუყიდი', ru: 'я куплю маме', ic: 'cart_mom', to: 'mom', when: 'future', voice: B }, // ✔п
  p_shvils: { ka: 'შვილს ვუყიდი სათამაშოს', ru: 'я куплю ребёнку игрушку', ic: 'toy', when: 'future', voice: B }, // ✔¹
  p_mogtsem: { ka: 'მე მოგცემ საჩუქარს', ru: 'я дам тебе подарок', ic: 'gift_you2', to: 'you', when: 'future', voice: B }, // ✔¹ Tatoeba #4831014
  p_gtkhov: { ka: 'გთხოვ მიიღე ეს პატარა საჩუქარი', ru: 'прими, пожалуйста, этот маленький подарок', ic: 'gift_small', voice: B }, // ✔¹ Tatoeba #11719977
  // ── часть III. Гости ──
  gavugzavne: { ka: 'გავუგზავნე', ru: 'я отправил ему', ic: 'send_him', to: 'he', when: 'past', voice: B },
  gamogigzavne: { ka: 'გამოგიგზავნე', ru: 'я отправил тебе', ic: 'send_you', to: 'you', when: 'past', voice: B },
  gamomigzavna: { ka: 'გამომიგზავნა', ru: 'он отправил мне', ic: 'send_me', to: 'me', when: 'past', voice: B }, // ✔п
  p_message: { ka: 'შეტყობინება გამოგიგზავნე', ru: 'я отправил тебе сообщение', ic: 'message', to: 'you', when: 'past', voice: B }, // ✔¹ Tatoeba #13298860
  p_ninom_message: { ka: 'ნინომ შეტყობინება გამომიგზავნა', ru: 'Нино прислала мне сообщение', ic: 'message_in', to: 'me', when: 'past', voice: B }, // ⚑
  p_megobars: { ka: 'მეგობარს ვუგზავნი შეტყობინებას', ru: 'я отправляю другу сообщение', ic: 'message_out', when: 'now', voice: B }, // ✔¹
  davureke: { ka: 'დავურეკე', ru: 'я позвонил ему', ic: 'call_him', to: 'he', when: 'past', voice: B },
  damireka: { ka: 'დამირეკა', ru: 'он позвонил мне', ic: 'call_me', to: 'me', when: 'past', voice: B }, // ✔п
  p_dedas_davureke: { ka: 'დედას დავურეკე', ru: 'я позвонил маме', ic: 'call_mom', to: 'mom', when: 'past', voice: B }, // ⚑ (схема Tatoeba #9053263)
  vutkhari: { ka: 'ვუთხარი', ru: 'я сказал ему', ic: 'say_him', to: 'he', when: 'past', voice: B },
  mitkhra: { ka: 'მითხრა', ru: 'он сказал мне', ic: 'say_me', to: 'me', when: 'past', voice: B },
  p_tvitom: { ka: 'მე თვითონ ვუთხარი მას', ru: 'я сам ему сказал', ic: 'say_self_him', to: 'he', when: 'past', voice: B }, // ✔¹ Tatoeba #8470207
  movamzade: { ka: 'მოვამზადე', ru: 'я приготовил', ic: 'pot', when: 'past', voice: B },
  movumzade: { ka: 'მოვუმზადე', ru: 'я приготовил ему', ic: 'pot_him', to: 'he', when: 'past', voice: B }, // ✔п
  mogimzade: { ka: 'მოგიმზადე', ru: 'я приготовил тебе', ic: 'pot_you', to: 'you', when: 'past', voice: B }, // ✔п
  p_dedas_vakhshami: { ka: 'დედას ვახშამი მოვუმზადე', ru: 'я приготовил маме ужин', ic: 'dinner_mom', to: 'mom', when: 'past', voice: B }, // ✔п
  gavukete: { ka: 'გავუკეთე', ru: 'я сделал ему', ic: 'make_him_past', to: 'he', when: 'past', voice: B }, // ✔п
  mogimzadeb: { ka: 'მოგიმზადებ', ru: 'я приготовлю тебе', ic: 'pot_you_fut', to: 'you', when: 'future', voice: B },
  gagiketeb: { ka: 'გაგიკეთებ', ru: 'я сделаю тебе', ic: 'make_you_fut', to: 'you', when: 'future', voice: B },
  p_tu_mokhval: { ka: 'თუ მოხვალ, სადილს გაგიკეთებ', ru: 'если придёшь, приготовлю тебе обед', ic: 'lunch_you', to: 'you', when: 'future', voice: B }, // ✔¹
  // гости и праздник
  stumrebi: { ka: 'სტუმრები', ru: 'гости', ic: 'guests' },
  mobrdzandit: { ka: 'მობრძანდით', ru: 'проходите, добро пожаловать', ic: 'door_in' },
  dajekit: { ka: 'დაჯექით', ru: 'садитесь', ic: 'chair' },
  miirtvit: { ka: 'მიირთვით', ru: 'угощайтесь', ic: 'treat' },
  gilotsav: { ka: 'გილოცავ', ru: 'поздравляю', ic: 'popper' },
  p_gilotsav_bd: { ka: 'დაბადების დღეს გილოცავ', ru: 'поздравляю с днём рождения', ic: 'bdcake' }, // ✔¹ geofl.ge
  dabadebis_dghe: { ka: 'დაბადების დღე', ru: 'день рождения', ic: 'bdday' },
  madloba: { ka: 'მადლობა', ru: 'спасибо', ic: 'thanks' },
  // вещи
  tsigni: { ka: 'წიგნი', ru: 'книга', ic: 'book' },
  qvavilebi: { ka: 'ყვავილები', ru: 'цветы', ic: 'flowers' },
  torti: { ka: 'ტორტი', ru: 'торт', ic: 'cake' },
  ghvino: { ka: 'ღვინო', ru: 'вино', ic: 'wine' },
  chika: { ka: 'ჭიქა', ru: 'стакан', ic: 'glass' },
  quti: { ka: 'ყუთი', ru: 'коробка', ic: 'box' },
}

// Вопросы Нино, реплики гостей и письмо Нино (урок 14).
const PHRASES: Record<string, PhraseData> = {
  q_vis: { ka: 'ვის?', ru: 'кому?' },
  q_vis_gaugzavne: { ka: 'ვის გაუგზავნე შენ პირველი წერილი?', ru: 'кому ты отправил первое письмо?' }, // ✔¹ Tatoeba #8466858
  q_es_vistvis: { ka: 'ეს ვისთვის?', ru: 'это для кого?' }, // ⚑ (как ეს შენთვის)
  a_es_ninostvis: { ka: 'ეს ნინოსთვის', ru: 'это для Нино', voice: B }, // ⚑ (как ეს შენთვის)
  a_dedas_gavugzavne: { ka: 'დედას გავუგზავნე', ru: 'я отправил маме', voice: B }, // ⚑ (как სამიმ გაუგზავნა წერილი ლეილას)
  // письмо Нино (урок 14): строки таблицы целиком
  letter1: { ka: 'გილოცავ!', ru: 'Поздравляю!', a: 'gilotsav' },
  letter2: { ka: 'შეტყობინება გამოგიგზავნე.', ru: 'Я отправила тебе сообщение.', a: 'nino_message' },
  letter3: { ka: 'მამამ მიყიდა მე წიგნი.', ru: 'Папа купил мне книгу.', a: 'nino_mamam' },
  letter4: { ka: 'დედას ყვავილები ვუყიდე.', ru: 'Я купила маме цветы.', a: 'nino_flowers' },
  letter5: { ka: 'თუ მოხვალ, სადილს გაგიკეთებ.', ru: 'Если придёшь, приготовлю тебе обед.', a: 'nino_tu' },
  letter6: { ka: 'გთხოვ მიიღე ეს პატარა საჩუქარი.', ru: 'Прими, пожалуйста, этот маленький подарок.', a: 'nino_gtkhov' },
  // те же строки голосом Нино (письмо читает она)
  nino_message: { ka: 'შეტყობინება გამოგიგზავნე', ru: 'я отправила тебе сообщение' },
  nino_mamam: { ka: 'მამამ მიყიდა მე წიგნი', ru: 'папа купил мне книгу' },
  nino_flowers: { ka: 'დედას ყვავილები ვუყიდე', ru: 'я купила маме цветы' },
  nino_tu: { ka: 'თუ მოხვალ, სადილს გაგიკეთებ', ru: 'если придёшь, приготовлю тебе обед' },
  nino_gtkhov: { ka: 'გთხოვ მიიღე ეს პატარა საჩუქარი', ru: 'прими, пожалуйста, этот маленький подарок' },
  // мама Бомборы
  mom_madloba: { ka: 'მადლობა', ru: 'спасибо', voice: 'old' },
}

// Вопросы финала (раздел 10.4): верный ответ словами по порядку и ловушки.
const QUESTIONS: QuestionData[] = [
  { ka: 'ვის გაუგზავნე შენ პირველი წერილი?', ru: 'кому ты отправил первое письмо?', audio: 'q_vis_gaugzavne', answer: ['დედას', 'გავუგზავნე'], traps: ['დედისთვის', 'გამოგიგზავნე'] },
  { ka: 'ეს ვისთვის?', ru: 'это для кого?', audio: 'q_es_vistvis', answer: ['ეს', 'ნინოსთვის'], traps: ['ნინოს', 'ჩემთვის'] },
  { ka: 'ვის?', ru: 'кому (купил цветы)?', audio: 'q_vis', answer: ['დედას', 'ყვავილები', 'ვუყიდე'], traps: ['ვიყიდე', 'დედისთვის'] },
]

export const DATA: ModuleData = { id: 'like-gift', WORDS, PHRASES, QUESTIONS, AUDIO: audioOf(WORDS, PHRASES), VOICES: voicesOf(WORDS, PHRASES) }
/** Имя для экзамена «Рубеж B1» (план, раздел 14.7): данные модуля. */
export const LIKE_GIFT_DATA = DATA
