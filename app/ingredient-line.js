/* A typed line <-> an ingredient, in French or English: "200 g de farine", "3 eggs", "1 tbsp oil" */
const FRAC = { '½': .5, '¼': .25, '¾': .75, '⅓': 1 / 3, '⅔': 2 / 3 };
const U_MOTS = [[/^(cups?|tasses?|mugs?)\b/i, 'cup'], [/^(oz|ounces?)\b\.?/i, 'oz'], [/^(lbs?|pounds?|livres?)\b\.?/i, 'lb'], [/^((heaped|heaping|level|rounded|scant) )?(tbsps?|tbs|tblsps?|tablespoons?)\b\.?/i, 'cs'], [/^((heaped|heaping|level|rounded|scant) )?(tsps?|teaspoons?)\b\.?/i, 'cc'], [/^((small|big|large|good) )?(pinch(es)?|dash(es)?)\b/i, 'pincee'],
  [/^(kg|kilos?|kilogrammes?)\b\.?/i, 'kg'], [/^(g|gr|grammes?)\b\.?/i, 'g'], [/^(ml|millilitres?)\b/i, 'ml'], [/^(cl|centilitres?)\b/i, 'cl'], [/^(dl|decilitres?|décilitres?)\b/i, 'dl'], [/^(l|litres?)\b/i, 'l'],
  [/^(c(uill?(eres?|erees?|[eè]r[eé]es?|[eè]res?)?|\.)?\.?\s*(à|a)\.?\s*s(oupe|\.)?|cs|c\.?s\.?|cas|càs|c\.à\.s\.?)(?![a-zà-ÿ])\.?/i, 'cs'], [/^(c(uill?(eres?|erees?|[eè]r[eé]es?|[eè]res?)?|\.)?\.?\s*(à|a)\.?\s*(c(af[eé]|\.)?|th[eé])|cc|c\.?c\.?|cac|càc|c\.à\.c\.?)(?![a-zà-ÿ])\.?/i, 'cc'], [/^((bonnes?|petites?|grosses?|belles?) )?pinc[eé]es?\b/i, 'pincee']];
/* French kitchen measures: [word, unit, factor], or the usual weight of a piece when the food has none */
const MESURES = [[/^branches?(?=\s+de\s+c[eé]leri)/i, 'g', 40], [/^(petits? |grands? )?verres?/i, 'cl', 20], [/^noix(?=\s+de\s+beurre)/i, 'g', 10], [/^noisettes?(?=\s+de\s+beurre)/i, 'g', 5], [/^filets?(?=\s+(d['’]\s*huile|de (vinaigre|citron|jus|miel|sirop)))/i, 'cc', 2], [/^bouquets?/i, 'g', 30], [/^bottes?/i, 'g', 150], [/^(brins?|branches?|tiges?)/i, 'g', 2], [/^poign[eé]es?/i, 'g', 30]];
const POIDS_MOT = [[/^tranches?/i, 30], [/^gousses?/i, 5], [/^feuilles?/i, 1], [/^sachets?/i, 10], [/^pots?/i, 125], [/^(bo[iî]tes?|conserves?)/i, 265], [/^briques?/i, 200], [/^filets?/i, 130], [/^pav[eé]s?/i, 130], [/^boules?/i, 125], [/^steaks?/i, 100], [/^morceaux?/i, 30], [/^rouleaux?/i, 230], [/^paquets?/i, 200], [/^bocal|^bocaux/i, 300], [/^b[aâ]tons?/i, 5], [/^pi[eè]ces?/i, 0], [/^cubes?/i, 10], [/^t[eê]tes?/i, 50], [/^carr[eé]s?/i, 10], [/^dosettes?|^scoops?/i, 30]];
/* English measures: [word, unit, factor], then [word, usual weight, French word kept in the recipe] */
const MESURES_EN = [[/^(fl\.? ?oz|fluid ounces?)\b/i, 'ml', 29.6], [/^pints?\b/i, 'ml', 473], [/^quarts?\b/i, 'ml', 946], [/^sticks?(?= (of )?(\w+ )?butter)/i, 'g', 113], [/^knobs?\b/i, 'g', 10], [/^handfuls?\b/i, 'g', 30], [/^bunch(es)?\b/i, 'g', 30], [/^sprigs?\b/i, 'g', 2], [/^(stalks?|ribs?|sticks?)(?= (of )?celery)/i, 'g', 40], [/^drizzles?\b/i, 'cc', 2], [/^splash(es)?\b/i, 'cc', 1]];
const POIDS_EN = [[/^cloves?\b/i, 5, 'gousse'], [/^slices?\b/i, 30, 'tranche'], [/^(leaf|leaves)\b/i, 1, 'feuille'], [/^(sachets?|envelopes?|packets?)\b/i, 10, 'sachet'], [/^(pots?|tubs?)\b/i, 125, 'pot'], [/^(cans?|tins?)\b/i, 265, 'boîte'], [/^cartons?\b/i, 200, 'brique'], [/^fillets?\b/i, 130, 'filet'], [/^balls?\b/i, 125, 'boule'], [/^(pieces?|chunks?)\b/i, 30, 'morceau'], [/^jars?\b/i, 300, 'bocal'], [/^cubes?\b/i, 10, 'cube'], [/^heads?\b/i, 50, 'tête'], [/^scoops?\b/i, 30, 'dosette'], [/^(packs?|packages?)\b/i, 200, 'paquet'], [/^(rolls?|sheets?)\b/i, 230, 'rouleau']];
const MOTS_EN = { gousse: 'clove', tranche: 'slice', feuille: 'leaf', sachet: 'sachet', pot: 'pot', 'boîte': 'can', brique: 'carton', filet: 'fillet', 'pavé': 'fillet', boule: 'ball', morceau: 'piece', bocal: 'jar', cube: 'cube', 'tête': 'head', dosette: 'scoop', paquet: 'pack', rouleau: 'roll', steak: 'steak', 'bâton': 'stick', 'pièce': 'piece', 'carré': 'square', conserve: 'can' };
const NOMBRES = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, half: .5 };
function lireLigne(t) {
  t = String(t || '').trim().replace(/^[-•*–]\s*/, '').replace(/\s+/g, ' '); if (!t) return null;
  const fin = !/^[\d½¼¾⅓⅔]/.test(t) && t.match(/^(.+?)\s*[:,-]?\s+(\d+(?:[.,]\d+)?\s*(?:kg|g|gr|ml|cl|dl|l|cs|cc|oz|lbs?|tbsp|tsp|cups?))\.?$/i); if (fin) t = fin[2] + ' ' + fin[1];
  t = t.replace(/^(le |les )?jus (d['’]une?|de) (?=\S)/i, (x, y, z) => /un/.test(z) ? '1 ' : x); if (/^(les? |\d+ |un )?zestes? /i.test(t)) return finLigne(t.replace(/^(les? |\d+ |un )?zestes? (?:(d['’]une?|des?|du) )?(.*? )??(?=(?:d['’])?(citron|orange|pamplemousse))/i, 'zeste ').replace(/^zeste (?=c|p)/i, 'zeste de ').replace(/^zeste (?=o)/i, 'zeste d’'), 1, 'pincee');
  t = t.replace(/^(the )?juice (of|from) (1\/2|½|half) (an? )?/i, '½ ').replace(/^(the )?juice (of|from) (one |an? )?(?=\S)/i, (x, a, z, n, k) => /^\d/.test(t.slice(k + x.length)) ? '' : '1 '); if (/^(the )?(finely |freshly )?(grated )?zest (of|from) /i.test(t)) return finLigne(t.replace(/^.*?zest (of|from) (\d+ |one |an? |half an? )?/i, '').replace(/s?$/, ' zest'), 1, 'pincee');
  let q = null, reste = t, m; if ((m = t.match(/^un peu (de |d['’])/i))) return finLigne(t.slice(m[0].length), 1, 'pincee');
  if ((m = t.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)\s*/))) q = +m[1] + +m[2] / +m[3]; else if ((m = t.match(/^(\d+)\s*([½¼¾⅓⅔])\s*/))) q = +m[1] + FRAC[m[2]]; else if ((m = t.match(/^([½¼¾⅓⅔])\s*/))) q = FRAC[m[1]];
  else if ((m = t.match(/^(\d+)\s*\/\s*(\d+)\s*/))) q = +m[1] / +m[2]; else if ((m = t.match(/^(\d+(?:[.,]\d+)?)(?:\s*(?:-|–|à|ou\b|to\b|or\b)\s*(\d+(?:[.,]\d+)?))?\s*/))) { const a = +m[1].replace(',', '.'); q = m[2] ? (a + +m[2].replace(',', '.')) / 2 : a; }
  else if ((m = t.match(/^(une?|deux|trois|quatre|cinq|six|half(?: an?)?|an?|one|two|three|four|five)\s+/i))) q = NOMBRES[m[1].toLowerCase().split(' ')[0]];
  if (m) reste = t.slice(m[0].length);
  if (q === null && (m = t.match(/^(quelques|a few|some)\s+/i))) { q = 3; reste = t.slice(m[0].length); }
  let u = null, pm = 0, mot = ''; for (const [r, k, f] of MESURES) { const x = q !== null && reste.match(r); if (x && /^\s+(de|d['’])/i.test(reste.slice(x[0].length))) { u = k; q *= f; reste = reste.slice(x[0].length).trim(); break; } }
  if (!u && q !== null) for (const [r, k, f] of MESURES_EN) { const x = reste.match(r); if (x && /^\s+\S/.test(reste.slice(x[0].length))) { u = k; q *= f; reste = reste.slice(x[0].length).trim(); break; } }
  if (!u) for (const [r, k] of U_MOTS) { const x = reste.match(r); if (x && (q !== null || k === 'pincee')) { u = k; reste = reste.slice(x[0].length).trim(); break; } }
  if (u === 'dl') { q *= 10; u = 'cl'; } if (!u && q !== null) for (const [r, p] of POIDS_MOT) { const x = reste.match(r); if (x && /^\s+(de|d['’])/i.test(reste.slice(x[0].length))) { u = 'p'; pm = p; mot = x[0].toLowerCase(); reste = reste.slice(x[0].length).trim(); break; } }
  if (!u && q !== null) for (const [r, p, w] of POIDS_EN) { const x = reste.match(r); if (x && /^\s+\S/.test(reste.slice(x[0].length))) { u = 'p'; pm = p; mot = w; reste = reste.slice(x[0].length).trim(); break; } }
  if (q === null) { q = 1; u = u || 'libre'; }
  return finLigne(reste, q, u, pm, mot);
}
/* From precise to general: exact name, full table, shortened name */
const NEUTRE = /(\s+(0 ?%|\d+ ?%.*|rouges?|verte?s?|jaunes?|blondes?|brunes?|tiede|froide?s?|chaude?s?|ramollie?s?|pommade|fondue?s?|moule?s?|maigres?|nature|battue?s?|vierge|extra|liquides?|epaisses?|chimique|patissier|cuisine|fines?|sechee?s?))+$/;
function quelAliment(nom) {
  const n = nom.replace(/\(.*?\)/g, '').split(/,| pour | en /)[0], sec = n.normalize('NFD').replace(/[\u0300-\u036f]/g, ''), G = typeof trouverGrand === 'function' ? trouverGrand : () => null;
  let a = trouver(nom) || trouver(n) || trouver(n.replace(/^zeste (de |d['’])/, '')) || trouver(sec.replace(NEUTRE, '')); if (a) return { a }; const anglais = enAnglais(), w = sec.split(/\s+/); if (anglais) for (let k = 1; k < w.length; k++) if ((a = trouverEn(w.slice(k).join(' ')))) return { a }; const large = G(n, true); if (large) return { large };
  const m = sec.split(' '); while (m.length > 1) { m.pop(); if ((a = trouver(m.join(' ')))) return { a }; } if (!anglais) for (let k = 1; k < w.length; k++) if (/^(red|green|yellow|white|black|brown|raw|cooked|plain|unsalted|skinless|boneless)$/i.test(w[k - 1]) && (a = trouverEn(w.slice(k).join(' ')))) return { a }; return { large: G(n) };
}
function finLigne(reste, q, u, pm, mot) {
  const nom = reste.replace(/^(of|the)\s+/i, '').replace(/^((de la|du|des|de)\s+|de l['’]\s*|d['’]\s*)/i, '').trim().replace(/^[A-ZÀ-ÝŒ](?=[a-zà-ÿœ’' ])/, c => c.toLowerCase()); if (!nom) return null; if (mot) mot = SING[mot] || mot.replace(/([^au])s$/, '$1');
  const { a, large } = quelAliment(nom);
  if (mot === 'cube' && a?.id === 'bouillon') return { nom, q, u: 'p', id: 'bouillon-cube', m: mot };
  if (u === 'libre') u = ['sel', 'poivre', 'epices', 'herbes', 'vanille'].includes(a?.id) ? 'pincee' : 'p';
  if (u === 'p' && ['sel', 'poivre'].includes(a?.id)) u = 'pincee';
  return { nom, q: +q.toFixed(3), u: u || 'p', ...(a ? { id: a.id } : large || {}), ...(pm && !a?.piece ? { pm } : {}), ...(mot ? { m: mot } : {}) };
}
const SING = { morceaux: 'morceau', rouleaux: 'rouleau', bocaux: 'bocal' }, plurM = (m, q) => enAnglais() ? (x => q <= 1 ? x : x === 'leaf' ? 'leaves' : x + 's')(MOTS_EN[m] || m) : q < 2 ? m : /eau$/.test(m) ? m + 'x' : m === 'bocal' ? 'bocaux' : m + 's';
const QTE = { .25: '¼', .33: '⅓', .5: '½', .67: '⅔', .75: '¾' };
function quantite(i, f = 1) {
  const q = i.q * f, nbr = (x, d) => (+x).toLocaleString(enAnglais() ? 'en' : 'fr-FR', { maximumFractionDigits: d }); if (!q) return '';
  const en = enAnglais(); if (['p', 'cs', 'cc', 'cup'].includes(i.u)) { const e = Math.floor(q + .05), r = q - e; let s = ''; if (r > .1) s = QTE[Object.keys(QTE).reduce((m, x) => Math.abs(x - r) < Math.abs(m - r) ? x : m)]; return ((e || '') + (s && e ? ' ' : '') + s || nbr(q, 2)) + (i.u === 'p' ? (i.m ? ' ' + plurM(i.m, q) : '') : i.u === 'cs' ? (en ? ' tbsp' : ' c. à soupe') : i.u === 'cc' ? (en ? ' tsp' : ' c. à café') : (en ? ' cup' : ' tasse') + (q > 1 ? 's' : '')); }
  if (i.u === 'pincee') return nbr(Math.max(1, Math.round(q)), 0) + (en ? (Math.round(q) > 1 ? ' pinches' : ' pinch') : Math.round(q) > 1 ? ' pincées' : ' pincée');
  return nbr(q, q < 10 ? 1 : 0) + ' ' + i.u;
}
const de = n => /^(?!y[aeo])([aeiouyàâéèêîôœ]|hui|her)/i.test(n) ? 'd’' : 'de ';
/* A food named with a word we know is shown in the app's language; anything else stays as typed */
let DUO_C = null; const nomFr = id => NOMS_FR[id] || PAR_ID[id].noms[0];
const nomAffiche = i => {
  if (!i.id || !PAR_ID[i.id] || typeof NOMS_EN === 'undefined') return i.nom; const n = cle(i.nom), a = PAR_ID[i.id], e = NOMS_EN[i.id], des = i.u === 'p' && !i.m && i.q > 1;
  DUO_C ??= [DUO, DUO_FR].map(o => Object.fromEntries(Object.entries(o).map(([k, v]) => [cle(k), v]))); const vu = x => x.some(y => cle(y) === n);
  if (enAnglais()) { if (DUO_C[0][n]) return DUO_C[0][n]; if (cle(a.noms[0]) !== n && cle(nomFr(i.id)) !== n) return i.nom; const x = e[0]; return (des || /s$/.test(i.nom)) && !/s$|^(pasta|spinach|shrimp|parsley|garlic|bread)$/.test(x) ? e.find(y => y === x + 's' || y === x + 'es') || x + 's' : x; }
  if (vu(a.noms) || cle(nomFr(i.id)) === n) return i.nom; if (DUO_C[1][n]) return DUO_C[1][n]; if (cle(e[0]) !== n) return i.nom; const x = nomFr(i.id); return des && !/ |[sx]$/.test(x) ? x + 's' : x;
};
const ecrireLigne = i => { const q = quantite(i), n = nomAffiche(i); return q ? q + ' ' + (i.u === 'p' && !i.m ? '' : enAnglais() ? (i.m || i.u === 'pincee' ? 'of ' : '') : de(n)) + n : n; };
/* Keeps known values when the name has not changed */
function majLigne(ancien, texte) { const n = lireLigne(texte); if (!n) return null; if (ancien && (norm(ancien.nom) === norm(n.nom) || norm(nomAffiche(ancien)) === norm(n.nom))) { for (const k of ['id', 'v', 'f', 'r', 'piece', 'd', 'ref0', 'pm', 'src']) if (ancien[k] !== undefined && !(k === 'pm' && n.m !== ancien.m)) n[k] = ancien[k]; n.nom = ancien.nom; } return n; }
if (typeof module !== 'undefined') module.exports = { lireLigne, ecrireLigne, majLigne, quantite };
