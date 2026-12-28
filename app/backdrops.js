/* Backdrops: one photo per kind of dish, its tint and focal point (x, y in %).
   Public domain photos (CC0), Wikimedia Commons / Unsplash. type: calculation settings (nutrition.js). */
const DECORS = {
  choco:    ['Gâteau au chocolat', 'gateau',   '#36161b', 50, 60], cake:     ['Cake, gâteau nature', 'gateau', '#25223f', 55, 45],
  brownie:  ['Brownie, fondant',   'gateau',   '#2d1a0d', 72, 50], cookie:   ['Cookies, biscuits',   'cookie', '#301c0c', 48, 55],
  muffin:   ['Muffins',            'muffin',   '#182b20', 52, 52], crepe:    ['Pancakes, crêpes',    'crepe',  '#151f2f', 74, 50],
  tarte:    ['Tarte sucrée',       'tarte',    '#0b2c32', 52, 58], verrine:  ['Verrine, yaourt',     'glace',  '#351326', 50, 60],
  glace:    ['Glace',              'glace',    '#33203a', 48, 45], bowl:     ['Bowl sucré',          'glace',  '#0e2244', 46, 48],
  boisson:  ['Smoothie, boisson',  'smoothie', '#3c161b', 50, 62], pain:     ['Pain, brioche',       'pain',   '#2c1c10', 38, 60],
  pates:    ['Pâtes',              'pates',    '#1d2917', 34, 50], nouilles: ['Nouilles, wok',       'pates',  '#201c29', 50, 60],
  riz:      ['Riz, paella, curry', 'bol',      '#3b1809', 50, 50], pizza:    ['Pizza',               'pizza',  '#3e100c', 40, 50],
  gratin:   ['Gratin, poêlée',     'gratin',   '#291e18', 48, 50], soupe:    ['Soupe, velouté',      'soupe',  '#3f2306', 55, 55],
  salade:   ['Salade, bowl',       'salade',   '#331811', 58, 45], legumes:  ['Légumes',             'gratin', '#0c122c', 16, 50],
  poulet:   ['Poulet, dinde',      'volaille', '#2b1a22', 45, 62], viande:   ['Viande',              'viande', '#1d2b13', 28, 60],
  mijote:   ['Plat mijoté',        'viande',   '#30160f', 64, 60], poisson:  ['Poisson',             'poisson', '#281b10', 50, 70],
  burger:   ['Burger',             'burger',   '#112b32', 45, 60], sandwich: ['Sandwich, wrap',      'burger', '#221d2b', 50, 60],
  oeuf:     ['Œufs, toast',        'oeuf',     '#3b1e0d', 52, 52], cuisine:  ['Autre',               'gratin', '#27170f', 62, 45]
};
for (const k in DECORS) { const [nom, type, teinte, x, y] = DECORS[k]; DECORS[k] = { nom, type, teinte, x, y, src: 'backdrops/' + k + '.webp' }; }
/* Pick the backdrop from a title or ingredients, French and English */
const MOTS_DECOR = [[/(burrito|buddha|poke|rice|chicken|poulet|salmon|saumon)( \w+)? bowl|bowl (de |au )?(poulet|saumon|boeuf)/, 'salade'], [/banana ?bread|zucchini bread/, 'cake'], [/chocolate cake|chocolate lava/, 'choco'], [/ice cream/, 'glace'], [/fudge/, 'brownie'], [/shortbread|cookies?\b/, 'cookie'], [/waffle/, 'crepe'], [/mac n cheese|casserole|shepherd|pot pie|bake\b/, 'gratin'], [/cheesecake|\bpie\b|cobbler/, 'tarte'], [/pudding|parfait/, 'verrine'], [/oatmeal|smoothie bowl/, 'bowl'], [/noodle|stir fry/, 'nouilles'], [/pasta|lasagna/, 'pates'], [/\bsoup|chowder/, 'soupe'], [/quesadilla/, 'sandwich'], [/salad\b/, 'salade'], [/\bstew|\bchili\b/, 'mijote'], [/\bbread|\brolls?\b/, 'pain'], [/salmon|\btuna|\bfish|\bcod\b|shrimp|prawn|seafood/, 'poisson'], [/chicken|turkey|\bduck\b/, 'poulet'], [/\bbeef|\blamb\b|meatball|\bmeat/, 'viande'], [/fried rice|\brice\b/, 'riz'], [/\beggs?\b|frittata|shakshuka/, 'oeuf'], [/chocolate/, 'choco'], [/vegetable|zucchini|carrot|eggplant/, 'legumes'], [/\bcake\b/, 'cake'], [/brownie|fondant|moelleux|coulant/, 'brownie'], [/cookie|biscuit|sable|financier|macaron/, 'cookie'], [/muffin|cupcake|madeleine/, 'muffin'], [/pancake|crepe|gaufre|blini/, 'crepe'],
  [/pizza|focaccia/, 'pizza'], [/quiche|gratin|lasagne|parmentier|tian|poelee|mac and cheese|gnocchi/, 'gratin'], [/tarte|crumble|clafoutis|cheesecake/, 'tarte'], [/glace|sorbet/, 'glace'],
  [/smoothie bowl|acai|granola|porridge|overnight/, 'bowl'], [/smoothie|shake|jus |boisson|cocktail|latte/, 'boisson'], [/verrine|yaourt|tiramisu|panna|mousse|pudding|skyr|creme dessert|riz au lait|compote/, 'verrine'],
  [/nouille|ramen|wok|pad thai|nem|chinois|asiat/, 'nouilles'], [/pates|spaghetti|tagliatelle|penne|carbonara|bolo|macaroni|raviol/, 'pates'], [/soupe|veloute|potage|gaspacho|bouillon/, 'soupe'],
  [/burger/, 'burger'], [/wrap|tacos|sandwich|kebab|fajita|burrito|panini|croque/, 'sandwich'], [/salade|bowl|taboule|poke/, 'salade'], [/risotto|riz|paella|curry|couscous|tajine/, 'riz'],
  [/pain|brioche|baguette|bun/, 'pain'], [/saumon|thon|poisson|cabillaud|crevette|colin|truite|sardine/, 'poisson'], [/poulet|dinde|volaille|canard|nugget/, 'poulet'],
  [/mijote|ragout|bourguignon|blanquette|chili|daube|pot au feu/, 'mijote'], [/boeuf|steak|veau|agneau|merguez|viande|kefta/, 'viande'], [/oeuf|omelette|toast/, 'oeuf'],
  [/chocolat|foret noire|opera/, 'choco'], [/gateau|cake|quatre quarts|savarin/, 'cake'], [/legume|courgette|brocoli|carotte|aubergine|lentille|haricot/, 'legumes']];
const devinerDecor = t => { t = norm(t); return MOTS_DECOR.find(m => m[0].test(t))?.[1] || null; };
/* Recipes saved with the first version */
const ANCIEN = { gateau: 'cake', bol: 'salade', volaille: 'poulet', smoothie: 'boisson', glace: 'verrine' };
const decorDe = r => DECORS[r.deco] ? r.deco : r.type === 'gateau' && r.coul === 'chocolat' ? 'choco' : DECORS[ANCIEN[r.type]] ? ANCIEN[r.type] : DECORS[r.type] ? r.type : 'cuisine';
if (typeof module !== 'undefined') module.exports = { DECORS };
