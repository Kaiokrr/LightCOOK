/* Maths: grams, nutrition, weight per serving, rating. No access to the page here. */
if (typeof require !== 'undefined' && typeof ALIMENTS === 'undefined') Object.assign(globalThis, require('./foods.js'));

const norm = s => String(s || '').toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, ' ').trim();
const MOTS_VIDES = new Set('bio frais fraiche fraiches entier entiere gros grosse petit petite moyen moyenne hache hachee rape rapee fondu mou coupe coupes emince eminces mur mure mures murs belle bien tres beau de du des la le les un une a au aux en an the of fresh freshly large small medium big chopped diced minced grated shredded melted softened ripe sliced crushed finely roughly thinly peeled organic lightly beaten skinless boneless packed heaped level frozen canned tinned dried about'.split(' ').flatMap(m => [m, m.length > 3 ? m.replace(/[sx]$/, '') : m]));
const mots = s => norm(s).split(' ').map(m => m.length > 3 ? m.replace(/[sx]$/, '') : m);
const cle = s => mots(s).join(' ');
const cleCourte = s => mots(s).filter(m => !MOTS_VIDES.has(m)).join(' ');
const INDEX = {}, INDEX_COURT = {};
for (const a of ALIMENTS) for (const n of a.noms) { INDEX[cle(n)] ??= a; INDEX_COURT[cleCourte(n)] ??= a; }
INDEX_COURT.fromage = PAR_ID.gruyere;
/* English names, looked up first when the app is in English. A few words mean another food in French. */
const INDEX_EN = {}, COURT_EN = {}, FAUX_AMIS = new Set(['raisin', 'prune', 'date', 'lard', 'the', 'nut']);
if (typeof NOMS_EN !== 'undefined') for (const id in NOMS_EN) for (const n of NOMS_EN[id]) { INDEX_EN[cle(n)] ??= PAR_ID[id]; COURT_EN[cleCourte(n)] ??= PAR_ID[id]; }
const trouverEn = nom => INDEX_EN[cle(nom)] || COURT_EN[cleCourte(nom)] || null, enAnglais = () => typeof LANG !== 'undefined' && LANG === 'en';
/* Strict match: better "unknown" than the wrong food */
const trouverFr = nom => INDEX[cle(nom)] || INDEX_COURT[cleCourte(nom)] || null;
const trouver = nom => enAnglais() ? trouverEn(nom) || trouverFr(nom) : trouverFr(nom) || (FAUX_AMIS.has(cle(nom)) ? null : trouverEn(nom));

const UNITES = { g: 'g', kg: 'kg', ml: 'ml', cl: 'cl', l: 'l', cs: 'c. à s.', cc: 'c. à c.', p: 'pièce', pincee: 'pincée', cup: 'cup', oz: 'oz', lb: 'lb' };
const FACTEUR = { g: 1, kg: 1000, oz: 28.35, lb: 453.6 }, VOLUME = { cup: 240, ml: 1, cl: 10, l: 1000, cs: 15, cc: 5 };

/* Grams of a line. A weight given by the reader (g for q0 u0) is the reference when there is one. */
function grammes(i) {
  const q = +i.q || 0; if (!q) return 0;
  if (FACTEUR[i.u]) return q * FACTEUR[i.u];
  if (i.ref0 && i.ref0.u === i.u && i.ref0.q > 0) return i.ref0.g * q / i.ref0.q;
  const a = aliment(i);
  if (VOLUME[i.u]) return q * VOLUME[i.u] * (a?.d || 1);
  if (i.u === 'pincee') return q * 0.4;
  const p = a?.piece || i.pm; return p ? q * p : null;   // null = unknown weight; pm = weight of the measure (sachet, can, bunch...)
}
function aliment(i) {
  if (i.id && PAR_ID[i.id]) return PAR_ID[i.id];
  if (i.v && i.v.length === 8) return { v: i.v, f: i.f ? 1 : 0, r: i.r ? 1 : 0, piece: i.piece || 0, d: i.d || 0 };
  return null;
}

/* Usual weight of a serving and water lost in cooking, by kind of dish */
const TYPES = {
  gateau:   { nom: 'Gâteau',      part: 90,  perte: 11, u: 'tranche', gout: 'sucre' },
  muffin:   { nom: 'Muffin',      part: 70,  perte: 11, u: 'pièce',   gout: 'sucre' },
  cookie:   { nom: 'Biscuit',     part: 45,  perte: 12, u: 'pièce',   gout: 'sucre' },
  tarte:    { nom: 'Tarte',       part: 125, perte: 12, u: 'part',    gout: 'sucre' },
  crepe:    { nom: 'Pancake, crêpe', part: 60, perte: 14, u: 'pièce', gout: 'sucre' },
  glace:    { nom: 'Glace, crème', part: 120, perte: 0, u: 'coupe',   gout: 'sucre' },
  smoothie: { nom: 'Boisson',     part: 300, perte: 0,  u: 'verre',   gout: 'sucre' },
  pain:     { nom: 'Pain, brioche', part: 50, perte: 13, u: 'tranche', gout: 'sale' },
  pates:    { nom: 'Pâtes',       part: 350, perte: 0,  u: 'assiette', gout: 'sale' },
  pizza:    { nom: 'Pizza, quiche', part: 180, perte: 14, u: 'part',  gout: 'sale' },
  bol:      { nom: 'Bowl, riz',   part: 380, perte: 0,  u: 'bol',     gout: 'sale' },
  salade:   { nom: 'Salade',      part: 300, perte: 0,  u: 'assiette', gout: 'sale' },
  soupe:    { nom: 'Soupe',       part: 300, perte: 8,  u: 'bol',     gout: 'sale' },
  burger:   { nom: 'Burger, wrap', part: 260, perte: 8, u: 'pièce',   gout: 'sale' },
  volaille: { nom: 'Volaille',    part: 300, perte: 18, u: 'assiette', gout: 'sale' },
  viande:   { nom: 'Viande',      part: 300, perte: 20, u: 'assiette', gout: 'sale' },
  poisson:  { nom: 'Poisson',     part: 280, perte: 15, u: 'assiette', gout: 'sale' },
  oeuf:     { nom: 'Œufs',        part: 180, perte: 10, u: 'assiette', gout: 'sale' },
  gratin:   { nom: 'Gratin, plat au four', part: 320, perte: 12, u: 'part', gout: 'sale' }
};

/* Nutri-Score 2024 thresholds, general foods, per 100 g */
const S = {
  kj: [335, 670, 1005, 1340, 1675, 2010, 2345, 2680, 3015, 3350],
  ags: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  sucres: [3.4, 6.8, 10, 14, 17, 20, 24, 27, 31, 34, 37, 41, 44, 48, 51],
  sel: Array.from({ length: 20 }, (_, i) => +(0.2 * (i + 1)).toFixed(1)),
  fibres: [3, 4.1, 5.2, 6.3, 7.4], prot: [2.4, 4.8, 7.2, 9.6, 12, 14, 17]
};
const pts = (x, seuils) => seuils.filter(s => x > s + 1e-9).length;
const NIVEAUX = ['Mauvais', 'Moyen', 'Correct', 'Bon', 'Excellent'];

function note(p100, fruits, rouge) {
  const [kcal, P, , sucres, , ags, fibres, sel] = p100;
  const n = { cal: pts(kcal * 4.184, S.kj), ags: pts(ags, S.ags), sucres: pts(sucres, S.sucres), sel: pts(sel, S.sel) };
  const N = n.cal + n.ags + n.sucres + n.sel;
  const pf = pts(fibres, S.fibres), pv = fruits > 80 ? 5 : fruits > 60 ? 2 : fruits > 40 ? 1 : 0;
  const pp = Math.min(pts(P, S.prot), rouge ? 2 : 7);
  const score = N - pf - pv - (N >= 11 ? 0 : pp);
  const niveau = score <= 0 ? 4 : score <= 2 ? 3 : score <= 10 ? 2 : score <= 18 ? 1 : 0;
  const plus = [], moins = [];
  if (pp >= 3 || (rouge && pts(P, S.prot) >= 3)) plus.push('protéines');
  if (pf >= 1) plus.push('fibres');
  if (pv >= 1) plus.push('fruits et légumes');
  if (n.sucres <= 1 && plus.length < 3) plus.push('peu de sucres');
  if (n.sucres >= 4) moins.push('sucres');
  if (n.ags >= 4) moins.push('gras saturés');
  if (n.sel >= 5) moins.push('sel');
  if (n.cal >= 4) moins.push('calories');
  return { score, niveau, mot: NIVEAUX[niveau], plus, moins };
}

function analyser(r) {
  const tot = [0, 0, 0, 0, 0, 0, 0, 0]; let cru = +r.eau || 0, fruits = 0, pRouge = 0; const inconnus = [];
  r.ing.forEach((i, k) => {
    const g = grammes(i), a = aliment(i);
    if (g === null || !a) { if ((+i.q || 0) > 0 || !a) inconnus.push(k); if (g) cru += g; return; }
    cru += g; a.v.forEach((x, j) => tot[j] += x * g / 100);
    if (a.f) fruits += g; if (a.r) pRouge += a.v[1] * g / 100;
  });
  const t = TYPES[r.type] || TYPES.gateau, perte = Math.min(60, Math.max(0, r.perte ?? t.perte));
  const poids = cru * (1 - perte / 100), n = Math.max(1, +r.n || 1);
  const p100 = tot.map(x => poids ? x * 100 / poids : 0), part = tot.map(x => x / n);
  const pctProt = tot[0] ? tot[1] * 4 / tot[0] * 100 : 0;
  return { tot, p100, part, poids, cru, poidsPart: poids / n, inconnus, pctProt,
    prot: pctProt >= 20 ? 2 : pctProt >= 12 ? 1 : 0,        // EU thresholds: high ≥ 20%, source ≥ 12% of energy
    note: note(p100, cru ? fruits / cru * 100 : 0, tot[1] > 0 && pRouge / tot[1] > .5) };
}
const partsEstimees = (type, ing) => {
  const t = TYPES[type] || TYPES.gateau, cru = ing.reduce((s, i) => s + (grammes(i) || 0), 0);
  return Math.max(1, Math.round(cru * (1 - t.perte / 100) / t.part));
};
if (typeof module !== 'undefined') module.exports = { analyser, grammes, trouver, note, partsEstimees, TYPES, UNITES, norm };
