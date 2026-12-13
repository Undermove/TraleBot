// Еда «Кафе и рынка» объёмом, как еда Бомборы (components/TreatIcon.tsx): мягкий свет сверху-слева,
// градиенты, блики, тёплая тень под предметом, тонкий тёмный контур в цвет предмета. Эмодзи нет.
// Свои заливки и обводки у каждой фигуры — классы f-* и общий контур чернилами здесь не нужны.
// id градиентов с префиксом fa-<имя>-: одинаковые картинки на экране ссылаются на одинаковые определения.

export const art = (name: string, defs: string, body: string) =>
  `<svg viewBox="0 0 64 64" fill="none" stroke="none" aria-hidden="true" data-art="${name}"><defs>${defs}</defs>${body}</svg>`

export const lin = (id: string, stops: [number, string][], x2 = 0, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`
export const rad = (id: string, stops: [number, string][], cx = 0.38, cy = 0.3, r = 0.85) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`
export const shadow = (cx = 32, cy = 58, rx = 22) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3.5" fill="#3A2412" opacity=".22"/>`
const PLATE = 'fa-plate'
const plateDef = rad(PLATE, [[0, '#FFFFFF'], [0.75, '#F3EDE0'], [1, '#C9BDA6']], 0.5, 0.42, 0.6)

export const FOOD_ART: Record<string, string> = {
  // хачапури по-аджарски: лодочка с румяными бортами, сыр, желток и кусочек масла
  khach: art('khach',
    lin('fa-kh-crust', [[0, '#E9A55A'], [0.55, '#C47A30'], [1, '#7A4517']]) +
    rad('fa-kh-cheese', [[0, '#FFF1B8'], [0.6, '#F6C84A'], [1, '#C98A1C']], 0.45, 0.35, 0.8) +
    rad('fa-kh-yolk', [[0, '#FFD27A'], [0.55, '#F58A12'], [1, '#C25A05']], 0.35, 0.3, 0.8) + plateDef,
    shadow(32, 57, 26) +
    `<ellipse cx="32" cy="46" rx="29" ry="9" fill="url(#${PLATE})" stroke="#A8987C" stroke-width="1"/>` +
    `<path d="M3 38 C10 22 22 20 32 20 C42 20 54 22 61 38 C52 48 42 50 32 50 C22 50 12 48 3 38 Z" fill="url(#fa-kh-crust)" stroke="#6A3A12" stroke-width="1.2"/>` +
    `<path d="M3 38 C0 36 0 33 4 33 M61 38 C64 36 64 33 60 33" stroke="#6A3A12" stroke-width="1.2" fill="url(#fa-kh-crust)"/>` +
    `<path d="M11 37 C17 29 25 27 32 27 C39 27 47 29 53 37 C46 43 39 44 32 44 C25 44 18 43 11 37 Z" fill="url(#fa-kh-cheese)" stroke="#A66B14" stroke-width=".8"/>` +
    `<path d="M15 36 q4 -3 7 -1 M41 33 q4 0 6 3 M22 41 q3 1 6 0" stroke="#E0A02A" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>` +
    `<ellipse cx="32" cy="35.5" rx="6" ry="4.6" fill="url(#fa-kh-yolk)" stroke="#A54A06" stroke-width=".8"/>` +
    `<ellipse cx="30" cy="34" rx="1.8" ry="1.1" fill="#FFF3D6" opacity=".9"/>` +
    `<rect x="40" y="30" width="6" height="4.5" rx="1.2" fill="#FFF6D8" stroke="#D9B865" stroke-width=".7" transform="rotate(-12 43 32)"/>` +
    `<path d="M10 31 C16 25 24 23 30 23" stroke="#FFD9A0" stroke-width="2" stroke-linecap="round" opacity=".7"/>` +
    `<path d="M6 40 C14 46 24 47.5 32 47.5" stroke="#5A2E0C" stroke-width="1" opacity=".35"/>`),

  // хинкали: защипы складками к «хвостику», тесто светится
  khinkali: art('khinkali',
    rad('fa-hk-dough', [[0, '#FFFBF0'], [0.6, '#F1E1C0'], [1, '#C9AE7E']], 0.4, 0.3, 0.85) + plateDef,
    shadow(32, 58, 22) +
    `<ellipse cx="32" cy="52" rx="26" ry="7" fill="url(#${PLATE})" stroke="#A8987C" stroke-width="1"/>` +
    `<path d="M12 46 C10 34 18 22 29 16 L32 9 L35 16 C46 22 54 34 52 46 C46 53 18 53 12 46 Z" fill="url(#fa-hk-dough)" stroke="#9C8358" stroke-width="1.1"/>` +
    `<path d="M29.5 10 C29 6 31 4 32 3 C33 4 35 6 34.5 10 Z" fill="url(#fa-hk-dough)" stroke="#9C8358" stroke-width="1"/>` +
    [[-15, 46], [-9, 48.5], [-3, 50], [3, 50], [9, 48.5], [15, 46]].map(([dx, y]) =>
      `<path d="M32 15 C${32 + dx * 0.45} 26 ${32 + dx * 0.9} 36 ${32 + dx} ${y}" stroke="#B59A68" stroke-width="1.1" stroke-linecap="round" opacity=".75"/>`).join('') +
    `<path d="M18 38 C18 30 22 24 27 20" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>` +
    `<circle cx="22" cy="30" r="1" fill="#FFFFFF" opacity=".8"/>`),

  // сыр: клин сулугуни/имерули с корочкой, дырочки с тенью
  cheese: art('cheese',
    lin('fa-ch-top', [[0, '#FFF6CF'], [1, '#F7D772']]) +
    lin('fa-ch-side', [[0, '#F5C94A'], [1, '#C98F1E']]) +
    lin('fa-ch-board', [[0, '#C98B52'], [1, '#7A4A22']]),
    shadow(32, 58, 26) +
    `<path d="M4 50 h56 l-2 6 H6 Z" fill="url(#fa-ch-board)" stroke="#55301A" stroke-width="1"/>` +
    `<path d="M4 50 h56" stroke="#E7B27C" stroke-width="1.2"/>` +
    `<path d="M8 36 L44 18 L58 30 L22 44 Z" fill="url(#fa-ch-top)" stroke="#B98A1A" stroke-width="1.1"/>` +
    `<path d="M8 36 L22 44 V50 L8 43 Z" fill="#E6AE2E" stroke="#B98A1A" stroke-width="1.1"/>` +
    `<path d="M22 44 L58 30 V38 L22 50 Z" fill="url(#fa-ch-side)" stroke="#B98A1A" stroke-width="1.1"/>` +
    [[34, 41, 3.2], [47, 36.5, 2.4], [27, 46, 1.8]].map(([x, y, r]) =>
      `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.8}" fill="#B97E12"/><ellipse cx="${x + 0.6}" cy="${y + 0.5}" rx="${r * 0.7}" ry="${r * 0.5}" fill="#8E5D0A"/>`).join('') +
    [[30, 31, 2.6], [43, 26, 2], [21, 36, 1.6]].map(([x, y, r]) =>
      `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.55}" fill="#E4B53A"/><path d="M${x - r * 0.7} ${y + 0.4} q${r * 0.7} ${r * 0.5} ${r * 1.4} 0" stroke="#FFF6CF" stroke-width=".8"/>`).join('') +
    `<path d="M13 35.5 L41 21.5" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>`),

  // хлеб: шоти — грузинская лодочка-лепёшка с подпалинами
  bread: art('bread',
    lin('fa-br-crust', [[0, '#EFB66B'], [0.5, '#CF8636'], [1, '#86491A']]) +
    rad('fa-br-burn', [[0, '#7A3E10'], [1, 'rgba(122,62,16,0)']], 0.5, 0.5, 0.5),
    shadow(32, 56, 27) +
    `<path d="M3 40 C6 30 14 24 32 22 C50 24 58 30 61 40 C58 47 48 50 32 50 C16 50 6 47 3 40 Z" fill="url(#fa-br-crust)" stroke="#6A3A12" stroke-width="1.2"/>` +
    `<path d="M2 40 C0 38 1 35 5 36 M62 40 C64 38 63 35 59 36" stroke="#6A3A12" stroke-width="1.2" fill="#C98034"/>` +
    `<path d="M10 38 C18 33 46 33 54 38" stroke="#7A4214" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>` +
    `<path d="M11 37 C19 32.5 45 32.5 53 37" stroke="#FFE2AE" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>` +
    `<ellipse cx="22" cy="44" rx="6" ry="2.4" fill="url(#fa-br-burn)" opacity=".55"/><ellipse cx="44" cy="30" rx="5" ry="2" fill="url(#fa-br-burn)" opacity=".5"/>` +
    `<path d="M14 30 C20 26 28 24.5 34 24.5" stroke="#FFF0CC" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>` +
    [[18, 27], [30, 26], [41, 28]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".8" fill="#FFF3D6" opacity=".9"/>`).join('')),

  // кофе: чашка с блюдцем, крема с узором, пар
  coffee: art('coffee',
    lin('fa-cf-cup', [[0, '#FFFFFF'], [0.6, '#F1EADC'], [1, '#C9BCA2']], 1, 0) +
    rad('fa-cf-crema', [[0, '#E2A86A'], [0.55, '#A2622C'], [1, '#5A2E12']], 0.45, 0.4, 0.7) + plateDef,
    shadow(32, 58, 24) +
    `<ellipse cx="32" cy="52" rx="26" ry="6.5" fill="url(#${PLATE})" stroke="#A8987C" stroke-width="1"/>` +
    `<ellipse cx="32" cy="51" rx="12" ry="2.8" fill="#D8CDB8"/>` +
    `<path d="M47 30 C56 29 57 41 46 42" stroke="#B8AA90" stroke-width="4" stroke-linecap="round"/><path d="M47 30 C56 29 57 41 46 42" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>` +
    `<path d="M14 26 H50 C50 42 44 51 32 51 C20 51 14 42 14 26 Z" fill="url(#fa-cf-cup)" stroke="#9D8F76" stroke-width="1.1"/>` +
    `<ellipse cx="32" cy="26" rx="18" ry="4.6" fill="#F7F2E8" stroke="#9D8F76" stroke-width="1.1"/>` +
    `<ellipse cx="32" cy="26.4" rx="15.5" ry="3.5" fill="url(#fa-cf-crema)"/>` +
    `<path d="M26 26.5 q6 -3 12 0 q-6 2.4 -12 0 Z" fill="#F3D7B0" opacity=".85"/>` +
    `<path d="M18 31 C18 40 21 46 26 49" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity=".9"/>` +
    `<path d="M26 18 C23 14 29 11 26 6 M34 18 C31 13 37 10 34 4" stroke="#B9AD95" stroke-width="1.8" stroke-linecap="round" opacity=".6"/>`),

  // чай: стеклянный стакан в армуде-изгибе, янтарный чай, долька лимона
  tea: art('tea',
    lin('fa-te-tea', [[0, '#F2A23C'], [0.6, '#C2561A'], [1, '#7D2A0A']]) +
    lin('fa-te-glass', [[0, 'rgba(255,255,255,.75)'], [0.5, 'rgba(255,255,255,.15)'], [1, 'rgba(255,255,255,.6)']], 1, 0) + plateDef,
    shadow(32, 58, 22) +
    `<ellipse cx="32" cy="53" rx="22" ry="5.5" fill="url(#${PLATE})" stroke="#A8987C" stroke-width="1"/>` +
    `<path d="M20 12 H44 C44 20 39 24 39 32 C39 40 44 44 43 50 H21 C20 44 25 40 25 32 C25 24 20 20 20 12 Z" fill="#EAF2F4" opacity=".55" stroke="#8FA3A8" stroke-width="1.1"/>` +
    `<path d="M22.5 19 H41.5 C40.5 24 37.5 27 37.5 32 C37.5 40 42 43.5 41.5 48.5 H22.5 C22 43.5 26.5 40 26.5 32 C26.5 27 23.5 24 22.5 19 Z" fill="url(#fa-te-tea)"/>` +
    `<ellipse cx="32" cy="19" rx="9.5" ry="1.6" fill="#F7B865" opacity=".9"/>` +
    `<path d="M20 12 H44 C44 20 39 24 39 32 C39 40 44 44 43 50 H21 C20 44 25 40 25 32 C25 24 20 20 20 12 Z" fill="url(#fa-te-glass)"/>` +
    `<ellipse cx="32" cy="12" rx="12" ry="2" fill="none" stroke="#8FA3A8" stroke-width="1"/>` +
    `<path d="M40 9 a8 8 0 0 1 10 6 L44 15 Z" fill="#F7D84A" stroke="#B9961A" stroke-width="1"/><path d="M41.5 11 L45 14.5 M44.5 9.6 L46 14" stroke="#FFF6B8" stroke-width=".9"/>` +
    `<path d="M24 22 C27 28 27 34 24.5 42" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" opacity=".85"/>`),

  // вода: бутылка с бликами и каплями
  water: art('water',
    lin('fa-wa-bottle', [[0, '#BFE3F2'], [0.45, '#E9F7FC'], [1, '#7FB6CC']], 1, 0) +
    lin('fa-wa-water', [[0, '#7CC4E4'], [1, '#2F7EA8']]),
    shadow(32, 59, 14) +
    `<path d="M27 4 H37 V10 C37 14 44 16 44 24 V54 C44 57 42 59 39 59 H25 C22 59 20 57 20 54 V24 C20 16 27 14 27 10 Z" fill="url(#fa-wa-bottle)" stroke="#5B8CA0" stroke-width="1.1" opacity=".95"/>` +
    `<path d="M21 30 H43 V54 C43 56.5 41.5 58 39 58 H25 C22.5 58 21 56.5 21 54 Z" fill="url(#fa-wa-water)" opacity=".75"/>` +
    `<path d="M21 30 C26 28 30 32 35 30 C39 28.5 41 29.5 43 30" stroke="#E9F7FC" stroke-width="1.2" opacity=".9"/>` +
    `<rect x="26" y="2" width="12" height="6" rx="1.6" fill="#1B5FB0" stroke="#0E3A70" stroke-width="1"/><path d="M28 3 v4 M31 3 v4 M34 3 v4" stroke="#5E93D4" stroke-width=".8"/>` +
    `<rect x="20" y="36" width="24" height="10" fill="#FBF6EC" opacity=".85"/><path d="M24 41 h16" stroke="#1B5FB0" stroke-width="1.6" stroke-linecap="round"/>` +
    `<path d="M24.5 20 C23 26 23 44 24 52" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity=".85"/>` +
    `<path d="M50 30 c-2 3 -2 5 0 5 s2 -2 0 -5 Z M53 41 c-1.4 2 -1.4 3.4 0 3.4 s1.4 -1.4 0 -3.4 Z" fill="#7CC4E4" stroke="#3B85AA" stroke-width=".7"/>`),

  // вино: бокал саперави на просвет и гроздь
  wine: art('wine',
    rad('fa-wn-wine', [[0, '#D2466E'], [0.6, '#8A1838'], [1, '#4A0A1F']], 0.35, 0.25, 0.9) +
    rad('fa-wn-grape', [[0, '#9C5AB0'], [0.6, '#5E2370'], [1, '#2E0B3A']], 0.35, 0.3, 0.8),
    shadow(28, 59, 20) +
    `<path d="M14 6 H42 C42 22 36 31 28 31 C20 31 14 22 14 6 Z" fill="#F4F8F8" opacity=".55" stroke="#8D9A9C" stroke-width="1.1"/>` +
    `<path d="M15.5 14 H40.5 C39.5 24 34.5 29.5 28 29.5 C21.5 29.5 16.5 24 15.5 14 Z" fill="url(#fa-wn-wine)"/>` +
    `<ellipse cx="28" cy="14" rx="12.5" ry="1.8" fill="#E06A8C" opacity=".85"/>` +
    `<path d="M28 31 V52 M18 54 Q28 50 38 54" stroke="#A9B4B6" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="28" cy="54.5" rx="10" ry="2.2" fill="#E9EEEF" stroke="#8D9A9C" stroke-width=".9"/>` +
    `<path d="M18 9 C18 17 20 23 24 27" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity=".8"/>` +
    `<path d="M50 34 C51 30 54 28 57 28" stroke="#6B4A22" stroke-width="1.6" stroke-linecap="round"/><path d="M52 31 C56 28 60 32 58 35 C55 35 53 34 52 31 Z" fill="#6FA23A" stroke="#3E6A1A" stroke-width=".8"/>` +
    [[45, 38], [51, 38], [57, 38], [48, 43.5], [54, 43.5], [51, 49]].map(([x, y]) =>
      `<circle cx="${x}" cy="${y}" r="3.4" fill="url(#fa-wn-grape)" stroke="#2A0A35" stroke-width=".6"/><circle cx="${x - 1.1}" cy="${y - 1.2}" r=".9" fill="#FFFFFF" opacity=".7"/>`).join('')),

  // пиво: кружка с пеной, пузырьки, ручка
  beer: art('beer',
    lin('fa-be-beer', [[0, '#FFD45A'], [0.6, '#F0A21E'], [1, '#B86A08']], 1, 0) +
    lin('fa-be-foam', [[0, '#FFFFFF'], [1, '#EFE6D2']]),
    shadow(30, 59, 20) +
    `<path d="M44 24 H50 C55 24 56 28 56 33 V40 C56 45 54 48 49 48 H44" stroke="#C8B48A" stroke-width="4.5" stroke-linecap="round"/><path d="M44 24 H50 C55 24 56 28 56 33 V40 C56 45 54 48 49 48 H44" stroke="#FFF7E2" stroke-width="2" stroke-linecap="round" opacity=".8"/>` +
    `<path d="M12 18 H46 V54 C46 57 44 58.5 41 58.5 H17 C14 58.5 12 57 12 54 Z" fill="url(#fa-be-beer)" stroke="#9A6510" stroke-width="1.1"/>` +
    `<path d="M20 26 V52 M29 26 V52 M38 26 V52" stroke="#FFE7A0" stroke-width="2" stroke-linecap="round" opacity=".55"/>` +
    [[17, 44], [24, 36], [33, 47], [41, 38], [35, 30]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${0.8 + (i % 3) * 0.4}" fill="#FFF6D0" opacity=".9"/>`).join('') +
    `<path d="M10 20 C8 14 13 10 18 12 C19 7 27 6 30 10 C33 6 41 7 42 12 C47 11 50 15 48 20 C45 23 40 21 38 22 C34 24 26 24 22 22 C18 21 13 24 10 20 Z" fill="url(#fa-be-foam)" stroke="#C8B48A" stroke-width="1"/>` +
    `<circle cx="22" cy="15" r="1.4" fill="#FFFFFF"/><circle cx="34" cy="13" r="1" fill="#FFFFFF"/>`),

  // фрукты: корзинка — гранат, груша, виноград
  fruit: art('fruit',
    rad('fa-fr-pom', [[0, '#F0606A'], [0.6, '#B8162E'], [1, '#6A0716']], 0.35, 0.3, 0.85) +
    rad('fa-fr-pear', [[0, '#E8F08A'], [0.6, '#B5C93A'], [1, '#6E8A16']], 0.35, 0.3, 0.85) +
    rad('fa-fr-grape', [[0, '#C9E27A'], [0.6, '#8DB43A'], [1, '#4E7414']], 0.35, 0.3, 0.8) +
    lin('fa-fr-basket', [[0, '#D79A55'], [1, '#7E4A1E']]),
    shadow(32, 59, 27) +
    `<path d="M44 14 C47 6 52 4 55 5 C54 9 51 13 44 14 Z" fill="#6FA23A" stroke="#3E6A1A" stroke-width=".8"/>` +
    `<path d="M44 34 C38 34 37 26 41 20 C42 16 44 14 45 14 C47 15 47 18 49 22 C54 28 52 35 44 34 Z" fill="url(#fa-fr-pear)" stroke="#55701A" stroke-width="1"/>` +
    `<path d="M44 14 l-1 -4" stroke="#6B4A22" stroke-width="1.4" stroke-linecap="round"/>` +
    `<circle cx="24" cy="26" r="11" fill="url(#fa-fr-pom)" stroke="#5E0612" stroke-width="1"/>` +
    `<path d="M21 15.5 l1.5 -3.5 l1.5 2.5 l1.5 -2.5 l1.5 3.5 Z" fill="#9C1026" stroke="#5E0612" stroke-width=".8"/>` +
    `<path d="M17 21 C18 18 20 17 22 16.5" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>` +
    [[31, 30], [35, 30], [33, 34], [37, 34], [35, 38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="url(#fa-fr-grape)" stroke="#3E5E10" stroke-width=".5"/>`).join('') +
    `<path d="M6 34 H58 L53 56 C52.5 58 51 59 49 59 H15 C13 59 11.5 58 11 56 Z" fill="url(#fa-fr-basket)" stroke="#4E2C12" stroke-width="1.1"/>` +
    `<path d="M8 40 H56 M9.5 46 H54.5 M11 52 H53" stroke="#5E3816" stroke-width="1" opacity=".6"/>` +
    [16, 24, 32, 40, 48].map((x) => `<path d="M${x} 35 L${x - 1 + (x - 32) * 0.06} 58" stroke="#5E3816" stroke-width="1" opacity=".5"/>`).join('') +
    `<path d="M6 34 H58" stroke="#F0C08A" stroke-width="2" stroke-linecap="round"/>`),

  // молоко: стеклянная бутылка с крышкой из фольги и синей лентой
  milk: art('milk',
    lin('fa-mk-glass', [[0, '#FFFFFF'], [0.5, '#F4F1EA'], [1, '#CFC6B4']], 1, 0),
    shadow(32, 59, 15) +
    `<path d="M25 6 H39 V12 C39 16 45 18 45 26 V54 C45 57 43 59 40 59 H24 C21 59 19 57 19 54 V26 C19 18 25 16 25 12 Z" fill="url(#fa-mk-glass)" stroke="#A39880" stroke-width="1.1"/>` +
    `<path d="M24 4 H40 V9 H24 Z" fill="#E9EEF2" stroke="#8C98A3" stroke-width="1"/><path d="M26 5.5 h12" stroke="#FFFFFF" stroke-width="1"/>` +
    `<path d="M19 34 H45 V46 H19 Z" fill="#1B5FB0" stroke="#0E3A70" stroke-width="1"/><path d="M24 40 h16" stroke="#FBF6EC" stroke-width="1.8" stroke-linecap="round"/>` +
    `<path d="M24.5 22 C23 28 23 46 24 53" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity=".95"/>` +
    `<path d="M40.5 26 C41.5 32 41.5 48 40.5 54" stroke="#BDB29C" stroke-width="1.4" stroke-linecap="round" opacity=".6"/>`),
}
