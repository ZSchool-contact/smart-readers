/* ============================================================
   קוראים חכמים — גשר ל-TeachPal (campus.z-school.co.il)
   ============================================================
   כשהאפליקציה רצה בתוך iframe של מערכת הלמידה, כל השלמת יחידה
   מדווחת להורה ב-postMessage, וההתקדמות שנצברה קודם מסונכרנת
   פעם אחת בעלייה. בריצה עצמאית (קובץ מקומי / GitHub Pages ישיר)
   אף הודעה לא נשלחת והחוויה לא משתנה. */

/* נרשם על window במפורש — const גלובלי לא נגיש דרך window (מלכודת מוכרת) */
window.LMS = {
  MSG_TYPE: 'smart-readers-unit-complete',

  embedded() {
    try { return window.parent && window.parent !== window; } catch (e) { return true; }
  },

  /* מדווח על השלמת יחידה. ההודעה נבלעת אם אין הורה מאזין. */
  report(unitId) {
    if (!this.embedded()) return;
    try {
      window.parent.postMessage({ type: this.MSG_TYPE, unitId: unitId }, '*');
    } catch (e) { /* דיווח הוא שכבה נוספת — כשל בו לא עוצר את המשחק */ }
  },

  /* התקדמות שנצברה לפני החיבור למערכת (או במכשיר הזה בריצה עצמאית)
     מדווחת בעלייה; המערכת מתעלמת ממה שכבר רשום אצלה. */
  syncAll() {
    if (!this.embedded()) return;
    S.completed.forEach(id => this.report(id));
  },

  /* 🆕 21.12.2026 · ההתקדמות שמורה בקמפוס לפי משתמש, לא לפי מחשב.
     בעלייה החבילה שולחת { type: 'campus-ready', slug } ומחכה עד ms ל-
     { type: 'campus-progress', slug, learner, units }. מספרי היחידות זהים לקמפוס.
     אין תשובה (קמפוס ישן, לא מחובר) → ממשיכים עם מה שבדפדפן, כמו קודם.
     שם, דמות ומטבעות לא נשמרים בקמפוס: במכשיר חדש עוברים שוב את מסך הפתיחה,
     ואחריו המפה נפתחת עם כל היחידות שהושלמו */
  SLUG: 'smart-readers',
  _resolve: null,

  awaitCampus(ms) {
    if (!this.embedded()) return Promise.resolve();
    return new Promise(res => {
      const t = setTimeout(() => { this._resolve = null; res(); }, ms);
      this._resolve = () => { clearTimeout(t); this._resolve = null; res(); };
      try { window.parent.postMessage({ type: 'campus-ready', slug: this.SLUG }, '*'); }
      catch (e) { this._resolve(); }
    });
  },

  applyCampus(msg) {
    const learner = String(msg.learner || '');
    if (!/^[0-9a-f]{8,64}$/.test(learner)) return;
    let own = null;
    try { own = JSON.parse(localStorage.getItem(SAVE_KEY + ':' + learner) || 'null'); } catch (e) {}
    if (own) {
      S = Object.assign(structuredClone(DEFAULT_STATE), own);
    } else if (S.learner && S.learner !== learner) {
      S = structuredClone(DEFAULT_STATE);           /* לומד אחר על אותו מחשב */
    } else if (!S.learner) {
      /* שמירה ישנה בלי בעלים: הלומד הראשון שמתחבר מקבל אותה, והמפתח הישן נמחק */
      try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
    }
    S.learner = learner;
    (Array.isArray(msg.units) ? msg.units : []).forEach(id => {
      if (!MAP_STATIONS.some(s => s.id === id)) return;
      if (!S.completed.includes(id)) S.completed.push(id);
      const item = JOURNEY_ITEMS[id];
      if (item && !S.items.some(it => it.unit === id)) S.items.push({ unit: id, emoji: item.emoji, name: item.name });
    });
    saveState();
  },

  onMessage(e) {
    if (e.source !== window.parent) return;
    const d = e.data || {};
    if (d.type !== 'campus-progress' || d.slug !== this.SLUG) return;
    this.applyCampus(d);
    if (this._resolve) { this._resolve(); return; }
    /* הגיע אחרי שהמפה כבר עלתה: מציירים אותה מחדש */
    if (S.onboarded && typeof currentUnit !== 'undefined' && !currentUnit) showMap(false);
    this.syncAll();
  },
};

window.addEventListener('message', e => LMS.onMessage(e));
