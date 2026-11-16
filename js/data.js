// Vaste kennis van de app: oefeningen, doelen, focuspunten en schema-sjablonen.
// Oefeningen met s/r zijn sets × herhalingen; oefeningen met rondes/werk/rust (seconden) gebruiken de rondetimer.

export const MATERIAAL = {
  geen: "Lichaamsgewicht",
  dumbbell: "Dumbbells",
  barbell: "Halterstang + rek",
  kabel: "Kabelstation",
  machine: "Fitnessmachines",
  kettlebell: "Kettlebell",
  bokszak: "Bokszak",
  medbal: "Medicijnbal",
  band: "Weerstandsband",
  box: "Plyo-box / bank",
  touw: "Springtouw",
  fiets: "Airbike / roeier / loopband",
  stang: "Optrekstang",
};

export const SPORTSCHOOL = Object.keys(MATERIAAL);
export const THUIS = ["geen", "dumbbell", "band", "touw", "kettlebell"];

const k = (s, r) => ({ s, r });
const t = (rondes, werk, rust) => ({ rondes, werk, rust });

// id, naam, Engelse zoekterm (voor YouTube), categorie, materiaal (één van), spieren, standaard, tip
export const OEFENINGEN = [
  // Power: stoten
  ["landmine-punch", "Landmine punch press", "landmine punch press", "power", ["barbell"], "schouders, borst, core", k(4, "5 per kant"), "Duw vanuit je achterste voet, draai je heup in, de arm komt als laatste."],
  ["medbal-rot", "Medicijnbal rotatieworp", "medicine ball rotational throw", "power", ["medbal"], "core, heupen", k(4, "6 per kant"), "Gooi zo hard je kan tegen de muur; kracht komt uit de heup, niet uit de armen."],
  ["medbal-shot", "Medicijnbal shot put", "medicine ball shot put throw", "power", ["medbal"], "borst, triceps, core", k(4, "5 per kant"), "Zelfde beweging als een rechte stoot, maar dan explosief met de bal."],
  ["medbal-slam", "Medicijnbal slams", "medicine ball slam", "power", ["medbal"], "hele lichaam", k(4, 8), "Volledig uitstrekken boven je hoofd en met het hele lichaam slaan."],
  ["plyo-pushup", "Plyometrische push-up", "plyometric push up", "power", ["geen"], "borst, triceps", k(4, 6), "Duw jezelf van de grond af; kort grondcontact."],
  ["push-press", "Push press", "barbell push press", "power", ["barbell", "dumbbell"], "schouders, benen", k(4, 5), "Kleine dip in de knieën en explosief omhoog drukken."],
  ["band-punch", "Stoten met weerstandsband", "resistance band punches", "power", ["band"], "schouders, core", t(3, 30, 30), "Snel en scherp terugtrekken; houd je dekking."],
  ["kb-swing", "Kettlebell swing", "kettlebell swing", "power", ["kettlebell", "dumbbell"], "billen, hamstrings", k(4, 15), "Heupscharnier, geen squat. Billen hard aanspannen bovenin."],
  // Power: benen / trappen
  ["box-jump", "Box jump", "box jump", "power", ["box"], "benen", k(4, 5), "Zacht landen, rustig afstappen. Kwaliteit boven aantal."],
  ["broad-jump", "Verspringen (broad jump)", "standing broad jump", "power", ["geen"], "benen, billen", k(4, 5), "Armen meezwaaien en zo ver mogelijk springen."],
  ["squat-jump", "Squat jump", "squat jump", "power", ["geen"], "benen", k(4, 6), "Maximaal hoog, zacht landen."],
  ["skater-jump", "Skater jumps", "skater jumps", "power", ["geen"], "benen, heupen (zijwaarts)", k(3, "8 per kant"), "Zijwaarts afzetten, op één been landen: bouwt kracht voor trappen."],
  ["bulgarian", "Bulgaarse split squat", "bulgarian split squat", "kracht", ["dumbbell", "geen"], "benen, billen", k(3, "8 per kant"), "Achterste voet op een bank, romp licht voorover."],
  ["single-leg-rdl", "Eenbenige Roemeense deadlift", "single leg romanian deadlift", "kracht", ["dumbbell", "kettlebell"], "hamstrings, balans", k(3, "8 per kant"), "Heup recht houden; balans is hier de training."],
  ["hip-airplane", "Hip airplane", "hip airplane exercise", "mobiliteit", ["geen"], "heupstabiliteit", k(3, "5 per kant"), "Langzaam draaien vanuit de heup op één been: stabiliteit voor je standbeen."],
  ["cable-kick", "Kabel-roundhouse", "cable roundhouse kick resistance", "power", ["kabel", "band"], "heupen, core", k(3, "10 per kant"), "Kabel om de enkel, trapbeweging met weerstand, gecontroleerd terug."],
  ["cossack", "Cossack squat", "cossack squat", "mobiliteit", ["geen", "kettlebell"], "adductoren, heupen", k(3, "6 per kant"), "Zak diep naar één kant, hiel blijft aan de grond."],
  ["copenhagen", "Copenhagen plank", "copenhagen plank", "core", ["geen"], "adductoren, core", t(3, 20, 20), "Bovenste been op de bank, heup omhoog. Beschermt de liezen bij trappen."],
  ["calf-raise", "Eenbenig kuitheffen", "single leg calf raise", "kracht", ["geen", "dumbbell"], "kuiten", k(3, "15 per kant"), "Volledig omhoog, langzaam zakken. Goed voor voetenwerk."],
  ["hip-thrust", "Hip thrust", "barbell hip thrust", "kracht", ["barbell", "dumbbell", "machine"], "billen", k(4, 8), "Kin naar de borst, bovenin 1 seconde vasthouden."],
  // Core / rotatie
  ["pallof", "Pallof press", "pallof press", "core", ["kabel", "band"], "core (anti-rotatie)", k(3, "10 per kant"), "Niet laten wegdraaien; core vast."],
  ["landmine-rot", "Landmine rotatie", "landmine rotation", "core", ["barbell"], "schuine buikspieren", k(3, "8 per kant"), "Draai vanuit de heupen, armen gestrekt."],
  ["hanging-knee", "Hangend knieheffen", "hanging knee raise", "core", ["stang"], "buik", k(3, 10), "Niet zwaaien; bekken naar je toe kantelen."],
  ["dead-bug", "Dead bug", "dead bug exercise", "core", ["geen"], "diepe buikspieren", k(3, "10 per kant"), "Onderrug plat op de grond."],
  ["plank", "Plank", "plank exercise form", "core", ["geen"], "core", t(3, 45, 30), "Rechte lijn, billen aanspannen."],
  ["ab-wheel", "Ab wheel rollout", "ab wheel rollout", "core", ["geen"], "buik", k(3, 8), "Alleen zo ver als je onderrug niet doorzakt."],
  ["neck", "Nekversterking", "neck training for fighters", "kracht", ["geen", "dumbbell"], "nek", k(2, 15), "Licht en gecontroleerd. Helpt klappen opvangen."],
  // Kracht: basis
  ["back-squat", "Squat", "barbell back squat", "kracht", ["barbell"], "benen, billen", k(5, 5), "Borst omhoog, knieën in lijn met de tenen."],
  ["goblet-squat", "Goblet squat", "goblet squat", "kracht", ["dumbbell", "kettlebell"], "benen", k(3, 10), "Gewicht tegen de borst, diep zakken."],
  ["deadlift", "Deadlift", "conventional deadlift", "kracht", ["barbell"], "achterketen", k(4, 5), "Rug neutraal, stang dicht langs je benen."],
  ["trapbar", "Trap bar deadlift", "trap bar deadlift", "kracht", ["barbell"], "benen, achterketen", k(4, 5), "Duw de grond weg; vriendelijker voor de rug."],
  ["rdl", "Roemeense deadlift", "romanian deadlift", "kracht", ["barbell", "dumbbell"], "hamstrings, billen", k(3, 8), "Heupen naar achter, lichte kniebuiging."],
  ["bench", "Bankdrukken", "barbell bench press", "kracht", ["barbell"], "borst, triceps", k(4, 6), "Schouderbladen samen, voeten stevig neer."],
  ["db-bench", "Dumbbell bankdrukken", "dumbbell bench press", "kracht", ["dumbbell"], "borst", k(3, 10), "Gecontroleerd zakken tot borsthoogte."],
  ["incline-db", "Schuin dumbbell drukken", "incline dumbbell press", "kracht", ["dumbbell"], "bovenkant borst", k(3, 10), "Bank op ongeveer 30 graden."],
  ["chest-press", "Chest press machine", "chest press machine", "kracht", ["machine"], "borst", k(3, 12), "Handgrepen op borsthoogte."],
  ["ohp", "Overhead press", "overhead press", "kracht", ["barbell", "dumbbell"], "schouders", k(4, 6), "Billen en buik vast, niet achterover hangen."],
  ["pullup", "Optrekken (pull-up)", "pull up proper form", "kracht", ["stang"], "rug, biceps", k(4, "max"), "Volledig uithangen, borst naar de stang."],
  ["lat-pulldown", "Lat pulldown", "lat pulldown", "kracht", ["machine", "kabel"], "rug", k(3, 10), "Trek naar je bovenborst, niet achter je nek."],
  ["row", "Barbell row", "barbell bent over row", "kracht", ["barbell"], "rug", k(4, 8), "Romp voorover, trek naar je navel."],
  ["db-row", "Dumbbell row", "one arm dumbbell row", "kracht", ["dumbbell"], "rug", k(3, "10 per kant"), "Elleboog langs je lichaam naar achter."],
  ["cable-row", "Seated cable row", "seated cable row", "kracht", ["kabel", "machine"], "midden rug", k(3, 12), "Schouderbladen naar elkaar knijpen."],
  ["inverted-row", "Inverted row", "inverted row", "kracht", ["stang", "geen"], "rug", k(3, 10), "Lichaam recht als een plank."],
  ["leg-press", "Leg press", "leg press machine", "kracht", ["machine"], "benen", k(3, 12), "Onderrug tegen het kussen houden."],
  ["leg-curl", "Leg curl", "lying leg curl machine", "kracht", ["machine"], "hamstrings", k(3, 12), "Langzaam terug laten zakken."],
  ["leg-ext", "Leg extension", "leg extension machine", "kracht", ["machine"], "quadriceps", k(3, 12), "Bovenin kort vasthouden."],
  ["lunge", "Walking lunges", "walking lunges", "kracht", ["geen", "dumbbell"], "benen", k(3, "10 per kant"), "Achterste knie net boven de grond."],
  ["dips", "Dips", "parallel bar dips", "kracht", ["stang", "geen"], "triceps, borst", k(3, 10), "Schouders laag houden."],
  ["pushup", "Push-up", "push up proper form", "kracht", ["geen"], "borst, triceps", k(3, 15), "Ellebogen op 45 graden."],
  ["lateral-raise", "Lateral raises", "dumbbell lateral raise", "kracht", ["dumbbell", "kabel"], "zijkant schouders", k(4, 15), "Licht gewicht, tot schouderhoogte."],
  ["face-pull", "Face pull", "cable face pull", "kracht", ["kabel", "band"], "achterkant schouders", k(3, 15), "Trek naar je voorhoofd, duimen naar achter. Goed voor gezonde schouders."],
  ["pec-fly", "Cable fly / pec deck", "cable chest fly", "kracht", ["kabel", "machine"], "borst", k(3, 12), "Lichte buiging in de ellebogen."],
  ["biceps-curl", "Biceps curl", "dumbbell biceps curl", "kracht", ["dumbbell", "barbell", "kabel"], "biceps", k(3, 12), "Ellebogen stil langs je lichaam."],
  ["triceps-pushdown", "Triceps pushdown", "cable triceps pushdown", "kracht", ["kabel", "band"], "triceps", k(3, 12), "Alleen je onderarmen bewegen."],
  ["farmers", "Farmer's walk", "farmers walk", "kracht", ["dumbbell", "kettlebell"], "grip, core", t(4, 40, 60), "Zwaar, rechtop, korte snelle passen."],
  ["sled-push", "Slede duwen", "sled push", "interval", ["machine"], "benen, conditie", t(6, 20, 60), "Laag blijven, korte krachtige passen."],
  // Conditie & vechtsport
  ["shadow", "Schaduwboksen", "shadow boxing for beginners", "rondes", ["geen"], "techniek, conditie", t(3, 180, 60), "Werk je combinaties, voetenwerk en dekking. Ontspannen schouders."],
  ["bag-rounds", "Bokszak rondes (combinaties)", "heavy bag workout combinations", "rondes", ["bokszak"], "techniek, conditie", t(5, 180, 60), "Combinaties van 3-5 stoten/trappen, na elke combinatie bewegen."],
  ["bag-power-kicks", "Power kicks op de bokszak", "heavy bag roundhouse kick power", "rondes", ["bokszak"], "trapkracht", t(4, 60, 45), "Elke trap 100%: draai op je standvoet, heup erdoor."],
  ["bag-punch-sprint", "Bokszak sprints (Tabata)", "heavy bag tabata punches", "interval", ["bokszak"], "explosieve conditie", t(8, 20, 10), "20 sec zo snel en hard als je kan, 10 sec rust."],
  ["knee-drill", "Knieën op de bokszak", "muay thai knee strikes heavy bag", "rondes", ["bokszak"], "heupen, core", t(4, 60, 45), "Trek de zak naar je toe, heup naar voren duwen."],
  ["teep-drill", "Teep / push kick drill", "muay thai teep push kick", "rondes", ["bokszak", "geen"], "afstand, balans", t(3, 60, 30), "Heup naar voren, trap met de bal van je voet."],
  ["combatives", "Combatives drill (elleboog/knie)", "krav maga combatives drill", "rondes", ["bokszak", "geen"], "explosiviteit", t(4, 60, 30), "Korte afstand, ellebogen en knieën, constant druk zetten."],
  ["sprawl", "Sprawls", "sprawl drill mma", "interval", ["geen"], "conditie, heupen", t(5, 30, 30), "Benen snel naar achter, heupen naar de grond, meteen terug in stance."],
  ["rope", "Touwtjespringen", "jump rope for boxing", "rondes", ["touw"], "voetenwerk, conditie", t(5, 120, 30), "Op de bal van je voeten, polsen draaien."],
  ["burpee", "Burpees", "burpee proper form", "interval", ["geen"], "hele lichaam", t(6, 30, 30), "Constant tempo; liever langzaam en netjes dan stilstaan."],
  ["bike-int", "Airbike / hometrainer intervallen", "assault bike intervals", "interval", ["fiets"], "conditie", t(8, 30, 60), "Werk zo hard als je kan, rust echt rustig."],
  ["sprints", "Sprints", "sprint interval training", "interval", ["geen"], "snelheid, conditie", t(8, 15, 60), "Eerst goed opwarmen. Volle snelheid, volledig herstel."],
  ["rower", "Roeien intervallen", "rowing machine intervals", "interval", ["fiets", "machine"], "conditie", t(6, 60, 60), "Benen, romp, armen; en andersom terug."],
  ["run-z2", "Duurloop (zone 2)", "zone 2 running", "rondes", ["geen"], "basisconditie", t(1, 1800, 0), "Rustig tempo: je kan nog praten. Bouwt je motor."],
  // Mobiliteit
  ["hip-mob", "Heupmobiliteit 90/90", "90 90 hip mobility", "mobiliteit", ["geen"], "heupen", t(2, 60, 0), "Rustig wisselen, rechtop zitten."],
  ["thoracic", "Thoracale rotatie (open book)", "open book thoracic rotation", "mobiliteit", ["geen"], "bovenrug", k(2, "8 per kant"), "Volg je hand met je ogen."],
  ["split-stretch", "Hamstring- en splitstretch", "hamstring stretch for high kicks", "mobiliteit", ["geen"], "hamstrings, adductoren", t(2, 45, 15), "Rustig ademen, niet veren."],
  ["band-disloc", "Schouder dislocates", "band shoulder dislocates", "mobiliteit", ["band"], "schouders", k(2, 12), "Brede grip, armen gestrekt."],
].map(([id, naam, en, cat, mat, spier, std, tip]) => ({ id, naam, en, cat, mat, spier, ...std, tip }));

export const OEF = Object.fromEntries(OEFENINGEN.map((o) => [o.id, o]));

export const DOELEN = {
  kickboksen: { naam: "Kickboksen", vecht: true },
  muaythai: { naam: "Muay thai", vecht: true },
  boksen: { naam: "Boksen", vecht: true },
  kravmaga: { naam: "Krav maga", vecht: true },
  mma: { naam: "MMA", vecht: true },
  kracht: { naam: "Kracht", vecht: false },
  physique: { naam: "Physique / spiermassa", vecht: false },
  conditie: { naam: "Conditie", vecht: false },
  afvallen: { naam: "Afvallen / fit worden", vecht: false },
};

export const FOCUS = {
  stoten: "Harder stoten",
  trappen: "Harder trappen",
  conditie: "Meer conditie",
  explosief: "Explosiviteit",
  core: "Sterkere core",
  mobiliteit: "Mobiliteit / lenigheid",
  massa: "Meer spiermassa",
};

// Elke slot = lijst kandidaten; de eerste die past bij je materiaal wint (vast),
// of er wordt per week gerouleerd (variatie).
const D = (naam, focus, slots) => ({ naam, focus, slots });

const powerOnder = D("Power & kracht onderlichaam", "Explosieve benen en heupen voor harde trappen", [
  ["box-jump", "broad-jump", "squat-jump"],
  ["trapbar", "back-squat", "goblet-squat", "leg-press"],
  ["bulgarian", "lunge", "single-leg-rdl"],
  ["medbal-rot", "landmine-rot", "pallof"],
  ["copenhagen", "hip-airplane", "calf-raise"],
]);
const powerBoven = D("Power & kracht bovenlichaam", "Stootkracht: van de grond via de heup naar de vuist", [
  ["medbal-shot", "plyo-pushup", "medbal-slam"],
  ["landmine-punch", "push-press", "ohp"],
  ["pullup", "lat-pulldown", "inverted-row"],
  ["bench", "db-bench", "pushup", "chest-press"],
  ["db-row", "cable-row", "row"],
  ["pallof", "landmine-rot", "dead-bug"],
  ["neck", "face-pull"],
]);
const zakConditie = (extra) => D("Bokszak & vechtconditie", "Rondes draaien zoals in een partij", [
  ["shadow", "rope"],
  ["bag-rounds", "shadow"],
  extra,
  ["bag-punch-sprint", "burpee", "sprawl"],
  ["hanging-knee", "ab-wheel", "dead-bug"],
]);
const energie = D("Conditie (intervallen)", "Herstellen tussen rondes en lang hoog tempo", [
  ["rope", "shadow"],
  ["bike-int", "sprints", "rower", "burpee"],
  ["kb-swing", "sled-push", "medbal-slam"],
  ["farmers", "plank"],
  ["hip-mob", "split-stretch"],
]);
const techniekHerstel = D("Techniek & herstel", "Licht volume, scherp blijven, lenig worden", [
  ["shadow"],
  ["teep-drill", "bag-rounds"],
  ["cossack", "hip-mob"],
  ["thoracic", "split-stretch"],
  ["dead-bug", "plank"],
]);

export const SJABLONEN = {
  kickboksen: [powerOnder, zakConditie(["bag-power-kicks", "teep-drill"]), powerBoven, energie, techniekHerstel, D("Volledig lichaam kracht", "Basiskracht onderhouden", [["deadlift", "trapbar", "rdl"], ["ohp", "push-press"], ["pullup", "lat-pulldown"], ["farmers"], ["pallof"]])],
  muaythai: [powerOnder, zakConditie(["knee-drill", "bag-power-kicks", "teep-drill"]), powerBoven, energie, techniekHerstel, D("Clinch & nek", "Sterk in de clinch", [["neck"], ["row", "db-row"], ["farmers"], ["knee-drill"], ["copenhagen"]])],
  boksen: [powerBoven, zakConditie(["bag-punch-sprint", "shadow"]), D("Benen & voetenwerk", "Sterke basis en snelle voeten", [["rope"], ["squat-jump", "box-jump"], ["back-squat", "goblet-squat", "leg-press"], ["calf-raise"], ["medbal-rot", "landmine-rot"]]), energie, techniekHerstel],
  kravmaga: [D("Volledig lichaam power", "Explosief en sterk onder druk", [["medbal-slam", "broad-jump"], ["trapbar", "deadlift", "goblet-squat"], ["push-press", "pushup"], ["pullup", "inverted-row"], ["farmers"]]), D("Combatives & stress-conditie", "Vechten als je moe bent", [["shadow"], ["combatives"], ["sprawl", "burpee"], ["bag-punch-sprint", "sprints"], ["plank"]]), energie, powerOnder, techniekHerstel],
  mma: [powerOnder, zakConditie(["sprawl", "bag-power-kicks"]), powerBoven, D("Grappling-kracht", "Trekken, tillen, vasthouden", [["deadlift", "trapbar"], ["pullup", "row"], ["farmers"], ["neck"], ["hanging-knee", "ab-wheel"]]), energie, techniekHerstel],
  kracht: [
    D("Kracht A: squat", "Zware basisoefeningen", [["back-squat", "goblet-squat", "leg-press"], ["bench", "db-bench"], ["row", "db-row"], ["plank"]]),
    D("Kracht B: deadlift", "Zware basisoefeningen", [["deadlift", "trapbar", "rdl"], ["ohp", "push-press"], ["pullup", "lat-pulldown"], ["hanging-knee", "ab-wheel"]]),
    D("Kracht C: volume", "Extra volume en zwakke punten", [["back-squat", "bulgarian"], ["bench", "incline-db"], ["rdl", "hip-thrust"], ["face-pull"], ["farmers"]]),
    D("Kracht D: hulpoefeningen", "Ondersteunende spieren", [["lunge", "leg-press"], ["dips", "pushup"], ["db-row", "cable-row"], ["biceps-curl"], ["pallof"]]),
  ],
  physique: [
    D("Push (borst, schouders, triceps)", "Spiergroei", [["bench", "db-bench", "chest-press"], ["incline-db", "pushup"], ["ohp"], ["lateral-raise"], ["pec-fly"], ["triceps-pushdown", "dips"]]),
    D("Pull (rug, biceps)", "Spiergroei", [["pullup", "lat-pulldown"], ["row", "db-row"], ["cable-row"], ["face-pull"], ["biceps-curl"], ["hanging-knee"]]),
    D("Benen", "Spiergroei", [["back-squat", "leg-press", "goblet-squat"], ["rdl"], ["bulgarian", "lunge"], ["leg-curl"], ["leg-ext"], ["calf-raise"]]),
    D("Upper", "Spiergroei", [["incline-db", "db-bench"], ["lat-pulldown", "pullup"], ["ohp"], ["db-row"], ["lateral-raise"], ["biceps-curl"], ["triceps-pushdown"]]),
    D("Lower", "Spiergroei", [["hip-thrust"], ["leg-press", "goblet-squat"], ["single-leg-rdl", "rdl"], ["leg-ext"], ["calf-raise"], ["ab-wheel"]]),
  ],
  conditie: [
    D("Intervallen", "VO2max en herstel", [["rope"], ["bike-int", "sprints", "rower"], ["burpee"], ["plank"]]),
    D("Kracht-circuit", "Kracht en conditie tegelijk", [["kb-swing"], ["goblet-squat"], ["pushup"], ["inverted-row", "db-row"], ["farmers"]]),
    D("Duur (zone 2)", "Basisconditie", [["run-z2"], ["hip-mob"]]),
    D("Bokszak cardio", "Leuk en zwaar", [["shadow"], ["bag-rounds", "burpee"], ["bag-punch-sprint", "sprawl"], ["dead-bug"]]),
  ],
  afvallen: [
    D("Volledig lichaam A", "Spieren behouden, kcal verbranden", [["goblet-squat", "leg-press"], ["db-bench", "pushup", "chest-press"], ["lat-pulldown", "db-row"], ["kb-swing"], ["plank"]]),
    D("Intervallen", "Veel verbranden in korte tijd", [["rope", "bike-int"], ["burpee"], ["sprints", "rower"], ["dead-bug"]]),
    D("Volledig lichaam B", "Spieren behouden", [["rdl", "hip-thrust"], ["ohp"], ["cable-row", "inverted-row"], ["lunge"], ["farmers"]]),
    D("Duur (zone 2)", "Vetverbranding", [["run-z2"], ["split-stretch"]]),
  ],
};

// Extra slots per focuspunt. Ze komen vooraan in de sessie te staan,
// zodat ze niet wegvallen als de training korter moet.
export const FOCUS_SLOTS = {
  stoten: { dag: /bovenlichaam|clinch|volledig|push|upper/i, slot: ["landmine-punch", "medbal-shot", "band-punch"] },
  trappen: { dag: /onderlichaam|benen|lower/i, slot: ["skater-jump", "cable-kick", "hip-airplane"] },
  explosief: { dag: /.*/, slot: ["box-jump", "medbal-slam", "broad-jump"], eenmalig: true },
  core: { dag: /.*/, slot: ["ab-wheel", "pallof", "copenhagen"] },
  mobiliteit: { dag: /.*/, slot: ["hip-mob", "thoracic", "split-stretch"], achteraan: true },
  conditie: { dag: /kracht|power|volledig|push|pull|benen|upper|lower/i, slot: ["burpee", "bike-int", "rope", "bag-punch-sprint"], achteraan: true },
};

export const ROOSTER = { 1: [1], 2: [1, 4], 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 5, 6], 6: [1, 2, 3, 4, 5, 6], 7: [0, 1, 2, 3, 4, 5, 6] };
export const DAGNAAM = ["zo", "ma", "di", "wo", "do", "vr", "za"];

export const TIPS = {
  vecht: [
    "Stootkracht komt van de grond: sterke benen en heupen zijn net zo belangrijk als je armen.",
    "Train explosief aan het begin van je sessie, als je nog fris bent.",
    "Je conditie voor een partij bouw je met rondes van 2-3 minuten en korte rust.",
    "Een sterke nek vangt klappen beter op. 2 korte setjes per week is genoeg.",
    "Slaap is je beste herstel. Onder de 7 uur daalt je reactiesnelheid merkbaar.",
    "Doe zware krachttraining niet vlak vóór sparren; plan er minstens 6 uur tussen.",
  ],
  kracht: ["Progressie is de sleutel: probeer elke week iets meer gewicht of één herhaling extra.", "Rust 2-3 minuten tussen zware sets.", "Eet genoeg eiwit: ongeveer 2 gram per kilo lichaamsgewicht."],
  physique: ["Voor spiergroei: 10-20 sets per spiergroep per week.", "Laatste set van elke oefening 1-2 herhalingen voor falen.", "Kleine kcal-plus (+250) is genoeg om spieren te bouwen zonder veel vet."],
  conditie: ["80% van je cardio rustig, 20% echt hard.", "Zone 2: je kan nog praten in volzinnen.", "Meet je rusthartslag: als die daalt, wordt je conditie beter."],
  afvallen: ["Een tekort van 300-500 kcal per dag is genoeg; meer kost spiermassa.", "Blijf krachttraining doen tijdens afvallen om spieren te behouden.", "Eiwit vult en beschermt je spieren."],
};
