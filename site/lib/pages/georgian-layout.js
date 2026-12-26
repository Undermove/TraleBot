// The layout of the Georgian Keyboard extension (repository georgian-keyboard, ext/layout.js). Change both together.
// The layout and the letters. No DOM here: the content script, the typing page and the tests share it.
;(function (root) {
  // The common Georgian QWERTY layout: seven letters sit on Shift.
  var KEYS = {
    q: 'ქ', w: 'წ', e: 'ე', r: 'რ', t: 'ტ', y: 'ყ', u: 'უ', i: 'ი', o: 'ო', p: 'პ',
    a: 'ა', s: 'ს', d: 'დ', f: 'ფ', g: 'გ', h: 'ჰ', j: 'ჯ', k: 'კ', l: 'ლ',
    z: 'ზ', x: 'ხ', c: 'ც', v: 'ვ', b: 'ბ', n: 'ნ', m: 'მ',
    W: 'ჭ', R: 'ღ', T: 'თ', S: 'შ', J: 'ჟ', Z: 'ძ', C: 'ჩ'
  }
  // Two-key spellings for people who think in Latin: s+h is შ. Only pairs that Georgian words do not need as two
  // letters; "ts" and "dz" are left alone, because ტს and დზ do occur (კონცერტს, ფონდზე).
  // A capital H always gives ჰ and never joins.
  var PAIRS = {
    // The second line is for a sentence that starts with a capital: in "Shen" Shift+S has already given შ.
    h: { ს: 'შ', ც: 'ჩ', გ: 'ღ', კ: 'ხ', ზ: 'ჟ', ტ: 'თ', პ: 'ფ',
      შ: 'შ', ჩ: 'ჩ', თ: 'თ', ძ: 'ჟ' },
    "'": { ჩ: 'ჭ', ც: 'წ', ქ: 'ყ', კ: 'კ', ტ: 'ტ', პ: 'პ' }
  }
  var L = {
    ა: ['a', 'a in “father”', 'ატამი', 'peach'], ბ: ['b', 'b in “bed”', 'ბადრიჯანი', 'eggplant'], გ: ['g', 'g in “gate”', 'გოგრა', 'pumpkin'],
    დ: ['d', 'd in “do”', 'დათვი', 'bear'], ე: ['e', 'e in “let”', 'ელვა', 'lightning'], ვ: ['v', 'v in “van”', 'ვაშლი', 'apple'], ზ: ['z', 'z in “zoo”', 'ზღარბი', 'hedgehog'],
    თ: ['t', 't in “table”, with a puff of air', 'თოვლი', 'snow'], ი: ['i', 'ee in “feet”', 'ია', 'violet'], კ: ['k’', 'k in “sky”, but sharper', 'კატა', 'cat'],
    ლ: ['l', 'l in “leaf”', 'ლიმონი', 'lemon'], მ: ['m', 'm in “much”', 'მზე', 'sun'], ნ: ['n', 'n in “not”', 'ნაყინი', 'ice cream'], ო: ['o', 'o in “story”', 'ოქრო', 'gold'],
    პ: ['p’', 'p in “spy”, but sharper', 'პური', 'bread'], ჟ: ['zh', 's in “pleasure”', 'ჟირაფი', 'giraffe'], რ: ['r', 'r in Spanish “río”', 'რძე', 'milk'], ს: ['s', 's in “sun”', 'საზამთრო', 'watermelon'],
    ტ: ['t’', 't in “sty”, but sharper', 'ტყე', 'forest'], უ: ['u', 'u in “rule”', 'ულვაში', 'moustache'], ფ: ['p', 'p in “pan”, with a puff of air', 'ფოთოლი', 'leaf'],
    ქ: ['k', 'c in “can”, with a puff of air', 'ქვა', 'stone'], ღ: ['gh', 'a soft g deep in the throat', 'ღვინო', 'wine'], ყ: ['q’', 'a sharp k deep in the throat', 'ყავა', 'coffee'],
    შ: ['sh', 'sh in “shoe”', 'შაქარი', 'sugar'], ჩ: ['ch', 'ch in “choose”', 'ჩაი', 'tea'], ც: ['ts', 'ts in “cats”', 'ცომი', 'dough'], ძ: ['dz', 'ds in “pads”', 'ძაღლი', 'dog'],
    წ: ['ts’', 'ts in “cats”, but sharper', 'წყალი', 'water'], ჭ: ['ch’', 'ch in “choose”, but sharper', 'ჭიქა', 'drinking glass'], ხ: ['kh', 'ch in Scottish “loch”', 'ხაჭაპური', 'cheese bread'],
    ჯ: ['j', 'dge in “hedge”', 'ჯინსი', 'jeans'], ჰ: ['h', 'h in “head”', 'ჰაერი', 'air']
  }
  var ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']

  function latin(s) { return s.split('').map(function (c) { return L[c] ? L[c][0] : c }).join('') }

  /** The ways to type a letter: ['S', 'sh']. */
  function waysTo(letter) {
    var ways = Object.keys(KEYS).filter(function (k) { return KEYS[k] === letter }).map(function (k) { return k === k.toLowerCase() ? k : 'Shift+' + k })
    Object.keys(PAIRS).forEach(function (second) {
      Object.keys(PAIRS[second]).forEach(function (first) {
        if (PAIRS[second][first] !== letter || first === letter) return
        var way = first === 'ჩ' ? 'ch' : waysTo(first)[0]
        if (way.indexOf('Shift') < 0) ways.push(way + second)
      })
    })
    return ways
  }

  /**
   * What a key does. `prev` is the letter this keyboard typed just before the caret, or ''.
   * Returns null (not ours), { insert } or { back: 1, insert }: remove the previous letter first.
   */
  function press(key, prev) {
    var pair = PAIRS[key] && prev && PAIRS[key][prev]
    if (pair) return { back: 1, insert: pair }
    var c = KEYS[key] || KEYS[key.toLowerCase()]
    return c ? { insert: c } : null
  }

  /** The Latin key of an event, whatever layout the system has on: 'a', 'S', "'". Caps Lock does not count as Shift. */
  function keyOf(e) {
    if (!e.key || e.key.length !== 1) return ''
    var c = e.key.toLowerCase()
    if (c === "'" || c === '’') return "'"
    if (!(c >= 'a' && c <= 'z')) {
      // a Cyrillic or Greek layout: take the letter printed on the key
      if (/[^\u0000-\u024f]/.test(c) && /^Key[A-Z]$/.test(e.code || '')) c = e.code.slice(3).toLowerCase()
      else return ''
    }
    var caps = e.getModifierState && e.getModifierState('CapsLock')
    return e.shiftKey || (!caps && e.key === c.toUpperCase()) ? c.toUpperCase() : c
  }

  root.GeoLayout = { KEYS: KEYS, PAIRS: PAIRS, LETTERS: L, ROWS: ROWS, press: press, keyOf: keyOf, waysTo: waysTo, latin: latin }
})(globalThis)
