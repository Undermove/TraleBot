// English wording for the alphabet page. Sounds: Wikipedia, Help:IPA/Georgian and Romanization of Georgian.
// Words, their order and recordings come from the app (lib/data/alphabet.mjs); here are only their English
// meanings, checked against Wiktionary (English). A test keeps both lists in step.

export const SOUNDS = {
  ა: { name: 'ანი', like: 'a in “father”' },
  ბ: { name: 'ბანი', like: 'b in “bed”' },
  გ: { name: 'განი', like: 'g in “gate”' },
  დ: { name: 'დონი', like: 'd in “do”' },
  ე: { name: 'ენი', like: 'e in “let”' },
  ვ: { name: 'ვინი', like: 'v in “van”' },
  ზ: { name: 'ზენი', like: 'z in “zoo”' },
  თ: { name: 'თანი', like: 't in “table”, with a puff of air' },
  ი: { name: 'ინი', like: 'ee in “feet”' },
  კ: { name: 'კანი', like: 'k in “sky”, but sharper, with no breath' },
  ლ: { name: 'ლასი', like: 'l in “leaf”' },
  მ: { name: 'მანი', like: 'm in “much”' },
  ნ: { name: 'ნარი', like: 'n in “not”' },
  ო: { name: 'ონი', like: 'o in “story”' },
  პ: { name: 'პარი', like: 'p in “spy”, but sharper, with no breath' },
  ჟ: { name: 'ჟანი', like: 's in “pleasure”' },
  რ: { name: 'რაე', like: 'r in Spanish “río”, a light tap' },
  ს: { name: 'სანი', like: 's in “sun”' },
  ტ: { name: 'ტარი', like: 't in “sty”, but sharper, with no breath' },
  უ: { name: 'უნი', like: 'u in “rule”' },
  ფ: { name: 'ფარი', like: 'p in “pan”, with a puff of air' },
  ქ: { name: 'ქანი', like: 'c in “can”, with a puff of air' },
  ღ: { name: 'ღანი', like: 'a soft g deep in the throat, close to the French r' },
  ყ: { name: 'ყარი', like: 'a sharp k deep in the throat; English has no such sound' },
  შ: { name: 'შინი', like: 'sh in “shoe”' },
  ჩ: { name: 'ჩინი', like: 'ch in “choose”' },
  ც: { name: 'ცანი', like: 'ts in “cats”' },
  ძ: { name: 'ძილი', like: 'ds in “pads”' },
  წ: { name: 'წილი', like: 'ts in “cats”, but sharper, with no breath' },
  ჭ: { name: 'ჭარი', like: 'ch in “choose”, but sharper, with no breath' },
  ხ: { name: 'ხანი', like: 'ch in Scottish “loch”' },
  ჯ: { name: 'ჯანი', like: 'dge in “hedge”' },
  ჰ: { name: 'ჰაე', like: 'h in “head”' }
}

/** Letters a beginner mixes up by shape (Wikipedia, Georgian scripts → Similar letters) or by sound. */
export const CONFUSED = {
  ვ: 'კგ', კ: 'ვქპყ', გ: 'ვღ', უ: 'შ', შ: 'უ', ს: 'ხ', ხ: 'სჰ', პ: 'კფ', მ: 'ძ', ძ: 'მზ', თ: 'ტ', ტ: 'თ', ქ: 'კ', ფ: 'პ', ც: 'წ', წ: 'ც', ჩ: 'ჭ', ჭ: 'ჩ', ღ: 'გხ', ყ: 'კ', ზ: 'ძ', ჟ: 'შ', ჯ: 'ჟ', ჰ: 'ხ'
}

/** English meanings of the recorded words the page shows. */
export const MEANING = {
  ატამი: 'peach', დათვი: 'bear', რძე: 'milk', ელვა: 'lightning', ია: 'violet', საზამთრო: 'watermelon', ვაშლი: 'apple', მზე: 'sun', ნაყინი: 'ice cream',
  ლიმონი: 'lemon', ჩაი: 'tea', ხაჭაპური: 'khachapuri, cheese bread', თოვლი: 'snow', ოქრო: 'gold', შაქარი: 'sugar', ბადრიჯანი: 'eggplant', გოგრა: 'pumpkin',
  ქვა: 'stone', კატა: 'cat', ცომი: 'dough', წყალი: 'water', ტყე: 'forest', ულვაში: 'moustache', ფოთოლი: 'leaf', პური: 'bread', ღვინო: 'wine', ძაღლი: 'dog',
  ზღარბი: 'hedgehog', ყავა: 'coffee', ჭიქა: 'drinking glass', ჟირაფი: 'giraffe', ჯინსი: 'jeans', ჰაერი: 'air',
  // reading rounds
  და: 'and; also “sister”', არა: 'no', დედა: 'mother', ის: 'he, she, it; that', არის: 'is', სად: 'where', მამა: 'father', სამი: 'three', დიდი: 'big', ვინ: 'who',
  მინდა: 'I want', სახლი: 'house', ხვალ: 'tomorrow', ორი: 'two', რადიო: 'radio', ბავშვი: 'child', მადლობა: 'thank you', ქალი: 'woman', კარგი: 'good', კაცი: 'man',
  კინო: 'movie', ცივი: 'cold', წიგნი: 'book', მეტრო: 'metro', კაფე: 'café', ფული: 'money', საქართველო: 'Georgia', დღე: 'day', ძმა: 'brother', ყველი: 'cheese',
  გამარჯობა: 'hello'
}
export const READING = Object.keys(MEANING).slice(Object.keys(MEANING).indexOf('და'))
