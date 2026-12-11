// Данные модуля «Завтра»: слова, фразы, вопросы финала и тексты записей. Только данные — ни DOM, ни набора:
// этот файл читают разминки других модулей, экзамен и скрипт озвучки (scripts/audio/gen-clips.mjs plans-tomorrow).
// Грузинский — только копией из таблиц материала плана (раздел 16.4, снимок — material.json рядом).
//
// ⚑ — фраза составная: каждое слово есть в источнике, целиком фраза нигде не встретилась — покажут носителю.
//   «⚑ план» — фраза стоит в таблице плана с пометкой «проверить носителем»;
//   «⚑ сборка» — фраза собрана здесь из слов и фраз таблицы по образцу плана («день + дело», «день + час + дело»):
//   нужна «Улице недели», где у каждого плана есть день. Все такие фразы перечислены в отчёте строителя.
// Правило «в будущем вещь снова с -ს» (план, примечание к уроку 7) выведено из таблицы учебника: фраз «вещь + сделаю»
// здесь ровно три, и все три взяты из таблицы плана как есть: ყავას დავლევ, ხვალ პურს ვიყიდი, წერილს დავწერ.
import type { ModuleData, PhraseData, QuestionData, Word } from '../../lessonkit/data'
import { audioOf } from '../../lessonkit/clips'

/** t — место на ленте времени: −1 вчера, 0 сейчас, 1 завтра (0.5 — сегодня вечером, 1.5 — завтра вечером, 2 — послезавтра).
 *  cut — где у формы кончается приставка и где начинается хвост (для подсветки «და·ვწერ·ე»); pic — картинка без метки времени. */
const WORDS: Record<string, Word> = {
  // ───── когда ─────
  khval: { ka: 'ხვალ', ru: 'завтра', ic: 'pt_tomorrow', t: 1, tags: ['plans-when'] },
  zeg: { ka: 'ზეგ', ru: 'послезавтра', ic: 'pt_after', t: 2, tags: ['plans-when'] },
  dghes: { ka: 'დღეს', ru: 'сегодня', ic: 'pt_today', t: 0, tags: ['plans-when'] },
  gushin: { ka: 'გუშინ', ru: 'вчера', ic: 'pt_yesterday', t: -1 },
  akhla: { ka: 'ახლა', ru: 'сейчас', ic: 'pt_now', t: 0 },
  male: { ka: 'მალე', ru: 'скоро', ic: 'pt_soon', tags: ['plans-when'] },
  rodis: { ka: 'როდის?', ru: 'когда?', ic: 'pt_when', tags: ['plans-when'] },
  khval_dilit: { ka: 'ხვალ დილით', ru: 'завтра утром', ic: 'pt_morning', t: 1, tags: ['plans-when'] }, // ⚑ план
  khval_saghamos: { ka: 'ხვალ საღამოს', ru: 'завтра вечером', ic: 'pt_evening', t: 1.5, tags: ['plans-when'] },
  dghes_saghamos: { ka: 'დღეს საღამოს', ru: 'сегодня вечером', ic: 'pt_tonight', t: 0.5, tags: ['plans-when'] },

  // ───── быть: был — есть — буду ─────
  viknebi: { ka: 'ვიქნები', ru: 'я буду', ic: 'pt_home_f', t: 1, tags: ['plans-be'] },
  iknebi: { ka: 'იქნები', ru: 'ты будешь', ic: 'pt_home_f', t: 1 },
  ikneba: { ka: 'იქნება', ru: 'он будет', ic: 'pt_she_be', t: 1, tags: ['plans-be'] },
  vikavi: { ka: 'ვიყავი', ru: 'я был', ic: 'pt_home_p', t: -1 },
  var: { ka: 'ვარ', ru: 'я (есть)', ic: 'pt_home', t: 0 },
  be_home: { ka: 'სახლში ვიქნები', ru: 'я буду дома', ic: 'pt_home_f', pic: 'pt_home', t: 1, tags: ['plans-be'] },
  was_home: { ka: 'სახლში ვიყავი', ru: 'я был дома', ic: 'pt_home_p', t: -1 },
  am_home: { ka: 'სახლში ვარ', ru: 'я дома', ic: 'pt_home', t: 0 },
  khval_be_home: { ka: 'ხვალ სახლში ვიქნები', ru: 'завтра я буду дома', ic: 'pt_home_f', t: 1 },
  be_cafe: { ka: 'კაფეში ვიქნები', ru: 'я буду в кафе', ic: 'pt_cafe', pic: 'pt_cafe', t: 1 }, // ⚑ сборка
  be_sea: { ka: 'ზღვაზე ვიქნები', ru: 'я буду на море', ic: 'pt_sea', pic: 'pt_sea', t: 1 }, // ⚑ сборка

  // ───── идти: пошёл — иду — пойду; пришёл — приду ─────
  tsaval: { ka: 'წავალ', ru: 'я пойду', ic: 'pt_steps_f', pic: 'pt_steps', t: 1, cut: [2, 5], tags: ['plans-go'] },
  tsakhval: { ka: 'წახვალ', ru: 'ты пойдёшь', ic: 'pt_steps_f', t: 1 },
  tsava: { ka: 'წავა', ru: 'он пойдёт', ic: 'pt_she_go', t: 1, tags: ['plans-go'] },
  moval: { ka: 'მოვალ', ru: 'я приду', ic: 'pt_door_f', pic: 'pt_door', t: 1, cut: [2, 5], tags: ['plans-go'] },
  mokhval: { ka: 'მოხვალ', ru: 'ты придёшь', ic: 'pt_door_f', t: 1 },
  mova: { ka: 'მოვა', ru: 'он придёт', ic: 'pt_she_come', t: 1, tags: ['plans-go'] },
  tsavedi: { ka: 'წავედი', ru: 'я пошёл', ic: 'pt_steps_p', t: -1, cut: [2, 6] },
  movedi: { ka: 'მოვედი', ru: 'я пришёл', ic: 'pt_door_p', t: -1, cut: [2, 6] },
  mokhvedi: { ka: 'მოხვედი', ru: 'ты пришёл', ic: 'pt_door_p', t: -1 },
  mivdivar: { ka: 'მივდივარ', ru: 'я иду', ic: 'pt_steps', t: 0 },
  go_sea: { ka: 'ზღვაზე წავალ', ru: 'я пойду на море', ic: 'pt_sea', pic: 'pt_sea', t: 1, tags: ['plans-go'] },
  go_bazaar: { ka: 'ბაზარში წავალ', ru: 'я пойду на рынок', ic: 'pt_bazaar', pic: 'pt_bazaar', t: 1, tags: ['plans-go'] }, // ⚑ план
  go_cinema: { ka: 'კინოში წავალ', ru: 'я пойду в кино', ic: 'pt_cinema', pic: 'pt_cinema', t: 1, tags: ['plans-go'] }, // ⚑ план
  khval_go_sea: { ka: 'ხვალ ზღვაზე წავალ', ru: 'завтра я пойду на море', ic: 'pt_sea', t: 1 }, // ⚑ план
  khval_moval: { ka: 'ხვალ მოვალ', ru: 'я приду завтра', ic: 'pt_door_f', t: 1 }, // ⚑ план
  eve_moval: { ka: 'ხვალ საღამოს მოვალ', ru: 'я приду завтра вечером', ic: 'pt_door_f', t: 1.5 }, // ⚑ план
  rodis_mokhval: { ka: 'როდის მოხვალ?', ru: 'когда ты придёшь?', ic: 'pt_when' },
  nino_mova: { ka: 'ნინო ხვალ მოვა', ru: 'Нино придёт завтра', ic: 'pt_she_come', t: 1 }, // ⚑ план

  // ───── сделаю: приставка + «делаю» ─────
  davtser: { ka: 'დავწერ', ru: 'я напишу', ic: 'pt_letter_f', pic: 'pt_letter', t: 1, cut: [2, 6], tags: ['plans-do'] },
  davtsere: { ka: 'დავწერე', ru: 'я написал', ic: 'pt_letter_p', t: -1, cut: [2, 6] },
  vtser: { ka: 'ვწერ', ru: 'я пишу', ic: 'pt_letter', t: 0 },
  khval_davtser: { ka: 'ხვალ დავწერ', ru: 'завтра напишу', ic: 'pt_letter_f', t: 1 },
  gavaketeb: { ka: 'გავაკეთებ', ru: 'я сделаю', ic: 'pt_tasks_f', pic: 'pt_tasks', t: 1, cut: [2, 9], tags: ['plans-do'] },
  vaketeb: { ka: 'ვაკეთებ', ru: 'я делаю', ic: 'pt_tasks', t: 0 },
  davlev: { ka: 'დავლევ', ru: 'я выпью', ic: 'pt_cup_f', pic: 'pt_cup', t: 1, cut: [2, 6], tags: ['plans-do'] },
  davlie: { ka: 'დავლიე', ru: 'я выпил', ic: 'pt_cup_p', t: -1, cut: [2, 5] },
  vsvam: { ka: 'ვსვამ', ru: 'я пью', ic: 'pt_cup', t: 0 },
  shevcham: { ka: 'შევჭამ', ru: 'я съем', ic: 'pt_meal_f', pic: 'pt_meal', t: 1, cut: [2, 6], tags: ['plans-do'] },
  vcham: { ka: 'ვჭამ', ru: 'я ем', ic: 'pt_meal', t: 0 },
  vikidi: { ka: 'ვიყიდი', ru: 'я куплю', ic: 'pt_bag_f', pic: 'pt_bag', t: 1, tags: ['plans-do'] },
  vikide: { ka: 'ვიყიდე', ru: 'я купил', ic: 'pt_bag_p', t: -1 },
  vkidulob: { ka: 'ვყიდულობ', ru: 'я покупаю', ic: 'pt_bag', t: 0 },
  tsavikitkhav: { ka: 'წავიკითხავ', ru: 'я прочитаю', ic: 'pt_book_f', pic: 'pt_book', t: 1, tags: ['plans-do'] },
  movamzadeb: { ka: 'მოვამზადებ', ru: 'я приготовлю', ic: 'pt_pot_f', pic: 'pt_pot', t: 1, tags: ['plans-do'] },
  davrekav: { ka: 'დავრეკავ', ru: 'я позвоню', ic: 'pt_handset_f', pic: 'pt_handset', t: 1, tags: ['plans-do'] },
  gavighvidzeb: { ka: 'გავიღვიძებ', ru: 'я проснусь', ic: 'pt_alarm_f', pic: 'pt_alarm', t: 1, tags: ['plans-do'] },
  davisveneb: { ka: 'დავისვენებ', ru: 'я отдохну', ic: 'pt_chair_f', pic: 'pt_chair', t: 1, tags: ['plans-do'] },
  davisvene: { ka: 'დავისვენე', ru: 'я отдохнул', ic: 'pt_chair_p', t: -1 },
  davidzineb: { ka: 'დავიძინებ', ru: 'я засну', ic: 'pt_bed_f', pic: 'pt_bed', t: 1, tags: ['plans-do'] },
  davbrundebi: { ka: 'დავბრუნდები', ru: 'я вернусь', ic: 'pt_back_f', pic: 'pt_back', t: 1, tags: ['plans-do'] },
  // слова-подсказки времени на карточках ленты
  gushin_davlie: { ka: 'გუშინ დავლიე', ru: 'вчера я выпил', ic: 'pt_cup_p', t: -1 }, // ⚑ план
  akhla_vsvam: { ka: 'ახლა ვსვამ', ru: 'сейчас я пью', ic: 'pt_cup', t: 0 }, // ⚑ план
  khval_davlev: { ka: 'ხვალ დავლევ', ru: 'завтра я выпью', ic: 'pt_cup_f', t: 1 }, // ⚑ план
  // вещь: с -ს при «делаю» и «сделаю», без -ს при «сделал» (все три «сделаю» — из таблицы плана)
  qavas_vsvam: { ka: 'ყავას ვსვამ', ru: 'я пью кофе', ic: 'pt_cup', t: 0 },
  qava_davlie: { ka: 'ყავა დავლიე', ru: 'я выпил кофе', ic: 'pt_cup_p', t: -1 },
  qavas_davlev: { ka: 'ყავას დავლევ', ru: 'я выпью кофе', ic: 'pt_cup_f', pic: 'pt_cup', t: 1 }, // ⚑ план (вещь + сделаю)
  buy_bread: { ka: 'ხვალ პურს ვიყიდი', ru: 'завтра я куплю хлеб', ic: 'pt_bag_f', pic: 'pt_bag', t: 1 }, // ⚑ план (вещь + сделаю)
  tserils_vtser: { ka: 'წერილს ვწერ', ru: 'я пишу письмо', ic: 'pt_letter', t: 0 },
  tserils_davtser: { ka: 'წერილს დავწერ', ru: 'я напишу письмо', ic: 'pt_letter_f', t: 1 }, // ⚑ план (вещь + сделаю)
  wake7: { ka: 'შვიდ საათზე გავიღვიძებ', ru: 'я проснусь в семь', ic: 'pt_alarm_f', t: 1 }, // ⚑ план

  // ───── дни недели ─────
  orshabats: { ka: 'ორშაბათს', ru: 'в понедельник', ic: 'pt_day1', nom: 'ორშაბათი', tags: ['plans-days'] },
  samshabats: { ka: 'სამშაბათს', ru: 'во вторник', ic: 'pt_day2', nom: 'სამშაბათი', tags: ['plans-days'] },
  otkhshabats: { ka: 'ოთხშაბათს', ru: 'в среду', ic: 'pt_day3', nom: 'ოთხშაბათი', tags: ['plans-days'] },
  khutshabats: { ka: 'ხუთშაბათს', ru: 'в четверг', ic: 'pt_day4', nom: 'ხუთშაბათი', tags: ['plans-days'] },
  paraskevs: { ka: 'პარასკევს', ru: 'в пятницу', ic: 'pt_day5', nom: 'პარასკევი', tags: ['plans-days'] },
  shabats: { ka: 'შაბათს', ru: 'в субботу', ic: 'pt_day6', nom: 'შაბათი', a: 'md:sat' },
  kviras: { ka: 'კვირას', ru: 'в воскресенье', ic: 'pt_day7', nom: 'კვირა', a: 'md:sun' },

  // ───── договориться и отказать ─────
  ar_moval: { ka: 'არ მოვალ', ru: 'я не приду', ic: 'pt_shut', pic: 'pt_shut', tags: ['plans-meet'] }, // ⚑ план
  ver_moval: { ka: 'ვერ მოვალ', ru: 'я не смогу прийти', ic: 'pt_busy', pic: 'pt_busy', tags: ['plans-meet'] },
  samtsukharod: { ka: 'სამწუხაროდ', ru: 'к сожалению', ic: 'pt_sorry', tags: ['plans-meet'] },
  sorry_cant: { ka: 'სამწუხაროდ, ვერ მოვალ', ru: 'к сожалению, не смогу прийти', ic: 'pt_busy' }, // ⚑ план
  dro_ar: { ka: 'დრო არ მაქვს', ru: 'у меня нет времени', ic: 'pt_notime', tags: ['plans-meet'] }, // ⚑ план
  dro_makvs: { ka: 'დრო მაქვს', ru: 'у меня есть время', ic: 'pt_time' }, // ⚑ план
  shevkhvdet: { ka: 'შევხვდეთ', ru: 'давай встретимся', ic: 'pt_meet', tags: ['plans-meet'] },
  sad_shevkhvdet: { ka: 'სად შევხვდეთ?', ru: 'где встретимся?', ic: 'pt_pin', tags: ['plans-meet'] }, // ⚑ план
  romel_saatze: { ka: 'რომელ საათზე?', ru: 'во сколько?', ic: 'pt_clockq', tags: ['plans-meet'] },
  kargi: { ka: 'კარგი!', ru: 'хорошо!', ic: 'pt_ok', tags: ['plans-meet'] },
  khvalamde: { ka: 'ხვალამდე', ru: 'до завтра', ic: 'pt_wave_f', tags: ['plans-meet'] },
  nakhvamdis: { ka: 'ნახვამდის', ru: 'до свидания', ic: 'pt_wave', tags: ['plans-meet'] },

  // ───── «Улица недели»: план = день + дело. Ключ — <день>__<дело>[__<час>] ─────
  // урок 1: «буду в …»
  dghes__am_home: { ka: 'დღეს სახლში ვარ', ru: 'сегодня я дома', ic: 'pt_home' }, // ⚑ сборка
  khval__be_cafe: { ka: 'ხვალ კაფეში ვიქნები', ru: 'завтра я буду в кафе', ic: 'pt_cafe' }, // ⚑ сборка
  zeg__be_sea: { ka: 'ზეგ ზღვაზე ვიქნები', ru: 'послезавтра я буду на море', ic: 'pt_sea' }, // ⚑ сборка
  khval__be_home: { ka: 'ხვალ სახლში ვიქნები', ru: 'завтра я буду дома', ic: 'pt_home', a: 'khval_be_home' },
  // урок 2: «пойду в …»
  khval__go_bazaar: { ka: 'ხვალ ბაზარში წავალ', ru: 'завтра я пойду на рынок', ic: 'pt_bazaar' }, // ⚑ план
  zeg__go_sea: { ka: 'ზეგ ზღვაზე წავალ', ru: 'послезавтра я пойду на море', ic: 'pt_sea' }, // ⚑ сборка
  dghes__go_cinema: { ka: 'დღეს კინოში წავალ', ru: 'сегодня я пойду в кино', ic: 'pt_cinema' }, // ⚑ сборка
  khval__go_sea: { ka: 'ხვალ ზღვაზე წავალ', ru: 'завтра я пойду на море', ic: 'pt_sea', a: 'khval_go_sea' }, // ⚑ план
  zeg__be_home: { ka: 'ზეგ სახლში ვიქნები', ru: 'послезавтра я буду дома', ic: 'pt_home' }, // ⚑ сборка
  // урок 4: день + час
  khval__moval__7: { ka: 'ხვალ შვიდ საათზე მოვალ', ru: 'завтра приду в семь', ic: 'pt_door' }, // ⚑ сборка
  zeg__tsaval__9: { ka: 'ზეგ ცხრა საათზე წავალ', ru: 'послезавтра пойду в девять', ic: 'pt_steps' }, // ⚑ сборка
  dghes__be_home__8: { ka: 'დღეს რვა საათზე სახლში ვიქნები', ru: 'сегодня в восемь буду дома', ic: 'pt_home' }, // ⚑ сборка
  // уроки 6–9: пять домов
  khval__davtser: { ka: 'ხვალ დავწერ', ru: 'завтра напишу', ic: 'pt_letter', a: 'khval_davtser' },
  zeg__gavaketeb: { ka: 'ზეგ გავაკეთებ', ru: 'послезавтра сделаю', ic: 'pt_tasks' }, // ⚑ сборка
  shabats__go_sea: { ka: 'შაბათს ზღვაზე წავალ', ru: 'в субботу пойду на море', ic: 'pt_sea' }, // ⚑ сборка
  kviras__be_home: { ka: 'კვირას სახლში ვიქნები', ru: 'в воскресенье буду дома', ic: 'pt_home' }, // ⚑ сборка
  khval__buy_bread: { ka: 'ხვალ პურს ვიყიდი', ru: 'завтра куплю хлеб', ic: 'pt_bag', a: 'buy_bread' }, // ⚑ план (вещь + сделаю)
  zeg__qavas_davlev: { ka: 'ზეგ ყავას დავლევ', ru: 'послезавтра выпью кофе', ic: 'pt_cup' }, // ⚑ сборка (вещь + сделаю — из плана)
  shabats__go_bazaar: { ka: 'შაბათს ბაზარში წავალ', ru: 'в субботу пойду на рынок', ic: 'pt_bazaar' }, // ⚑ сборка
  khval__tsavikitkhav: { ka: 'ხვალ წავიკითხავ', ru: 'завтра прочитаю', ic: 'pt_book' }, // ⚑ сборка
  zeg__movamzadeb: { ka: 'ზეგ მოვამზადებ', ru: 'послезавтра приготовлю', ic: 'pt_pot' }, // ⚑ сборка
  shabats__davrekav: { ka: 'შაბათს დავრეკავ', ru: 'в субботу позвоню', ic: 'pt_handset' }, // ⚑ сборка
  kviras__davtser: { ka: 'კვირას დავწერ', ru: 'в воскресенье напишу', ic: 'pt_letter' }, // ⚑ сборка
  khval__gavighvidzeb__7: { ka: 'ხვალ შვიდ საათზე გავიღვიძებ', ru: 'завтра проснусь в семь', ic: 'pt_alarm' }, // ⚑ сборка
  zeg__davbrundebi__9: { ka: 'ზეგ ცხრა საათზე დავბრუნდები', ru: 'послезавтра вернусь в девять', ic: 'pt_back' }, // ⚑ сборка
  shabats__davidzineb__11: { ka: 'შაბათს თერთმეტ საათზე დავიძინებ', ru: 'в субботу засну в одиннадцать', ic: 'pt_bed' }, // ⚑ сборка
  kviras__davisveneb: { ka: 'კვირას დავისვენებ', ru: 'в воскресенье отдохну', ic: 'pt_chair' }, // ⚑ сборка
  // уроки 11–15: вся неделя
  khutshabats__moval: { ka: 'ხუთშაბათს მოვალ', ru: 'приду в четверг', ic: 'pt_door' }, // ⚑ план
  samshabats__go_bazaar: { ka: 'სამშაბათს ბაზარში წავალ', ru: 'во вторник пойду на рынок', ic: 'pt_bazaar' }, // ⚑ сборка
  paraskevs__go_cinema: { ka: 'პარასკევს კინოში წავალ', ru: 'в пятницу пойду в кино', ic: 'pt_cinema' }, // ⚑ сборка
  otkhshabats__davisveneb: { ka: 'ოთხშაბათს დავისვენებ', ru: 'в среду отдохну', ic: 'pt_chair' }, // ⚑ сборка
  otkhshabats__ver_moval: { ka: 'ოთხშაბათს ვერ მოვალ', ru: 'в среду не смогу прийти', ic: 'pt_busy' }, // ⚑ сборка
  paraskevs__ver_moval: { ka: 'პარასკევს ვერ მოვალ', ru: 'в пятницу не смогу прийти', ic: 'pt_busy' }, // ⚑ сборка
  shabats__moval: { ka: 'შაბათს მოვალ', ru: 'приду в субботу', ic: 'pt_door' }, // ⚑ сборка
  khutshabats__moval__7: { ka: 'ხუთშაბათს შვიდ საათზე მოვალ', ru: 'в четверг приду в семь', ic: 'pt_door' }, // ⚑ сборка
  shabats__moval__8: { ka: 'შაბათს რვა საათზე მოვალ', ru: 'в субботу приду в восемь', ic: 'pt_door' }, // ⚑ сборка
  paraskevs__go_sea__10: { ka: 'პარასკევს ათ საათზე ზღვაზე წავალ', ru: 'в пятницу в десять пойду на море', ic: 'pt_sea' }, // ⚑ сборка
  kviras__go_sea: { ka: 'კვირას ზღვაზე წავალ', ru: 'в воскресенье пойду на море', ic: 'pt_sea' }, // ⚑ сборка
  samshabats__davrekav: { ka: 'სამშაბათს დავრეკავ', ru: 'во вторник позвоню', ic: 'pt_handset' }, // ⚑ сборка
  // ловушка-прошедшее: дело несут в дом слева от «сегодня» (фраза — из таблицы «Вчера», раздел 16.1 плана)
  gushin__went_bazaar: { ka: 'გუშინ ბაზარში წავედი', ru: 'вчера я ходил на рынок', ic: 'pt_bazaar' }, // ⚑ план (16.1)
}

/** Дела «Улицы недели», у которых нет своего слова: ключ дела → картинка для лотка. */
export const WEEK_PICS: Record<string, string> = { am_home: 'pt_home', went_bazaar: 'pt_bazaar' }

// Фразы: вопросы Нино, переписка урока 14 (план, раздел 8.6), подписи к фото
const PHRASES: Record<string, PhraseData> = {
  q_sad_iknebi: { ka: 'ხვალ სად იქნები?', ru: 'где ты будешь завтра?' }, // ⚑ план
  q_ras: { ka: 'რას გააკეთებ ხვალ?', ru: 'что ты будешь делать завтра?' }, // ⚑ план
  q_shevkhvdet: { ka: 'ხვალ შევხვდეთ?', ru: 'встретимся завтра?' }, // ⚑ план
  // переписка
  chat_1: { ka: 'ხვალ შევხვდებით?', ru: 'Завтра увидимся?' },
  chat_2: { ka: 'სამწუხაროდ, ხვალ ვერ მოვალ.', ru: 'К сожалению, завтра не смогу прийти.' }, // ⚑ план
  chat_4: { ka: 'ხუთშაბათს მოვალ.', ru: 'Приду в четверг.', a: 'khutshabats__moval' }, // ⚑ план
  chat_5: { ka: 'კარგი! რომელ საათზე?', ru: 'Хорошо! Во сколько?' }, // ⚑ план
  chat_6: { ka: 'შვიდ საათზე. ნახვამდის!', ru: 'В семь. До свидания!' }, // ⚑ план
  // подписи к фото про Нино (урок 5)
  nino_tsava_sea: { ka: 'ნინო ზღვაზე წავა', ru: 'Нино пойдёт на море' }, // ⚑ сборка
  nino_ikneba_home: { ka: 'ნინო სახლში იქნება', ru: 'Нино будет дома' }, // ⚑ сборка
  // ответы в переписке
  a_khval_bazaar: { ka: 'ხვალ ბაზარში წავალ', ru: 'завтра пойду на рынок', a: 'khval__go_bazaar' }, // ⚑ план
  a_shvid: { ka: 'შვიდ საათზე', ru: 'в семь часов', a: 'md:h7' },
  a_kafeshi: { ka: 'კაფეში', ru: 'в кафе', a: 'city:cafeL' },
}

// Вопросы финала (урок 15; план, раздел 8.6) — их же берёт экзамен
const QUESTIONS: QuestionData[] = [
  { ka: 'ხვალ სად იქნები?', ru: 'где ты будешь завтра?', audio: 'q_sad_iknebi', answer: ['სახლში', 'ვიქნები'], traps: ['ვიყავი', 'ვარ', 'იქნები'] }, // ⚑ план
  { ka: 'როდის მოხვალ?', ru: 'когда придёшь?', audio: 'rodis_mokhval', answer: ['ხვალ', 'საღამოს', 'მოვალ'], traps: ['მოვედი', 'მოხვალ'] },
  { ka: 'რას გააკეთებ ხვალ?', ru: 'что будешь делать завтра?', audio: 'q_ras', answer: ['ბაზარში', 'წავალ', 'მერე', 'დავისვენებ'], traps: ['წავედი', 'დავისვენე'] }, // ⚑ план
  { ka: 'ხვალ შევხვდეთ?', ru: 'встретимся завтра?', audio: 'q_shevkhvdet', answer: ['სამწუხაროდ', 'ვერ', 'მოვალ'], traps: ['არა', 'კარგი'] }, // ⚑ план
  { ka: 'რომელ საათზე?', ru: 'во сколько?', audio: 'romel_saatze', answer: ['შვიდ', 'საათზე'], traps: ['საათი', 'შვიდი'] },
  { ka: '', ru: 'Скажи: вчера я был дома, а завтра пойду на море', answer: ['გუშინ', 'სახლში', 'ვიყავი', 'ხვალ', 'ზღვაზე', 'წავალ'], traps: ['წავედი', 'ვიქნები'] },
]

export const DATA: ModuleData = { id: 'plans-tomorrow', WORDS, PHRASES, QUESTIONS, AUDIO: audioOf(WORDS, PHRASES) }
/** Имя из плана (раздел 4.1): данные модуля для экзамена. */
export const PLANS_TOMORROW_DATA = DATA
