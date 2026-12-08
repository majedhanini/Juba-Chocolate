// تغليف خاص لكل مناسبة: لون العلبة، النقشة، الزينة اللي فوقها،
// الشرايط المناسبة، وجمل جاهزة للبطاقة
// النصوص (العنوان والجمل) بملفات الترجمة تحت wrap.<id>
const svg = (inner, color, size = 46) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}' viewBox='0 0 46 46' fill='${color}' stroke='${color}'>${inner}</svg>`,
  )}")`;

const patterns = {
  caps: (c) =>
    svg(
      "<path d='M23 12 L35 17 L23 22 L11 17 Z' stroke='none'/><path d='M16 19 v5 c4 3 10 3 14 0 v-5' fill='none' stroke-width='1.6'/><circle cx='8' cy='36' r='1.4' stroke='none'/><circle cx='38' cy='34' r='1' stroke='none'/>",
      c,
    ),
  confetti: (c) =>
    svg(
      "<circle cx='8' cy='9' r='2' stroke='none'/><rect x='30' y='8' width='6' height='2.4' rx='1' transform='rotate(30 33 9)' stroke='none'/><circle cx='36' cy='34' r='1.6' stroke='none'/><rect x='10' y='30' width='6' height='2.4' rx='1' transform='rotate(-25 13 31)' stroke='none'/><circle cx='23' cy='22' r='1.2' stroke='none'/>",
      c,
    ),
  hearts: (c) =>
    svg(
      "<path d='M23 30 C14 23 14 15 19 14 C21 13.6 22.5 15 23 16.5 C23.5 15 25 13.6 27 14 C32 15 32 23 23 30 Z' stroke='none'/><circle cx='7' cy='7' r='1.2' stroke='none'/><circle cx='39' cy='40' r='1.2' stroke='none'/>",
      c,
    ),
  stars: (c) =>
    svg(
      "<path d='M12 8 l1.6 3.4 3.6.4-2.7 2.4.8 3.6L12 16l-3.3 1.8.8-3.6-2.7-2.4 3.6-.4z' stroke='none'/><path d='M34 26 a7 7 0 1 0 6 9 a5.5 5.5 0 1 1 -6 -9 z' stroke='none'/><circle cx='30' cy='9' r='1.2' stroke='none'/><circle cx='9' cy='36' r='1.2' stroke='none'/>",
      c,
    ),
  leaves: (c) =>
    svg(
      "<path d='M10 30 C10 18 20 12 30 12 C30 22 22 30 10 30 Z' stroke='none'/><path d='M10 30 L26 15' fill='none' stroke-width='1' opacity='0.6'/><circle cx='36' cy='36' r='1.4' stroke='none'/>",
      c,
    ),
  dots: (c) =>
    svg(
      "<circle cx='11.5' cy='11.5' r='1.6' stroke='none'/><circle cx='34.5' cy='34.5' r='1.6' stroke='none'/>",
      c,
    ),
  sparkles: (c) =>
    svg(
      "<path d='M14 8 Q15 14 20 15 Q15 16 14 22 Q13 16 8 15 Q13 14 14 8 Z' stroke='none'/><path d='M34 26 Q34.6 30 38 31 Q34.6 32 34 36 Q33.4 32 30 31 Q33.4 30 34 26 Z' stroke='none'/>",
      c,
    ),
};

export const wrapThemes = {
  Graduation: {
    box: ["#26495a", "#0f2128"],
    pattern: patterns.caps("rgba(201,169,110,0.32)"),
    topper: "cap",
    accent: "#1c3640",
    glow: "28, 54, 64",
    ribbons: ["Gold", "Burgundy", "Cream", "Beige"],
  },
  Birthday: {
    box: ["#d17d93", "#9a4560"],
    pattern: patterns.confetti("rgba(255,244,230,0.45)"),
    topper: "balloons",
    accent: "#9a4560",
    glow: "209, 125, 147",
    ribbons: ["Gold", "Cream", "Navy", "Blush"],
  },
  Anniversary: {
    box: ["#8f3a54", "#4a1a29"],
    pattern: patterns.hearts("rgba(239,191,203,0.28)"),
    topper: "heart",
    accent: "#782c42",
    glow: "120, 44, 66",
    ribbons: ["Rose Gold", "Cream", "Gold", "Beige"],
  },
  "Newborn Visit": {
    box: ["#f6ece0", "#e2cdb3"],
    pattern: patterns.stars("rgba(120,150,175,0.38)"),
    topper: "moon",
    accent: "#5f87a3",
    glow: "169, 198, 220",
    ribbons: ["Sky", "Blush", "Cream", "Beige"],
  },
  "Get Well Visit": {
    box: ["#8aa792", "#557260"],
    pattern: patterns.leaves("rgba(245,235,221,0.3)"),
    topper: "flower",
    accent: "#557260",
    glow: "138, 167, 146",
    ribbons: ["Cream", "Beige", "Gold", "Blush"],
  },
  "Family Visit": {
    box: ["#2f5662", "#1c3640"],
    pattern: patterns.dots("rgba(217,195,170,0.35)"),
    topper: null,
    accent: "#1c3640",
    glow: "28, 54, 64",
    ribbons: ["Beige", "Burgundy", "Cream", "Gold"],
  },
  Celebrations: {
    box: ["#f8f0e4", "#e6d4bb"],
    pattern: patterns.sparkles("rgba(201,169,110,0.5)"),
    topper: "sparkles",
    accent: "#a5833f",
    glow: "201, 169, 110",
    ribbons: ["Gold", "Burgundy", "Navy", "Blush"],
  },
  default: {
    box: ["#8f3a54", "#4a1a29"],
    pattern: patterns.dots("rgba(217,195,170,0.3)"),
    topper: null,
    accent: "#782c42",
    glow: "120, 44, 66",
    ribbons: ["Beige", "Burgundy", "Navy", "Cream"],
  },
};

export const themeFor = (occasion) =>
  wrapThemes[occasion]
    ? { id: occasion, ...wrapThemes[occasion] }
    : { id: "default", ...wrapThemes.default };
