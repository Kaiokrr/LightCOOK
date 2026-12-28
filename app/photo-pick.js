/* Photo bank: finds the best photo for a title, and answers the search of the bank. Works offline.
   Words of a photo: "dish words | ingredient words | details". Dish words weigh the most, details choose between photos of the same dish.
   A term of several words is written with _ (fried_chicken). */
const FAMILLES = Object.keys(DECORS); for (const k of FAMILLES) DECORS[k].fam = k;
for (const p in PLATS_PHOTO) { const [fr, en, fam, mots, t] = PLATS_PHOTO[p]; EN[fr] = en; t.split(' ').forEach((c, i) => { const id = p + '-' + (i + 1); DECORS[id] = { nom: fr, en, fam, type: DECORS[fam].type, mots, teinte: '#' + c, x: 50, y: 50, src: 'photos/' + id + '.webp' }; }); }
/* The first backdrops join the photos of the same dish */
for (const [k, p] of Object.entries({ choco: 'gateau-choco2', brownie: 'brownie2', cookie: 'cookie-choco', crepe: 'pancake-fruit', pizza: 'pizza-marg', burger: 'cheeseburger', soupe: 'soupe-potiron', poisson: 'saumon', riz: 'paella', pates: 'pates-creme', salade: 'salade-verte' })) DECORS[k].mots = PLATS_PHOTO[p][3];
const radical = m => m.length > 3 ? m.replace(/[sx]$/, '') : m, motsP = t => norm(t).split(' ').filter(Boolean).map(radical);
/* Same word, with a typing mistake allowed in longer words */
function proche(a, b) {
  if (a === b) return true; const n = Math.min(a.length, b.length), max = n >= 8 ? 2 : n >= 5 ? 1 : 0; if (!max || Math.abs(a.length - b.length) > max || a[0] !== b[0]) return false;
  let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const l = [i]; for (let j = 1; j <= b.length; j++) l[j] = Math.min(p[j] + 1, l[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = l; } return p[b.length] <= max;
}
const INDEXP = Object.entries(DECORS).map(([id, d]) => { const [plat = [], ingr = [], det = []] = (d.mots || '').split('|').map(g => g.trim().split(/\s+/).filter(Boolean).map(t => t.split('_').map(radical))); return { id, fam: d.fam, plat, ingr, det, nom: new Set([...plat.flat(), ...motsP(d.nom), ...motsP(d.en || EN[d.nom] || '')]), tous: new Set([...[...plat, ...ingr, ...det].flat(), ...motsP(d.nom), ...motsP(d.en || EN[d.nom] || '')]) }; });
const contient = (T, terme) => terme.every(m => T.some(t => proche(t, m)));
/* Points of every photo for a title and its ingredients */
function notesPhotos(titre, ing = []) {
  const T = motsP(titre), I = new Set(ing.flatMap(motsP)), fam = devinerDecor(titre); if (!T.length) return [];
  return INDEXP.map(p => {
    let s = 0; const meilleur = (l, v) => l.reduce((m, t) => contient(T, t) ? Math.max(m, v + (t.length - 1) * 4) : m, 0);
    const a = meilleur(p.plat, 10), c = meilleur(p.ingr, 5); s = Math.max(a, c) + (a && c ? 3 : 0); if (p.fam === fam) s += a ? 1 : c ? 1 : 3; if (!s) return { id: p.id, s: 0 };
    let hors = p.ingr.length && a && !c && !p.ingr.some(t => t.every(m => I.has(m))) ? 1.5 : 0, det = 0; for (const t of p.det) if (contient(T, t)) s += 4; else if (t.every(m => I.has(m))) s += 1; else det++;
    return { id: p.id, s: s - hors - Math.min(.5, det * .1) };
  }).filter(x => x.s > 0).sort((x, y) => y.s - x.s);
}
/* Dishes the bank has no photo of: better ask than show another dish */
const SANS_PHOTO = 'eclair religieuse mille_feuille buche madeleine galette_roi pastel_nata chouquette canele financier'.split(' ').map(t => t.split('_').map(radical));
/* The photo of a recipe. pris = how many recipes already use each photo, so that two alike dishes get different photos. sur = the title was recognised. */
function choisirPhoto(titre, ing = [], pris = {}) {
  const l = notesPhotos(titre, ing); if (l.length) { const max = l[0].s, bons = l.filter(x => x.s >= max - .9); bons.sort((x, y) => (pris[x.id] || 0) - (pris[y.id] || 0) || y.s - x.s); return { id: bons[0].id, sur: max >= 4.5 && !SANS_PHOTO.some(t => contient(motsP(titre), t)) }; }
  const f = devinerDecor(ing.join(' ')); return { id: f || 'cuisine', sur: false };
}
/* Search of the bank: every word must be found, whole, by its beginning or nearly */
function chercherPhotos(q) {
  const T = motsP(q); if (!T.length) return Object.keys(DECORS).filter(k => k !== 'cuisine');
  const un = (p, m) => p.nom.has(m) ? 5 : m.length > 1 && [...p.nom].some(x => x.startsWith(m)) ? 4 : p.tous.has(m) ? 3 : [...p.tous].some(x => m.length > 1 && x.startsWith(m)) ? 2 : [...p.tous].some(x => proche(x, m)) ? 1 : 0, notes = Object.fromEntries(notesPhotos(q).map(x => [x.id, x.s]));
  const l = INDEXP.map(p => { const v = T.map(m => un(p, m)); return { id: p.id, n: v.filter(Boolean).length, s: v.reduce((a, c) => a + c, 0) + (notes[p.id] || 0) }; }).filter(x => x.n), max = Math.max(0, ...l.map(x => x.n));
  return l.sort((a, c) => c.n - a.n || c.s - a.s).filter(x => x.n === max || x.n >= T.length / 2).map(x => x.id);
}
