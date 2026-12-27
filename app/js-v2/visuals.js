/* ============================================================
   קוראים חכמים 2.0 — השכבה הוויזואלית
   רקע לכל יחידה, תנוחת הינשוף, איורי כתיבה ואנקדוטה, וסרטוני פתיחה.
   אין כאן טקסט לימודי: כל התוכן נשאר ב-data.js.
   סרטון חסר = התמונה עם תנועת מצלמה עדינה. שום דבר לא נשבר.
   ============================================================ */
const Visuals = {
  type: 'intro',

  /* התנוחה של אלף לפי סוג השלב */
  owl() {
    const pose = {
      'word-hunt': 'point', 'sentence-hunt': 'point', 'mcq-set': 'point', 'cloze-title': 'point',
      'catch-game': 'wink', 'mole-game': 'wink', 'feed-game': 'wink', 'anecdote': 'wink',
      'summary': 'clap', 'reward': 'clap',
    }[this.type] || 'idle';
    return `assets/img/owl-${pose}.webp`;
  },

  /* סוג השלב נרשם על הכרטיס, וה-CSS בוחר לפיו פריסה */
  stage(type) {
    this.type = type;
    document.getElementById('unit-layout').dataset.type = type;
  },

  /* שורש (נ־ס־ה) לא נשבר בין שורות. הטקסט עצמו לא משתנה */
  keepRoots(text) {
    const safe = (text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
    return safe.replace(/[א-ת](?:־[א-ת]){1,3}(?![א-ת])/g, m => `<span class="root">${m}</span>`);
  },

  /* כמה איורי כתיבה שונים יש ליחידה (ברירת מחדל: אחד) */
  WRITE_ART: { 8: 4 },

  art(kind) {
    let name = kind;
    if (kind === 'write') {
      const nth = currentUnit.parts.slice(0, partIndex).filter(p => p.type === 'free-write' || p.type === 'cloze-title').length;
      const n = Math.min(nth + 1, this.WRITE_ART[currentUnit.id] || 1);
      if (n > 1) name = 'write' + n;
    }
    return `<div class="part-art"><img src="assets/img/unit${currentUnit.id}-${name}.webp" alt="" onerror="this.parentElement.remove()"></div>`;
  },

  /* סצנות קריאה חיות: הווידאו מתנגן פעם אחת מעל האיור ונמס חזרה אליו,
     כדי שלא תהיה תנועה ליד הטקסט בזמן הקריאה. האיור הוא גם הגיבוי */
  LIVING: ['unit1-retry', 'unit2-cheetah-rest', 'unit3-pigeon-flight', 'unit4-champion',
           'unit5-soup', 'unit6-space-journey', 'unit7-helping', 'unit8-adventure'],

  living(container, src) {
    const name = src.split('/').pop().replace('.webp', '');
    if (!this.LIVING.includes(name) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const v = document.createElement('video');
    v.className = 'living';
    Object.assign(v, { muted: true, autoplay: true, playsInline: true, src: `assets/video/${name}.mp4` });
    v.setAttribute('aria-hidden', 'true');
    v.onerror = () => v.remove();
    v.onplaying = () => v.classList.add('ready');
    v.onended = () => { v.classList.remove('ready'); setTimeout(() => v.remove(), 700); };
    container.appendChild(v);
  },

  enterUnit(unit) {
    const url = new URL(`assets/img/unit${unit.id}-world.webp`, document.baseURI).href;
    document.documentElement.style.setProperty('--unit-bg-url', `url('${url}')`);
    this.cinema(unit, url);
  },

  /* פתיחה קולנועית קצרה: סרטון אם קיים, אחרת צלילה אל תוך האיור. לחיצה מדלגת */
  cinema(unit, bg) {
    const el = document.getElementById('cinema');
    clearTimeout(this._t);
    el.className = 'cinema';
    el.innerHTML = `
      <img class="cinema-bg" src="${bg}" alt="">
      <video class="cinema-video" muted playsinline preload="auto" src="assets/video/unit${unit.id}-intro.mp4"></video>
      <div class="cinema-title">${ico('station-' + unit.id)}<span>${typeof NK === 'function' ? NK(unit.title) : unit.title}</span></div>`;
    const close = () => {
      clearTimeout(this._t);
      if (el.classList.contains('out')) return;
      el.classList.add('out');
      setTimeout(() => { if (el.classList.contains('out')) { el.className = 'cinema hidden'; el.innerHTML = ''; } }, 500);
    };
    el.onclick = close;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this._t = setTimeout(close, calm ? 1200 : 2600);
    const v = el.querySelector('video');
    v.onerror = () => v.remove();
    if (calm) { v.remove(); return; }
    v.oncanplay = () => {
      if (el.classList.contains('out')) return;
      v.classList.add('ready');
      v.play().then(() => {
        clearTimeout(this._t);
        this._t = setTimeout(close, 7000);   /* רשת ביטחון אם onended לא מגיע */
      }).catch(() => v.remove());            /* ניגון נחסם: נשארים עם האיור ונסגרים בזמן הרגיל */
    };
    v.onended = close;
  },

  /* אביזרים על הדרקון. לכל שלב נקודות עיגון, באחוזים מריבוע התמונה:
     hat = [מרכז x, קו הישיבה y, רוחב, הטיה] · face = [מרכז x, מרכז y, רוחב, הטיה] */
  ANCHORS: [
    { hat: [50, 22, 40, 0], face: [50, 42, 42, 0] },
    { hat: [50, 25, 42, 0], face: [51, 48, 45, 0] },
    { hat: [47, 18, 38, -8], face: [53.5, 32.5, 37, -10] },
    { hat: [50, 17, 26, 0], face: [50.5, 25, 22, 0] },
    { hat: [51, 21, 29, 0], face: [51.5, 28, 22, 0] },
  ],
  /* איפה הציור עצמו נמצא בתוך קובץ האביזר: [שמאל, למעלה, ימין, למטה] באחוזים */
  FIT: {
    'hat-cap': [5, 23, 94, 84], 'hat-party': [18, 8, 83, 89], 'hat-grad': [7, 18, 93, 79], 'hat-crown': [10, 14, 91, 84], 'hat-magic': [12, 17, 88, 83], 'hat-star': [13, 6, 84, 90],
    'face-sun': [3, 35, 97, 69], 'face-nerd': [4, 30, 96, 67], 'face-pilot': [3, 29, 97, 72], 'face-hero': [6, 29, 95, 73],
  },
  /* כובעים צרים או רחבים מטבעם */
  HAT_SCALE: { 'hat-party': .78, 'hat-grad': 1.18, 'hat-crown': .92, 'hat-magic': 1.05 },

  dress(avatar, stage) {
    const piece = (id, kind) => {
      const b = this.FIT[id];
      if (!b) return '';
      const [cx, cy, w, rot] = this.ANCHORS[stage][kind];
      const k = w * (this.HAT_SCALE[id] || 1) / (b[2] - b[0]);          /* גודל הקובץ ביחס לריבוע */
      const left = cx - (b[0] + b[2]) / 2 * k;
      const drop = id === 'hat-star' ? (b[3] - b[1]) * k * .46 : 0;   /* קשת: יושבת סביב הראש ולא מעליו */
      const top = kind === 'hat' ? cy - b[3] * k + drop : cy - (b[1] + b[3]) / 2 * k;
      return `<img class="dress-piece" src="assets/img/shop-${id}.webp" alt="" style="left:${left}%;top:${top}%;width:${k * 100}%;transform:rotate(${rot}deg)">`;
    };
    return `<span class="dress">${avatar.face ? piece(avatar.face, 'face') : ''}${avatar.hat ? piece(avatar.hat, 'hat') : ''}${
      avatar.pet ? `<img class="dress-pet" src="assets/img/shop-${avatar.pet}.webp" alt="">` : ''}</span>`;
  },

  /* מפת המסע: כל תחנה היא אובל שיושב בדיוק בתוך מסגרת האבן שבציור.
     [מרכז x, מרכז y, רדיוס x, רדיוס y] של שפת האבן, באחוזים מהתמונה. נמדד ב-tools/plaza_fit.py */
  JOURNEY: {
    wide: { src: 'map-balanced', w: 1672, h: 941, at: [[82.9, 26.89, 5.05, 4.67], [57.2, 22.99, 4.78, 4.59], [30.3, 24.89, 4.78, 4.42], [13.2, 45.57, 4.96, 4.94], [35.68, 50.79, 5.14, 5.12], [60.78, 47.4, 4.96, 4.94], [84.88, 54.99, 5.23, 5.02], [64.18, 77.49, 5.5, 5.48], [31.0, 78.5, 5.5, 5.67]],
      /* איפה הדמות עומדת על השביל ליד כל תחנה */
      road: [[90.4, 33], [65.7, 24.3], [38.4, 24.0], [22.2, 52.0], [44.7, 51.6], [68.9, 49.3], [79.1, 52.0], [73.1, 74.1], [40.4, 79.9]] },
    tall: { src: 'map-balanced-tall', w: 941, h: 1672, at: [[68.69, 14.98, 8.98, 2.63], [28.19, 21.2, 9.3, 2.83], [69.59, 28.86, 9.3, 2.83], [27.49, 36.66, 9.3, 2.93], [69.49, 45.68, 9.78, 3.08], [27.8, 53.98, 9.62, 3.14], [69.89, 63.26, 9.78, 3.19], [27.79, 73.3, 9.62, 3.14], [63.2, 84.1, 10.4, 3.42]],
      road: [[82, 12.6], [42.7, 18.7], [54.0, 32.9], [42.3, 34.2], [54.0, 49.4], [42.7, 51.2], [54.4, 67.1], [42.5, 69.9], [50.8, 80.7]] },
  },

  placeMap() {
    const world = document.getElementById('map-world');
    const W = world.clientWidth, H = world.clientHeight;
    if (!W || !H) return;
    const kind = W / H < .85 ? 'tall' : 'wide';
    const m = this.JOURNEY[kind];
    /* ממלאים את המסך, אבל לא חותכים יותר מ-3% מכל צד: מעבר לזה הציור נמתח מעט,
       כדי שאף רחבה לא תצא מהמסך. התחנות מחושבות מאותם מספרים ולכן תמיד צמודות */
    const k = Math.max(W / m.w, H / m.h);
    const iw = m.w * Math.min(k, W / (m.w * .94)), ih = m.h * Math.min(k, H / (m.h * .94));
    const ox = (W - iw) / 2, oy = (H - ih) / 2;
    world.style.background = `url('assets/img/${m.src}.webp') ${ox}px ${oy}px / ${iw}px ${ih}px no-repeat`;
    const plaza = i => {
      const [x, y, rx, ry] = m.at[i];
      return { x: ox + x / 100 * iw, y: oy + y / 100 * ih, rx: rx / 100 * iw, ry: ry / 100 * ih };
    };
    /* מידה אחת לכל המפה: כל הסמלים באותו גודל ועל אותו קו רצפה, וכל השמות באותו מרחק */
    const avg = m.at.reduce((t, a) => ({ rx: t.rx + a[2] / 900 * iw, ry: t.ry + a[3] / 900 * ih }), { rx: 0, ry: 0 });
    const ico = Math.min(avg.rx * 1.66, avg.ry * 3.15);
    world.style.setProperty('--ico', ico + 'px');
    document.querySelectorAll('#map-stations .station').forEach((el, i) => {
      const p = plaza(i);
      el.style.cssText = `left:${p.x}px;top:${p.y}px`;
      /* רצפת הרחבה = שפת האבן פחות עובי האבן */
      const c = el.querySelector('.station-circle');
      c.style.width = p.rx * 2 * .872 + 'px';
      c.style.height = p.ry * 2 * .835 + 'px';
      /* שם ארוך ליד קצה המסך זז פנימה, והאובל נשאר על הרחבה */
      const label = el.querySelector('.station-label');
      label.style.top = `calc(50% + ${p.ry + avg.ry * .36}px)`;
      const half = label.offsetWidth / 2 + 8;
      label.style.marginLeft = Math.max(0, half - p.x) - Math.max(0, p.x + half - W) + 'px';
    });
    /* הדמות עומדת על השביל, הרגליים בדיוק על הדרך */
    const [rx, ry] = m.road[MAP_STATIONS.findIndex(s => s.id === currentStationId())];
    const av = document.getElementById('map-avatar');
    av.style.right = 'auto';
    av.style.left = ox + rx / 100 * iw + 'px';
    av.style.top = oy + ry / 100 * ih + avg.ry * .16 + 'px';
    world.style.setProperty('--avatar', ico * .96 + 'px');
  },

  /* המפה נשארת שקטה: בלי וידאו ובלי חלקיקים (משוב שני 27.12) */
  mapAmbient() {
    addEventListener('resize', () => this.placeMap());
  },
};
