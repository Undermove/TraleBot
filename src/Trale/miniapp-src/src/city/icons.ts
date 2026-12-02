// Картинки модуля «Город»: тот же стиль, что у «Моего дня» (myday/icons.ts) — контур чернилами + заливка эмалью
// (классы f-* — в myday.css и city.css). Места, транспорт, стрелки, еда с рынка. Эмодзи нет.
const S = 'fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"'
const svg = (body: string) => `<svg viewBox="0 0 64 64" ${S} aria-hidden="true">${body}</svg>`

export const CITY_ICON: Record<string, string> = {
  // кафе: полосатый навес, витрина, чашка на вывеске
  cafe: svg(`<path class="f-ruby" d="M8 22l5-12h38l5 12z"/><path d="M18 10l-3 12M32 10v12M46 10l3 12"/><path class="f-paper" d="M11 22h42v32H11z"/>
    <path class="f-glass" d="M16 28h14v14H16z"/><path class="f-coffee" d="M37 36h10v7a5 5 0 0 1-10 0z"/><path d="M47 38h2a2.5 2.5 0 0 1 0 5h-2"/><path d="M6 54h52"/>`),
  // аптека: зелёный крест на табличке
  pharmacy: svg(`<rect class="f-paper" x="10" y="10" width="44" height="44" rx="10"/><path class="f-leaf" d="M27 18h10v9h9v10h-9v9H27v-9h-9V27h9z"/>`),
  bank: svg(`<path class="f-navyw" d="M8 24L32 10l24 14z"/><path d="M8 24h48"/><path class="f-paper" d="M12 24h40v26H12z"/><path d="M19 30v14M27 30v14M37 30v14M45 30v14"/><path class="f-navy" d="M8 50h48v5H8z"/><circle class="f-gold" cx="32" cy="19" r="4"/>`),
  // гостиница: кровать
  hotel: svg(`<path d="M8 46V18"/><path class="f-navyw" d="M8 34h48v12H8z"/><path d="M56 46v8M8 46v8"/><rect class="f-paper" x="12" y="26" width="14" height="8" rx="3"/><path class="f-ruby" d="M26 34V28q0-3 3-3h21q6 0 6 6v3z"/>`),
  museum: svg(`<path class="f-gold" d="M6 22L32 8l26 14z"/><path class="f-paper" d="M10 22h44v28H10z"/><path d="M17 27v18M27 27v18M37 27v18M47 27v18"/><path class="f-ink" d="M6 50h52v5H6z"/>`),
  // вокзал: поезд спереди
  station: svg(`<rect class="f-navy" x="14" y="8" width="36" height="40" rx="9"/><rect class="f-glass" x="19" y="14" width="26" height="14" rx="3"/><circle class="f-gold" cx="23" cy="38" r="3.5"/><circle class="f-gold" cx="41" cy="38" r="3.5"/><path d="M20 48l-6 9M44 48l6 9M17 55h30"/>`),
  park: svg(`<path d="M32 58V38"/><circle class="f-leaf" cx="32" cy="24" r="16"/><circle class="f-leafw ns" cx="26" cy="20" r="5"/><path d="M20 58h24"/>`),
  bazaar: svg(`<path class="f-ruby" d="M8 22l6-12h36l6 12z"/><path d="M20 10l-3 12M32 10v12M44 10l3 12"/><path class="f-paper" d="M12 22h40v32H12z"/><circle class="f-amber" cx="22" cy="40" r="6"/><circle class="f-leaf" cx="34" cy="42" r="6"/><circle class="f-ruby" cx="45" cy="40" r="5"/><path d="M12 48h40"/>`),
  // площадь: колонна с фонтаном внизу
  square: svg(`<ellipse class="f-navyw" cx="32" cy="48" rx="24" ry="8"/><path class="f-paper" d="M26 48V20h12v28"/><path class="f-gold" d="M24 20h16l-8-10z"/><circle class="f-glass" cx="32" cy="30" r="4"/>`),
  center: svg(`<path class="f-paper" d="M10 54V26h12v28"/><path class="f-navyw" d="M24 54V12h16v42"/><path class="f-paper" d="M42 54V30h12v24"/><path d="M28 20h8M28 28h8M28 36h8M14 34h4M14 42h4M46 38h4M46 46h4M6 54h52"/><circle class="f-gold" cx="32" cy="8" r="3"/>`),
  // остановка: столб с табличкой и навес
  busstop: svg(`<path d="M18 58V10"/><rect class="f-gold" x="8" y="8" width="20" height="14" rx="4"/><path d="M13 15h10" stroke-width="3"/><path class="f-navyw" d="M30 24h26v4H30z"/><path d="M33 28v28M53 28v28M30 46h26"/>`),
  // улица: дорога в перспективе и фонарь
  street: svg(`<path class="f-road" d="M24 58L30 10h4l6 48z"/><path d="M32 16v6M32 30v8M32 46v10" stroke="#fff" stroke-width="2.4"/><path d="M50 58V18q0-6-6-6h-2"/><circle class="f-gold" cx="41" cy="16" r="4"/><path d="M8 58h48"/>`),
  // транспорт
  taxi: svg(`<path class="f-gold" d="M8 44V34l6-12q2-4 6-4h24q4 0 6 4l6 12v10z"/><rect class="f-ink" x="24" y="10" width="16" height="7" rx="2"/><path class="f-glass" d="M16 32l4-9h24l4 9z"/>
    <circle class="f-ink" cx="18" cy="46" r="5"/><circle class="f-ink" cx="46" cy="46" r="5"/><path d="M8 38h6M50 38h6"/>`),
  bus: svg(`<path class="f-gold" d="M5 46V20q0-8 8-8h32q10 0 12 10l2 10v14z"/><path class="f-glass" d="M11 18h12v11H11zM27 18h12v11H27z"/><path class="f-glass" d="M43 18h6q5 0 7 9v2H43z"/><circle class="f-ink" cx="17" cy="48" r="5"/><circle class="f-ink" cx="47" cy="48" r="5"/>`),
  metro: svg(`<circle class="f-ruby" cx="32" cy="28" r="20"/><path d="M20 38V18l12 14 12-14v20" stroke="#fff" stroke-width="4"/><path d="M22 52l-4 6M42 52l4 6M18 52h28"/>`),
  feet: svg(`<path class="f-ink" d="M20 30c-6 0-8-8-6-14s7-8 9-3 2 17-3 17z"/><circle class="f-ink" cx="21" cy="37" r="4"/><path class="f-ink" d="M44 46c-6 0-8-8-6-14s7-8 9-3 2 17-3 17z"/><circle class="f-ink" cx="45" cy="53" r="4"/>`),
  // где: здесь, там, близко, далеко
  here: svg(`<path class="f-ruby" d="M32 44S16 30 16 20a16 16 0 0 1 32 0c0 10-16 24-16 24z"/><circle class="f-paper" cx="32" cy="20" r="6"/><ellipse cx="32" cy="54" rx="16" ry="4"/>`),
  there: svg(`<path d="M6 54h52"/><path class="f-ruby" d="M48 34s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle class="f-paper" cx="48" cy="23" r="2.6"/><path d="M8 44l30-12" stroke-dasharray="3 5"/><circle class="f-gold" cx="10" cy="46" r="4"/>`),
  near: svg(`<path d="M6 54h52"/><circle class="f-gold" cx="24" cy="40" r="8"/><path class="f-ruby" d="M40 40s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><path d="M26 22l4 4M38 22l-4 4"/>`),
  far: svg(`<path d="M6 54h52"/><circle class="f-gold" cx="12" cy="44" r="6"/><path class="f-ruby" d="M52 30s-5-4-5-8a5 5 0 0 1 10 0c0 4-5 8-5 8z"/><path d="M20 44h24M38 38l6 6-6 6"/>`),
  // стрелки водителю
  left: svg(`<path d="M40 54V30q0-6-6-6H16" stroke-width="5"/><path d="M24 14L14 24l10 10" stroke-width="5"/>`),
  right: svg(`<path d="M24 54V30q0-6 6-6h18" stroke-width="5"/><path d="M40 14l10 10-10 10" stroke-width="5"/>`),
  straight: svg(`<path d="M32 56V12" stroke-width="5"/><path d="M20 24l12-12 12 12" stroke-width="5"/>`),
  stop: svg(`<path class="f-ruby" d="M22 6h20l14 14v20L42 54H22L8 40V20z"/><path d="M20 30h24" stroke="#fff" stroke-width="6"/>`),
  arrowR: svg(`<path d="M8 32h44M40 20l12 12-12 12" stroke-width="4"/>`),
  // города межгорода: Тбилиси — крепость на холме, Батуми — море и башня, Кутаиси — купол на горе
  tbilisi: svg(`<path class="f-leafw" d="M4 56q14-26 28-26t28 26z"/><path class="f-paper" d="M22 36V22h6v-6h8v6h6v14"/><path d="M26 22h12M30 28h4"/><path class="f-ruby" d="M28 16l4-6 4 6z"/>`),
  batumi: svg(`<path class="f-navyw" d="M4 46q7-4 14 0t14 0 14 0 14 0v12H4z"/><path class="f-paper" d="M36 44V12l6-4 6 4v32"/><path d="M42 16v24"/><circle class="f-gold" cx="16" cy="18" r="6"/>`),
  kutaisi: svg(`<path class="f-leaf" d="M4 56l18-24 10 10 10-14 18 28z"/><path class="f-paper" d="M24 40v-8a8 8 0 0 1 16 0v8z"/><path class="f-gold" d="M30 24h4v-6h-4z"/>`),
  // кафе и рынок
  khinkali: svg(`<path class="f-dough" d="M12 46q0-22 20-30q20 8 20 30q-10 8-20 8t-20-8z"/><path d="M32 16q-2-6 0-9q2 3 0 9M22 22q4 8 4 22M42 22q-4 8-4 22M32 16v30"/><ellipse class="f-paper" cx="32" cy="56" rx="22" ry="4"/>`),
  beer: svg(`<path class="f-amber" d="M14 18h28v36q0 4-4 4H18q-4 0-4-4z"/><path class="f-paper" d="M12 18q0-8 8-8 2-4 8-4t8 4q8 0 8 8z"/><path d="M42 26h6q4 0 4 4v12q0 4-4 4h-6M22 28v20M32 28v20"/>`),
  menu: svg(`<rect class="f-ruby" x="12" y="8" width="40" height="48" rx="5"/><rect class="f-paper" x="18" y="14" width="28" height="36" rx="2"/><path d="M23 22h18M23 29h18M23 36h12"/>`),
  bill: svg(`<path class="f-paper" d="M16 6h32v52l-5-4-5 4-6-4-6 4-5-4-5 4z"/><path d="M22 16h20M22 24h20M22 32h12"/><circle class="f-gold" cx="40" cy="42" r="6"/>`),
  bread: svg(`<path class="f-dough" d="M8 40q0-20 24-24t24 18q0 10-24 14T8 40z"/><path d="M20 26l4 8M30 22l4 10M40 22l3 10"/>`),
  cheese: svg(`<path class="f-cheese" d="M6 44l40-24 12 12v14H6z"/><path d="M6 44h52"/><circle class="f-paper" cx="20" cy="38" r="3"/><circle class="f-paper" cx="40" cy="36" r="4"/><circle class="f-paper" cx="32" cy="42" r="2"/>`),
  milk: svg(`<path class="f-paper" d="M20 22l4-10h16l4 10v32q0 4-4 4H24q-4 0-4-4z"/><path class="f-navy" d="M20 32h24v12H20z"/><path d="M24 12V6h16v6"/>`),
  coin: svg(`<circle class="f-gold" cx="32" cy="32" r="22"/><path d="M26 22v20q0 6 6 6h8M34 20v18M30 26v12"/>`),
  phone: svg(`<rect class="f-navy" x="18" y="6" width="28" height="52" rx="6"/><rect class="f-glass" x="22" y="12" width="20" height="36" rx="2"/><circle cx="32" cy="53" r="2"/><path d="M50 14q4 4 0 8M54 10q8 8 0 16" stroke-width="2.2"/>`),
  // спасибо: улыбка; дорого — стопка монет; дёшево — одна монетка; вкусно — тарелка со звёздочкой
  thanks: svg(`<circle class="f-gold" cx="32" cy="32" r="22"/><circle class="f-ink ns" cx="24" cy="27" r="2.6"/><circle class="f-ink ns" cx="40" cy="27" r="2.6"/><path d="M22 37q10 10 20 0"/>`),
  pricey: svg(`<ellipse class="f-gold" cx="32" cy="52" rx="16" ry="5"/><path class="f-gold" d="M16 52v-8h32v8"/><ellipse class="f-gold" cx="32" cy="44" rx="16" ry="5"/><path class="f-gold" d="M16 44v-8h32v8"/><ellipse class="f-gold" cx="32" cy="36" rx="16" ry="5"/><path class="f-gold" d="M16 36v-8h32v8"/><ellipse class="f-gold" cx="32" cy="28" rx="16" ry="5"/><path d="M48 12l6-6M48 6h6v6" stroke-width="3"/>`),
  cheap: svg(`<ellipse class="f-gold" cx="32" cy="50" rx="16" ry="5"/><path class="f-gold" d="M16 50v-6h32v6"/><ellipse class="f-gold" cx="32" cy="44" rx="16" ry="5"/><path d="M48 14l6 6M48 20h6v-6" stroke-width="3"/>`),
  tasty: svg(`<ellipse class="f-paper" cx="32" cy="46" rx="24" ry="8"/><path class="f-dough" d="M16 44q16-18 32 0z"/><path class="f-gold" d="M32 6l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>`),
}
