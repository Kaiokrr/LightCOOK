/* Photo bank: finds the best photo for a title, and answers the search of the bank. Works offline.
   Words of a photo: "dish words | ingredient words | details". Dish words weigh the most, details choose between photos of the same dish.
   A term of several words is written with _ (fried_chicken). */
const FAMILLES = Object.keys(DECORS); for (const k of FAMILLES) DECORS[k].fam = k;
for (const p in PLATS_PHOTO) { const [fr, en, fam, mots, t] = PLATS_PHOTO[p]; EN[fr] = en; t.split(' ').filter(Boolean).forEach((c, i) => { const id = p + '-' + (i + 1); DECORS[id] = { nom: fr, en, fam, type: DECORS[fam].type, mots, teinte: '#' + c, x: 50, y: 50, src: 'photos/' + id + '.webp' }; }); }
/* Photos moved to a better dish keep their name, because saved recipes point to it */
for (const [fr, en, fam, mots, , autres = ''] of Object.values(PLATS_PHOTO)) for (const id of autres.split(' ').filter(Boolean)) Object.assign(DECORS[id], { nom: fr, en, fam, type: DECORS[fam].type, mots });
/* The first backdrops join the photos of the same dish */
for (const [k, p] of Object.entries({ choco: 'gateau-choco2', brownie: 'brownie2', cookie: 'cookie-choco', crepe: 'pancake-fruit', pizza: 'pizza-marg', burger: 'cheeseburger', soupe: 'soupe-potiron', poisson: 'saumon', riz: 'paella', pates: 'pates-creme', salade: 'salade-verte' })) { const [nom, en, , mots] = PLATS_PHOTO[p]; Object.assign(DECORS[k], { nom, en, mots }); }
/* English food words count as the French ones, so that a title is understood in both languages */
const EGAUX = Object.fromEntries('pineapple:ananas apricot:abricot banana:banane cherry:cerise cherrie:cerise lemon:citron strawberry:fraise strawberrie:fraise raspberry:framboise raspberrie:framboise mango:mangue blueberry:myrtille blueberrie:myrtille peach:peche peache:peche pear:poire apple:pomme coconut:coco pistachio:pistache hazelnut:noisette almond:amande walnut:noix peanut:cacahuete chocolate:chocolat choco:chocolat coffee:cafe honey:miel eggplant:aubergine zucchini:courgette leek:poireau spinach:epinard cabbage:chou broccoli:brocoli beetroot:betterave beet:betterave carrot:carotte mushroom:champignon cucumber:concombre pepper:poivron pumpkin:potiron tomato:tomate tomatoe:tomate asparagus:asperge avocado:avocat corn:mais onion:oignon lentil:lentille bean:haricot chickpea:chiche salad:salade vegetable:legume veggie:legume chicken:poulet turkey:dinde beef:boeuf lamb:agneau pork:porc duck:canard ham:jambon sausage:saucisse salmon:saumon tuna:thon cod:cabillaud fish:poisson shrimp:crevette prawn:crevette mussel:moule crab:crabe lobster:homard egg:oeuf cheese:fromage goat:chevre rice:riz pasta:pate noodle:nouille frie:frite soup:soupe pie:tarte tart:tarte bread:pain creamy:creme cream:creme yogurt:yaourt mashed:puree waffle:gaufre crab:crabe scallop:saint'.split(' ').map(x => x.split(':')));
const radical = m => { const r = m.length > 3 ? m.replace(/[sx]$/, '') : m; return EGAUX[r] || r; }, motsP = t => norm(t).split(' ').filter(Boolean).map(radical);
/* Same word, with a typing mistake allowed in longer words */
function proche(a, b) {
  if (a === b) return true; if (CONNUS.has(a)) return false; const n = Math.min(a.length, b.length), max = n >= 8 ? 2 : n >= 5 ? 1 : 0; if (!max || (n < 7 && a[1] !== b[1]) || Math.abs(a.length - b.length) > max || a[0] !== b[0]) return false;
  let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const l = [i]; for (let j = 1; j <= b.length; j++) l[j] = Math.min(p[j] + 1, l[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = l; } return p[b.length] <= max;
}
const INDEXP = Object.entries(DECORS).map(([id, d]) => { const [plat = [], ingr = [], det = []] = (d.mots || '').split('|').map(g => g.trim().split(/\s+/).filter(Boolean).map(t => t.split('_').map(radical))).map(g => [...new Map(g.map(t => [t.join('_'), t])).values()]); return { id, fam: d.fam, plat, ingr, det, nom: new Set([...plat.flat(), ...motsP(d.nom), ...norm(d.nom + ' ' + (d.en || EN[d.nom] || '')).split(' '), ...motsP(d.en || EN[d.nom] || '')]), tous: new Set([...[...plat, ...ingr, ...det].flat(), ...motsP(d.nom), ...norm(d.en || EN[d.nom] || '').split(' '), ...motsP(d.en || EN[d.nom] || '')]) }; });
const CONNUS = new Set(INDEXP.flatMap(p => [...p.tous])); /* a known word is never a typing mistake (crème, crêpe) */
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
/* What a title can announce and a photo must then show. A title word outside this list and outside the dish words (grandma, easy) does not count. */
const MOTS_TITRE = new Set(`ananas pineapple abricot apricot banane banana cassis cerise cherry citron lemon fraise strawberry framboise raspberry kiwi mangue mango melon mure myrtille blueberry orange pasteque peche peach poire pear pomme apple prune raisin rhubarbe figue fig datte coco coconut pistache pistachio noisette hazelnut amande almond noix walnut pecan cacahuete peanut speculoo praline caramel nutella oreo matcha chocolat chocolate cafe coffee miel honey
aubergine eggplant courgette zucchini poireau leek epinard spinach chou cabbage brocoli broccoli betterave beetroot carotte carrot champignon mushroom cepe concombre cucumber endive fenouil poivron pepper potiron pumpkin courge butternut tomate tomato asperge asparagus avocat avocado mais corn olive oignon onion patate potato lentille lentil haricot bean poi chiche chickpea quinoa salade salad legume vegetable
poulet chicken dinde turkey boeuf beef veau veal agneau lamb porc pork canard duck lapin rabbit jambon ham lardon bacon chorizo merguez saucisse sausage steak saumon salmon thon tuna cabillaud cod poisson fish crevette shrimp moule crabe crab homard lobster calamar sardine anchois anchovy tofu seitan oeuf egg
chevre goat roquefort bleu feta mozzarella camembert reblochon comte cheddar fromage cheese riz rice pate pasta nouille noodle semoule frite puree reine lyonnai pesto curry`.split(/\s+/).map(radical));
for (const p of INDEXP) for (const t of p.plat) if (t.length === 1) MOTS_TITRE.add(t[0]);
/* Common dishes the bank has no photo of: better ask than show another dish */
const SANS_PHOTO = 'religieuse financier paris_brest flan_patissier marbre marble gratin_chou yassa thieboudienne tacos_lyonnai french_taco clafouti blanquette cassoulet choucroute msemen harira chorba pastilla kouign far_breton cake_sale cake_olive escargot pizza_reine oeuf_cocotte omurice bo_bun brick bourek boudin andouillette paupiette quenelle lapin rabbit'.split(' ').map(t => t.split('_').map(radical));
/* Families whose dish stays recognisable when one ingredient differs: the photo is shown, and the app says that it is only close */
const FAM_PROCHES = new Set('pizza burger cookie muffin crepe glace pates sandwich oeuf'.split(' ')), PAR_PHOTO = Object.fromEntries(INDEXP.map(p => [p.id, p]));
/* Words of the title that the photo does not show */
const absents = (T, p) => T.filter(m => { if (![...p.tous].some(x => proche(m, x))) return MOTS_TITRE.has(m) || (m.length > 4 && [...MOTS_TITRE].some(x => proche(m, x))); return false; });
/* The photo of a recipe. pris = how many recipes already use each photo, so that two alike dishes get different photos.
   sur = this photo shows the dish. proche = same dish, but an ingredient of the title is missing from it. fam = kind of dish. */
function choisirPhoto(titre, ing = [], pris = {}) {
  const T = motsP(titre), non = { id: 'cuisine', sur: false, proche: false, fam: devinerDecor(titre) || devinerDecor(ing.join(' ')) || 'cuisine' }; if (SANS_PHOTO.some(t => contient(T, t))) return non;
  const l = notesPhotos(titre, ing).slice(0, 80).map(x => { const p = PAR_PHOTO[x.id], m = absents(T, p).length, plat = p.plat.some(t => contient(T, t)); return { ...x, m, plat, ok: plat || p.ingr.some(t => contient(T, t)), s: x.s - m * 8 }; }).filter(x => x.ok).sort((x, y) => y.s - x.s), v = l[0]; if (!v || v.s + v.m * 8 < 4.5) return non;
  const fam = PAR_PHOTO[v.id].fam; if (v.m && !(v.plat && v.m === 1 && FAM_PROCHES.has(fam))) return non;
  const bons = l.filter(x => x.s >= v.s - .9 && x.m === v.m).sort((x, y) => (pris[x.id] || 0) - (pris[y.id] || 0) || y.s - x.s); return { id: bons[0].id, sur: true, proche: !!v.m, fam, bons: bons.map(x => x.id) };
}
/* Search of the bank: every word must be found, whole, by its beginning or nearly */
function chercherPhotos(q) {
  const T = motsP(q); if (!T.length) return Object.keys(DECORS).filter(k => k !== 'cuisine');
  const un = (p, m) => p.nom.has(m) ? 5 : m.length > 1 && [...p.nom].some(x => x.startsWith(m)) ? 4 : p.tous.has(m) ? 3 : [...p.tous].some(x => m.length > 1 && x.startsWith(m)) ? 2 : [...p.tous].some(x => proche(x, m)) ? 1 : 0, notes = Object.fromEntries(notesPhotos(q).map(x => [x.id, x.s]));
  const l = INDEXP.map(p => { const v = T.map(m => un(p, m)); return { id: p.id, n: v.filter(Boolean).length, s: v.reduce((a, c) => a + c, 0) + (notes[p.id] || 0) }; }).filter(x => x.n), max = Math.max(0, ...l.map(x => x.n));
  return l.sort((a, c) => c.n - a.n || c.s - a.s).filter(x => x.n === max || x.n >= T.length / 2).map(x => x.id);
}
