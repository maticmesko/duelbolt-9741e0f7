// Volt, the DUELBOLT mascot, as a little scene: a mood plus a prop (trophy, flame, chest ...).
// The same drawings as the email images (public/email/scene_*.png), so the game and the emails match.
// Returns trusted static SVG markup; views.tsx draws it with VoltScene. Motion lives in main.css (.vz).

export type VoltMood = "happy" | "wow" | "think" | "sad";
export type VoltProp = "" | "trophy" | "rematch" | "equals" | "flame" | "chest" | "up" | "down" | "key" | "calendar" | "vs" | "magnifier" | "plug" | "star" | "bars";

const MOUTH: Record<VoltMood, string> = {
  happy: '<path d="M47 63q6 6 12-1" fill="none" stroke="#0E1433" stroke-width="3" stroke-linecap="round"/>',
  wow: '<ellipse cx="53.5" cy="65" rx="3.6" ry="4.6" fill="#0E1433"/>',
  think: '<path d="M48 66q5.5-2.5 11 0" fill="none" stroke="#0E1433" stroke-width="3" stroke-linecap="round"/>',
  sad: '<path d="M48 67q5.5-5 11 0" fill="none" stroke="#0E1433" stroke-width="3" stroke-linecap="round"/>',
};

function volt(mood: VoltMood, x: number, y: number, rot: number, extra = "") {
  const hl: [number, number] = mood === "think" || mood === "sad" ? [1, -1] : [0, 0];
  const brow = mood === "sad" ? '<path d="M37 45l9-4M67 42l-9-3" stroke="#0E1433" stroke-width="2.6" stroke-linecap="round"/>' : "";
  return `<g transform="translate(${x} ${y}) rotate(${rot} 50 62)"><g class="vz-volt">
<ellipse cx="50" cy="119" rx="24" ry="4" fill="rgba(0,0,0,.22)"/>
<path d="M60 3C64 1 68 4 67 8L60 40H84C90 40 92 46 89 51L44 115C40 120 33 117 35 111L42 76H18C12 76 10 70 13 65L54 6Z" fill="#FFC447"/>
<path d="M54 6C56 3 59 2 61 3L34 52 25 64C22 68 18 70 14 67L13 65Z" fill="#FFDC8A"/>
<path d="M89 51 44 115C42 118 39 119 37 117L66 70 84 46C88 45 90 48 89 51Z" fill="#EBA62C"/>
<g class="vz-eyes"><ellipse cx="44" cy="54" rx="4.8" ry="6.2" fill="#0E1433"/><ellipse cx="62" cy="52" rx="4.8" ry="6.2" fill="#0E1433"/>
<circle cx="${45.6 + hl[0]}" cy="${51.8 + hl[1]}" r="1.7" fill="#fff"/><circle cx="${63.6 + hl[0]}" cy="${49.8 + hl[1]}" r="1.7" fill="#fff"/></g>
<circle cx="35.5" cy="63" r="3.8" fill="#FF8F7D"/><circle cx="70.5" cy="59.5" r="3.8" fill="#FF8F7D"/>${brow}${MOUTH[mood]}${extra}</g></g>`;
}

const SPARK = (x: number, y: number, s: number, c = "#FFC447", d = 0) =>
  `<path class="vz-spark" style="animation-delay:${d}s" transform="translate(${x} ${y}) scale(${s})" d="M0 -10l2.6 7.4 7.4 2.6-7.4 2.6L0 10l-2.6-7.4L-10 0l7.4-2.6z" fill="${c}"/>`;

const PROPS: Record<string, string> = {
  trophy: '<g transform="translate(118 40)"><path d="M10 0h44v18c0 16-10 26-22 26S10 34 10 18z" fill="#FFC447"/><path d="M10 6H0c0 14 6 20 14 22M54 6h10c0 14-6 20-14 22" fill="none" stroke="#FFC447" stroke-width="5"/><rect x="26" y="42" width="12" height="14" fill="#EBA62C"/><rect x="14" y="54" width="36" height="12" rx="4" fill="#0E1433"/><path d="M32 10l3.5 7 7.5 1-5.5 5 1.4 7.5L32 27l-6.9 3.5 1.4-7.5-5.5-5 7.5-1z" fill="#fff"/></g>' + SPARK(24, 28, 1) + SPARK(190, 26, .8, "#34D1BF", .5),
  rematch: '<g transform="translate(150 66)"><path d="M-22 0a22 22 0 1 1 6.4 15.6" fill="none" stroke="#FF7A66" stroke-width="8" stroke-linecap="round"/><path d="M-32 6l10-14 10 14z" fill="#FF7A66" transform="rotate(-10 -22 0)"/></g>' + SPARK(190, 32, .7, "#FF7A66"),
  equals: '<g transform="translate(122 52)"><rect x="0" y="8" width="56" height="12" rx="6" fill="#AC8FFF"/><rect x="0" y="28" width="56" height="12" rx="6" fill="#AC8FFF"/></g>' + SPARK(28, 30, .8, "#AC8FFF"),
  flame: '<g transform="translate(118 44)"><path d="M30 0c4 14 22 20 22 42 0 18-12 30-26 30S0 60 0 44c0-12 8-20 12-26 2 8 6 12 10 12 2-10 2-20 8-30z" fill="#FF8A3D"/><path d="M27 34c3 8 12 11 12 22 0 9-6 15-13 15s-13-6-13-14c0-7 5-11 8-15 1 4 3 6 5 6 0-5 0-9 1-14z" fill="#FFC447"/></g>',
  chest: '<g transform="translate(116 56)"><path d="M4 18c0-12 10-18 26-18s26 6 26 18z" fill="#E08A2E"/><rect x="4" y="18" width="52" height="4" fill="#B5651D"/><rect x="4" y="22" width="52" height="26" rx="5" fill="#F2A33A"/><rect x="4" y="22" width="52" height="7" fill="#C8741F"/><rect x="25" y="18" width="10" height="14" rx="3" fill="#FFE07A"/></g>' + SPARK(186, 44, .8, "#FFE07A") + SPARK(30, 30, .8),
  up: '<g transform="translate(124 30)"><path d="M28 0l28 30H40v36H16V30H0z" fill="#2BC48A"/></g>' + SPARK(26, 30, 1) + SPARK(192, 100, .7, "#FFC447", .6),
  down: '<g transform="translate(126 40)"><path d="M28 66L0 36h16V0h24v36h16z" fill="#A9B2DB"/></g>',
  key: '<g transform="translate(118 58) rotate(-20)"><circle cx="0" cy="0" r="17" fill="none" stroke="#34D1BF" stroke-width="9"/><rect x="14" y="-5" width="44" height="10" rx="5" fill="#34D1BF"/><rect x="40" y="2" width="8" height="14" rx="3" fill="#34D1BF"/><rect x="50" y="2" width="7" height="10" rx="3" fill="#34D1BF"/></g>' + SPARK(170, 30, 1.1),
  calendar: '<g transform="translate(118 40)"><rect x="0" y="6" width="62" height="58" rx="10" fill="#F4F6FF"/><rect x="0" y="6" width="62" height="18" rx="9" fill="#FF7A66"/><rect x="0" y="16" width="62" height="8" fill="#FF7A66"/><rect x="13" y="0" width="7" height="14" rx="3.5" fill="#0E1433"/><rect x="42" y="0" width="7" height="14" rx="3.5" fill="#0E1433"/><path d="M31 31l3.5 7 7.5 1-5.5 5 1.4 7.5L31 48l-6.9 3.5 1.4-7.5-5.5-5 7.5-1z" fill="#FFC447"/></g>' + SPARK(194, 34, .8),
  vs: '<g transform="translate(120 40)"><path d="M0 0h50a12 12 0 0 1 12 12v26a12 12 0 0 1-12 12H24l-12 12v-12H12A12 12 0 0 1 0 38V12A12 12 0 0 1 12 0z" fill="#FF7A66"/><text x="31" y="35" font-family="Unbounded,Arial Black,Arial" font-weight="900" font-size="22" fill="#fff" text-anchor="middle">VS</text></g>' + SPARK(26, 30, 1) + SPARK(190, 110, .7, "#FF7A66", .4),
  magnifier: '<g transform="translate(122 38)"><circle cx="24" cy="24" r="19" fill="rgba(111,168,255,.25)" stroke="#6FA8FF" stroke-width="7"/><rect x="38" y="40" width="12" height="30" rx="6" transform="rotate(-45 44 55)" fill="#6FA8FF"/><circle cx="17" cy="17" r="5" fill="#fff" opacity=".7"/></g>',
  plug: '<g transform="translate(118 50)"><rect x="0" y="10" width="30" height="26" rx="8" fill="#A9B2DB"/><rect x="6" y="0" width="5" height="12" rx="2" fill="#A9B2DB"/><rect x="19" y="0" width="5" height="12" rx="2" fill="#A9B2DB"/><path d="M15 36v8c0 8 8 10 16 10h10" fill="none" stroke="#A9B2DB" stroke-width="5" stroke-linecap="round"/><path d="M58 4l-6 14h8l-6 14" fill="none" stroke="#FFC447" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>',
  star: '<g transform="translate(120 36)"><path d="M30 0l9 19 21 3-15 14 4 21-19-10-19 10 4-21L0 22l21-3z" fill="#FFC447"/></g>' + SPARK(28, 30, .9, "#34D1BF") + SPARK(196, 100, .7, "#FFC447", .7),
  bars: '<g transform="translate(118 46)"><rect x="0" y="40" width="14" height="26" rx="4" fill="#34D1BF"/><rect x="20" y="22" width="14" height="44" rx="4" fill="#6FA8FF"/><rect x="40" y="4" width="14" height="62" rx="4" fill="#FF7A66"/></g>' + SPARK(30, 30, .9),
};

export function voltSvg(mood: VoltMood = "happy", prop: VoltProp = "", label = "") {
  const a = label ? ` role="img" aria-label="${label.replace(/[<>"&]/g, "")}"` : ' aria-hidden="true"';
  if (!prop) return `<svg class="vz-svg" viewBox="0 0 120 130"${a}>${volt(mood, 10, 2, -4)}${SPARK(104, 20, .8, "#FFC447", .3)}</svg>`;
  return `<svg class="vz-svg" viewBox="0 0 220 130"${a}>${volt(mood, 20, 2, -6)}<g class="vz-prop">${PROPS[prop] || ""}</g></svg>`;
}

/* v5f: Volt in a red beanie next to a little snowman, on snow (the December card on Home). viewBox 0 0 170 150 */
const BEANIE = '<g transform="rotate(12 62 4)"><path d="M49 6C48 -12 76 -14 76 4Z" fill="#FF5A5F"/><path d="M56 -6c1 4 1 8 0 11M63 -8c1 4 1 9 0 13M70 -6c1 4 1 8 0 11" fill="none" stroke="#E0444A" stroke-width="2" stroke-linecap="round"/><rect x="46" y="1" width="33" height="9" rx="4.5" fill="#F4F6FF"/><circle cx="63" cy="-12" r="6" fill="#F4F6FF"/></g>';
export function voltWinter() {
  const snowman = '<g transform="translate(118 62)"><ellipse cx="18" cy="78" rx="22" ry="4" fill="rgba(0,0,0,.18)"/><circle cx="18" cy="56" r="20" fill="#F4F6FF"/><circle cx="18" cy="24" r="14" fill="#F4F6FF"/><circle cx="13" cy="21" r="2" fill="#0E1433"/><circle cx="23" cy="21" r="2" fill="#0E1433"/><path d="M18 25l9 3-9 2z" fill="#FF8A3D"/><path d="M4 36c6 4 22 4 28 0l1 6c-8 4-22 4-30 0z" fill="#34D1BF"/><path d="M26 40l4 12 6-2-4-11z" fill="#34D1BF"/><circle cx="18" cy="52" r="2" fill="#0E1433"/><circle cx="18" cy="62" r="2" fill="#0E1433"/><path d="M2 50l-12-8M34 50l12-9" stroke="#8B5E3C" stroke-width="3" stroke-linecap="round"/></g>';
  const ground = '<path d="M0 132c30-12 60-14 90-8s56 4 80-6V150H0Z" fill="#E6F1FF"/><path d="M0 140c40-8 80-8 120-2s40 2 50-2V150H0Z" fill="#FFFFFF"/>';
  return `<svg class="vz-svg" viewBox="0 0 170 150" aria-hidden="true">${ground}${snowman}${volt("happy", 6, 18, -6, BEANIE)}${SPARK(150, 26, .7, "#FFFFFF", .2)}${SPARK(100, 14, .5, "#BFE0FF", .9)}</svg>`;
}
