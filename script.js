const root = document.documentElement;
const dateElement = document.getElementById("date");
const timeMainElement = document.getElementById("time-main");
const timeSecElement = document.getElementById("time-sec");
const previewBadge = document.getElementById("preview-badge");

// デモ操作パネルの要素
const demoDock = document.getElementById("demo-dock");
const demoToggle = document.getElementById("demo-toggle");
const demoSunInfo = document.getElementById("demo-sun-info");
const btnTimelapse = document.getElementById("btn-timelapse");
const btnLive = document.getElementById("btn-live");
const citySelect = document.getElementById("city-select");
const timeButtons = document.querySelectorAll("[data-time]");
const seasonButtons = document.querySelectorAll("[data-season]");

// 日本語表記にしたい場合は ["日", "月", "火", "水", "木", "金", "土"] に変更できます
const WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

/* =========================================================
   日本の主要都市データ（デフォルト：東京）
========================================================= */
const CITIES = {
  tokyo:   { name: "Tokyo",   lat: 35.6762, lon: 139.6503, tzOffset: 9 },
  sapporo: { name: "Sapporo", lat: 43.0618, lon: 141.3545, tzOffset: 9 },
  sendai:  { name: "Sendai",  lat: 38.2682, lon: 140.8694, tzOffset: 9 },
  nagoya:  { name: "Nagoya",  lat: 35.1815, lon: 136.9066, tzOffset: 9 },
  osaka:   { name: "Osaka",   lat: 34.6937, lon: 135.5023, tzOffset: 9 },
  fukuoka: { name: "Fukuoka", lat: 33.5902, lon: 130.4017, tzOffset: 9 },
  naha:    { name: "Naha",    lat: 26.2124, lon: 127.6809, tzOffset: 9 },
};

const SEASON_MODES = [
  { label: "TODAY", getDate: (now) => now },
  { label: "SUMMER (6/21)", getDate: (now) => new Date(now.getFullYear(), 5, 21) },
  { label: "WINTER (12/21)", getDate: (now) => new Date(now.getFullYear(), 11, 21) },
];

// 夜間帯で共通する窓のネオン配色
const NIGHT_WINDOWS = {
  w1: [187, 153, 255],
  w2: [140, 217, 179],
  w3: [224, 130, 180],
  w4: [140, 184, 232],
};

/* =========================================================
   各時間帯のカラーパレット（朝・昼・夕方・夜）
========================================================= */
const PALETTES = {
  night: {
    skyTop: [13, 16, 32], skyMid: [24, 28, 51], skyBottom: [37, 42, 69],
    b1: [6, 7, 13], b2: [6, 7, 13], b3: [6, 7, 13], b4: [6, 7, 13],
    ...NIGHT_WINDOWS,
    cloud: [160, 175, 225, 0.14], clockBg: [12, 15, 30, 0.62], clockBorder: [140, 210, 255, 0.36],
    neonMain: [124, 232, 255], neonAccent: [224, 130, 180],
    sidewalk: [31, 35, 54], road: [16, 19, 32], roadLine: [215, 225, 250, 0.55],
    night: 1.0,
  },
  preDawn: {
    skyTop: [18, 22, 44], skyMid: [32, 38, 68], skyBottom: [58, 50, 88],
    b1: [11, 12, 24], b2: [11, 12, 24], b3: [11, 12, 24], b4: [11, 12, 24],
    ...NIGHT_WINDOWS,
    cloud: [182, 172, 216, 0.2], clockBg: [14, 18, 36, 0.58], clockBorder: [155, 200, 255, 0.36],
    neonMain: [140, 225, 255], neonAccent: [235, 145, 190],
    sidewalk: [38, 42, 64], road: [22, 25, 40], roadLine: [220, 228, 250, 0.58],
    night: 0.88,
  },
  dawn: {
    skyTop: [62, 102, 168], skyMid: [152, 128, 176], skyBottom: [250, 174, 130],
    b1: [82, 66, 122], b2: [54, 104, 102], b3: [122, 66, 102], b4: [52, 82, 122],
    w1: [204, 176, 255], w2: [158, 226, 194], w3: [236, 160, 196], w4: [162, 198, 238],
    cloud: [255, 215, 195, 0.42], clockBg: [24, 30, 56, 0.46], clockBorder: [255, 215, 185, 0.42],
    neonMain: [255, 224, 168], neonAccent: [255, 160, 178],
    sidewalk: [92, 84, 108], road: [52, 48, 66], roadLine: [255, 238, 225, 0.72],
    night: 0.3,
  },
  morning: {
    skyTop: [88, 180, 245], skyMid: [148, 220, 255], skyBottom: [214, 244, 255],
    b1: [160, 122, 242], b2: [96, 198, 148], b3: [198, 98, 148], b4: [80, 136, 194],
    w1: [202, 174, 255], w2: [158, 226, 192], w3: [228, 158, 194], w4: [158, 194, 232],
    cloud: [255, 255, 255, 0.55], clockBg: [16, 36, 66, 0.38], clockBorder: [255, 255, 255, 0.48],
    neonMain: [190, 240, 255], neonAccent: [255, 225, 155],
    sidewalk: [138, 146, 164], road: [72, 78, 94], roadLine: [255, 255, 255, 0.85],
    night: 0.04,
  },
  noon: {
    skyTop: [72, 168, 240], skyMid: [136, 214, 255], skyBottom: [204, 238, 255],
    b1: [170, 128, 255], b2: [102, 204, 153], b3: [204, 102, 153], b4: [83, 140, 198],
    w1: [187, 153, 255], w2: [140, 217, 179], w3: [217, 140, 179], w4: [140, 179, 217],
    cloud: [255, 255, 255, 0.6], clockBg: [16, 38, 72, 0.36], clockBorder: [255, 255, 255, 0.5],
    neonMain: [200, 242, 255], neonAccent: [255, 226, 138],
    sidewalk: [150, 158, 174], road: [78, 84, 100], roadLine: [255, 255, 255, 0.9],
    night: 0.0,
  },
  afternoon: {
    skyTop: [88, 168, 232], skyMid: [148, 208, 245], skyBottom: [226, 234, 245],
    b1: [154, 118, 234], b2: [94, 190, 145], b3: [192, 98, 145], b4: [76, 130, 186],
    w1: [194, 160, 255], w2: [144, 218, 182], w3: [220, 144, 182], w4: [146, 184, 222],
    cloud: [255, 245, 238, 0.5], clockBg: [20, 36, 66, 0.42], clockBorder: [255, 240, 225, 0.45],
    neonMain: [210, 238, 255], neonAccent: [255, 200, 145],
    sidewalk: [136, 136, 154], road: [70, 72, 88], roadLine: [255, 248, 240, 0.82],
    night: 0.08,
  },
  sunset: {
    skyTop: [56, 58, 118], skyMid: [184, 92, 126], skyBottom: [255, 152, 88],
    b1: [58, 38, 86], b2: [36, 62, 72], b3: [92, 40, 72], b4: [36, 50, 82],
    w1: [196, 162, 255], w2: [146, 220, 184], w3: [232, 140, 184], w4: [148, 188, 232],
    cloud: [255, 180, 155, 0.36], clockBg: [24, 20, 44, 0.52], clockBorder: [255, 180, 165, 0.42],
    neonMain: [255, 206, 150], neonAccent: [255, 128, 178],
    sidewalk: [72, 58, 82], road: [40, 34, 52], roadLine: [255, 222, 210, 0.68],
    night: 0.48,
  },
  twilight: {
    skyTop: [22, 26, 54], skyMid: [44, 36, 76], skyBottom: [84, 52, 92],
    b1: [14, 13, 25], b2: [12, 16, 24], b3: [20, 13, 24], b4: [12, 16, 25],
    ...NIGHT_WINDOWS,
    cloud: [190, 152, 212, 0.2], clockBg: [14, 16, 34, 0.58], clockBorder: [165, 185, 255, 0.38],
    neonMain: [152, 226, 255], neonAccent: [236, 132, 184],
    sidewalk: [40, 38, 60], road: [22, 22, 38], roadLine: [225, 220, 250, 0.6],
    night: 0.86,
  },
};

// CSS変数とパレットキーの対応表
const RGB_VARS = [
  ["--sky-top", "skyTop"], ["--sky-mid", "skyMid"], ["--sky-bottom", "skyBottom"],
  ["--building-color1", "b1"], ["--building-color2", "b2"], ["--building-color3", "b3"], ["--building-color4", "b4"],
  ["--window-color1", "w1"], ["--window-color2", "w2"], ["--window-color3", "w3"], ["--window-color4", "w4"],
  ["--neon-main", "neonMain"], ["--neon-accent", "neonAccent"],
  ["--sidewalk-color", "sidewalk"], ["--road-color", "road"],
];

const RGBA_VARS = [
  ["--cloud-color", "cloud"], ["--clock-bg", "clockBg"],
  ["--clock-border", "clockBorder"], ["--road-line-color", "roadLine"],
];

/* =========================================================
   状態管理と計算結果キャッシュ（毎秒の無駄な再計算を防止）
========================================================= */
let currentCityKey = "tokyo";
let previewHour = null;
let activeTimePreset = null;
let isTimelapse = false;
let seasonMode = 0;
let lastFrameTime = 0;

let cachedScheduleKey = "";
let cachedSunTimes = null;
let cachedKeyframes = null;
let lastAppliedThemeBucket = "";

/* =========================================================
   日付と緯度経度から、その日の「日の出・南中・日の入り」を計算
   （NOAAの太陽位置計算式ベース／完全オフラインで動作）
========================================================= */
function getSunTimes(date, city) {
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((date - startOfYear) / 86400000);
  const deg2rad = Math.PI / 180;
  const gamma = ((2 * Math.PI) / 365) * (dayOfYear - 1);

  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));

  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  const latRad = city.lat * deg2rad;
  const cosHA =
    Math.cos(90.833 * deg2rad) / (Math.cos(latRad) * Math.cos(decl)) -
    Math.tan(latRad) * Math.tan(decl);
  const haDeg = Math.acos(Math.max(-1, Math.min(1, cosHA))) / deg2rad;
  const offsetMin = city.tzOffset * 60;

  return {
    sunrise: (720 - 4 * (city.lon + haDeg) - eqTime + offsetMin) / 60,
    solarNoon: (720 - 4 * city.lon - eqTime + offsetMin) / 60,
    sunset: (720 - 4 * (city.lon - haDeg) - eqTime + offsetMin) / 60,
  };
}

function getDailySchedule(date, cityKey) {
  const key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}-${cityKey}`;
  if (key === cachedScheduleKey) {
    return { sunTimes: cachedSunTimes, keyframes: cachedKeyframes };
  }

  const sunTimes = getSunTimes(date, CITIES[cityKey]);
  const { sunrise, solarNoon, sunset } = sunTimes;
  const keyframes = [
    { hour: 0.0, ...PALETTES.night },
    { hour: Math.max(0.5, sunrise - 0.9), ...PALETTES.preDawn },
    { hour: sunrise - 0.1, ...PALETTES.dawn },
    { hour: sunrise + 1.1, ...PALETTES.morning },
    { hour: solarNoon, ...PALETTES.noon },
    { hour: sunset - 1.1, ...PALETTES.afternoon },
    { hour: sunset - 0.15, ...PALETTES.sunset },
    { hour: sunset + 0.35, ...PALETTES.twilight },
    { hour: Math.min(23.5, sunset + 0.65), ...PALETTES.night },
    { hour: 24.0, ...PALETTES.night },
  ];

  cachedScheduleKey = key;
  cachedSunTimes = sunTimes;
  cachedKeyframes = keyframes;
  lastAppliedThemeBucket = "";
  return { sunTimes, keyframes };
}

/* =========================================================
   補間・天体軌道・テーマ反映
========================================================= */
const lerp = (a, b, t) => a + (b - a) * t;
const pad2 = (n) => String(n).padStart(2, "0");

function lerpColor(c1, c2, t, withAlpha = false) {
  const r = Math.round(lerp(c1[0], c2[0], t));
  const g = Math.round(lerp(c1[1], c2[1], t));
  const b = Math.round(lerp(c1[2], c2[2], t));
  return withAlpha
    ? `rgba(${r}, ${g}, ${b}, ${lerp(c1[3], c2[3], t).toFixed(3)})`
    : `rgb(${r}, ${g}, ${b})`;
}

function updateCelestialBody(prefix, progress, xStart, xSpan, yBase, yArc) {
  if (progress >= 0 && progress <= 1) {
    const sinP = Math.sin(progress * Math.PI);
    root.style.setProperty(`--${prefix}-x`, `${(xStart + progress * xSpan).toFixed(2)}vw`);
    root.style.setProperty(`--${prefix}-y`, `${(yBase - sinP * yArc).toFixed(2)}vh`);
    root.style.setProperty(`--${prefix}-opacity`, Math.min(1, sinP * 3).toFixed(3));
  } else {
    root.style.setProperty(`--${prefix}-opacity`, "0");
  }
}

function applyTimeOfDayTheme(hourFloat, sunTimes, keyframes, force = false) {
  const h = ((hourFloat % 24) + 24) % 24;

  // 通常表示時は約15秒単位でテーマ更新をまとめ、CPU負荷を削減
  if (!force && !isTimelapse) {
    const bucket = `${cachedScheduleKey}-${Math.floor(h * 240)}`;
    if (bucket === lastAppliedThemeBucket) return;
    lastAppliedThemeBucket = bucket;
  }

  let prev = keyframes[0];
  let next = keyframes[keyframes.length - 1];
  for (let i = 0; i < keyframes.length - 1; i++) {
    if (h >= keyframes[i].hour && h <= keyframes[i + 1].hour) {
      prev = keyframes[i];
      next = keyframes[i + 1];
      break;
    }
  }

  const t = (h - prev.hour) / (next.hour - prev.hour || 1);

  for (const [cssVar, prop] of RGB_VARS) {
    root.style.setProperty(cssVar, lerpColor(prev[prop], next[prop], t, false));
  }
  for (const [cssVar, prop] of RGBA_VARS) {
    root.style.setProperty(cssVar, lerpColor(prev[prop], next[prop], t, true));
  }
  root.style.setProperty("--night-factor", lerp(prev.night, next.night, t).toFixed(3));

  const { sunrise, sunset } = sunTimes;
  const sunProgress = h >= sunrise && h <= sunset ? (h - sunrise) / (sunset - sunrise) : -1;
  updateCelestialBody("sun", sunProgress, 12, 76, 72, 58);

  const nightDuration = 24 - sunset + sunrise;
  const elapsedNight = h >= sunset ? h - sunset : h <= sunrise ? 24 - sunset + h : -1;
  const moonProgress = elapsedNight >= 0 ? elapsedNight / nightDuration : -1;
  updateCelestialBody("moon", moonProgress, 14, 72, 70, 58);
}

/* =========================================================
   時計表示・デモパネル同期
========================================================= */
function formatHourLabel(hourFloat) {
  const totalMinutes = Math.round((((hourFloat % 24) + 24) % 24) * 60) % 1440;
  return `${pad2(Math.floor(totalMinutes / 60))}:${pad2(totalMinutes % 60)}`;
}

function syncDemoControls(sunTimes) {
  if (demoSunInfo) {
    demoSunInfo.textContent = `☀ ${formatHourLabel(sunTimes.sunrise)} / 🌙 ${formatHourLabel(sunTimes.sunset)}`;
  }
  if (btnTimelapse) {
    btnTimelapse.textContent = isTimelapse ? "⏸ 停止" : "▶ 24h 早送り";
    btnTimelapse.classList.toggle("is-active", isTimelapse);
  }
  if (btnLive) {
    btnLive.classList.toggle("is-active", previewHour === null && seasonMode === 0 && !isTimelapse);
  }
  timeButtons.forEach((btn) => {
    btn.classList.toggle("is-active", !isTimelapse && btn.dataset.time === activeTimePreset);
  });
  seasonButtons.forEach((btn) => {
    btn.classList.toggle("is-active", Number(btn.dataset.season) === seasonMode);
  });
}

function updateClock(forceTheme = false) {
  const now = new Date();
  const activeDate = SEASON_MODES[seasonMode].getDate(now);
  const { sunTimes, keyframes } = getDailySchedule(activeDate, currentCityKey);

  const dateText = `${activeDate.getFullYear()}.${pad2(activeDate.getMonth() + 1)}.${pad2(activeDate.getDate())} // ${WEEKDAYS[activeDate.getDay()]}`;
  dateElement.textContent = dateText;

  if (previewHour === null && seasonMode === 0) {
    timeMainElement.textContent = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
    timeSecElement.textContent = `:${pad2(now.getSeconds())}`;

    const hourFloat = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
    applyTimeOfDayTheme(hourFloat, sunTimes, keyframes, forceTheme);
    previewBadge.hidden = true;
  } else {
    const targetHour =
      previewHour ?? now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
    const normalized = ((targetHour % 24) + 24) % 24;

    timeMainElement.textContent = `${pad2(Math.floor(normalized))}:${pad2(Math.floor((normalized % 1) * 60))}`;
    timeSecElement.textContent = previewHour === null ? `:${pad2(now.getSeconds())}` : ":00";

    applyTimeOfDayTheme(targetHour, sunTimes, keyframes, true);

    const sunInfo = `☀${formatHourLabel(sunTimes.sunrise)} / 🌙${formatHourLabel(sunTimes.sunset)}`;
    const modeTag = isTimelapse ? "TIMELAPSE" : SEASON_MODES[seasonMode].label;
    previewBadge.hidden = false;
    previewBadge.textContent = `${CITIES[currentCityKey].name.toUpperCase()} / ${modeTag} ${formatHourLabel(targetHour)} (${sunInfo})`;
  }

  syncDemoControls(sunTimes);
}

/* =========================================================
   ユーザー操作（デモパネル ＆ キーボードショートカット）
========================================================= */
function toggleTimelapse() {
  isTimelapse = !isTimelapse;
  activeTimePreset = null;
  if (isTimelapse) {
    if (previewHour === null) {
      const now = new Date();
      previewHour = now.getHours() + now.getMinutes() / 60;
    }
    lastFrameTime = 0;
    requestAnimationFrame(timelapseLoop);
  } else {
    updateClock(true);
  }
}

function applyTimePreset(preset) {
  const activeDate = SEASON_MODES[seasonMode].getDate(new Date());
  const { sunTimes } = getDailySchedule(activeDate, currentCityKey);

  isTimelapse = false;
  activeTimePreset = preset;

  const presetMap = {
    dawn: sunTimes.sunrise,
    noon: sunTimes.solarNoon,
    sunset: sunTimes.sunset - 0.1,
    night: sunTimes.sunset + 1.0,
  };
  previewHour = presetMap[preset] ?? null;
  updateClock(true);
}

function resetToLive() {
  isTimelapse = false;
  previewHour = null;
  activeTimePreset = null;
  seasonMode = 0;
  updateClock(true);
}

function timelapseLoop(timestamp) {
  if (!isTimelapse) return;
  if (!lastFrameTime) lastFrameTime = timestamp;
  const dt = (timestamp - lastFrameTime) / 1000;
  lastFrameTime = timestamp;

  previewHour = (previewHour + dt) % 24;
  updateClock(true);
  requestAnimationFrame(timelapseLoop);
}

if (demoToggle && demoDock) {
  demoToggle.addEventListener("click", () => {
    const isOpen = demoDock.classList.toggle("is-open");
    demoToggle.setAttribute("aria-expanded", String(isOpen));
  });
  document.addEventListener("click", (event) => {
    if (!demoDock.contains(event.target)) {
      demoDock.classList.remove("is-open");
      demoToggle.setAttribute("aria-expanded", "false");
    }
  });
}

btnTimelapse?.addEventListener("click", toggleTimelapse);
btnLive?.addEventListener("click", resetToLive);

timeButtons.forEach((btn) => {
  btn.addEventListener("click", () => applyTimePreset(btn.dataset.time));
});

seasonButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    seasonMode = Number(btn.dataset.season);
    activeTimePreset && !isTimelapse ? applyTimePreset(activeTimePreset) : updateClock(true);
  });
});

citySelect?.addEventListener("change", (event) => {
  currentCityKey = event.target.value;
  activeTimePreset && !isTimelapse ? applyTimePreset(activeTimePreset) : updateClock(true);
});

window.addEventListener("keydown", (event) => {
  if (event.target.tagName === "SELECT" || event.target.tagName === "INPUT") return;
  const actions = {
    t: toggleTimelapse,
    s: () => {
      seasonMode = (seasonMode + 1) % SEASON_MODES.length;
      updateClock(true);
    },
    1: () => applyTimePreset("dawn"),
    2: () => applyTimePreset("noon"),
    3: () => applyTimePreset("sunset"),
    4: () => applyTimePreset("night"),
    0: resetToLive,
    escape: resetToLive,
    r: resetToLive,
  };
  actions[event.key.toLowerCase()]?.();
});

function tick() {
  if (!isTimelapse) updateClock();
  setTimeout(tick, 1000 - new Date().getMilliseconds());
}

updateClock(true);
setTimeout(tick, 1000 - new Date().getMilliseconds());
