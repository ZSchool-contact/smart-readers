/* ============================================================
   קוראים חכמים — העולם: מפה, דמות, חנות, ספר מסע, הרשמה
   ============================================================ */

/* ---------- הדמות ---------- */
function avatarSVG(colorKey) {
  const c = AVATAR_COLORS[colorKey] || AVATAR_COLORS.blue;
  return `
  <svg viewBox="0 0 120 140" aria-hidden="true">
    <!-- רגליים -->
    <ellipse cx="44" cy="128" rx="14" ry="9" fill="${c.dark}"/>
    <ellipse cx="76" cy="128" rx="14" ry="9" fill="${c.dark}"/>
    <!-- ידיים -->
    <ellipse cx="14" cy="86" rx="10" ry="14" fill="${c.body}" transform="rotate(20 14 86)"/>
    <ellipse cx="106" cy="86" rx="10" ry="14" fill="${c.body}" transform="rotate(-20 106 86)"/>
    <!-- גוף -->
    <ellipse cx="60" cy="82" rx="44" ry="48" fill="${c.body}"/>
    <ellipse cx="60" cy="96" rx="28" ry="26" fill="#ffffff" opacity=".35"/>
    <!-- עיניים -->
    <circle cx="44" cy="66" r="13" fill="#fff"/>
    <circle cx="76" cy="66" r="13" fill="#fff"/>
    <circle cx="46" cy="68" r="6" fill="#2b2b2b"/>
    <circle cx="74" cy="68" r="6" fill="#2b2b2b"/>
    <circle cx="48" cy="66" r="2" fill="#fff"/>
    <circle cx="76" cy="66" r="2" fill="#fff"/>
    <!-- לחיים וחיוך -->
    <circle cx="34" cy="84" r="5" fill="#ff8fa0" opacity=".6"/>
    <circle cx="86" cy="84" r="5" fill="#ff8fa0" opacity=".6"/>
    <path d="M46 92 Q60 104 74 92" fill="none" stroke="#2b2b2b" stroke-width="4" stroke-linecap="round"/>
  </svg>`;
}

function itemEmoji(id) {
  const it = SHOP_ITEMS.find(x => x.id === id);
  return it ? it.emoji : '';
}

/* פריט חנות: תמונת AI אם קיימת (shop-{id}.png), אחרת האימוג'י.
   האימוג'י מוסתר רק אחרי שהתמונה נטענה בהצלחה — אין הבהוב ואין שבר */
function itemVisual(id) {
  const it = SHOP_ITEMS.find(x => x.id === id);
  if (!it) return '';
  return `<span class="item-visual"><span class="iv-emoji">${it.emoji}</span><img src="assets/img/shop-${it.id}.webp" alt="" onload="this.parentElement.classList.add('img-ok')" onerror="this.remove()"></span>`;
}

function renderAvatar(el, cls = '') {
  const a = S.avatar;
  const stage = creatureStage(contentUnitsDone());
  el.innerHTML = `
    <div class="avatar-box ${cls}">
      ${creatureMarkup(a.color, stage)}
      ${Visuals.dress(a, stage)}
    </div>`;
}

/* ---------- אונבורדינג גלגל ההצלה: בועת הזמנה בכניסה הראשונה ליחידה ---------- */
let nikudCoachTimer = null;

function dismissNikudCoach() {
  const coach = document.getElementById('nikud-coach');
  if (coach.classList.contains('hidden')) return;
  coach.classList.add('hidden');
  document.getElementById('btn-nikud-unit').classList.remove('attention');
  clearTimeout(nikudCoachTimer);
  S.nikudTipSeen = true;
  saveState();
}

function showNikudCoach() {
  if (S.nikudTipSeen) return;
  const btn = document.getElementById('btn-nikud-unit');
  const coach = document.getElementById('nikud-coach');
  setTimeout(() => {
    /* אם בינתיים יצאו מהיחידה — לא מציגים */
    if (document.getElementById('screen-unit').classList.contains('hidden')) return;
    const r = btn.getBoundingClientRect();
    coach.classList.remove('hidden');
    btn.classList.add('attention');
    /* ממקמים מתחת לכפתור, מיושר לצד שלו */
    const cw = coach.offsetWidth;
    coach.style.top = (r.bottom + 12) + 'px';
    coach.style.left = Math.max(10, Math.min(r.left + r.width / 2 - cw / 2, window.innerWidth - cw - 10)) + 'px';
    coach.querySelector('.coach-arrow').style.left = (r.left + r.width / 2 - parseFloat(coach.style.left)) + 'px';
    coach.onclick = dismissNikudCoach;
    btn.addEventListener('click', dismissNikudCoach, { once: true });
    nikudCoachTimer = setTimeout(dismissNikudCoach, 14000);
  }, 1500);
}

/* ---------- מעבר בין מסכים ---------- */
function showScreen(name) {
  ['onboarding', 'map', 'unit'].forEach(s =>
    document.getElementById('screen-' + s).classList.toggle('hidden', s !== name));
}

/* ============================================================
   הרשמה (יחידה 0 לייט: שם, דמות, עולם תוכן)
   ============================================================ */
function startOnboarding() {
  showScreen('onboarding');
  const card = document.getElementById('ob-card');
  let picked = { name: '', color: 'blue' };

  const steps = {
    welcome() {
      card.innerHTML = `
        <div class="ob-hero small"><img src="assets/img/ui/books.webp" alt=""></div>
        <h1 class="ob-title">קוראים חכמים</h1>
        <p class="ob-sub">ברוכים הבאים לעולם הקריאה!<br>
        כאן נצא יחד למסע בין תחנות, נאסוף מטבעות ופריטים,<br>ונהפוך לקוראות ולקוראים חכמים.</p>
        <button class="btn-main" id="ob-next">מתחילים!</button>`;
      card.querySelector('#ob-next').onclick = steps.name;
    },
    name() {
      card.innerHTML = `
        <div class="ob-hero"><img src="assets/img/owl-point.webp" alt=""></div>
        <h1 class="ob-title">איך קוראים לך?</h1>
        <p class="ob-sub">השם יופיע על המפה ובספר המסע</p>
        <input class="ob-input" id="ob-name" maxlength="15" placeholder="השם שלי..." autocomplete="off">
        <br><button class="btn-main" id="ob-next" disabled>ממשיכים ⬅</button>`;
      const input = card.querySelector('#ob-name');
      const btn = card.querySelector('#ob-next');
      input.oninput = () => btn.disabled = input.value.trim().length < 2;
      input.onkeydown = e => { if (e.key === 'Enter' && !btn.disabled) btn.click(); };
      btn.onclick = () => { picked.name = input.value.trim(); steps.color(); };
      input.focus();
    },
    color() {
      card.innerHTML = `
        <h1 class="ob-title">בחרו את ביצת הפלא שלכם</h1>
        <p class="ob-sub">בתוך הביצה מסתתר יצור! הוא יבקע ויגדל ככל שתתקדמו במסע.<br>מי הוא יהיה? נגלה יחד...</p>
        <div class="ob-avatar-row" id="ob-avatar-preview"></div>
        <div class="ob-choices" id="ob-colors"></div>
        <button class="btn-main" id="ob-next">בחרתי! ממשיכים ⬅</button>`;
      const preview = card.querySelector('#ob-avatar-preview');
      const colorsEl = card.querySelector('#ob-colors');
      function paint() {
        preview.innerHTML = `<div class="avatar-box">${creatureMarkup(picked.color, 0)}</div>`;
        colorsEl.querySelectorAll('.ob-choice').forEach(c =>
          c.classList.toggle('selected', c.dataset.color === picked.color));
      }
      /* צבעי פרימיום (כסוף/זהב) שמורים לחנות — לא מוצעים בהרשמה */
      Object.entries(AVATAR_COLORS).filter(([, c]) => !c.premium).forEach(([key, c]) => {
        const btn = document.createElement('button');
        btn.className = 'ob-choice';
        btn.dataset.color = key;
        btn.innerHTML = `<span class="big" style="display:inline-block;width:40px;height:48px">${creatureMarkup(key, 0)}</span>${c.name}`;
        btn.onclick = () => { picked.color = key; paint(); };
        colorsEl.appendChild(btn);
      });
      paint();
      card.querySelector('#ob-next').onclick = steps.done;
    },
    done() {
      /* שמירת הפרופיל + פרס פתיחה */
      S.name = picked.name;
      S.avatar.color = picked.color;
      S.owned.push('color-' + picked.color); /* הצבע שנבחר שייך לשחקן */
      S.coins += 20;
      S.onboarded = true;
      completeUnit(0);
      saveState();

      card.innerHTML = `
        <div class="ob-hero item">${JOURNEY_ITEMS[0].emoji}</div>
        <h1 class="ob-title">קיבלת את תיק המסע!</h1>
        <p class="ob-sub">בתיק נאסוף פריט מכל תחנה שנסיים.<br>
        וגם: <strong>‏20 מטבעות ראשונים ${ico('coin')}</strong> כבר מחכים לך!</p>
        <button class="btn-main" id="ob-next">אל המפה!</button>`;
      confettiBurst(60);
      card.querySelector('#ob-next').onclick = () => showMap(false);
    },
  };
  steps.welcome();
}

/* ============================================================
   מפת העולם
   ============================================================ */
function buildMapOnce() {
  const world = document.getElementById('map-world');

  /* השביל והנוף מצוירים בתמונת המפה עצמה (Visuals.JOURNEY) */
}

function currentStationId() {
  const firstOpen = MAP_STATIONS.map(s => s.id).find(i => !isUnitDone(i));
  return firstOpen != null ? firstOpen : MAP_STATIONS[MAP_STATIONS.length - 1].id;
}

function showMap(animateAvatar) {
  showScreen('map');
  updateCoinDisplays();
  document.getElementById('hud-name').textContent = S.name;
  renderAvatar(document.getElementById('hud-mini-avatar'), 'mini');

  /* תחנות */
  const wrap = document.getElementById('map-stations');
  wrap.innerHTML = '';
  MAP_STATIONS.forEach(st => {
    const status = unitStatus(st.id);
    const el = document.createElement('div');
    el.className = `station ${status}`;
    el.innerHTML = `
      <div class="station-circle" role="button" tabindex="${status === 'locked' ? -1 : 0}"
           aria-label="יחידה ${st.id}: ${st.title}${status === 'locked' ? ' (נעולה)' : ''}">
        ${ico('map-' + st.id)}
      </div>
      <div class="station-label">${status === 'done' ? '<span class="fb-ico ok" aria-hidden="true"></span>' : status === 'locked' ? ico('lock') : ''}<span>${st.title}</span></div>`;
    const circle = el.querySelector('.station-circle');
    circle.onclick = () => stationClick(st, status);
    circle.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); stationClick(st, status); } };
    wrap.appendChild(el);
  });

  /* מיקום הדמות */
  const av = document.getElementById('map-avatar');
  renderAvatar(av);
  if (!animateAvatar) av.style.transition = 'none';
  Visuals.placeMap();
  if (!animateAvatar) requestAnimationFrame(() => av.style.transition = '');
}

function stationClick(st, status) {
  if (status === 'locked') {
    toast('התחנה הזו עוד נעולה. קודם מסיימים את התחנה הזוהרת! ✨');
    return;
  }
  if (st.id === 0) {
    if (status === 'done') { toast(`הפרופיל שלך מוכן, ${S.name}! התחנה הבאה מחכה 🎒`); return; }
    startOnboarding();
    return;
  }
  if (!UNITS[st.id]) {
    toast('היחידה הזו עוד בבנייה אצלנו בנגרייה 🔨 בקרוב!');
    return;
  }
  startUnit(st.id);
}

/* ============================================================
   החנות
   ============================================================ */
function openShop() {
  renderAvatar(document.getElementById('shop-avatar-preview'), '');
  const grid = document.getElementById('shop-grid');
  grid.innerHTML = '';

  SHOP_CATS.forEach(cat => {
    const items = SHOP_ITEMS.filter(i => i.cat === cat.id);
    const title = document.createElement('div');
    title.className = 'shop-cat-title';
    title.textContent = cat.name;
    grid.appendChild(title);
    const row = document.createElement('div');
    row.className = 'shop-row';
    items.forEach(item => {
      const owned = S.owned.includes(item.id);
      const equipped = item.slot === 'color'
        ? S.avatar.color === item.value
        : S.avatar[item.slot] === item.id;
      /* פריטי יוקרה נעולים עד שמסיימים את התחנה שלהם — יעד חיסכון שמתגלה מראש */
      const locked = item.unlockUnit && !S.completed.includes(item.unlockUnit);
      const el = document.createElement('button');
      el.className = 'shop-item' + (locked ? ' locked'
        : equipped ? ' equipped' : owned ? ' owned' : (S.coins < item.price ? ' cant-afford' : ''));
      el.innerHTML = `
        ${item.slot === 'color'
          ? `<span class="si-swatch" style="background:${AVATAR_COLORS[item.value].body}"><img class="si-color-dragon" src="assets/img/creature-s2-${item.value}.webp" alt="" onerror="this.remove()"></span>`
          : `<span class="si-emoji">${itemVisual(item.id)}</span>`}
        <span class="si-name">${item.name}</span>
        ${locked ? `<span class="si-price">${ico('coin')} ${item.price}</span><span class="si-lock">נפתח בתחנה ${item.unlockUnit}</span>`
          : equipped ? '<span class="si-badge">✔ לבוש עליי</span>'
          : owned ? '<span class="si-badge">יש לי! (להלבשה)</span>'
          : `<span class="si-price">${ico('coin')} ${item.price}</span>`}`;
      el.onclick = () => shopClick(item, owned, equipped, locked);
      row.appendChild(el);
    });
    grid.appendChild(row);
  });
}

function shopClick(item, owned, equipped, locked) {
  if (locked) {
    toast(`${item.name} נפתח אחרי תחנה ${item.unlockUnit} — ממשיכים במסע! 🗺️`);
    return;
  }
  if (!owned) {
    if (!spendCoins(item.price)) {
      toast(`חסרים עוד ${item.price - S.coins} מטבעות. אפשר להרוויח ביחידות! 💪`);
      return;
    }
    S.owned.push(item.id);
    Sound.play('correct');
    toast(`🎉 ${item.name} עכשיו שלך!`);
    equip(item, true);
  } else {
    equip(item, !equipped);
  }
  saveState();
  openShop();
}

function equip(item, on) {
  if (item.slot === 'color') {
    if (on) S.avatar.color = item.value;
  } else {
    S.avatar[item.slot] = on ? item.id : null;
  }
}

/* ============================================================
   ספר המסע
   ============================================================ */
function openBook() {
  const itemsEl = document.getElementById('book-items');
  itemsEl.innerHTML = '<div class="book-items-grid"></div>';
  const grid = itemsEl.firstChild;
  MAP_STATIONS.forEach(st => {
    const got = S.items.find(i => i.unit === st.id);
    const el = document.createElement('div');
    el.className = 'book-item' + (got ? '' : ' empty');
    el.innerHTML = got
      ? `<div class="bi-emoji">${JOURNEY_ITEMS[st.id].emoji}</div><div class="bi-name">${got.name}</div><div class="bi-unit">יחידה ${st.id}</div>`
      : `<div class="bi-emoji mystery">${JOURNEY_ITEMS[st.id].emoji}</div><div class="bi-name">עוד מחכה...</div><div class="bi-unit">יחידה ${st.id}</div>`;
    grid.appendChild(el);
  });

  const wordsEl = document.getElementById('book-words');
  if (S.words.length === 0) {
    wordsEl.innerHTML = '<p class="book-empty-msg">בסוף כל יחידה בוחרים מילה אחת לקחת איתנו. היא תופיע כאן ✨</p>';
  } else {
    wordsEl.innerHTML = `<div class="book-words-list">${
      S.words.map(w => `<span class="book-word">${w.word}</span>`).join('')
    }</div>`;
  }
}

/* ============================================================
   חלונות צפים + אתחול
   ============================================================ */
function openOverlay(id) { document.getElementById(id).classList.remove('hidden'); }
function closeOverlays() { document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); }

/* טעינה מוקדמת של נכסי ה-GPT — קובץ שנטען מדליק דגל, קובץ חסר משאיר SVG */
function preloadAssets(done) {
  const defs = [['mapBg', MAP_BG_IMAGE], ['owl', OWL_IMAGE], ['monsters', MONSTER_IMAGES[0]], ['unitBg', UNIT_BG_IMAGE]];
  let left = defs.length;
  defs.forEach(([key, src]) => {
    const img = new Image();
    img.onload = () => { ASSETS[key] = true; if (--left === 0) done(); };
    img.onerror = () => { if (--left === 0) done(); };
    img.src = src;
  });
}

function init() {
  Visuals.mapAmbient();
  buildMapOnce();
  if (ASSETS.mapBg) document.getElementById('map-world').classList.add('photo-bg');

  /* הרקע של מסך השיעור וההרשמה — תמיד איור: רקע ייעודי, ואם אין אז רקע המפה */
  const bg = ASSETS.unitBg ? UNIT_BG_IMAGE : (ASSETS.mapBg ? MAP_BG_IMAGE : null);
  if (bg) {
    window.DEFAULT_UNIT_BG = bg;
    /* url() בתוך custom property נפתר יחסית לגיליון הסגנון — לכן ממירים לכתובת מלאה */
    document.documentElement.style.setProperty('--unit-bg-url', `url('${new URL(bg, document.baseURI).href}')`);
    document.getElementById('screen-unit').classList.add('photo-bg');
    document.querySelector('#screen-onboarding .ob-sky').classList.add('photo-bg');
  }

  document.getElementById('btn-shop').onclick = () => { openShop(); openOverlay('overlay-shop'); };
  document.getElementById('btn-book').onclick = () => { openBook(); openOverlay('overlay-book'); };
  document.getElementById('btn-avatar').onclick = () => {
    renderAvatar(document.getElementById('avatar-preview'), '');
    const n = contentUnitsDone();
    const stage = creatureStage(n);
    const cur = CREATURE_STAGES[stage];
    const next = CREATURE_STAGES[stage + 1];
    document.getElementById('avatar-stats').innerHTML = `
      <div class="creature-stage-name">${cur.name} · ${cur.tease}</div>
      ${next ? `
      <div class="creature-next">
        <div class="creature-silhouette">${creatureMarkup(S.avatar.color, stage + 1)}</div>
        <div>עוד <strong>${next.need - n}</strong> יחידות ומשהו מסתורי יקרה... 👀</div>
      </div>` : '<div class="creature-next">היצור שלך הגיע לשיא ההתפתחות!</div>'}
      <div style="margin-top:10px">${S.coins} מטבעות · ${S.completed.length} תחנות · ${S.items.length} פריטים</div>`;
    openOverlay('overlay-avatar');
  };

  /* גלגל הצלה: תצוגת ניקוד */
  function paintNikud() {
    ['btn-nikud', 'btn-nikud-unit'].forEach(id =>
      document.getElementById(id).classList.toggle('active', S.nikud));
    document.body.classList.toggle('nikud-on', S.nikud);
  }
  function toggleNikud() {
    S.nikud = !S.nikud;
    saveState();
    paintNikud();
    applyNikudToDom(document.getElementById('unit-card'), S.nikud);
    applyNikudToDom(document.querySelector('.unit-side'), S.nikud);
    applyNikudToDom(document.getElementById('map-stations'), S.nikud);
    Sound.play('click');
    toast(S.nikud ? 'גלגל הצלה פתוח: הטקסט מוצג עם ניקוד 🛟' : 'הניקוד הוסתר');
  }
  document.getElementById('btn-nikud').onclick = toggleNikud;
  document.getElementById('btn-nikud-unit').onclick = toggleNikud;
  paintNikud();

  /* השתקה / הפעלת צלילים */
  function paintMute() {
    const icon = ico(S.muted ? 'sound-off' : 'sound-on');
    document.getElementById('btn-mute').innerHTML = icon;
    document.getElementById('btn-mute-unit').innerHTML = icon;
  }
  function toggleMute() {
    S.muted = !S.muted;
    saveState();
    paintMute();
    if (!S.muted) Sound.play('click');
  }
  document.getElementById('btn-mute').onclick = toggleMute;
  document.getElementById('btn-mute-unit').onclick = toggleMute;
  paintMute();

  /* איפוס בשתי לחיצות (בלי דיאלוג דפדפן) */
  const resetBtn = document.getElementById('btn-reset');
  let armed = false;
  resetBtn.onclick = () => {
    if (!armed) {
      armed = true;
      toast('לחיצה נוספת תמחק את כל ההתקדמות! (נעלם בעוד 3 שניות)', 3000);
      setTimeout(() => armed = false, 3000);
    } else {
      resetState();
      location.reload();
    }
  };

  document.querySelectorAll('[data-close]').forEach(b => b.onclick = closeOverlays);
  document.querySelectorAll('.overlay').forEach(o =>
    o.addEventListener('click', e => { if (e.target === o) closeOverlays(); }));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeOverlays(); });

  document.getElementById('btn-unit-exit').onclick = () => { dismissNikudCoach(); stopPartActivities(); showMap(false); };

  if (S.onboarded) showMap(false);
  else startOnboarding();
}

/* 🆕 21.12.2026 · מחכים להתקדמות מהקמפוס (עד 2.5 שנ׳) במקביל לטעינת הנכסים */
document.addEventListener('DOMContentLoaded', () => {
  const campus = LMS.awaitCampus(2500);
  preloadAssets(() => campus.then(() => { LMS.syncAll(); init(); }));
});
