// Gerechten met ingrediënten in grammen. De macro's worden altijd uit de ingrediënten berekend,
// zodat ze ook kloppen als een portie groter of kleiner wordt gemaakt.
// Waarden per 100 g, gemiddelden, rauw/onbereid tenzij anders vermeld.
// [naam, kcal, eiwit, koolhydraten, vet, bevat, stukgewicht, stuknaam enkel, stuknaam meer]
const I = {
  kwark: ["magere kwark", 55, 9, 4, 0.2, "zuivel"],
  skyr: ["skyr naturel", 62, 11, 4, 0.2, "zuivel"],
  griekse: ["Griekse yoghurt 0%", 57, 10, 4, 0.2, "zuivel"],
  sojayog: ["sojayoghurt naturel", 50, 4, 2, 2.3, ""],
  hutten: ["hüttenkäse", 95, 12, 2.5, 4, "zuivel"],
  melk: ["halfvolle melk", 47, 3.4, 4.7, 1.5, "zuivel"],
  sojamelk: ["sojadrink ongezoet", 33, 3.3, 0.5, 1.8, ""],
  whey: ["eiwitpoeder (whey)", 385, 78, 7, 5, "zuivel"],
  kaas30: ["30+ kaas", 285, 31, 0, 18, "zuivel"],
  feta: ["feta", 265, 15, 1, 22, "zuivel"],
  mozza: ["mozzarella light", 165, 19, 1.5, 9, "zuivel"],
  ei: ["ei", 137, 12.5, 0.5, 9.5, "ei", 50, "ei", "eieren"],
  eiwit: ["eiwit (uit pak)", 48, 10.5, 0.7, 0.2, "ei"],
  havermout: ["havermout", 370, 13, 60, 7, "gluten"],
  volkoren: ["volkorenbrood", 235, 11, 39, 3, "gluten", 35, "snee", "sneetjes"],
  wrap: ["volkoren wrap", 295, 9, 48, 6.5, "gluten", 60, "wrap", "wraps"],
  rijst: ["rijst (droog)", 350, 7, 77, 0.8, ""],
  pasta: ["volkoren pasta (droog)", 345, 13, 64, 2.5, "gluten"],
  couscous: ["couscous (droog)", 355, 12, 71, 1.5, "gluten"],
  noedels: ["rijstnoedels (droog)", 355, 6, 80, 0.6, ""],
  aardappel: ["aardappelen", 80, 2, 17, 0.1, ""],
  zoet: ["zoete aardappel", 87, 1.6, 19, 0.1, ""],
  rijstwafel: ["rijstwafels", 385, 8, 81, 3, "", 8, "rijstwafel", "rijstwafels"],
  kipfilet: ["kipfilet", 110, 23, 0, 1.8, "vlees"],
  kipplak: ["kipfilet (beleg)", 105, 21, 1.5, 1.5, "vlees"],
  kalkoen: ["kalkoengehakt", 135, 21, 0, 5.5, "vlees"],
  gehakt: ["mager rundergehakt", 160, 21, 0, 8.5, "vlees"],
  biefstuk: ["biefstuk", 115, 22.5, 0, 2.7, "vlees"],
  zalm: ["zalmfilet", 205, 20, 0, 14, "vis"],
  tonijn: ["tonijn op water (uitgelekt)", 110, 25, 0, 1, "vis"],
  witvis: ["kabeljauw", 78, 18, 0, 0.7, "vis"],
  garnaal: ["garnalen", 80, 18, 0, 0.8, "vis"],
  tofu: ["tofu", 125, 13, 1.5, 7.5, ""],
  kikker: ["kikkererwten (blik)", 125, 7, 17, 2.3, ""],
  linzen: ["linzen (blik)", 95, 7.5, 13, 0.5, ""],
  bonen: ["kidneybonen (blik)", 105, 7.5, 14, 0.6, ""],
  edamame: ["edamame (gedopt)", 125, 11.5, 7, 5.5, ""],
  hummus: ["hummus", 265, 7, 12, 20, ""],
  banaan: ["banaan", 93, 1.2, 20.5, 0.3, "", 120, "banaan", "bananen"],
  appel: ["appel", 56, 0.3, 12.5, 0.2, "", 150, "appel", "appels"],
  rood: ["rood fruit (diepvries mag)", 42, 0.9, 7.5, 0.3, ""],
  mango: ["mango", 63, 0.6, 14, 0.3, ""],
  ananas: ["ananas", 53, 0.4, 12, 0.1, ""],
  dadel: ["dadels", 290, 2, 68, 0.4, ""],
  honing: ["honing", 320, 0.3, 80, 0, ""],
  chocola: ["pure chocolade (85%)", 600, 10, 22, 48, ""],
  cacao: ["cacaopoeder", 350, 20, 14, 21, ""],
  pinda: ["pindakaas (100% pinda)", 620, 25, 13, 50, "noten"],
  noten: ["ongezouten noten", 625, 18, 11, 55, "noten"],
  chia: ["chiazaad", 440, 19, 5, 31, ""],
  avocado: ["avocado", 175, 2, 2, 17, ""],
  olie: ["olijfolie", 885, 0, 0, 100, ""],
  spinazie: ["spinazie", 22, 2.6, 1, 0.5, ""],
  broccoli: ["broccoli", 32, 3.3, 2.7, 0.5, ""],
  wok: ["wokgroente", 33, 2, 4.5, 0.4, ""],
  paprika: ["paprika", 29, 0.9, 5, 0.2, ""],
  tomaat: ["tomaten", 20, 0.8, 3, 0.3, ""],
  tomblok: ["tomatenblokjes (blik)", 24, 1.2, 3.8, 0.2, ""],
  komkommer: ["komkommer", 13, 0.7, 1.5, 0.1, ""],
  sla: ["gemengde sla", 15, 1.4, 1, 0.2, ""],
  boontjes: ["sperziebonen", 28, 1.9, 3.3, 0.2, ""],
  champ: ["champignons", 20, 2.6, 0.6, 0.4, ""],
  ui: ["ui", 38, 1.2, 7, 0.1, ""],
  mais: ["mais (blik)", 85, 2.7, 15, 1.4, ""],
  wortel: ["wortel", 33, 0.7, 6, 0.2, ""],
  soja: ["sojasaus (minder zout)", 60, 8, 6, 0, "gluten"],
  kokos: ["kokosmelk light", 75, 0.8, 2, 7, ""],
};

// [id, naam, momenten, minuten, ingrediënten in gram, bereiding]
export const GERECHTEN = [
  // Ontbijt
  ["havermout-banaan", "Havermout met banaan en kwark", ["ontbijt"], 7, { havermout: 60, melk: 200, banaan: 120, kwark: 150 }, "Kook de havermout met de melk. Doe de kwark en plakjes banaan erop, kaneel erover."],
  ["overnight-oats", "Overnight oats met rood fruit", ["ontbijt"], 5, { havermout: 50, skyr: 200, melk: 100, rood: 100, chia: 10 }, "Alles mengen in een potje en een nacht in de koelkast. 's Ochtends meteen klaar."],
  ["omelet-brood", "Omelet met spinazie op brood", ["ontbijt", "lunch"], 10, { ei: 150, eiwit: 100, spinazie: 75, tomaat: 80, volkoren: 70, olie: 5 }, "Bak de spinazie en tomaat kort, giet het geklopte ei erover en laat stollen. Serveer op brood."],
  ["eiwitpannenkoek", "Eiwitpannenkoeken met banaan", ["ontbijt"], 12, { havermout: 50, ei: 100, banaan: 120, kwark: 100, olie: 5 }, "Mix havermout, ei, banaan en de helft van de kwark. Bak kleine pannenkoeken en doe de rest van de kwark erop."],
  ["kwark-noten", "Kwark met rood fruit en noten", ["ontbijt", "snack"], 3, { kwark: 300, rood: 125, noten: 15, honing: 10 }, "Doe alles in een kom. Klaar."],
  ["brood-kip-ei", "Brood met kipfilet en ei", ["ontbijt", "lunch"], 8, { volkoren: 105, kipplak: 60, ei: 50, tomaat: 60, komkommer: 50 }, "Kook het ei, beleg het brood met kip, ei en groente."],
  ["smoothie", "Eiwitsmoothie met havermout", ["ontbijt"], 4, { whey: 30, havermout: 40, banaan: 120, melk: 250, pinda: 10 }, "Alles in de blender. Handig als je snel weg moet."],
  ["tofu-roer", "Roertofu met paprika op brood", ["ontbijt", "lunch"], 12, { tofu: 200, paprika: 80, spinazie: 50, volkoren: 70, olie: 5 }, "Verkruimel de tofu en bak met kurkuma, peper en paprika. Serveer op brood."],
  ["soja-oats", "Havermout met sojadrink en appel", ["ontbijt"], 7, { havermout: 60, sojamelk: 300, appel: 150, noten: 15, chia: 10 }, "Kook de havermout met de sojadrink. Appelblokjes, noten en kaneel erop."],
  ["sojabowl", "Sojayoghurt met havermout en banaan", ["ontbijt"], 4, { sojayog: 250, havermout: 50, banaan: 120, rood: 80, noten: 10 }, "Schep de yoghurt in een kom en doe de rest erop."],
  ["zoet-ei", "Zoete aardappel met ei en avocado", ["ontbijt", "lunch"], 15, { zoet: 200, ei: 100, avocado: 40, tomaat: 80 }, "Gaar de zoete aardappel in blokjes (magnetron 6 min), bak de eieren en leg er avocado en tomaat bij."],
  // Lunch
  ["wrap-kip", "Wrap met kip en hummus", ["lunch"], 12, { wrap: 120, kipfilet: 130, hummus: 25, paprika: 60, sla: 30 }, "Bak de kip met paprikapoeder. Smeer hummus op de wrap, vul en rol op."],
  ["rijstbowl-tonijn", "Rijstbowl met tonijn en edamame", ["lunch"], 15, { rijst: 65, tonijn: 120, edamame: 60, komkommer: 80, wortel: 50, soja: 10 }, "Kook de rijst en leg de rest erop. Lekker koud voor onderweg."],
  ["couscous-kip", "Couscoussalade met kip en feta", ["lunch", "diner"], 15, { couscous: 65, kipfilet: 130, feta: 25, tomaat: 100, komkommer: 100, olie: 5 }, "Wel de couscous, bak de kip en meng met groente, feta, citroen en munt."],
  ["linzensalade", "Linzensalade met feta", ["lunch"], 8, { linzen: 220, feta: 40, tomaat: 100, komkommer: 100, ui: 20, olie: 5 }, "Spoel de linzen af en meng alles met azijn, peper en peterselie."],
  ["brood-hutten", "Brood met hüttenkäse en kip", ["lunch"], 5, { volkoren: 105, hutten: 100, kipplak: 50, tomaat: 80 }, "Besmeer het brood met hüttenkäse en leg kip en tomaat erop."],
  ["pasta-tonijn", "Koude pastasalade met tonijn", ["lunch"], 15, { pasta: 65, tonijn: 120, mais: 50, paprika: 80, griekse: 50 }, "Kook de pasta en laat afkoelen. Meng met de rest; yoghurt met citroen is de dressing."],
  ["kikker-wrap", "Wrap met kikkererwten en hummus", ["lunch"], 10, { wrap: 120, kikker: 120, hummus: 30, sla: 40, tomaat: 80 }, "Bak de kikkererwten krokant met komijn en paprikapoeder. Vul de wraps."],
  ["soep-linzen", "Linzensoep met brood", ["lunch", "diner"], 20, { linzen: 250, tomblok: 200, wortel: 80, ui: 40, volkoren: 70, olie: 5 }, "Fruit ui en wortel met komijn, voeg tomaat, linzen en bouillon toe. 15 min koken."],
  ["tosti", "Tosti met kipfilet en 30+ kaas", ["lunch"], 6, { volkoren: 140, kipplak: 60, kaas30: 40, tomaat: 80 }, "Beleg, gril en eet met de tomaat."],
  // Avondeten
  ["kip-rijst-broccoli", "Kip met rijst en broccoli", ["diner", "lunch"], 20, { kipfilet: 170, rijst: 80, broccoli: 250, soja: 10, olie: 8 }, "Kook de rijst, bak de kip en stoom de broccoli. Knoflook en sojasaus erbij."],
  ["zalm-aardappel", "Zalm uit de oven met aardappel", ["diner"], 30, { zalm: 140, aardappel: 300, boontjes: 200, olie: 3 }, "Aardappelen 30 min op 200 °C, de zalm de laatste 12 min erbij. Kook de boontjes."],
  ["pasta-gehakt", "Pasta met mager gehakt", ["diner"], 25, { pasta: 80, gehakt: 140, tomblok: 200, champ: 100, ui: 40 }, "Bak ui en gehakt, voeg champignons en tomaat toe. 10 min pruttelen, dan over de pasta."],
  ["biefstuk-zoet", "Biefstuk met zoete aardappel", ["diner"], 30, { biefstuk: 170, zoet: 300, sla: 80, tomaat: 100, olie: 10 }, "Zoete aardappel in partjes 25 min op 200 °C. Bak de biefstuk kort en laat 5 min rusten."],
  ["wok-garnalen", "Noedels met garnalen en groente", ["diner"], 15, { noedels: 75, garnaal: 200, wok: 300, soja: 15, olie: 10 }, "Wok de garnalen met knoflook en gember, dan de groente, dan de noedels."],
  ["chili", "Chili met mager gehakt en bonen", ["diner"], 30, { gehakt: 130, bonen: 120, mais: 50, tomblok: 200, paprika: 100, rijst: 50 }, "Bak het gehakt, voeg alles toe met chili en komijn, 20 min pruttelen. Goed om extra te maken."],
  ["kipcurry", "Kipcurry met rijst", ["diner"], 25, { kipfilet: 170, kokos: 100, wok: 250, rijst: 75, olie: 3 }, "Bak de kip met currykruiden, voeg groente en kokosmelk toe. 10 min zachtjes koken."],
  ["witvis-puree", "Kabeljauw met puree en spinazie", ["diner"], 25, { witvis: 200, aardappel: 300, melk: 40, spinazie: 200, olie: 10 }, "Maak puree met de melk, bak de vis en laat de spinazie slinken met knoflook."],
  ["tofu-wok", "Wok met tofu en rijst", ["diner"], 20, { tofu: 200, wok: 300, rijst: 70, soja: 15, olie: 5 }, "Bak de tofu krokant, wok de groente en meng met sojasaus."],
  ["kikker-curry", "Kikkererwtencurry met spinazie", ["diner"], 20, { kikker: 240, kokos: 100, tomblok: 200, spinazie: 150, rijst: 50, ui: 40 }, "Fruit ui met currykruiden, voeg tomaat, kokosmelk en kikkererwten toe, op het eind de spinazie."],
  ["kalkoenburger", "Kalkoenburger met ovenaardappel", ["diner"], 30, { kalkoen: 170, aardappel: 300, sla: 60, tomaat: 80, komkommer: 80, olie: 8 }, "Kruid het gehakt, vorm burgers en bak gaar. Aardappelpartjes 30 min op 200 °C."],
  ["shakshuka", "Shakshuka met feta en brood", ["diner", "lunch"], 20, { ei: 150, tomblok: 300, paprika: 120, ui: 40, feta: 25, volkoren: 70, olie: 5 }, "Stoof paprika, ui en tomaat met komijn, breek de eieren erin en laat ze stollen."],
  // Snacks
  ["skyr-fruit", "Skyr met rood fruit", ["snack", "toetje"], 2, { skyr: 200, rood: 100 }, "In een bakje, klaar."],
  ["rijstwafel-pinda", "Rijstwafels met pindakaas en banaan", ["snack"], 3, { rijstwafel: 24, pinda: 15, banaan: 60 }, "Goed 1 tot 2 uur voor je training."],
  ["rijstwafel-hutten", "Rijstwafels met hüttenkäse", ["snack"], 3, { rijstwafel: 24, hutten: 100, tomaat: 50 }, "Met peper en bieslook."],
  ["shake", "Eiwitshake met banaan", ["snack"], 2, { whey: 30, banaan: 120, melk: 200 }, "Handig na je training."],
  ["eieren", "Gekookte eieren met komkommer", ["snack"], 10, { ei: 100, komkommer: 100 }, "Kook er een paar extra voor de volgende dag."],
  ["appel-noten", "Appel met noten", ["snack"], 1, { appel: 150, noten: 20 }, "Makkelijk mee te nemen."],
  ["edamame", "Edamame met zeezout", ["snack"], 5, { edamame: 120 }, "Kort koken of stomen."],
  ["banaan-dadel", "Banaan met dadels", ["snack"], 1, { banaan: 120, dadel: 20 }, "Snelle energie vlak voor het kickboksen."],
  ["kiprolletjes", "Kipfiletrolletjes met hummus", ["snack"], 4, { kipplak: 80, hummus: 20, paprika: 60 }, "Hummus en een reep paprika in een plak kip rollen."],
  ["wortel-hummus", "Snackgroente met hummus", ["snack"], 4, { wortel: 100, komkommer: 100, paprika: 60, hummus: 40 }, "Snijd de groente in reepjes."],
  // Toetjes
  ["choco-kwark", "Chocoladekwark", ["toetje"], 3, { kwark: 200, cacao: 8, honing: 10, chocola: 5 }, "Roer cacao en honing door de kwark en rasp de chocolade erover."],
  ["yoghurt-mango", "Yoghurt met mango", ["toetje"], 3, { griekse: 200, mango: 100 }, "Eventueel met wat limoenrasp."],
  ["kwarkijs", "IJs van skyr en rood fruit", ["toetje"], 5, { skyr: 150, rood: 120, honing: 10 }, "Bevroren fruit met skyr en honing in de blender. Direct eten."],
  ["bananenijs", "Bananenijs met cacao", ["toetje"], 5, { banaan: 120, cacao: 8, sojamelk: 40 }, "Blend bevroren plakjes banaan met cacao en een scheut sojadrink."],
  ["warme-appel", "Warme appel met kaneelkwark", ["toetje"], 5, { appel: 150, kwark: 125, noten: 8 }, "Appelblokjes 2 min in de magnetron met kaneel, kwark en noten erop."],
  ["chiapudding", "Chiapudding met rood fruit", ["toetje"], 5, { chia: 25, sojamelk: 200, rood: 100, honing: 8 }, "Chiazaad en sojadrink mengen, minstens 2 uur in de koelkast."],
  ["choco-fruit", "Rood fruit met pure chocolade", ["toetje"], 2, { rood: 150, chocola: 15 }, "Smelt de chocolade en giet hem over het fruit."],
  ["ananas-sojayog", "Gegrilde ananas met sojayoghurt", ["toetje"], 6, { ananas: 150, sojayog: 125 }, "Gril de ananas kort in een droge pan met kaneel."],
].map(([id, naam, momenten, min, ing, stappen]) => ({ id, naam, momenten, min, ing, stappen }));

export const GERECHT = Object.fromEntries(GERECHTEN.map((g) => [g.id, g]));
export const MOMENTEN = { ontbijt: "Ontbijt", lunch: "Lunch", diner: "Avondeten", snack: "Snack", toetje: "Toetje" };
const AANDEEL = { ontbijt: 25, lunch: 28, diner: 32, snack: 9, toetje: 6 };

export const DIEET = { vega: "Vegetarisch", vegan: "Veganistisch", zuivel: "Zonder zuivel", gluten: "Zonder gluten", noten: "Zonder noten en pinda", vis: "Zonder vis", ei: "Zonder ei" };
const WEG = { vega: ["vlees", "vis"], vegan: ["vlees", "vis", "zuivel", "ei"], zuivel: ["zuivel"], gluten: ["gluten"], noten: ["noten"], vis: ["vis"], ei: ["ei"] };
export function magEten(p, g) {
  const weg = new Set((p.dieet || []).flatMap((d) => WEG[d] || []));
  return !Object.keys(g.ing).some((k) => weg.has(I[k][5])) && !(p.dieet?.includes("vegan") && g.ing.honing);
}

// Portie maken: grammen afronden op iets wat je echt kan afwegen, daarna de macro's berekenen.
export function portie(g, f = 1) {
  const regels = []; const t = { kcal: 0, eiwit: 0, kh: 0, vet: 0 };
  for (const [k, basis] of Object.entries(g.ing)) {
    const [naam, kcal, e, kh, v, , stuk, een, meer] = I[k];
    let gram = basis * f, tekst;
    if (stuk) {
      const halve = k === "banaan" || k === "appel" || k === "wrap";
      const n = halve ? Math.max(0.5, Math.round((gram / stuk) * 2) / 2) : Math.max(1, Math.round(gram / stuk));
      gram = n * stuk; tekst = `${String(n).replace(".5", ",5").replace("0,5", "½")} ${n <= 1 ? een : meer}${k === "volkoren" ? " volkorenbrood" : ""} (${gram} g)`;
    } else { gram = gram < 20 ? Math.max(1, Math.round(gram)) : Math.round(gram / 5) * 5; tekst = `${gram} g ${naam}`; }
    regels.push(tekst);
    t.kcal += (kcal * gram) / 100; t.eiwit += (e * gram) / 100; t.kh += (kh * gram) / 100; t.vet += (v * gram) / 100;
  }
  return { regels, kcal: Math.round(t.kcal), eiwit: Math.round(t.eiwit), kh: Math.round(t.kh), vet: Math.round(t.vet) };
}

const FACTOREN = [0.5, 0.65, 0.8, 1, 1.2, 1.4, 1.6, 1.8, 2];
export const past = (doel, tot) => ({ kcal: doel.kcal - tot.kcal, eiwit: doel.eiwit - tot.eiwit, kh: doel.kh - tot.kh, vet: doel.vet - tot.vet });

// Hoeveel er voor deze maaltijd is: wat over is, verdeeld over de maaltijden die nog komen.
export function budget(rest, moment, gehad = []) {
  const open = Object.keys(AANDEEL).filter((m) => m === moment || !gehad.includes(m));
  const deel = AANDEEL[moment] / open.reduce((a, m) => a + AANDEEL[m], 0);
  return Object.fromEntries(Object.entries(rest).map(([k, v]) => [k, Math.max(0, v * deel)]));
}

// Hoe ver zit het ernaast? Te veel telt zwaarder dan te weinig, behalve bij eiwit.
function afwijking(t, d) {
  const x = (k, over, onder) => { const v = (t[k] * K[k] - d[k] * K[k]) / Math.max(d.kcal, 100); return v > 0 ? v * over : -v * onder; };
  return x("kcal", 3, 1.5) + x("eiwit", 0.4, 2) + x("kh", 0.8, 0.5) + x("vet", 1.5, 0.4);
}
const K = { kcal: 1, eiwit: 4, kh: 4, vet: 9 };

export function ideeen(p, moment, bud, zoek = "") {
  const w = zoek.trim().toLowerCase();
  return GERECHTEN.filter((g) => g.momenten.includes(moment) && magEten(p, g))
    .filter((g) => !w || (g.naam + " " + Object.keys(g.ing).map((k) => I[k][0]).join(" ")).toLowerCase().includes(w))
    .map((g) => FACTOREN.map((f) => { const t = portie(g, f); return { g, f, t, score: afwijking(t, bud) }; }).sort((a, b) => a.score - b.score)[0])
    .sort((a, b) => a.score - b.score);
}

// Dagmenu: probeert veel combinaties en schaalt de porties tot het totaal bij je doel past.
export function dagmenu(p, rest, gehad) {
  const open = Object.keys(AANDEEL).filter((m) => !gehad.includes(m));
  const lijsten = open.map((m) => GERECHTEN.filter((g) => g.momenten.includes(m) && magEten(p, g)));
  if (!open.length || lijsten.some((l) => !l.length)) return null;
  const som = (xs) => xs.reduce((a, x) => ({ kcal: a.kcal + x.t.kcal, eiwit: a.eiwit + x.t.eiwit, kh: a.kh + x.t.kh, vet: a.vet + x.t.vet }), { kcal: 0, eiwit: 0, kh: 0, vet: 0 });
  // Totaal moet kloppen, maar de dag moet ook netjes verdeeld zijn over de maaltijden.
  const ruimte = Object.fromEntries(open.map((m) => [m, budget(rest, m, gehad).kcal]));
  const cijfer = (xs) => afwijking(som(xs), rest) + 0.6 * xs.reduce((a, x) => a + Math.abs(x.t.kcal - ruimte[x.moment]), 0) / rest.kcal;
  let best = null;
  for (let n = 0; n < 60; n++) {
    const xs = lijsten.map((l, i) => { const g = l[Math.floor(Math.random() * l.length)]; return { moment: open[i], g, f: 1, t: portie(g, 1) }; });
    if (new Set(xs.map((x) => x.g.id)).size < xs.length) continue;
    let sc = cijfer(xs);
    for (let ronde = 0; ronde < 3; ronde++) for (const x of xs) for (const f of FACTOREN) {
      const oud = [x.f, x.t]; x.f = f; x.t = portie(x.g, f);
      const s = cijfer(xs); if (s < sc) sc = s; else [x.f, x.t] = oud;
    }
    if (!best || sc < best.sc) best = { sc, xs };
  }
  return best && best.xs.map((x) => ({ moment: x.moment, id: x.g.id, f: x.f }));
}

// Kort advies over wat er vandaag nog ontbreekt.
export function eetadvies(p, rest) {
  if (rest.kcal < 100) return "Je zit op of rond je kcal-doel voor vandaag. Heb je nog trek, kies dan iets lichts met veel eiwit of groente.";
  const aandeel = (rest.eiwit * 4) / rest.kcal;
  if (rest.eiwit > 25 && aandeel > 0.33) return `Je mist nog vooral eiwit (${Math.round(rest.eiwit)} g). Kies kip, vis, ${p.dieet?.includes("vegan") ? "tofu, edamame" : "kwark, skyr"} of peulvruchten.`;
  if (rest.vet < 8) return "Je vet voor vandaag is bijna op. Kies magere opties en wees zuinig met olie, noten en kaas.";
  if (rest.kh * 4 > rest.kcal * 0.6) return "Je hebt nog flink ruimte voor koolhydraten: rijst, havermout, aardappel of fruit. Goed rond je training.";
  return `Nog ${Math.round(rest.kcal)} kcal en ${Math.round(rest.eiwit)} g eiwit te gaan. Kies hieronder een maaltijd of laat een heel dagmenu maken.`;
}
