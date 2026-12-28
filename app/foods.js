/* Values per 100 g. Source: Ciqual 2025 table (Anses) where the value was looked up, usual averages otherwise.
   id | French names | kcal | protein | carbs | of which sugars | fat | of which saturated | fibre | salt | flags | weight of one piece (g) | density (g/ml)
   flags: f = fruit, vegetable or pulse; r = red meat; e = water. English names are in food-names.js */
const BRUT = `
farine|farine,farine de ble,farine t45,farine t55,farine t65|350|9|73.7|1.5|1|0.2|3|0|||0.55
farine-complete|farine complete,farine t110,farine t150,farine integrale|340|12|65|2|2.2|0.4|9|0|||0.55
farine-avoine|farine d avoine|375|13|60|1|7|1.3|9|0|||0.45
farine-epeautre|farine d epeautre|348|13|66|2|2.5|0.4|7|0|||0.55
farine-riz|farine de riz|357|6.5|79|0.3|1|0.3|1.5|0|||0.6
farine-coco|farine de coco|350|18|22|9|13|11|38|0.1|||0.5
farine-pois-chiche|farine de pois chiche|370|22|53|4|6|0.7|11|0.03|||0.45
maizena|maizena,fecule,fecule de mais,fecule de pomme de terre,amidon de mais|352|0.4|87|0|0.1|0|0.5|0.03|||0.6
avoine|flocons d avoine,avoine,son d avoine|370|12.5|59|1|7|1.3|10|0|||0.4
chapelure|chapelure,panko|365|11.5|72|5|2.5|0.5|4.5|1.3|||0.45
sucre|sucre,sucre blanc,sucre en poudre,sucre semoule,sucre glace|399|0|99.7|99.7|0|0|0|0||5|0.85
sucre-roux|sucre roux,cassonade,sucre de canne,vergeoise,sucre complet,rapadura,sucre muscovado|389|0.1|97|96|0|0|0|0.05|||0.85
sucre-vanille|sucre vanille|395|0|98|98|0|0|0|0||7.5|0.85
sucre-coco|sucre de coco|380|1.3|92|87|0.4|0.3|2|0.3|||0.8
miel|miel|331|0.7|82.1|80|0|0|0|0.01|||1.4
sirop-erable|sirop d erable|265|0|66|60|0.1|0|0|0.02|||1.3
sirop-agave|sirop d agave|305|0.1|75|73|0.2|0|0.5|0|||1.35
erythritol|erythritol,edulcorant,stevia,sucralose|20|0|0|0|0|0|0|0|||0.8
confiture|confiture,gelee de fruits|245|0.4|60|58|0.1|0|1.2|0.03|||1.3
compote|compote,compote de pommes,compote sans sucres ajoutes|52|0.3|11.5|10|0.2|0|1.6|0|f|100|1.05
chocolat-noir|chocolat noir,chocolat,chocolat patissier,chocolat dessert,chocolat noir patissier|560|7|47|39|37|22|9|0.02||10|
chocolat-noir-70|chocolat noir 70,chocolat noir 85|591|10.4|26.9|24|46.3|28|11|0.02||10|
chocolat-lait|chocolat au lait|550|7.5|58.9|56|30.8|18.5|2|0.22||10|
chocolat-blanc|chocolat blanc|563|6.2|57.1|57|34.2|20.5|0|0.25||10|
pepites|pepites de chocolat|500|5.5|56|51|27|16|6.5|0.02|||0.65
cacao|cacao,cacao en poudre,cacao non sucre,poudre de cacao|390|22|14|1|21|12.5|29|0.05|||0.45
nutella|pate a tartiner,nutella|540|6.3|57.5|56|31|10.6|3.5|0.1|||1.2
beurre|beurre,beurre doux,beurre mou,beurre fondu|753|0.6|0.7|0.7|83|54|0|0.03|||0.92
beurre-sale|beurre sale,beurre demi sel|735|0.6|0.6|0.6|81|53|0|2|||0.92
beurre-leger|beurre leger,beurre allege|390|0.3|3.6|1|41.7|26|0|0.6|||0.95
margarine|margarine|640|0.2|0.5|0.3|71|20|0|0.6|||0.92
huile|huile,huile vegetale,huile neutre,huile de tournesol|900|0.3|0|0|100|11|0|0|||0.92
huile-olive|huile d olive|899|0.3|0|0|99.9|15|0|0|||0.92
huile-colza|huile de colza|900|0|0|0|100|7.3|0|0|||0.92
huile-coco|huile de coco|899|0.2|0|0|99.9|85|0|0|||0.92
huile-sesame|huile de sesame|899|0|0|0|99.9|14.5|0|0|||0.92
creme|creme,creme fraiche,creme fraiche epaisse,creme liquide,creme entiere|285|2.3|2.6|2.6|29.9|20|0|0.08|||1
creme-legere|creme legere,creme liquide legere,creme allegee|165|2.8|4.5|4|15|10|0|0.1|||1.02
creme-soja|creme de soja,creme vegetale|175|2.5|2|1.5|17|2.5|1|0.1|||1.02
lait-coco|lait de coco,creme de coco|190|1.8|3.5|2.8|18.5|16.5|0.5|0.05|||0.98
lait|lait,lait demi ecreme|48|3.5|5|5|1.6|1|0|0.1|||1.03
lait-entier|lait entier|65|3.5|4.8|4.8|3.6|2.3|0|0.1|||1.03
lait-ecreme|lait ecreme|34|3.6|5|5|0.1|0.05|0|0.1|||1.03
lait-amande|lait d amande,boisson amande|25|0.6|2.6|2.3|1.2|0.1|0.4|0.12|||1.02
lait-avoine|lait d avoine,boisson avoine|46|0.7|7.5|4|1.4|0.2|0.8|0.1|||1.03
lait-soja|lait de soja,boisson soja|38|3.4|1|0.6|2|0.3|0.6|0.06|||1.03
lait-concentre|lait concentre sucre|325|8|55|55|8.5|5.4|0|0.25|||1.3
yaourt|yaourt,yaourt nature,yaourt brasse|50|3.8|4.3|4.3|1.7|1.1|0|0.13||125|1.03
yaourt-0|yaourt 0,yaourt nature 0|39|4.2|4.9|4.9|0.05|0|0|0.14||125|1.03
yaourt-grec|yaourt grec,yaourt a la grecque|103|3|3.7|3.7|8.2|5.3|0|0.1||125|1.03
fromage-blanc|fromage blanc|76|7.3|3.9|3.9|3.2|2.1|0|0.1|||1.03
fromage-blanc-0|fromage blanc 0|48|7.3|4.2|4.2|0.05|0|0|0.1|||1.03
skyr|skyr|58|10|4|4|0.2|0.1|0|0.1|||1.03
petit-suisse|petit suisse|140|9.3|3.5|3.5|9.7|6.4|0|0.1||60|
mascarpone|mascarpone|369|6|3.1|3.1|37|25|0|0.1|||1
ricotta|ricotta|150|9|4|4|11|7.2|0|0.4|||1
cottage|cottage cheese,cottage|98|11.5|3|3|4.3|2.7|0|0.8|||1
fromage-frais|fromage frais,philadelphia,cream cheese,saint moret|230|5.8|4|4|21|14|0|0.75|||1
mozzarella|mozzarella|227|16.5|0.7|0.7|17.7|11.5|0|0.6||125|
parmesan|parmesan,parmesan rape,grana padano,pecorino|411|31.1|1.1|0|31|20|0|1.6|||0.45
gruyere|gruyere,emmental,fromage rape,comte,emmental rape,gruyere rape|400|28|0.7|0|32|20.5|0|0.8|||0.4
cheddar|cheddar,fromage a burger|405|24|1.5|0.5|33.5|20.5|0|1.8||20|
feta|feta|284|15.1|0.5|0.5|24.3|16|0|2.5||200|
chevre|chevre,buche de chevre,fromage de chevre|300|19|1|0.5|24.5|17|0|1.3||180|
raclette|raclette,reblochon,camembert|320|21|0.5|0.3|26|17|0|1.6|||
burrata|burrata|255|13|1.5|1.5|22|15|0|0.5||125|
halloumi|halloumi|320|22|2|2|25|17|0|2.7|||
oeuf|oeuf,oeuf entier,gros oeuf,oeuf moyen|140|12.8|0.3|0.3|9.8|2.7|0|0.31||55|1.03
blanc-oeuf|blanc d oeuf,blancs d oeuf,blanc|48|10.9|0.7|0.7|0.2|0|0|0.42||35|1.03
jaune-oeuf|jaune d oeuf,jaunes d oeuf,jaune|307|15.5|1.1|0.3|26.7|8.5|0|0.12||20|1.03
whey|whey,proteine en poudre,proteine,poudre de proteine,whey vanille,whey chocolat,isolate,caseine|385|77|7|5|5.5|3|1|0.5|||0.4
levure|levure,levure chimique,poudre a lever|110|0.1|27|0|0|0|0|25||11|0.9
levure-boulanger|levure de boulanger,levure boulangere|325|40|24|2|5|0.8|24|0.15||7|0.7
bicarbonate|bicarbonate,bicarbonate de soude|0|0|0|0|0|0|0|68|||1
sel|sel,sel fin,fleur de sel,gros sel|0|0|0|0|0|0|0|99|||1.2
poivre|poivre|300|10.9|39|1|4.4|1.5|25|0.05|||0.5
epices|epices,cannelle,paprika,curry,cumin,curcuma,muscade,noix de muscade,piment,gingembre en poudre,quatre epices,garam masala,herbes de provence,origan,thym,laurier|310|11|42|4|8|1.5|28|0.1|||0.45
vanille|vanille,extrait de vanille,arome vanille,gousse de vanille|200|0|13|13|0|0|0|0.02||3|0.95
gelatine|gelatine,agar agar|340|84|0|0|0|0|0|0.8||2|
eau|eau,eau tiede,eau froide,eau chaude,glacon,glacons|0|0|0|0|0|0|0|0|e|20|1
cafe|cafe,espresso|2|0.1|0|0|0|0|0|0|e||1
bouillon|bouillon,bouillon de volaille,bouillon de legumes,bouillon de boeuf|5|0.3|0.5|0.3|0.2|0.1|0|0.8|||1
bouillon-cube|cube de bouillon,bouillon cube|250|10|18|7|16|8|1|50||10|
pates|pates,spaghetti,penne,macaroni,tagliatelle,linguine,lasagnes,coquillettes,fusilli,rigatoni|355|12.5|70|3|1.6|0.3|3.5|0.01|||
pates-completes|pates completes,spaghetti complets|350|13.5|64|3|2.5|0.4|8|0.02|||
nouilles|nouilles,ramen,nouilles de riz,vermicelles|355|9|75|1|1.5|0.4|2.5|0.3|||
gnocchi|gnocchi|165|4.2|34|1|0.8|0.2|2.3|1.1|||
riz|riz,riz blanc,riz basmati,riz thai,riz rond,riz arborio|350|7.2|78|0.2|0.8|0.2|1.2|0.01|||0.85
riz-complet|riz complet|353|7.8|73|0.7|2.7|0.6|3.5|0.01|||0.85
riz-cuit|riz cuit,riz blanc cuit|155|3.2|33.2|0.1|0.7|0.2|0.8|0|||
semoule|semoule,couscous,boulgour|355|12.5|71|1.5|1.5|0.3|5|0.02|||0.8
quinoa|quinoa|360|13.5|59|3|6|0.7|7|0.01|||0.75
polenta|polenta,semoule de mais|355|8|77|1|1.5|0.2|3.5|0|||0.8
pomme-de-terre|pomme de terre,pommes de terre,patate|80|2|16.8|0.9|0.3|0.05|2|0.01||150|
patate-douce|patate douce|86|1.6|18|5.5|0.2|0.05|3|0.1||200|
pain|pain,baguette,pain blanc|287|8.3|58.3|3|1.4|0.3|3.5|1.3||30|
pain-complet|pain complet|234|8.7|41.2|3|1.7|0.4|7|1.1||35|
pain-mie|pain de mie,pain a hot dog|279|7.1|50|6|4.5|0.6|3.5|1.1||28|
pain-burger|pain burger,pain a burger,bun,brioche a burger|290|8.5|49|7|6|1.2|3|1.1||60|
brioche|brioche|375|8|51|13|15|7|2|1||40|
tortilla|tortilla,wrap,galette de ble|305|8|50|2.5|7.5|2.5|3.5|1.2||62|
biscuit|biscuits,speculoos,petit beurre,biscuit the|470|6.5|71|30|17|8|2.5|0.8||8|
pate-brisee|pate brisee|430|6|46|2|24|11|2|0.9||230|
pate-feuilletee|pate feuilletee|390|5.5|38|2|23.5|12|1.8|0.9||230|
pate-sablee|pate sablee|455|5.5|56|18|23|11|1.8|0.6||230|
pate-pizza|pate a pizza|265|7.5|50|2.5|3.5|0.5|2.5|1.3||260|
poulet|poulet,blanc de poulet,filet de poulet,escalope de poulet,aiguillettes de poulet|110|23.4|0|0|1.5|0.5|0|0.12||150|
cuisse-poulet|cuisse de poulet,haut de cuisse de poulet,pilon de poulet|170|18.5|0|0|10.5|2.9|0|0.2||150|
dinde|dinde,escalope de dinde,blanc de dinde|108|24|0|0|1.3|0.4|0|0.12||130|
jambon-volaille|blanc de volaille,jambon de dinde,jambon de poulet|105|20|1.5|1|2|0.6|0|1.8||35|
lardons-volaille|lardons de volaille,lardons de dinde,allumettes de volaille|140|18|1.5|1|7|2|0|2|||
boeuf-5|boeuf hache 5,steak hache 5,viande hachee 5|125|21|0|0|4.7|2.1|0|0.15|r|100|
boeuf-15|boeuf hache,steak hache,viande hachee,boeuf hache 15,steak hache 15|205|18.5|0|0|14.5|6.3|0|0.17|r|100|
boeuf|boeuf,steak,rumsteck,bavette,boeuf a braiser,paleron|140|21.5|0|0|6|2.5|0|0.13|r|150|
veau|veau,escalope de veau|115|21.5|0|0|3|1.1|0|0.2|r|130|
agneau|agneau,gigot,epaule d agneau|200|18.5|0|0|14|6.5|0|0.18|r|150|
merguez|merguez|381|12.8|2|0.5|36.3|15|0|2|r|55|
chorizo|chorizo de boeuf,chorizo de volaille|300|22|3|2|22|8|0|3.5|||
saumon|saumon,pave de saumon|200|20|0|0|13.4|2.5|0|0.12||130|
saumon-fume|saumon fume|180|22.5|0.5|0.5|10|1.8|0|3||35|
thon|thon,thon en boite,thon au naturel|111|26.8|0|0|0.4|0.1|0|0.8||140|
cabillaud|cabillaud,colin,merlu,poisson blanc,lieu|80|18|0|0|0.8|0.2|0|0.2||140|
crevettes|crevettes,gambas|90|20|0.3|0|0.9|0.2|0|0.9||10|
lentilles|lentilles,lentilles vertes,lentilles corail|340|25|50|2|1.5|0.2|15|0.02|f||0.85
lentilles-cuites|lentilles cuites|125|10.1|16.2|0.8|0.6|0.1|7|0.02|f||
pois-chiches|pois chiches,pois chiches cuits,pois chiche|148|8.3|17.7|1|3|0.3|7|0.3|f||
haricots-rouges|haricots rouges,haricots noirs,haricots blancs|116|9.6|12.3|0.8|0.6|0.1|8|0.3|f||
tofu|tofu|147|13.4|2.9|0.7|8.5|1.3|1.5|0.02||200|
tempeh|tempeh|157|16.1|7.9|1|4.7|0.9|5|0.02|||
seitan|seitan|134|20.6|6.7|1|2.5|0.4|1.5|1|||
tomate|tomate,tomates cerises,tomate cerise|19|0.9|2.7|2.6|0.3|0.05|1.2|0.01|f|120|
tomate-boite|tomates concassees,tomates pelees,coulis de tomate,puree de tomate,passata,pulpe de tomate|30|1.4|4.6|4|0.2|0.05|1.4|0.2|f|400|1.02
sauce-tomate|sauce tomate|50|1.5|6.5|5|1.8|0.3|1.6|0.9|f||1.03
concentre-tomate|concentre de tomate|95|4.5|16|13.5|0.4|0.1|4|0.4|f||1.1
oignon|oignon,oignon rouge,oignon jaune,echalote,cebette,oignon nouveau|40|1.2|7.3|5|0.2|0.05|1.6|0.01|f|100|
ail|ail,gousse d ail|130|6|24|1.5|0.4|0.1|4|0.03|f|5|
carotte|carotte|30|0.8|5.2|4.7|0.3|0.05|2.7|0.1|f|100|
courgette|courgette|17|1.2|2|1.8|0.3|0.05|1.1|0.01|f|200|
aubergine|aubergine|25|1|3.5|2.8|0.2|0.05|3|0.01|f|250|
poivron|poivron|27|1|4.6|4.2|0.3|0.05|1.9|0.01|f|150|
potiron|potiron,potimarron,courge,butternut,citrouille|32|1.1|5.5|3|0.2|0.05|2|0.01|f|1000|
brocoli|brocoli,chou fleur,chou|30|2.8|2.5|1.8|0.4|0.1|2.8|0.04|f|400|
epinards|epinards,blettes,chou kale|24|2.8|1.4|0.4|0.4|0.1|2.4|0.15|f||
champignon|champignon,champignons de paris|23|2.7|1.6|1.2|0.4|0.1|1.5|0.01|f|20|
salade|salade,laitue,roquette,mache,salade verte|16|1.3|1.5|1.2|0.2|0.05|1.4|0.03|f|300|
concombre|concombre,cornichon|14|0.7|2|1.8|0.1|0.03|0.7|0.02|f|350|
haricots-verts|haricots verts|31|2|4.3|2|0.2|0.05|3.3|0.01|f||
petits-pois|petits pois|78|5.8|9.5|4.5|0.7|0.1|5.5|0.01|f||
mais|mais,mais doux|95|3|15|5|1.6|0.3|2.6|0.4|f||
poireau|poireau|28|1.5|3.8|2.8|0.3|0.05|2.5|0.03|f|150|
betterave|betterave|45|1.7|8|7|0.1|0.03|2.5|0.15|f|150|
avocat|avocat|205|1.6|1.8|0.6|20.6|4|5|0.01|f|140|
olives|olives|160|1.2|2|0.3|16|2.3|3.5|3.5||4|
herbes|persil,basilic,coriandre,ciboulette,menthe,aneth,herbes fraiches|35|3|4|1|0.6|0.1|3.5|0.05|f|5|0.1
gingembre|gingembre|70|1.8|13|1.7|0.8|0.2|2.5|0.03||15|
pomme|pomme|54|0.3|11.6|10.5|0.3|0.05|2|0|f|150|
banane|banane|88|1.1|19.7|15.5|0.3|0.1|2.2|0|f|115|
fraise|fraise,framboise,fruits rouges,mures|36|0.9|6|5.5|0.4|0.03|3|0|f|12|
myrtille|myrtille,myrtilles,cassis|57|0.8|11|10|0.4|0.03|2.5|0|f|1.5|
citron|citron,jus de citron,zeste de citron,citron vert|29|0.5|3|2.4|0.3|0.05|1.5|0|f|100|1.02
orange|orange,jus d orange,clementine|46|0.8|9|8.7|0.2|0.03|1.8|0|f|160|1.04
poire|poire|56|0.4|12|9.8|0.2|0.02|2.9|0|f|150|
peche|peche,abricot,nectarine|45|0.9|8.8|8|0.2|0.03|1.6|0|f|120|
mangue|mangue,ananas|62|0.6|13.5|12.5|0.3|0.08|1.6|0|f|300|
cerise|cerise,raisin,raisins frais|66|0.9|14.5|13.5|0.2|0.05|1.5|0|f|7|
abricot-sec|abricot sec|239|2.9|59.1|50|0.5|0.05|8.5|0.02||8|
datte|datte,dattes medjool,pruneau|287|1.8|64.7|63|0.3|0.1|7.5|0.01||15|
raisin-sec|raisin sec,raisins secs,cranberries sechees|322|3|73.2|70|0.9|0.1|4|0.05|||0.65
amande|amandes,amandes effilees,amande|615|18.8|9.5|4.6|51.3|4|12|0||1.2|0.55
poudre-amande|poudre d amande,amandes en poudre,poudre d amandes|615|18.8|9.5|4.6|51.3|4|12|0|||0.45
noisette|noisettes,poudre de noisette,noisette|632|14.4|7.2|4.5|56.9|4.5|9.7|0||1.2|0.55
noix|noix,cerneaux de noix,noix de pecan,noix de cajou|700|14|8|3|66|7|6.5|0||4|0.5
cacahuete|cacahuetes,cacahuete|620|26|14|5|50|8|8.5|0.02||1|0.6
beurre-cacahuete|beurre de cacahuete,puree de cacahuete|620|26|14|6|50|8.5|7|0.5|||1.05
puree-amande|puree d amande|640|21|7|4|56|4.5|10|0.02|||1.05
pistache|pistaches,pistache|600|21|17|7.5|48|6|10|0.02||0.8|0.55
coco-rapee|noix de coco rapee,coco rapee,coco|655|6.5|6.5|6.5|63|56|16|0.07|||0.35
graines|graines de chia,graines de lin,graines de sesame,graines de tournesol,graines de courge,graines|540|20|8|1.5|43|5|22|0.03|||0.65
mayonnaise|mayonnaise|692|1.3|3.4|2|74.5|6.5|0|1.4|||0.95
ketchup|ketchup,sauce barbecue|108|1.2|23.7|22|0.2|0.03|1|2.3|||1.15
moutarde|moutarde|151|6.9|4.3|2.5|11.2|0.7|4|5.5|||1.05
sauce-soja|sauce soja|40|7.3|1.7|0.8|0.1|0|0.5|14|||1.15
vinaigre|vinaigre,vinaigre balsamique|40|0.2|7|7|0|0|0|0.02|||1.02
pesto|pesto|370|3.9|6.6|3|35.4|5.5|2|2.3|||1
houmous|houmous|280|7|11|1|22|2.7|5.5|1|||1
brick|brick,feuille de brick,feuille filo,pate filo,feuille de riz,galette de riz|320|9|65|1.5|2|0.4|2.5|1||17|
the|the,the vert,the noir,infusion,tisane|1|0|0.2|0|0|0|0|0||2|1
vin|vin blanc,vin rouge,vin,biere|70|0.1|1.5|0.8|0|0|0|0.01|||1
rhum|rhum,alcool,grand marnier,amaretto|230|0|1|1|0|0|0|0|||0.95
caramel|caramel,sauce caramel,caramel au beurre sale|390|1.5|70|58|11|7|0|0.6|||1.3
`;
const ALIMENTS = BRUT.trim().split('\n').map(l => {
  const c = l.split('|');
  return {
    id: c[0], noms: c[1].split(','), nom: c[1].split(',')[0],
    v: c.slice(2, 10).map(Number),          // kcal, P, G, sucres, L, AGS, fibres, sel
    f: (c[10] || '').includes('f') ? 1 : 0, r: (c[10] || '').includes('r') ? 1 : 0,
    piece: +c[11] || 0, d: +c[12] || 0
  };
});
const PAR_ID = Object.fromEntries(ALIMENTS.map(a => [a.id, a]));
if (typeof module !== 'undefined') module.exports = { ALIMENTS, PAR_ID };
