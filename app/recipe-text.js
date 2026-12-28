/* Text read from an image (lines with their position) -> recipe draft. No access to the page or the internet. */
const T_ING = /^\W*(les |liste des )?ingr[eé]dients?\b/i, T_PREP = /^\W*(la |les |the |mode de )?(pr[eé]parations?|[eé]tapes?|instructions?|r[eé]alisation|d[eé]roul[eé]|m[eé]thode|recette|directions?|method|steps?|how to (make|cook)( it)?|cooking)\s*(de la recette)?\s*(:|$|\[|\d)/i;
const T_STOP = /^\W*((les )?commentaires?|(nos )?astuces?|remarques?|conseils?|notes?\b|le petit plus|voir (les|plus|aussi)|j.aime|partager|ajouter|imprimer|enregistrer|valeurs nutri|informations nutri|vous aimerez|publicit|suggestions?|ustensiles?|mat[eé]riel|(recipe |cook'?s )?(notes|tips)\b|(\d+ )?comments?\b|reviews?\b|nutrition( facts| info.*)?\s*(:|$)|share\b|save (recipe|this)|print\b|equipment|you (may|might)|related|more (recipes|like))|^\s*#/i;
const CHIFFRE = '(?:\\d+\\s+\\d+\\s*/\\s*\\d+|\\d+\\s*[½¼¾⅓⅔]|[½¼¾⅓⅔]|\\d+\\s*/\\s*\\d+|\\d+(?:[.,]\\d+)?(?:\\s*(?:-|–|à|to)\\s*\\d+(?:[.,]\\d+)?)?)', MES = '(?:kg|g|gr|grammes?|ml|cl|dl|l|litres?|c(?:uill?\\S*|\\.)?\\s*[àa]\\.?\\s*(?:s(?:oupe|\\.)?|c(?:af[eé]|\\.)?|th[eé])|cs|cc|c\\.s\\.?|c\\.c\\.?|càs|càc|cas|cac|pinc[eé]es?|sachets?|tranches?|gousses?|feuilles?|pots?|bo[iî]tes?|briques?|verres?|tasses?|brins?|bouquets?|bottes?|poign[eé]es?|cubes?|boules?|pav[eé]s?|filets?|pi[eè]ces?|morceaux?|paquets?|cups?|tbsps?|tbs|tablespoons?|tsps?|teaspoons?|fl\\.?\\s*oz|oz|ounces?|lbs?|pounds?|pints?|quarts?|cloves?|slices?|cans?|tins?|jars?|packets?|packs?|packages?|handfuls?|bunch(?:es)?|sprigs?|sticks?|stalks?|pinch(?:es)?|dash(?:es)?|leaf|leaves|fillets?|balls?|pieces?|scoops?|heads?|knobs?)';
const QTE_SEULE = new RegExp('^(?:environ )?' + CHIFFRE + '\\s*(?:' + MES + ')?\\.?$', 'i'), QTE_DEBUT = new RegExp('^(?:environ )?' + CHIFFRE + '\\s*(?:' + MES + '(?![a-zà-ÿ])|\\S)', 'i'), PUCE = /^\s*(?:[-–•*·✓✔☐□○●▪►>]+|[o0](?=\s\d))\s*/;
const N_PERS = /(\d{1,3})(?:\s*(?:-|à|\/)\s*(\d{1,3}))?\s*(personnes?|pers\b\.?|parts?\b|portions?|convives|cr[eê]pes?|cookies?|biscuits?|muffins?|pancakes?|gaufres?|brownies?|tranches?\b(?! de)|verrines?|bols?\b(?! de)|assiettes|burgers?|wraps?|pi[eè]ces?\b(?! (?:de|of))|boules?\b(?! de)|servings?|people|persons?|serves|slices?\b(?! (?:of|[a-z]))|crepes?|waffles?|balls?\b(?! of)|bars?|bowls?|plates?)/i, N_PERS2 = /(?:personnes?|portions?|parts|convives|serves|servings?|makes|yields?|feeds)\s*:?\s*(\d{1,3})\b/i;
const U_LUE = [[/^slice/i, 'tranche'], [/^(waffle|ball|bar\b|bars)/i, 'pièce'], [/^plate/i, 'assiette'], [/^(cr[eê]pe|cookie|biscuit|muffin|pancake|gaufre|brownie|burger|wrap|pi[eè]ce|boule)/i, 'pièce'], [/^tranche/i, 'tranche'], [/^(verrine)/i, 'verre'], [/^bol/i, 'bol'], [/^assiette/i, 'assiette'], [/^part/i, 'part']];
const med = l => [...l].sort((a, b) => a - b)[l.length >> 1] || 0;
const phrase = t => t && t === t.toUpperCase() && /[A-ZÀ-Ý]{4}/.test(t) ? t.charAt(0) + t.slice(1).toLowerCase() : t;

/* Strips an ingredient line down to the food; one line may hold several */
function morceaux(t) {
  t = t.replace(PUCE, '').replace(/\[.*?(\]|$)/g, '').replace(/\(.*?(\)|$)/g, ' ').replace(/\s+/g, ' ').replace(/[\s,;.:]+$/, '').trim(); if (!t) return [];
  let p = t.split(new RegExp('\\s*(?:,|;|\\+| et | and )\\s*(?=' + CHIFFRE + '\\s*(?:' + MES + '\\s|[a-zà-ÿ]{3}))', 'i'));
  p = p.flatMap(x => QTE_DEBUT.test(x) || /^(une?|deux|trois|quatre|cinq|six|quelques|un peu|an?|one|two|three|half|some|the juice|juice|the zest|zest)\s/i.test(x) ? [x] : x.split(/\s*[,;+]\s*|\s+(?:et|and|&)\s+(?=[a-zà-ÿ’']+$|[a-zà-ÿ]+ (?:du|de) )/i));
  return p.map(x => x.replace(/^(environ|ou|et|about|approx\.?|and|or|plus)\s+/i, '').replace(/\s+(ou|soit|or|plus)\s+.*$/i, '').replace(/,.*$/, '').replace(/\s+(coup[eé]|[eé]minc|hach[eé]e?s? (fin|gros)|finement|pel[eé]|[eé]pluch|d[eé]noyaut|r[aâ]p[eé]e?s? (fin)|du moulin|fra[iî]chement|bien m[uû]r|[aà] temp[eé]rature|par exemple|pour (le|la|les|d[eé]corer|servir|badigeonner|graisser)|selon|au go[uû]t|facultatif|en (d[eé]s|lamelles|rondelles|morceaux|cubes|tranches)|environ|to taste|for (the|serving|garnish|dusting|greasing|frying)|cut into|at room temperature|as needed|optional).*$/i, '').replace(/^(?=\D)(finely |roughly |thinly )?(chopped|sliced|diced|minced) (?=\S)/i, '').trim()).filter(x => /[a-zà-ÿ]{2}/i.test(x));
}
const connu = i => !!(i && (i.id || i.v)), semble = t => { const m = morceaux(t); return m.length > 0 && !/^\d{1,2}\s*[.)]\s+[A-ZÀ-Ý]/.test(t) && m.some(x => { const i = QTE_DEBUT.test(x) && x.split(' ').length < 11 && lireLigne(x); return i && (i.id || (i.v && i.u !== 'p')); }); };

/* Amounts set apart from names (cards, tables): put back together */
function assembler(z, W) {
  const q = z.filter(l => QTE_SEULE.test(l.t.replace(PUCE, ''))), n = z.filter(l => !q.includes(l)); if (q.length < 2 || q.length < z.length * .25) return null;
  const cx = l => l.x + l.w / 2, vertical = s => { let v = 0; for (const a of q) if (n.some(b => proche(a, b, s))) v++; return v; }, proche = (a, b, s) => { const d = (b.y - a.y) * s / a.h; return d > .5 && d < 2.6 && (Math.abs(cx(a) - cx(b)) < W * .07 || Math.abs(a.x - b.x) < W * .03); };
  const rang = q.filter(a => n.some(b => Math.abs(a.y - b.y) < a.h * .5)).length, bas = vertical(1), haut = vertical(-1), out = [], pris = new Set();
  const mode = rang >= Math.max(bas, haut) ? 0 : bas >= haut ? 1 : -1;
  for (const a of q) {
    const c = n.filter(b => !pris.has(b) && (mode ? proche(a, b, mode) : Math.abs(a.y - b.y) < a.h * .55)).sort((b, d) => mode ? Math.abs(b.y - a.y) - Math.abs(d.y - a.y) : Math.abs(cx(b) - cx(a)) - Math.abs(cx(d) - cx(a)))[0]; if (!c) continue; pris.add(c); let nom = c.t.replace(PUCE, '');
    if (mode === 1) { const s = n.find(b => !pris.has(b) && b !== c && b.y > c.y && b.y - c.y < c.h * 1.5 && Math.abs(cx(b) - cx(c)) < W * .07); if (s) { pris.add(s); nom += ' ' + s.t; } }
    out.push({ y: a.y, h: a.h, x: a.x, t: a.t.replace(PUCE, '') + ' ' + (/^(kg|g|gr|ml|cl|l)$/i.test(a.t.replace(/^[^a-z]+/i, '')) || /[a-zé]$/i.test(a.t) ? 'de ' : '') + nom });
  }
  n.filter(b => !pris.has(b) && !mode && b.t.length < 40).forEach(b => out.push({ y: b.y, h: b.h, x: b.x, t: b.t }));
  out.sort((a, b) => a.y - b.y); let r = 0; out.forEach((o, i) => o.r = i && o.y - out[i - 1].y > o.h * .8 ? ++r : r); return out.sort((a, b) => a.r - b.r || a.x - b.x).map(o => o.t);
}
/* Joins sentences broken at the end of a line */
function recoller(z, W, nouveau) {
  const out = []; for (const l of [...z].sort((a, b) => a.y - b.y || a.x - b.x)) {
    const p = [...out].reverse().find(o => l.y - o.y1 > l.h * .4 && l.y - o.y1 < l.h * 2 && l.x > o.x - W * .03 && l.x < o.x + W * .14); if (p && !nouveau(l, p)) { p.t = p.t.replace(/([a-zà-ÿ])-$/, '$1') + ' ' + l.t; p.y1 = l.y; p.der = l; } else out.push({ t: l.t, x: l.x, y: l.y, y1: l.y, h: l.h, der: l }); } return out;
}
function lireRecette(lignes, W, vraiTexte) {
  const L = lignes.map(l => ({ ...l, t: l.t.replace(/[’‘`]/g, '’').replace(/\bEuf/g, 'Œuf').replace(/\boeuf/g, 'œuf').trim() })).filter(l => l.t && !/^\d{1,2}[:h]\d{2}$/.test(l.t)), H = med(L.map(l => l.h)) || 1;
  const ti = L.find(l => T_ING.test(l.t)), apres = ti ? ti.y : -1, tp = L.filter(l => T_PREP.test(l.t) && l !== ti && !/\d\s*min/i.test(l.t) && (!ti || l.y > ti.y - ti.h * 3)).sort((a, b) => a.y - b.y).find(l => !ti || l.y > ti.y + ti.h || Math.abs(l.x - ti.x) > W * .2);
  let zi = [], zp = [];
  if (ti) {
    const cote = tp && Math.abs(tp.y - ti.y) < ti.h * 4 && Math.abs(tp.x - ti.x) > W * .2, stop = L.filter(l => T_STOP.test(l.t) && l.y > ti.y + ti.h).map(l => l.y).sort((a, b) => a - b);
    if (cote) { const sep = Math.max(ti.x, tp.x) - W * .02, g = l => l.x < sep, a = ti.x < tp.x; zi = L.filter(l => l !== ti && l !== tp && l.y > ti.y + ti.h * .5 && g(l) === a); zp = L.filter(l => l !== tp && l !== ti && l.y > tp.y + tp.h * .5 && g(l) !== a); }
    else { const y1 = tp && tp.y > ti.y ? tp.y : Infinity, y2 = stop.find(y => y > ti.y) ?? Infinity; zi = L.filter(l => l.y > ti.y + ti.h * .5 && l.y < Math.min(y1, y2) - H * .3); if (tp) zp = L.filter(l => l.y > tp.y + tp.h * .5 && l.y < (stop.find(y => y > tp.y) ?? Infinity) - H * .3); }
  } else if (tp) { zi = L.filter(l => l.y < tp.y); zp = L.filter(l => l.y > tp.y + tp.h * .5); }
  const pers = l => N_PERS.test(l.t) && l.t.length < 34 && !semble(l.t) || N_PERS2.test(l.t) && l.t.length < 34, bruit = l => /^(for the|to serve|for) [^\d]{3,40}:?$/i.test(l.t) && !semble(l.t) || /^[\W\d]{1,2}$/.test(l.t) && !/^[\d½¼¾⅓⅔]+$/.test(l.t) || /^(pour (la|le|les|l’) [^\d]{3,40}|.{3,40}:)$/i.test(l.t) && !semble(l.t) || pers(l) || T_STOP.test(l.t) || /^\[?\s*modifier/i.test(l.t) || /^(https?|www\.|@)/i.test(l.t);
  const enLigne = z => { z = z.filter(l => !bruit(l)); const a = assembler(z, W); if (a) return a; const puces = z.filter(l => PUCE.test(l.t) || QTE_DEBUT.test(l.t)).length > z.length * .5; return recoller(z, W, (l, p) => vraiTexte || PUCE.test(l.t) || QTE_DEBUT.test(l.t) || (puces ? /^[A-ZÀ-Ý]/.test(l.t) && l.x <= p.x + W * .01 : /^[A-ZÀ-ÝŒ]/.test(l.t) || !/^(de |du |d’|et |ou |of |and |or |\()/.test(l.t))).map(o => o.t); };
  let brut = enLigne(zi); if (brut.filter(semble).length < 2 && !(ti && brut.length)) { brut = enLigne(L.filter(l => !zp.includes(l))).filter(semble); }
  const ing = brut.flatMap(morceaux).map(lireLigne).filter(i => i && i.nom.length < 61 && i.nom.split(' ').length < 9).slice(0, 40);

  let n = 0, uLue = '', quoi = '', gens = false; for (const l of [...L].sort((a, b) => (b === ti) - (a === ti))) { let m = l.t.match(N_PERS); if (m && !semble(l.t) && +m[1] > 0 && (l.t.length < 60 || /pour \d/i.test(l.t))) { n = m[2] ? Math.round((+m[1] + +m[2]) / 2) : +m[1]; uLue = U_LUE.find(x => x[0].test(m[3]))?.[1] || ''; gens = /^(pers|part|portion|conv|serv|people)/i.test(m[3]); if (!/^(pers|part|portion|conv|pi|tranche|bol|assiette|boule|serv|people|slice|ball|bar|bowl|plate)/i.test(m[3])) quoi = m[3]; break; } m = l.t.match(N_PERS2); if (m && +m[1] > 0) { n = +m[1]; gens = true; break; } }

  // title: the biggest line above the ingredients, dish names get a small bonus
  const haut = ti ? L.filter(l => l.y < apres - H * .3) : L.filter(l => !zp.includes(l) && !semble(l.t)); let best = null;
  for (const l of haut) {
    const t = l.t.replace(/^.*[/›>|]\s*/, '').trim(), mots_ = t.split(/\s+/).length; if (t.length < 4 || t.length > 70 || mots_ > 10 || /[.,;:!?]$/.test(t) && !/!$/.test(t) || /^\d+([.,]\d+)?\s*(\/|%|min|h\b)|avis|kcal|\bmin\b|cuisson|pr[eé]paration|suivre|@|\.com|\.fr|^\d+$|(prep|cook|total) time|reviews?\b|follow|\bserves\b|servings/i.test(t) || T_PREP.test(t) || T_ING.test(t) || pers(l) || semble(t) || (t.match(/[a-zà-ÿ]/gi) || []).length < t.length * .6) continue;
    const voisin = haut.some(o => o !== l && Math.abs(o.h - l.h) < l.h * .2 && Math.abs(o.x - l.x) < W * .03 && Math.abs(o.y - l.y) < l.h * 2 && o.t.length > 40 && l.h < H * 1.25), s = l.h / H * (devinerDecor(t) ? 1.7 : 1) * (t === t.toUpperCase() && mots_ > 1 ? 1.35 : 1) * (mots_ === 1 ? .7 : 1) * (voisin ? .6 : 1); if (!best || s > best.s) best = { s, l, t };
  }
  let titre = ''; if (best && best.s >= 1.35) { titre = best.t; const pareil = (l, c) => Math.abs(l.h - c.h) < c.h * .22 && c.h > H * 1.15 && titre.length + l.t.length < 80 && !T_STOP.test(l.t) && (Math.abs(l.x - c.x) < W * .04 || Math.abs(l.x + l.w / 2 - c.x - c.w / 2) < W * .05);
    let c = best.l; for (const l of haut.filter(l => l.y < c.y).sort((a, b) => b.y - a.y)) if (pareil(l, c) && c.y - l.y < c.h * 1.9 && /[a-zà-ÿ]{3}/i.test(l.t)) { titre = l.t + ' ' + titre; c = l; } else break; c = best.l; for (const l of haut.filter(l => l.y > c.y).sort((a, b) => a.y - b.y)) if (pareil(l, c) && l.y - c.y < c.h * 1.9) { titre += ' ' + l.t; c = l; } else if (l.y - c.y > c.h * 2.5) break; titre = phrase(titre.replace(/^[^\p{L}\d]+|[^\p{L}\d)!?]+$/gu, '')); }

  // steps
  const num = l => /^\s*(\d{1,2}\s*[.)\-:]\s*|(?:[eé]tape|step)\s*\d+\s*:?\s*)(?=\S|$)/i.test(l.t), zq = zp.filter(l => !bruit(l) && !/^(temps|cuisson|repos|prep|cook|total)\b.{0,14}\d/i.test(l.t)), numerote = zq.filter(num).length >= 2, pas = med(zq.map((l, i) => i ? l.y - zq[i - 1].y : 0).filter(x => x > 0)) || H * 1.4;
  const etapes = recoller(zq, W, (l, p) => vraiTexte ? !numerote || num(l) : numerote ? num(l) : PUCE.test(l.t) || l.y - p.y1 > pas * 1.35 || /[.!?…)😋]\s*$/.test(p.der.t) && /^[A-ZÀ-ÝŒ]/.test(l.t) && (p.der.w < W * .55 || l.y - p.y1 > l.h * 1.7)).map(o => o.t.replace(/^\s*(\d{1,2}\s*[.)\-:]\s*|(?:[eé]tape|step)\s*\d+\s*:?\s*)/i, '').replace(PUCE, '').replace(/\s+/g, ' ').trim()).filter(t => t.length > 8).slice(0, 14).map(t => t.slice(0, 420));

  const gros = [...ing].map(i => [i, grammes(i) || 0]).filter(x => !['eau', 'sel', 'lait'].includes(x[0].id)).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => nomAffiche(x[0]).replace(/ (de|en|à) .*/, ''));
  const sugg = titre ? '' : quoi ? phrase(quoi.charAt(0).toUpperCase() + quoi.slice(1).toLowerCase()) : gros.length ? (gros[0].charAt(0).toUpperCase() + gros[0].slice(1) + (gros[1] ? tr(' et ') + gros[1] : '')) : '';
  return { titre, sugg, n, uLue, gens, ing, etapes };
}
if (typeof module !== 'undefined') module.exports = { lireRecette };
