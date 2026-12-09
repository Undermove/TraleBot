// /perevodchik/ — «русско-грузинский переводчик русскими буквами»: what the page says and which phrases
// it shows. No Georgian is spelled here: phrases are picked from the dictionary (lib/data/dictionary.mjs)
// by their RUSSIAN side, letters — by their transcription in the mini-app's table (CYR in lib/data/verbs.mjs).
// A phrase the product data does not have fails the build instead of being typed in by hand.

export const TRANSLATOR = {
  section: 'perevodchik',
  path: '/perevodchik/',
  ctaTag: 'seo_translit',
  updated: '2026-12-10',
  label: 'Переводчик',
  card: 'Переводчик русскими буквами',
  title: 'Русско-грузинский переводчик русскими буквами: фразы и транскрипция онлайн',
  h1: 'Русско-грузинский переводчик русскими буквами',
  // {n} — the number of entries, rounded down to a hundred
  description: 'Найди слово или фразу по-русски и получи её по-грузински и русскими буквами, частые фразы с озвучкой. Грузинский текст страница читает русскими буквами. Остальное переведёт бот в Telegram.',
  lead: 'Напиши слово или фразу по-русски — покажем, как это пишется по-грузински и как читается русскими буквами. Здесь разговорник на {n} слов и фраз; чего в нём нет, переведёт бот в Telegram.',
  cta: { heading: 'Перевести любое слово в Telegram', text: 'Напиши боту слово или короткую фразу по-русски или по-грузински: он пришлёт перевод и чтение русскими буквами, а слово сохранит в твой словарь. Первые 30 дней перевод в боте бесплатный.' },
  related: ['/phrases/greetings/', '/phrases/cafe/', '/kak-skazat/spasibo/', '/grammar/alphabet/', '/words/numbers/']
}

/** Search suggestions under the input: Russian words that are certainly in the dictionary (the build checks). */
export const SEARCH_CHIPS = ['спасибо', 'сколько стоит', 'вкусно', 'вода', 'я хочу', 'где']

/** Georgian samples for the transcriber are the Georgian of these phrases (the build looks them up). */
export const TRANSCRIBE_SAMPLES = ['доброе утро', 'приятно познакомиться', 'я не говорю по-грузински']

/**
 * The table of everyday phrases. Each line is the Russian of a dictionary entry (case and final
 * punctuation ignored); `as` rewords the Russian side for the reader.
 */
export const PHRASES = [
  {
    h3: 'Поздороваться и поблагодарить',
    items: [
      { ru: 'здравствуй', as: 'Здравствуйте, привет' },
      { ru: 'до свидания' },
      { ru: 'доброе утро' },
      { ru: 'добрый вечер' },
      { ru: 'как дела?' },
      { ru: 'хорошо, спасибо' },
      { ru: 'спасибо' },
      { ru: 'большое спасибо' },
      { ru: 'пожалуйста (просьба)', as: 'Пожалуйста (когда просишь)' },
      { ru: 'извините' },
      { ru: 'да' },
      { ru: 'нет' }
    ]
  },
  {
    h3: 'Познакомиться',
    items: [
      { ru: 'меня зовут…' },
      { ru: 'как тебя зовут?' },
      { ru: 'приятно познакомиться' },
      { ru: 'откуда ты?' },
      { ru: 'я люблю Грузию' }
    ]
  },
  {
    h3: 'Если не понял',
    items: [
      { ru: 'я не понимаю' },
      { ru: 'не знаю' },
      { ru: 'я не говорю по-грузински' },
      { ru: 'вы говорите по-русски?' }
    ]
  },
  {
    h3: 'В кафе и в магазине',
    items: [
      { ru: 'Здравствуйте! Меню, пожалуйста.' },
      { ru: 'Один кофе, пожалуйста' },
      { ru: 'счёт, пожалуйста' },
      { ru: 'вкусно!' },
      { ru: 'сколько стоит?' },
      { ru: 'Это дорого!' },
      { ru: 'хочу', as: 'Я хочу' },
      { ru: 'вода' }
    ]
  },
  {
    h3: 'В городе и в такси',
    items: [
      { ru: 'где находится...?', as: 'Где находится…?' },
      { ru: 'Где аптека?' },
      { ru: 'прямо' },
      { ru: 'направо' },
      { ru: 'налево' },
      { ru: 'остановите!' },
      { ru: 'помогите!' },
      { ru: 'мне нужен врач' }
    ]
  }
]

/**
 * How to read the transcription. Letters are named by what the mini-app's table writes for them:
 * `tr` — the transcriptions of the row's letters, `note` — what the sound is like (wording of
 * /grammar/alphabet/, which was checked against open sources).
 */
export const SOUNDS = [
  { tr: ['к’', 'п’', 'т’'], note: 'резкие «к», «п», «т»: коротко и без выдоха. Знак ’ после буквы — это они' },
  { tr: ['к', 'п', 'т'], note: '«к», «п», «т» с лёгким выдохом — пишем без знака' },
  { tr: ['ц’', 'ч’'], note: 'резкие «ц» и «ч», тоже без выдоха' },
  { tr: ['ц', 'ч'], note: '«ц» и «ч» с выдохом' },
  { tr: ['гх'], note: 'гортанное «гх», глубоко в горле' },
  { tr: ['къ'], note: 'гортанный щелчок, в русском такого звука нет' },
  { tr: ['дз'], note: 'один звук «дз», как в слове «дзюдо»' },
  { tr: ['дж'], note: 'один звук «дж», как в слове «джем»' },
  { tr: ['х'], note: 'две буквы: одна почти как русское «х», другая — лёгкий выдох' },
  { tr: ['э'], note: 'читается «э»' }
]

export const FAQ = [
  {
    q: 'Это настоящий переводчик?',
    a: 'На странице — разговорник: {n} слов и фраз из уроков TraleBot, поиск по русскому тексту. Произвольное предложение страница не переведёт. Любое слово или короткую фразу переведёт бот в Telegram и пришлёт чтение русскими буквами.'
  },
  {
    q: 'Это бесплатно?',
    a: 'Страница бесплатна и работает без регистрации. Перевод в боте бесплатный первые 30 дней, дальше он входит в подписку Pro.'
  },
  {
    q: 'Можно ли вставить грузинский текст и прочитать его русскими буквами?',
    a: 'Да. Вставь текст во второе поле — страница сразу запишет его русскими буквами. Каждая грузинская буква всегда читается одинаково, поэтому это работает для любого текста.'
  },
  {
    q: 'Что значит знак ’ после буквы?',
    a: 'Так помечены резкие согласные: к’, п’, т’, ц’, ч’. Они произносятся коротко и без выдоха. Похожие звуки без знака — с лёгким выдохом.'
  },
  {
    q: 'Откуда фразы и озвучка?',
    a: 'Из уроков TraleBot — мини-аппа для изучения грузинского в Telegram. Озвучка есть у тех фраз, для которых в уроках записан звук.'
  }
]
