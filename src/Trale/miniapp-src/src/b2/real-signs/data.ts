// Данные модуля «Сделано, закрыто» (real-signs): таблички, бирки пекарни, фразы, вопросы финала и тексты записей. Только
// данные — ни DOM, ни набора: файл читают разминки других модулей, экзамен и скрипт озвучки (scripts/audio/gen-clips.mjs real-signs).
// Грузинский — копией из таблицы плана B2, шаг 2, раздел 2.10 (снимок со ссылками — material.json рядом; тест сверяет каждую строку).
import type { ModuleData, PhraseData, QuestionData, Word } from '../../lessonkit/data'
import { audioOf, voicesOf } from '../../lessonkit/clips'

const w = (ka: string, ru: string, ic: string, tags: string[] = ['signs']): Word => ({ ka, ru, ic, tags })
// Ключ слова — он же имя записи public/audio/real-signs/<ключ>.m4a
const WORDS: Record<string, Word> = {
  // часть I
  open: w('ღიაა', 'открыто', 'open'), shut: w('დაკეტილია', 'заперто, закрыто', 'shut'), shutters: w('დახურულია', 'закрыто', 'shutters'),
  lunch: w('შესვენება', 'перерыв', 'lunch'), dayoff: w('დასვენების დღე', 'выходной', 'dayoff'), hours: w('სამუშაო საათები', 'часы работы', 'hours'),
  repair: w('რემონტია', 'ремонт', 'repair'), broken: w('არ მუშაობს', 'не работает', 'broken'), soon: w('მალე გაიხსნება', 'скоро открытие', 'soon'),
  forsale: w('იყიდება', 'продаётся', 'forsale'), rent: w('ქირავდება', 'сдаётся', 'rent'), sold: w('გაყიდულია', 'продано', 'sold'),
  free: w('თავისუფალია', 'свободно', 'free'), busy: w('დაკავებულია', 'занято', 'busy'), booked: w('დაჯავშნილია', 'забронировано', 'booked'),
  // часть II
  dough: w('ცომი', 'тесто', 'dough', ['bakery']), knead: w('მოზელილია', 'замешано', 'knead', ['bakery']), ready: w('მზად არის', 'готово', 'ready', ['bakery']),
  baked: w('გამომცხვარია', 'испечено', 'baked', ['bakery']), oven: w('ღუმელი', 'печь', 'oven', ['bakery']), baking: w('პური ცხვება.', 'Хлеб печётся.', 'baking', ['bakery']),
  packed: w('შეფუთულია', 'упаковано', 'packed', ['bakery']), empty: w('პური აღარ გვაქვს.', 'Хлеба у нас больше нет.', 'empty', ['bakery']),
  flour: w('დავამატოთ ფქვილი.', 'Добавим муку.', 'flour', ['recipe']), r_knead: w('მოვზილოთ ცომი.', 'Замесим тесто.', 'knead', ['recipe']), r_roll: w('ცომი გავაბრტყელოთ.', 'Раскатаем тесто.', 'roll', ['recipe']),
  r_cheese: w('ჩავდოთ ყველი, შევკრათ.', 'Положим сыр, защипнём.', 'cheese', ['recipe']), r_oven: w('შევდოთ ცხელ ღუმელში.', 'Поставим в горячую печь.', 'tooven', ['recipe']),
  r_both: w('გამოვაცხოთ ორივე მხრიდან.', 'Испечём с обеих сторон.', 'both', ['recipe']), r_butter: w('გადავუსვათ კარაქი და გემრიელად მივირთვათ!', 'Смажем маслом и поедим с удовольствием!', 'butter', ['recipe']),
  // часть III
  nono: w('აკრძალულია', 'запрещено', 'nono'), hands: w('ხელით ნუ შეეხებით!', 'Руками не трогать!', 'hands'), careful: w('ფრთხილად!', 'осторожно!', 'careful'),
  lost: w('დაიკარგა', 'пропал', 'lost'), notice: w('განცხადება', 'объявление', 'notice'), call: w('დარეკეთ!', 'Звоните!', 'call'),
  smoke: w('გაფუჭებულია', 'сломано', 'smoke'), fixed: w('შეკეთებულია', 'починено', 'fixed'), painted: w('შეღებილია', 'окрашено', 'painted'),
  // объявления целиком
  a_flat: w('იყიდება ბინა', 'Продаётся квартира', 'flat', ['ads']), a_house: w('იყიდება სახლი', 'Продаётся дом', 'forsale', ['ads']), a_car: w('იყიდება მანქანა', 'Продаётся машина', 'car', ['ads']),
  a_bike: w('იყიდება ველოსიპედი', 'Продаётся велосипед', 'bike', ['ads']), a_room: w('ქირავდება ოთახი', 'Сдаётся комната', 'room', ['ads']), a_rentflat: w('ქირავდება ბინა', 'Сдаётся квартира', 'rent', ['ads']),
  a_table: w('იყიდება მაგიდა და ოთხი სკამი.', 'Продаются стол и четыре стула.', 'furniture', ['ads']), a_umb: w('დაიკარგა შავი ქოლგა.', 'Пропал чёрный зонт.', 'lost', ['ads']),
  a_cat: w('დაიკარგა კატა', 'Пропал кот', 'lostcat', ['ads']), a_dog: w('დაიკარგა ძაღლი', 'Пропала собака', 'dogsheet', ['ads']), a_center: w('ქირავდება ოთახი ქალაქის ცენტრში.', 'Сдаётся комната в центре города.', 'room', ['ads']),
}

const p = (ka: string, ru: string, voice?: PhraseData['voice'], a?: string): PhraseData => ({ ka, ru, ...(voice ? { voice } : {}), ...(a ? { a } : {}) })
const PHRASES: Record<string, PhraseData> = {
  // дела Бомборы
  e_bread: p('პური უნდა ვიყიდო.', 'Надо купить хлеб.', 'bombora'), e_med: p('წამალი უნდა ვიყიდო.', 'Надо купить лекарство.', 'bombora'), e_post: p('წერილი უნდა გავგზავნო.', 'Надо отправить письмо.', 'bombora'),
  e_cash: p('ფული უნდა გამოვიტანო.', 'Надо снять деньги.', 'bombora'), e_cafe: p('ყავა უნდა დავლიო.', 'Надо выпить кофе.', 'bombora'),
  // таблички улицы
  s_bazari: p('ბაზარი ღიაა.', 'Рынок открыт.'), s_shop: p('მაღაზია ღიაა.', 'Магазин открыт.'), s_shopx: p('მაღაზია დაკეტილია.', 'Магазин закрыт.'), s_pharm: p('აფთიაქი ღიაა.', 'Аптека открыта.'),
  s_bankx: p('ბანკი დაკეტილია.', 'Банк закрыт.'), s_24: p('ღიაა 24 საათი', 'Открыто 24 часа'), s_cafe: p('კაფე ღიაა.', 'Кафе открыто.'), s_postx: p('ფოსტა დაკეტილია.', 'Почта закрыта.'),
  s_break12: p('შესვენება აქვს პირველიდან ორამდე.', 'Перерыв с часу до двух.'), s_break: p('შესვენებაა.', 'Перерыв.'), s_cafehrs: p('კაფე ღიაა დილის ცხრა საათიდან საღამოს შვიდ საათამდე.', 'Кафе открыто с девяти утра до семи вечера.'),
  s_shop7: p('მაღაზია შვიდ საათზე იკეტება.', 'Магазин закрывается в семь.'), s_works: p('მიმდინარეობს რემონტი.', 'Идёт ремонт.'), s_soldall: p('ყველაფერი გაყიდულია.', 'Всё продано.'), s_nobread: p('პური აღარ არის.', 'Хлеба больше нет.'),
  s_bakeryx: p('საცხობი დღეს დაკეტილია.', 'Пекарня сегодня закрыта.'), s_bakery: p('საცხობი ყოველდღე ღიაა.', 'Пекарня открыта каждый день.'), s_noseats: p('ადგილები აღარ არის.', 'Мест больше нет.'), s_lift: p('ლიფტი არ მუშაობს.', 'Лифт не работает.'),
  s_sunday: p('კვირა დასვენების დღეა.', 'Воскресенье — выходной.'), s_tablex: p('მაგიდა დაჯავშნილია.', 'Столик забронирован.'), s_tickets: p('ყველა ბილეთი გაყიდულია.', 'Все билеты проданы.'),
  // мультики и сортировки
  d_goes: p('კარი იკეტება.', 'Дверь закрывается.'), d_shut: p('კარი დაკეტილია.', 'Дверь заперта.'), d_open: p('კარი ღიაა.', 'Дверь открыта.'), h_builds: p('სახლი შენდება.', 'Дом строится.'), h_built: p('სახლი აშენებულია.', 'Дом построен.'),
  p_draws: p('სურათი იხატება.', 'Картина рисуется.'), p_drawn: p('სურათი დახატულია.', 'Картина нарисована.'), h_sells: p('სახლი იყიდება.', 'Дом продаётся.'), h_sold: p('სახლი გაყიდულია.', 'Дом продан.'),
  b_baked: p('პური გამომცხვარია.', 'Хлеб испечён.'), b_fresh: p('ახალი გამომცხვარი პური', 'свежеиспечённый хлеб'), smell: p('რა კარგი სუნია!', 'Как вкусно пахнет!', 'bombora'),
  no_smoke: p('აქ მოწევა აკრძალულია.', 'Здесь курить запрещено.'), no_hall: p('დარბაზში მოწევა აკრძალულია!', 'В зале курить запрещено!'), no_enter: p('შესვლა აკრძალულია', 'вход запрещён'), no_lean: p('ნუ მიეყრდნობით!', 'Не прислоняться!'), no_rush: p('ნუ ჩქარობ!', 'Не спеши!'),
  yes_push: p('დააჭირე ღილაკს.', 'Нажми кнопку.'), yes_free: p('უფასო', 'бесплатно'), yes_entry: p('შესასვლელი', 'вход'), found_call: p('თუ იპოვეთ, გთხოვთ, დაგვირეკოთ.', 'Если нашли, пожалуйста, позвоните нам.'),
  tel_x: p('ტელეფონი გაფუჭებულია.', 'Телефон сломан.'), tel_ok: p('ტელეფონი შეკეთებულია.', 'Телефон починен.'), wall_ok: p('კედელი შეღებილია.', 'Стена покрашена.'), fridge_x: p('მაცივარი გაფუჭებულია.', 'Холодильник сломан.'), car_x: p('მანქანა გაფუჭებულია.', 'Машина сломана.'), flat_ok: p('ბინა გარემონტებულია.', 'Квартира отремонтирована.'),
  // бирки пекарни
  t_notyet: p('ჯერ მზად არ არის.', 'Ещё не готово.'), t_knead: p('ცომი მოზელილია.', 'Тесто замешано.'), t_dough: p('ცომი მზად არის.', 'Тесто готово.'), t_khready: p('ხაჭაპური მზად არის.', 'Хачапури готов.'), t_khbaked: p('ხაჭაპური გამომცხვარია.', 'Хачапури испечён.'),
  t_already: p('უკვე გამომცხვარია.', 'Уже испечено.'), t_packed: p('ხაჭაპური შეფუთულია.', 'Хачапури упакован.'), t_gift: p('საჩუქარი შეფუთულია.', 'Подарок упакован.'), t_cat: p('კატა ბედნიერია.', 'Кот счастлив.', 'cat'),
  // покупатели и разговор
  q_dough: p('ცომი მზად არის?', 'Тесто готово?'), q_kh: p('ხაჭაპური მზად არის?', 'Хачапури готов?', 'old'), a_yes: p('კი, უკვე მზად არის.', 'Да, уже готов.', 'bombora'), q_bread: p('პური გაქვთ?', 'Хлеб есть?'), a_nobread: p('არა, პური აღარ გვაქვს.', 'Нет, хлеба у нас больше нет.'), a_kneaded: p('კი, ცომი მოზელილია.', 'Да, тесто замешано.'),
  q_open: p('საცხობი ღიაა?', 'Пекарня открыта?'), q_when: p('რომელ საათზე იხსნება?', 'Во сколько открывается?'), q_till: p('რომელ საათამდე მუშაობთ?', 'До которого часа вы работаете?'), q_table: p('ეს მაგიდა თავისუფალია?', 'Этот столик свободен?'),
  sorry: p('ბოდიში, ყველაფერი გაყიდულია.', 'Извините, всё продано.', 'bombora'), what_sign: p('რა წერია აქ?', 'Что тут написано?'), what_rent: p('რა ქირავდება?', 'Что сдаётся?'),
  // чтение «Доска объявлений»
  n_newtable: p('მაგიდა თითქმის ახალია.', 'Стол почти новый.'), n_200: p('ფასი: ორასი ლარი.', 'Цена: 200 лари.'), n_room: p('ოთახი თბილი და ნათელია.', 'Комната тёплая и светлая.'), n_fresh: p('ახალი პური დილის რვა საათზე მზად არის.', 'Свежий хлеб готов в восемь утра.'),
}

// Вопросы финала: Нино звонит в пекарню (план, раздел 2.8). Ловушки — слова из материала.
const QUESTIONS: QuestionData[] = [
  { ka: PHRASES.q_open.ka, ru: 'Пекарня открыта?', audio: 'q_open', answer: ['დიახ', 'ღიაა'], traps: ['დაკეტილია', 'გაყიდულია', 'არა'] },
  { ka: PHRASES.q_when.ka, ru: 'Во сколько открывается?', audio: 'q_when', answer: ['დილის', 'ცხრა', 'საათზე'], traps: ['საღამოს', 'რვა', 'საათია'] },
  { ka: PHRASES.q_till.ka, ru: 'До которого часа вы работаете?', audio: 'q_till', answer: ['საღამოს', 'შვიდ', 'საათამდე'], traps: ['დილის', 'ცხრა', 'საათზე'] },
  { ka: PHRASES.q_bread.ka, ru: 'Хлеб есть?', audio: 'q_bread', answer: ['არა', 'პური', 'აღარ', 'გვაქვს'], traps: ['კი', 'ღიაა', 'გამომცხვარია'] },
  { ka: PHRASES.q_kh.ka, ru: 'Хачапури готов?', audio: 'q_kh', answer: ['კი', 'ახალი', 'გამომცხვარია'], traps: ['არა', 'გაყიდულია', 'ცხვება'] },
  { ka: PHRASES.q_table.ka, ru: 'Этот столик свободен?', audio: 'q_table', answer: ['არა', 'ეს', 'მაგიდა', 'დაკავებულია'], traps: ['თავისუფალია', 'დაკეტილია', 'სკამი'] },
]

/* ───────── «Дела в городе»: чего хочет Бомбора и какие бывают двери ───────── */
export type Kind = 'bread' | 'med' | 'post' | 'cash' | 'cafe'
export const KINDS: Kind[] = ['bread', 'med', 'post', 'cash', 'cafe']
export const ERRAND: Record<Kind, string> = { bread: 'e_bread', med: 'e_med', post: 'e_post', cash: 'e_cash', cafe: 'e_cafe' }
/** Табличка на двери: key — запись, gag — что случится, если сунуться не вовремя; when — часы, когда пускают; lvl — с какого урока. */
export interface DoorSign { kind: Kind | '*'; key: string; open?: boolean; gag?: string; when?: (t: number) => boolean; lvl: number; fam?: 'dak' | 'dakh'; timed?: 'break' | 'evening' }
export const DOORS: DoorSign[] = [
  { kind: 'bread', key: 's_bazari', open: true, lvl: 1 }, { kind: 'bread', key: 's_shop', open: true, lvl: 1 }, { kind: 'bread', key: 's_bakery', open: true, lvl: 7 },
  { kind: 'med', key: 's_pharm', open: true, lvl: 1 }, { kind: 'cafe', key: 's_cafe', open: true, lvl: 1 }, { kind: 'post', key: 'open', open: true, lvl: 1 }, { kind: 'cash', key: 's_24', open: true, lvl: 1 },
  { kind: 'cafe', key: 's_cafehrs', open: true, lvl: 7 },
  { kind: 'post', key: 's_break12', when: (t) => t < 13 || t >= 14, gag: 'lunch', lvl: 2, timed: 'break' }, { kind: 'bread', key: 's_shop7', when: (t) => t < 19, gag: 'shut', lvl: 5, timed: 'evening' },
  { kind: 'bread', key: 's_shopx', gag: 'shut', lvl: 1, fam: 'dak' }, { kind: 'cash', key: 's_bankx', gag: 'shut', lvl: 1, fam: 'dak' }, { kind: 'post', key: 's_postx', gag: 'shut', lvl: 1, fam: 'dak' }, { kind: '*', key: 'shutters', gag: 'shut', lvl: 1, fam: 'dakh' }, { kind: '*', key: 'shut', gag: 'shut', lvl: 1, fam: 'dak' },
  { kind: '*', key: 's_break', gag: 'lunch', lvl: 2 }, { kind: '*', key: 'dayoff', gag: 'dayoff', lvl: 2 },
  { kind: '*', key: 'repair', gag: 'repair', lvl: 3 }, { kind: '*', key: 'soon', gag: 'soon', lvl: 3 }, { kind: 'cash', key: 'broken', gag: 'broken', lvl: 3 }, { kind: '*', key: 's_works', gag: 'repair', lvl: 7 },
  { kind: 'bread', key: 's_soldall', gag: 'sold', lvl: 4 }, { kind: 'bread', key: 's_nobread', gag: 'sold', lvl: 7 }, { kind: 'bread', key: 's_bakeryx', gag: 'shut', lvl: 7, fam: 'dak' }, { kind: 'cafe', key: 's_noseats', gag: 'full', lvl: 5 },
]

/* ───────── «Хозяин»: что стряслось в пекарне и какую табличку вешать ───────── */
export interface Case { id: string; ok: string[]; no: string[]; lvl: number; ru: string; oops: { in: string; out: string; tip: string } }
export const CASES: Case[] = [
  { id: 'gone', ok: ['empty', 's_soldall'], no: ['open', 'b_baked', 'yes_push'], lvl: 10, ru: 'Полки пустые, а люди идут', oops: { in: 'Ввалились в пустую лавку и смотрят на Бомбору', out: '', tip: 'Крадутся к пустым полкам' } },
  { id: 'baking', ok: ['t_notyet'], no: ['s_soldall', 'repair', 'b_baked'], lvl: 10, ru: 'Хлеб ещё в печи', oops: { in: 'Едят сырое тесто и жуют до сих пор', out: 'Все ушли! Бомбора съест весь хлеб один', tip: 'Крадутся к печи на цыпочках' } },
  { id: 'wet', ok: ['careful'], no: ['open', 's_soldall', 't_notyet'], lvl: 10, ru: 'Пол мокрый, как каток', oops: { in: 'Въехали, прокатились и выехали обратно', out: 'Все ушли, а хлеб-то есть!', tip: '' } },
  { id: 'fresh', ok: ['open'], no: ['empty', 'shut', 's_break'], lvl: 10, ru: 'Полки полные, хлеб горячий', oops: { in: '', out: 'Все ушли, а хлеб стынет. Кот не против', tip: 'Крадутся к хлебу на цыпочках' } },
  { id: 'repair', ok: ['repair', 's_works'], no: ['open', 'b_baked', 's_soldall'], lvl: 10, ru: 'Стремянка, вёдра, штукатурка', oops: { in: 'Вошли людьми, вышли снеговиками', out: 'Все решили, что хлеб раскупили, и обиделись', tip: 'Крадутся между вёдрами' } },
  { id: 'lunch', ok: ['s_break'], no: ['open', 'repair', 's_soldall'], lvl: 10, ru: 'Бомбора сел обедать', oops: { in: 'Встали вокруг и смотрят ему в тарелку', out: 'Ушли совсем, а он доест и откроет', tip: 'Крадутся к его хинкали' } },
  { id: 'paint', ok: ['painted', 'wall_ok'], no: ['open', 'smoke', 's_soldall'], lvl: 13, ru: 'Стену только что покрасили', oops: { in: 'Прислонились — и все теперь в полоску', out: 'Все ушли, краска сохнет в одиночестве', tip: '' } },
  { id: 'phone', ok: ['tel_x'], no: ['tel_ok', 'painted', 'open'], lvl: 13, ru: 'Телефон дымит', oops: { in: 'Все звонят — в трубке только «пуф»', out: 'Все ушли, телефон дымит один', tip: 'Крадутся мимо телефона' } },
  { id: 'cake', ok: ['hands'], no: ['open', 'yes_push', 'yes_free'], lvl: 13, ru: 'Башню из хачапури хотят потрогать', oops: { in: 'Все потрогали. Башни больше нет', out: 'Все ушли, полюбоваться некому', tip: 'Крадутся и всё-таки трогают' } },
]
/** Что делают люди, прочитав табличку: заходят, уходят, идут на цыпочках. */
export const EFFECT: Record<string, 'in' | 'out' | 'tip'> = {
  open: 'in', b_baked: 'in', yes_push: 'in', yes_free: 'in', tel_ok: 'in', empty: 'out', s_soldall: 'out', repair: 'out', s_works: 'out', t_notyet: 'out', shut: 'out', s_break: 'out', smoke: 'out', tel_x: 'tip', careful: 'tip', painted: 'tip', wall_ok: 'tip', hands: 'tip',
}

/* ───────── «Пекарня»: бирка → станция и что под колпаком ───────── */
export type Station = 'table' | 'oven' | 'pack' | 'counter' | 'door'
export interface Tag { key: string; st: Station; in: 'raw' | 'dough' | 'baked' | 'packed' | 'gift' | 'empty' | 'cat'; lvl: number; /** Годится на вопрос покупателя «хачапури готов?». */ ask?: boolean }
export const TAGS: Tag[] = [
  { key: 't_notyet', st: 'table', in: 'raw', lvl: 6, ask: true }, { key: 'r_knead', st: 'table', in: 'raw', lvl: 9 }, { key: 'r_roll', st: 'table', in: 'dough', lvl: 9 }, { key: 'flour', st: 'table', in: 'raw', lvl: 9 },
  { key: 't_knead', st: 'oven', in: 'dough', lvl: 6, ask: true }, { key: 't_dough', st: 'oven', in: 'dough', lvl: 6, ask: true }, { key: 'baking', st: 'oven', in: 'dough', lvl: 7 }, { key: 'r_oven', st: 'oven', in: 'dough', lvl: 9 },
  { key: 't_khready', st: 'pack', in: 'baked', lvl: 6, ask: true }, { key: 't_khbaked', st: 'pack', in: 'baked', lvl: 7, ask: true }, { key: 'b_baked', st: 'pack', in: 'baked', lvl: 7 }, { key: 't_already', st: 'pack', in: 'baked', lvl: 7, ask: true },
  { key: 't_packed', st: 'counter', in: 'packed', lvl: 8, ask: true }, { key: 't_gift', st: 'counter', in: 'gift', lvl: 9 },
  { key: 's_soldall', st: 'door', in: 'empty', lvl: 7 }, { key: 'sold', st: 'door', in: 'empty', lvl: 7 }, { key: 'empty', st: 'door', in: 'empty', lvl: 9 }, { key: 't_cat', st: 'door', in: 'cat', lvl: 7 },
]

/** Текст, перевод и запись по ключу — слово это или фраза. */
export const lineOf = (k: string): { ka: string; ru: string } => WORDS[k] ?? PHRASES[k]
/** Переводы слов из QUESTIONS по порядку: слова ответа, потом ловушки. Берут и соседи, когда задают эти вопросы. */
export const ANSWER_RU: Record<string, string[]> = {
  q_open: ['да', 'открыто', 'закрыто', 'распродано', 'нет'],
  q_when: ['утра', 'девять', 'часов (в)', 'вечера', 'восемь', 'часов (сейчас)'],
  q_till: ['вечера', 'семь', 'часов (до)', 'утра', 'девять', 'часов (в)'],
  q_bread: ['нет', 'хлеб', 'больше не', 'у нас есть', 'да', 'открыто', 'испечён'],
  q_kh: ['да', 'новый, свежий', 'испечён', 'нет', 'распродано', 'печётся'],
  q_table: ['нет', 'этот', 'стол', 'занят', 'свободен', 'закрыт на замок', 'стул'],
}
/** Что видно на витрине, когда задают вопрос: ответ должен с ней совпасть. */
export const SEEN: Record<string, string> = { q_open: 'На двери пекарни табличка «открыто»', q_when: 'На двери часы работы: 9:00–19:00', q_till: 'На двери часы работы: 9:00–19:00', q_bread: 'Полка для хлеба пустая', q_kh: 'Хачапури только что из печи', q_table: 'За столиком сидит кот' }

export const DATA: ModuleData = { id: 'real-signs', WORDS, PHRASES, QUESTIONS, AUDIO: audioOf(WORDS, PHRASES), VOICES: voicesOf(WORDS, PHRASES) }
/** Имя для экзамена «Рубеж B2»: данные модуля. */
export const REAL_SIGNS_DATA = DATA
