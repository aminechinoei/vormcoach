import { OEF, OEFENINGEN, DOELEN, FOCUS, MATERIAAL, SPORTSCHOOL, THUIS, DAGNAAM } from "./data.js";
import * as L from "./logic.js";
import * as AI from "./ai.js";
import * as F from "./food.js";
import * as M from "./meals.js";

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let S = L.laad();
let tab = "vandaag";
let voedingDatum = L.vandaag();
let zoekTerm = "";
let fotoResultaat = null;
let ideeMoment = null;
let ideeZoek = "";
let ideeAantal = 5;
const P = () => S.profielen[S.actief];
const opslaan = () => L.bewaar(S);

function toast(t) { const el = $("#toast"); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (el.hidden = true), 2600); }
function sheet(html) { $("#sheetBody").innerHTML = '<div class="greep"></div>' + html; $("#sheet").hidden = false; }
function sluit() { $("#sheet").hidden = true; }
const dosis = (it) => it.rondes != null ? (it.rondes === 1 ? tijdTekst(it.werk) : `${it.rondes} × ${tijdTekst(it.werk)}${it.rust ? ` / ${tijdTekst(it.rust)} rust` : ""}`) : `${it.s} × ${it.r}`;
function tijdTekst(sec) { sec = +sec; if (sec >= 600) return Math.round(sec / 60) + " min"; const m = Math.floor(sec / 60), s = sec % 60; return m ? `${m}:${String(s).padStart(2, "0")}` : `${s} s`; }
const balk = (v, max, kl = "") => `<div class="balk ${kl}"><i style="width:${Math.min(100, max ? (v / max) * 100 : 0)}%"></i></div>`;

// ---------- weergave ----------
function render() {
  const p = P();
  document.querySelectorAll("#tabs button").forEach((b) => b.classList.toggle("aan", b.dataset.tab === tab));
  $("#tabs").hidden = !p;
  if (!p) { $("#top").innerHTML = "<h1>Vormcoach</h1>"; $("#main").innerHTML = profielForm(null); return; }
  const titels = { vandaag: "Vandaag", training: "Training", oefeningen: "Oefeningen", voeding: "Voeding", gezondheid: "Herstel", profiel: "Profiel" };
  $("#top").innerHTML = `<h1>${titels[tab]}</h1><button class="wie" data-act="tab" data-t="profiel">${esc(p.naam)} · ${esc(DOELEN[p.doel]?.naam)}</button>`;
  $("#main").innerHTML = VIEWS[tab](p);
  window.scrollTo(0, 0);
}

const VIEWS = {
  vandaag(p) {
    const dag = L.dagVoorVandaag(p);
    const h = L.herstel(p);
    const logsV = p.logs.filter((l) => l.datum === L.vandaag());
    const extra = logsV.reduce((a, l) => a + l.kcal, 0);
    const doel = L.doelen(p);
    const tot = L.totaal(p.voeding[L.vandaag()]);
    const nu = new Date();
    const maandag = new Date(nu); maandag.setDate(nu.getDate() - ((nu.getDay() + 6) % 7));
    const week = [1, 2, 3, 4, 5, 6, 0].map((wd, i) => {
      const d = new Date(maandag); d.setDate(maandag.getDate() + i);
      const ds = L.vandaag(d);
      const klaar = p.logs.some((l) => l.datum === ds);
      const train = p.schema?.dagen.some((x) => x.weekdag === wd);
      return `<div class="${klaar ? "klaar" : train ? "train" : ""} ${wd === nu.getDay() ? "nu" : ""}">${DAGNAAM[wd]}<br><b>${klaar ? "✓" : train ? "•" : ""}</b></div>`;
    }).join("");
    return `
      <p class="zacht">${nu.toLocaleDateString("nl-NL", { weekday: "long", day: "numeric", month: "long" })}</p>
      ${p.lopend ? `<div class="kaart"><h3>Training bezig: ${esc(p.lopend.naam)}</h3><button class="hoofd vol" data-act="tab" data-t="training">Ga verder</button></div>` : ""}
      <div class="kaart">
        ${h ? `<div class="rij"><div class="score ${h.status}" style="--p:${h.score}"><span>${h.score}</span></div><div class="groei"><h3>Herstel</h3><p>${h.tekst}</p><p class="zacht klein">${h.redenen.join(" · ")}</p></div></div>`
            : `<h3>Herstel</h3><p class="zacht">Nog geen slaap- of hartslagdata. Koppel je Apple Watch of Garmin om dagelijks advies te krijgen.</p><button class="mini" data-act="tab" data-t="gezondheid">Koppelen</button>`}
      </div>
      <div class="kaart">
        ${dag ? `<div class="rij tussen"><div><h3>${esc(dag.naam)}</h3><p class="zacht">${esc(dag.focus)} · ~${L.schemaTijd(dag)} min</p></div></div>
          ${h?.status === "rood" ? `<p class="advies">Je herstel is laag. Overweeg vandaag "Techniek & herstel" of halveer het aantal sets.</p>` : ""}
          <div>${dag.items.map((it) => `<div class="oef"><div class="groei"><div class="naam">${esc(L.oef(p, it.id).naam)}</div><div class="dosis">${dosis(it)}</div></div></div>`).join("")}</div>
          <button class="hoofd vol" data-act="start" data-d="${dag.uid}" ${p.lopend ? "disabled" : ""}>Start training</button>`
        : `<h3>Rustdag</h3><p class="zacht">Herstel is ook training. Wandelen, mobiliteit of rustig schaduwboksen mag.</p>
          ${p.schema ? `<div class="knoppen">${p.schema.dagen.map((d) => `<button class="mini" data-act="start" data-d="${d.uid}">Toch trainen: ${esc(d.naam)}</button>`).join("")}</div>` : ""}`}
      </div>
      <div class="kaart">
        <div class="rij tussen"><h3>Voeding</h3><span class="zacht klein">${Math.round(tot.kcal)} / ${doel.kcal} kcal</span></div>
        ${balk(tot.kcal, doel.kcal)}
        <div class="macro"><div class="rij tussen"><span>Eiwit</span><span class="zacht">${Math.round(tot.eiwit)} / ${doel.eiwit} g</span></div>${balk(tot.eiwit, doel.eiwit, "blauw")}</div>
        <p class="zacht klein">${doel.kcal - tot.kcal > 0 ? `Nog ${Math.round(doel.kcal - tot.kcal)} kcal te gaan` : `${Math.round(tot.kcal - doel.kcal)} kcal boven je doel`}${extra ? `. Training vandaag: ~${extra} kcal, zit al in je doel` : ""}.</p>
        <button class="mini" data-act="tab" data-t="voeding">Eten toevoegen</button>
      </div>
      <h2>Deze week</h2><div class="week">${week}</div>
      <div class="kaart"><h3>Tip</h3><p>${esc(L.tip(p))}</p></div>
      <div class="kaart"><h3>Vraag het de coach</h3>
        <p class="zacht klein">Bijvoorbeeld: "Mijn trappen zijn traag, wat moet ik doen?" of "Ik heb over 6 weken een partij, hoe bouw ik op?"</p>
        <textarea id="coachVraag" rows="2" placeholder="Stel je vraag"></textarea>
        <div class="knoppen"><button class="hoofd" data-act="coach">Vraag</button></div><div id="coachAntwoord"></div>
      </div>`;
  },

  training(p) {
    if (p.lopend) return sessieView(p);
    if (!p.schema) return `<div class="leeg">Nog geen schema.<br><button class="hoofd" data-act="maakSchema">Maak mijn schema</button></div>`;
    const sch = p.schema;
    return `
      <div class="kaart">
        <div class="rij tussen"><div><h3>Week ${sch.week}</h3><p class="zacht klein">${esc(DOELEN[p.doel].naam)}${p.focus.length ? " · " + p.focus.map((f) => FOCUS[f]).join(", ") : ""}<br>${p.modus === "vast" ? "Vaste oefeningen: elke week hetzelfde, zodat je progressie goed ziet." : "Variatie: niet-vastgezette oefeningen wisselen elke week."}</p></div></div>
        <div class="knoppen"><button class="mini" data-act="volgendeWeek">Volgende week</button><button class="mini" data-act="maakSchema">Opnieuw maken</button><button class="mini" data-act="wisselModus">${p.modus === "vast" ? "Zet op variatie" : "Zet op vast"}</button></div>
      </div>
      ${sch.dagen.map((d, di) => `
        <div class="kaart">
          <div class="rij tussen"><div class="groei"><h3>${esc(d.naam)}</h3><p class="zacht klein">${esc(d.focus)} · ~${L.schemaTijd(d)} min (incl. 10 min warming-up)</p></div>
            <select class="mini" style="width:auto" data-ch="weekdag" data-d="${di}">${[1, 2, 3, 4, 5, 6, 0].map((w) => `<option value="${w}" ${d.weekdag === w ? "selected" : ""}>${DAGNAAM[w]}</option>`).join("")}</select></div>
          ${d.items.map((it, ii) => {
            const o = L.oef(p, it.id);
            return `<div class="oef"><div class="groei" data-act="detail" data-id="${esc(it.id)}"><div class="naam">${esc(o.naam)}</div><div class="dosis">${dosis(it)} ${it.vast ? '<span class="badge vast">vast</span>' : ""} ${it.prio ? '<span class="badge focus">focus</span>' : ""}</div></div>
              <div class="acties"><button data-act="wissel" data-d="${di}" data-i="${ii}" title="Andere oefening">Wissel</button><button data-act="bewerk" data-d="${di}" data-i="${ii}">Aanpassen</button></div></div>`;
          }).join("")}
          <div class="knoppen"><button class="hoofd" data-act="start" data-d="${d.uid}">Start</button><button data-act="toevoegen" data-d="${di}">+ Oefening</button></div>
        </div>`).join("")}
      <h2>Geschiedenis</h2>
      ${p.logs.length ? [...p.logs].reverse().slice(0, 30).map((l) => `<div class="kaart" data-act="logDetail" data-id="${l.id}"><div class="rij tussen"><div><b>${esc(l.naam)}</b><p class="zacht klein">${new Date(l.datum + "T12:00").toLocaleDateString("nl-NL", { weekday: "short", day: "numeric", month: "short" })} · ${l.minuten} min · ~${l.kcal} kcal${l.rpe ? " · zwaarte " + l.rpe + "/10" : ""}</p></div><span class="zacht">›</span></div></div>`).join("") : '<p class="leeg">Nog geen trainingen gelogd.</p>'}`;
  },

  oefeningen(p) {
    const heeftAI = !!S.ai.sleutel;
    return `
      <label class="foto-knop"><svg viewBox="0 0 24 24"><path d="M9 4h6l1.5 2H20a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h3.5zM12 9a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/></svg>
        <span>Maak een foto van een toestel<small>${heeftAI ? "Je krijgt oefeningen, uitleg en een video" : "Zet eerst een AI-sleutel in Profiel. Zoeken op naam kan altijd."}</small></span>
        <input type="file" accept="image/*" capture="environment" hidden data-ch="machineFoto"></label>
      <div id="fotoResultaat">${fotoResultaat ? fotoView(p, fotoResultaat) : ""}</div>
      <h2>Zoek oefening</h2>
      <input id="zoek" type="search" placeholder="Bijv. leg press, borst, trappen, squat" value="${esc(zoekTerm)}" data-in="zoek">
      <div class="chips" style="margin-top:8px">${["Leg press", "Lat pulldown", "Chest press", "Kabel", "Smith", "Kettlebell", "Bokszak", "Core", "Mobiliteit"].map((t) => `<button class="chip" data-act="snelZoek" data-t="${t}">${t}</button>`).join("")}</div>
      <div id="zoekLijst">${zoekLijst(p)}</div>
      <p class="zacht klein">Oefeningendatabase: <a href="https://github.com/yuhonas/free-exercise-db" target="_blank" rel="noopener">free-exercise-db</a> (800+ oefeningen, publiek domein) plus eigen vechtsportoefeningen.</p>`;
  },

  voeding(p) {
    const d = voedingDatum;
    const lijst = p.voeding[d] || [];
    const doel = L.doelen(p);
    const tot = L.totaal(lijst);
    return `
      <div class="rij tussen"><button class="mini" data-act="dag" data-n="-1">‹</button><b>${d === L.vandaag() ? "Vandaag" : new Date(d + "T12:00").toLocaleDateString("nl-NL", { weekday: "long", day: "numeric", month: "short" })}</b><button class="mini" data-act="dag" data-n="1" ${d >= L.vandaag() ? "disabled" : ""}>›</button></div>
      <div class="kaart">
        <div class="rij tussen"><h3>${Math.round(tot.kcal)} kcal</h3><span class="zacht">doel ${doel.kcal}</span></div>${balk(tot.kcal, doel.kcal)}
        <div class="raster drie" style="margin-top:10px">
          ${[["Eiwit", "eiwit", "blauw"], ["Koolhydraten", "kh", "oranje"], ["Vet", "vet", "groen"]].map(([n, k, c]) => `<div class="macro"><div class="rij tussen"><span>${n}</span><span class="zacht">${Math.round(tot[k])}/${doel[k]} g</span></div>${balk(tot[k], doel[k], c)}</div>`).join("")}
        </div>
        <p class="zacht klein">Rustverbruik ~${doel.bmr} kcal. Doel: ${{ af: "afvallen (−450 kcal)", houden: "gewicht houden", aan: "aankomen (+250 kcal)" }[p.gewichtsdoel]}. Eiwit ${p.gewichtsdoel === "af" ? "2,2" : "2"} g per kg.</p>
      </div>
      <div class="raster">
        <button class="hoofd" data-act="productZoeken">Zoek product</button>
        <button data-act="barcode">Barcode</button>
        <label class="knop">Foto van maaltijd<input type="file" accept="image/*" capture="environment" hidden data-ch="maaltijdFoto"></label>
        <button data-act="snelKcal">Snel invoeren</button>
      </div>
      <h2>Wat kan ik eten?</h2>
      <div class="kaart"><p>${esc(M.eetadvies(p, M.past(doel, tot)))}</p>
        <div class="chips">${Object.entries(M.MOMENTEN).map(([k, n]) => `<button class="chip ${ideeMoment === k ? "aan" : ""}" data-act="ideeMoment" data-m="${k}">${n}</button>`).join("")}</div>
        <div class="knoppen"><button class="hoofd" data-act="maakMenu">Maak mijn dagmenu</button><button data-act="dieet">Eetwensen${p.dieet?.length ? ` (${p.dieet.length})` : ""}</button></div>
        <div id="ideeen">${ideeView(p)}</div>
      </div>
      <div id="menu">${menuView(p)}</div>
      ${Object.keys(M.MOMENTEN).map((m) => { const xs = lijst.filter((x) => (x.moment || "snack") === m); return xs.length ? `<h2>${M.MOMENTEN[m]} <span class="zacht klein">${Math.round(L.totaal(xs).kcal)} kcal</span></h2><div class="kaart">${xs.map((x) => `<div class="oef"><div class="groei"><div class="naam">${esc(x.naam)}</div><div class="dosis">${x.gram ? x.gram + " g · " : ""}${Math.round(x.kcal)} kcal · E ${x.eiwit} · K ${x.kh} · V ${x.vet}</div></div><button class="mini gevaar" data-act="verwijderEten" data-id="${x.id}">×</button></div>`).join("")}</div>` : ""; }).join("")}
      ${!lijst.length ? '<p class="leeg">Nog niets gelogd op deze dag.</p>' : ""}
      ${p.recent.length ? `<h2>Snel opnieuw</h2><div class="chips">${p.recent.slice(0, 12).map((r, i) => `<button class="chip" data-act="recent" data-i="${i}">${esc(r.naam.slice(0, 30))} · ${r.kcal}</button>`).join("")}</div>` : ""}
      <p class="zacht klein" style="margin-top:16px">Productdata: <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a>. Foto-schattingen zijn een indicatie.</p>`;
  },

  gezondheid(p) {
    const h = L.herstel(p);
    const dagen = Object.keys(p.gezondheid).sort().reverse().slice(0, 14);
    return `
      ${h ? `<div class="kaart"><div class="rij"><div class="score ${h.status}" style="--p:${h.score}"><span>${h.score}</span></div><div class="groei"><h3>Herstelscore</h3><p>${h.tekst}</p><p class="zacht klein">${h.redenen.join(" · ")}</p></div></div></div>` : ""}
      <div class="kaart"><h3>Gegevens binnenhalen</h3>
        <div class="knoppen"><button class="hoofd" data-act="plakData">Plak uit iPhone-opdracht</button>
        <label class="knop">Health Auto Export-bestand<input type="file" accept=".json,application/json" hidden data-ch="healthBestand"></label>
        <button data-act="handmatig">Zelf invullen</button></div>
      </div>
      ${dagen.length ? `<div class="kaart tabelwrap"><table><tr><th>Datum</th><th>Slaap</th><th>Rust-HR</th><th>HRV</th><th>Stappen</th><th>Actief</th><th>Kg</th></tr>
        ${dagen.map((d) => { const x = p.gezondheid[d]; return `<tr><td>${new Date(d + "T12:00").toLocaleDateString("nl-NL", { weekday: "short", day: "numeric", month: "numeric" })}</td><td>${x.slaap ? x.slaap.toFixed(1) + " u" : "–"}</td><td>${x.rustHR ?? "–"}</td><td>${x.hrv ?? "–"}</td><td>${x.stappen ? Math.round(x.stappen).toLocaleString("nl-NL") : "–"}</td><td>${x.actief ? Math.round(x.actief) : "–"}</td><td>${x.gewicht ?? "–"}</td></tr>`; }).join("")}</table></div>` : '<p class="leeg">Nog geen gezondheidsdata.</p>'}
      <h2>Koppelen met je horloge</h2>
      <div class="kaart"><details open><summary>Apple Watch (iPhone)</summary>
        <p class="zacht">Een website mag Apple Gezondheid niet zelf uitlezen. Daarom maak je één keer een iPhone-opdracht (app Opdrachten) die je data kopieert. Daarna is het elke ochtend één tik.</p>
        <ol class="stappen">
          <li>Open <b>Opdrachten</b> → <b>+</b> → noem hem "Vormcoach sync".</li>
          <li>Voeg <b>Zoek gezondheidsmetingen</b> toe: type <i>Slaapanalyse</i>, afgelopen 1 dag. Daarna <b>Bereken statistieken</b> → Som (in uren).</li>
          <li>Herhaal voor <i>Rusthartslag</i> (Gemiddelde), <i>Hartslagvariabiliteit</i> (Gemiddelde), <i>Stappen</i> (Som) en <i>Actieve energie</i> (Som).</li>
          <li>Voeg <b>Woordenboek</b> toe met de sleutels <code>slaap</code>, <code>rustHR</code>, <code>hrv</code>, <code>stappen</code>, <code>actief</code> en vul de uitkomsten in.</li>
          <li>Voeg <b>Kopieer naar klembord</b> toe en daarna <b>Open URL</b> met het adres van deze app.</li>
          <li>Tik hier op <b>Plak uit iPhone-opdracht</b>. Tip: zet de opdracht als automatisering op "bij wekker uit".</li>
        </ol>
        <p class="zacht klein">Liever geen opdracht bouwen? De app <b>Health Auto Export</b> exporteert automatisch een JSON-bestand; kies dat met de knop hierboven.</p>
      </details></div>
      <div class="kaart"><details><summary>Garmin</summary>
        <ol class="stappen"><li>Open <b>Garmin Connect</b> → Meer → Instellingen → <b>Gekoppelde apps</b> → <b>Apple Gezondheid</b>.</li><li>Zet slaap, hartslag, stappen en calorieën aan.</li><li>Gebruik daarna dezelfde iPhone-opdracht als bij Apple Watch. Op Android: Garmin Connect → Health Connect, en exporteer met een Health Connect-export-app.</li></ol>
        <p class="zacht klein">Garmin heeft ook een officiële API, maar die is alleen voor bedrijven na goedkeuring.</p>
      </details></div>
      <div class="kaart"><details><summary>Fitbit, Oura, Whoop, Polar, Samsung</summary><p class="zacht">Al deze apps kunnen naar Apple Gezondheid (iPhone) of Health Connect (Android) schrijven. Zet dat aan in hun app, dan komt alles via dezelfde route binnen.</p></details></div>`;
  },

  profiel(p) {
    return `
      <div class="kaart"><h3>Wie traint er?</h3>
        ${Object.values(S.profielen).map((x) => `<div class="oef"><div class="groei"><div class="naam">${esc(x.naam)} ${x.id === S.actief ? '<span class="badge focus">actief</span>' : ""}</div><div class="dosis">${esc(DOELEN[x.doel]?.naam)} · ${x.dagen}× per week</div></div>${x.id !== S.actief ? `<button class="mini" data-act="wisselProfiel" data-id="${x.id}">Kies</button>` : ""}</div>`).join("")}
        <div class="knoppen"><button class="mini" data-act="nieuwProfiel">+ Nieuw profiel</button></div>
        <p class="zacht klein">Iedereen kan de app op zijn eigen telefoon gebruiken, of jullie delen één toestel met elk een profiel.</p>
      </div>
      ${profielForm(p)}
      <div class="kaart"><h3>AI-instellingen</h3>
        <p class="zacht klein">Voor fotoherkenning en de coach gebruikt de app Claude van Anthropic. Maak een API-sleutel op <a href="https://console.anthropic.com" target="_blank" rel="noopener">console.anthropic.com</a>. De sleutel blijft op dit toestel. Kosten: een paar cent per foto.</p>
        <label>API-sleutel</label><input id="aiSleutel" type="password" autocomplete="off" value="${esc(S.ai.sleutel)}" placeholder="sk-ant-...">
        <label>Model</label><select id="aiModel">${[["claude-opus-5-5", "Claude Opus 5.5 (beste)"], ["claude-sonnet-5-5", "Claude Sonnet 5.5 (goedkoper)"], ["claude-haiku-5-5", "Claude Haiku 5.5 (goedkoopst)"]].map(([v, n]) => `<option value="${v}" ${S.ai.model === v ? "selected" : ""}>${n}</option>`).join("")}</select>
        <div class="knoppen"><button class="hoofd" data-act="bewaarAI">Opslaan</button></div>
      </div>
      <div class="kaart"><h3>Back-up</h3><p class="zacht klein">Alles staat alleen op dit toestel. Maak af en toe een back-up.</p>
        <div class="knoppen"><button data-act="export">Back-up downloaden</button><label class="knop">Back-up terugzetten<input type="file" accept=".json" hidden data-ch="import"></label></div>
        <div class="knoppen"><button class="gevaar mini" data-act="verwijderProfiel">Profiel ${esc(p.naam)} verwijderen</button></div>
      </div>`;
  },
};

function profielForm(p) {
  const v = p || L.nieuwProfiel({});
  const sel = (id, opts, cur) => `<select id="${id}">${opts.map(([val, n]) => `<option value="${val}" ${String(cur) === String(val) ? "selected" : ""}>${n}</option>`).join("")}</select>`;
  return `
    <div class="kaart" id="pform">
      ${p ? "<h3>Mijn gegevens en doelen</h3>" : "<h2>Welkom</h2><p>Vertel iets over jezelf, dan maakt de app een schema, voedingsdoel en advies op maat.</p>"}
      <label>Naam</label><input id="f_naam" value="${esc(p ? v.naam : "")}" placeholder="Je naam">
      <div class="raster">
        <div><label>Geslacht</label>${sel("f_geslacht", [["m", "Man"], ["v", "Vrouw"]], v.geslacht)}</div>
        <div><label>Leeftijd</label><input id="f_leeftijd" type="number" inputmode="numeric" value="${v.leeftijd}"></div>
        <div><label>Lengte (cm)</label><input id="f_lengte" type="number" inputmode="numeric" value="${v.lengte}"></div>
        <div><label>Gewicht (kg)</label><input id="f_gewicht" type="number" inputmode="decimal" step="0.1" value="${v.gewicht}"></div>
      </div>
      <label>Waar train je voor?</label>${sel("f_doel", Object.entries(DOELEN).map(([k, d]) => [k, d.naam]), v.doel)}
      <label>Waar wil je beter in worden?</label>
      <div class="chips">${Object.entries(FOCUS).map(([k, n]) => `<label class="chip ${v.focus.includes(k) ? "aan" : ""}"><input type="checkbox" name="focus" value="${k}" ${v.focus.includes(k) ? "checked" : ""}>${n}</label>`).join("")}</div>
      <div class="raster">
        <div><label>Dagen per week</label>${sel("f_dagen", [1, 2, 3, 4, 5, 6].map((n) => [n, n + "×"]), v.dagen)}</div>
        <div><label>Tijd per training</label>${sel("f_duur", [30, 45, 60, 75, 90].map((n) => [n, n + " min"]), v.duur)}</div>
      </div>
      <label>Oefeningen</label>${sel("f_modus", [["variatie", "Variatie: elke week wat anders"], ["vast", "Vast: steeds dezelfde oefeningen"]], v.modus)}
      <label>Gewicht</label>${sel("f_gewichtsdoel", [["af", "Afvallen"], ["houden", "Gewicht houden"], ["aan", "Aankomen / spiermassa"]], v.gewichtsdoel)}
      <label>Hoe actief ben je? (werk én sport samen)</label>${sel("f_activiteit", [["1.2", "Weinig (kantoor, weinig sport)"], ["1.375", "Licht (1-3× sport)"], ["1.55", "Gemiddeld (3-5× sport)"], ["1.725", "Veel (6-7× sport of zwaar werk)"], ["1.9", "Zeer veel (2× per dag)"]], v.activiteit)}
      <label>Welk materiaal heb je?</label>
      <div class="knoppen" style="margin:0 0 8px"><button class="mini" data-act="preset" data-p="sportschool">Sportschool</button><button class="mini" data-act="preset" data-p="thuis">Thuis</button></div>
      <div class="chips">${Object.entries(MATERIAAL).map(([k, n]) => `<label class="chip ${v.materiaal.includes(k) ? "aan" : ""}"><input type="checkbox" name="mat" value="${k}" ${v.materiaal.includes(k) ? "checked" : ""}>${n}</label>`).join("")}</div>
      <div class="knoppen">${p ? `<button class="hoofd" data-act="bewaarProfiel" data-nieuw="1">Opslaan en nieuw schema</button><button data-act="bewaarProfiel">Alleen opslaan</button>` : `<button class="hoofd vol" data-act="maakProfiel">Maak mijn schema</button>`}</div>
    </div>`;
}

function leesForm() {
  const g = (id) => $("#f_" + id)?.value;
  return {
    naam: g("naam").trim() || "Ik", geslacht: g("geslacht"), leeftijd: +g("leeftijd"), lengte: +g("lengte"), gewicht: +g("gewicht"),
    doel: g("doel"), dagen: +g("dagen"), duur: +g("duur"), modus: g("modus"), gewichtsdoel: g("gewichtsdoel"), activiteit: g("activiteit"),
    focus: [...document.querySelectorAll("input[name=focus]:checked")].map((x) => x.value),
    materiaal: [...document.querySelectorAll("input[name=mat]:checked")].map((x) => x.value),
  };
}

// ---------- eetideeën ----------
const etenOp = (p) => p.voeding[voedingDatum] || [];
const restVan = (p) => M.past(L.doelen(p), L.totaal(etenOp(p)));
const gehad = (p) => [...new Set(etenOp(p).map((x) => x.moment || "snack"))];
const macroTekst = (t) => `${t.kcal} kcal · E ${t.eiwit} · K ${t.kh} · V ${t.vet}`;
function ideeView(p) {
  if (!ideeMoment) return "";
  const bud = M.budget(restVan(p), ideeMoment, gehad(p));
  const xs = M.ideeen(p, ideeMoment, bud, ideeZoek);
  return `<p class="zacht klein" style="margin-top:14px">Ruimte voor ${M.MOMENTEN[ideeMoment].toLowerCase()}: ongeveer ${Math.round(bud.kcal)} kcal en ${Math.round(bud.eiwit)} g eiwit. Porties zijn hierop aangepast, de best passende staat bovenaan.</p>
    <input type="search" id="ideeZoek" data-in="ideeZoek" placeholder="Zoek op ingrediënt, bijv. kip of ei" value="${esc(ideeZoek)}">
    <div id="ideeLijst">${ideeLijst(xs)}</div>`;
}
const ideeLijst = (xs) => (xs.slice(0, ideeAantal).map((x) => gerechtRij(x.g, x.f, ideeMoment, x.t)).join("") || '<p class="leeg">Niets gevonden met jouw eetwensen of zoekwoord.</p>') + (xs.length > ideeAantal ? `<button class="mini" data-act="meerIdeeen">Meer ideeën (${xs.length - ideeAantal})</button>` : "");
const gerechtRij = (g, f, m, t) => `<div class="oef" data-act="gerecht" data-id="${g.id}" data-f="${f}" data-m="${m}"><div class="groei"><div class="naam">${esc(g.naam)}</div><div class="dosis">${macroTekst(t)} · ${g.min} min</div></div><span class="zacht">›</span></div>`;
function tekenIdeeen() { $("#ideeen").innerHTML = ideeView(P()); document.querySelectorAll("[data-act=ideeMoment]").forEach((b) => b.classList.toggle("aan", b.dataset.m === ideeMoment)); }
const menuOpen = (p) => (p.menu?.datum === voedingDatum ? p.menu.items : []);
function menuView(p) {
  const xs = menuOpen(p); if (!xs.length) return "";
  const met = xs.map((x) => ({ ...x, g: M.GERECHT[x.id], t: M.portie(M.GERECHT[x.id], x.f) }));
  const tot = L.totaal([...etenOp(p), ...met.map((x) => x.t)]); const doel = L.doelen(p);
  return `<div class="kaart"><h3>Mijn dagmenu</h3>
    ${met.map((x, i) => `<div class="zacht klein" style="margin-top:10px">${M.MOMENTEN[x.moment]}</div><div class="rij"><div class="groei">${gerechtRij(x.g, x.f, x.moment, x.t)}</div><button class="mini" data-act="menuAnders" data-i="${i}">Anders</button></div>`).join("")}
    <p class="klein" style="margin-top:12px">Hele dag samen: <b>${Math.round(tot.kcal)}</b> van ${doel.kcal} kcal · eiwit ${Math.round(tot.eiwit)}/${doel.eiwit} g · koolhydraten ${Math.round(tot.kh)}/${doel.kh} g · vet ${Math.round(tot.vet)}/${doel.vet} g</p>
    <p class="zacht klein">Tik op een gerecht voor het recept. Log het daar als je het gegeten hebt.</p>
    <div class="knoppen"><button class="mini" data-act="maakMenu">Nieuw menu</button><button class="mini" data-act="wisMenu">Weghalen</button></div></div>`;
}
function gerechtSheet(id, f, m) {
  const g = M.GERECHT[id]; const t = M.portie(g, f);
  sheet(`<h2>${esc(g.naam)}</h2><p class="zacht">${M.MOMENTEN[m]} · ${g.min} minuten</p>
    <p><b>${t.kcal} kcal</b> · eiwit ${t.eiwit} g · koolhydraten ${t.kh} g · vet ${t.vet} g</p>
    <div class="rij"><span class="groei">Portie</span><button class="mini" data-act="gerecht" data-id="${id}" data-m="${m}" data-f="${Math.max(0.4, +(f - 0.1).toFixed(2))}">Kleiner</button><button class="mini" data-act="gerecht" data-id="${id}" data-m="${m}" data-f="${Math.min(3, +(f + 0.1).toFixed(2))}">Groter</button></div>
    <h3 style="margin-top:14px">Ingrediënten (1 persoon)</h3><ul style="margin:0;padding-left:20px">${t.regels.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>
    <h3 style="margin-top:14px">Zo maak je het</h3><p>${esc(g.stappen)}</p>
    <div class="knoppen"><button class="hoofd" data-act="eetGerecht" data-id="${id}" data-f="${f}" data-m="${m}">Dit heb ik gegeten</button><button data-act="sluit">Sluiten</button></div>`);
}

// ---------- training-sessie ----------
function startSessie(dagUid) {
  const p = P();
  const d = p.schema.dagen.find((x) => x.uid === dagUid);
  p.lopend = {
    dagUid, naam: d.naam, start: Date.now(),
    items: d.items.map((it) => {
      const l = L.laatste(p, it.id);
      const vorigeKg = l ? Math.max(...l.sets.map((s) => +s.kg || 0)) || "" : "";
      return it.rondes != null ? { ...it, rondesKlaar: 0 } : { ...it, sets: Array.from({ length: it.s }, () => ({ kg: vorigeKg, reps: parseInt(it.r) || "", klaar: false })) };
    }),
  };
  opslaan(); tab = "training"; render();
}

function sessieView(p) {
  const s = p.lopend;
  const min = Math.round((Date.now() - s.start) / 60000);
  return `
    <div class="kaart"><div class="rij tussen"><div><h3>${esc(s.naam)}</h3><p class="zacht klein">Bezig: ${min} min · begin met 10 min warming-up (touwtje of schaduwboksen + mobiliteit)</p></div></div></div>
    ${s.items.map((it, i) => {
      const o = L.oef(p, it.id);
      const adv = L.advies(p, it);
      return `<div class="kaart">
        <div class="rij tussen"><div class="groei"><h3>${esc(o.naam)}</h3><p class="zacht klein">${dosis(it)}${o.spier ? " · " + esc(o.spier) : ""}</p></div><a class="knop mini" href="${L.youtube(o)}" target="_blank" rel="noopener">Video</a></div>
        ${o.tip ? `<p class="zacht klein">${esc(o.tip)}</p>` : ""}
        ${adv ? `<div class="advies">${esc(adv)}</div>` : ""}
        ${it.rondes != null ? `
          <div class="rij tussen" style="margin-top:10px"><span>Rondes klaar: <b>${it.rondesKlaar}</b> / ${it.rondes}</span><span class="acties"><button data-act="ronde" data-i="${i}" data-n="-1">−</button><button data-act="ronde" data-i="${i}" data-n="1">+</button></span></div>
          <button class="hoofd vol" style="margin-top:8px" data-act="timer" data-i="${i}">Start rondetimer</button>`
        : `<div class="set" style="margin-top:8px"><span></span><span class="zacht klein" style="text-align:center">kg</span><span class="zacht klein" style="text-align:center">herh.</span><span></span></div>
          ${it.sets.map((st, j) => `<div class="set"><span class="nr">${j + 1}</span><input type="number" inputmode="decimal" step="0.5" value="${st.kg}" data-in="set" data-i="${i}" data-j="${j}" data-k="kg"><input type="number" inputmode="numeric" value="${st.reps}" data-in="set" data-i="${i}" data-j="${j}" data-k="reps"><button class="${st.klaar ? "ok" : ""}" data-act="setKlaar" data-i="${i}" data-j="${j}">✓</button></div>`).join("")}
          <div class="knoppen"><button class="mini" data-act="extraSet" data-i="${i}">+ set</button></div>`}
      </div>`;
    }).join("")}
    <div class="kaart"><h3>Afronden</h3>
      <label>Hoe zwaar was het? (1 = heel licht, 10 = alles gegeven)</label>
      <select id="rpe">${[5, 6, 7, 8, 9, 10, 4, 3, 2, 1].map((n) => `<option ${n === 7 ? "selected" : ""}>${n}</option>`).join("")}</select>
      <label>Notitie</label><textarea id="notitie" rows="2" placeholder="Hoe voelde het? Pijntjes?"></textarea>
      <div class="knoppen"><button class="hoofd" data-act="afronden">Training opslaan</button><button class="gevaar" data-act="stoppen">Annuleren</button></div>
    </div>`;
}

// ---------- rondetimer ----------
let timer = null;
let audio = null;
function piep(freq = 880, duur = 0.18, n = 1) {
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    for (let i = 0; i < n; i++) {
      const o = audio.createOscillator(), g = audio.createGain();
      o.frequency.value = freq; o.connect(g); g.connect(audio.destination);
      const t0 = audio.currentTime + i * (duur + 0.08);
      g.gain.setValueAtTime(0.25, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + duur);
      o.start(t0); o.stop(t0 + duur);
    }
  } catch {}
  navigator.vibrate?.(n > 1 ? [200, 100, 200] : 150);
}
async function startTimer(i) {
  const p = P(); const it = p.lopend.items[i];
  let wake = null; try { wake = await navigator.wakeLock?.request("screen"); } catch {}
  timer = { i, ronde: it.rondesKlaar + 1, fase: "klaar", rest: 5, pauze: false, wake };
  piep(660);
  timer.int = setInterval(tik, 1000); tekenTimer();
}
function tik() {
  if (!timer || timer.pauze) return;
  const it = P().lopend.items[timer.i];
  timer.rest--;
  if (timer.fase === "werk" && timer.rest === 10 && it.werk >= 30) piep(1200, 0.08, 2);
  if (timer.rest <= 0) {
    if (timer.fase === "werk") {
      it.rondesKlaar = Math.min(it.rondes, it.rondesKlaar + 1); opslaan();
      if (timer.ronde >= it.rondes) { piep(520, 0.5, 3); stopTimer(); toast("Alle rondes klaar. Goed gedaan!"); return; }
      if (it.rust) { timer.fase = "rust"; timer.rest = it.rust; piep(520, 0.35); }
      else { timer.ronde++; timer.fase = "werk"; timer.rest = it.werk; piep(880, 0.35); }
    } else { if (timer.fase === "rust") timer.ronde++; timer.fase = "werk"; timer.rest = it.werk; piep(880, 0.35, 2); }
  }
  tekenTimer();
}
function tekenTimer() {
  const el = $("#timer"); const it = P().lopend.items[timer.i];
  el.hidden = false; el.className = timer.fase === "werk" ? "werk" : timer.fase === "rust" ? "rust" : "";
  const m = Math.floor(timer.rest / 60), s = timer.rest % 60;
  el.innerHTML = `<div class="fase">${{ klaar: "KLAAR MAKEN", werk: "WERK", rust: "RUST" }[timer.fase]}</div><div class="tijd">${m}:${String(s).padStart(2, "0")}</div>
    <div class="ronde">${esc(L.oef(P(), it.id).naam)}<br>Ronde ${timer.ronde} van ${it.rondes}</div>
    <div class="knoppen"><button data-act="timerPauze">${timer.pauze ? "Verder" : "Pauze"}</button><button class="hoofd" data-act="timerStop">Stop</button></div>`;
}
function stopTimer() { clearInterval(timer?.int); timer?.wake?.release?.(); timer = null; $("#timer").hidden = true; render(); }

// ---------- oefeningen zoeken ----------
let DB = null;
const MAT_DB = { barbell: "barbell", dumbbell: "dumbbell", cable: "kabel", machine: "machine", kettlebells: "kettlebell", bands: "band", "medicine ball": "medbal", "body only": "geen", "e-z curl bar": "barbell", "exercise ball": "geen", "foam roll": "geen", other: "geen" };
const CAT_DB = { strength: "kracht", stretching: "mobiliteit", plyometrics: "power", powerlifting: "kracht", "olympic weightlifting": "power", strongman: "kracht", cardio: "interval" };
const NL_EN = { borst: "chest", rug: "lats middle back", benen: "quadriceps", schouder: "shoulders", schouders: "shoulders", buik: "abdominals", core: "abdominals", billen: "glutes", kuiten: "calves", onderarm: "forearms", nek: "neck", kabel: "cable", trappen: "trapkracht heupen", stoten: "stoten schouders", smith: "smith", mobiliteit: "mobiliteit", bokszak: "bokszak" };
async function laadDB() {
  if (DB) return DB;
  const r = await fetch("data/exercises.json");
  DB = (await r.json()).map((x) => ({ id: "db:" + x.id, naam: x.name, en: x.name, cat: CAT_DB[x.category] || "kracht", mat: [MAT_DB[x.equipment] || "geen"], spier: [...x.primaryMuscles, ...x.secondaryMuscles].join(", "), s: 3, r: x.category === "stretching" ? "30 s" : 10, instr: x.instructions, img: x.images, niveau: x.level }));
  return DB;
}
function zoekLijst(p) {
  const term = zoekTerm.trim().toLowerCase();
  if (!term) return `<h2>Vechtsport & kracht (${OEFENINGEN.length})</h2><div class="kaart">${OEFENINGEN.map((o) => oefRij(o)).join("")}</div>`;
  // Alle woorden moeten passen ("leg press" ≠ alles met "press"); Nederlandse spiergroepen worden ook in het Engels gezocht.
  const varianten = [term.split(/\s+/), ...(NL_EN[term] ? NL_EN[term].split(" ").map((w) => [w]) : [])];
  const match = (o) => { const tekst = `${o.naam} ${o.en} ${o.spier} ${o.cat} ${o.mat.map((m) => MATERIAAL[m] || m).join(" ")}`.toLowerCase(); return varianten.some((ws) => ws.every((w) => tekst.includes(w))); };
  const eigen = OEFENINGEN.filter(match);
  const db = DB ? DB.filter(match).slice(0, 40) : [];
  if (!DB) laadDB().then(() => { const el = $("#zoekLijst"); if (el && tab === "oefeningen") el.innerHTML = zoekLijst(p); });
  return `${eigen.length ? `<h2>Vechtsport & kracht</h2><div class="kaart">${eigen.map(oefRij).join("")}</div>` : ""}
    <h2>Database ${DB ? `(${db.length})` : '<span class="laden"></span>'}</h2>${db.length ? `<div class="kaart">${db.map(oefRij).join("")}</div>` : DB ? '<p class="leeg">Niets gevonden. Probeer een Engels woord, zoals "press" of "curl".</p>' : ""}`;
}
const oefRij = (o) => `<div class="oef" data-act="detail" data-id="${esc(o.id)}"><div class="groei"><div class="naam">${esc(o.naam)}</div><div class="dosis">${esc(o.spier)} · ${o.mat.map((m) => MATERIAAL[m] || m).join(" / ")}</div></div><span class="zacht">›</span></div>`;

function vindOef(p, id) { return OEF[id] || p.eigenOef[id] || DB?.find((x) => x.id === id); }
function detail(id) {
  const p = P(); const o = vindOef(p, id); if (!o) return;
  sheet(`<h2>${esc(o.naam)}</h2><p class="zacht">${esc(o.spier)} · ${o.mat.map((m) => MATERIAAL[m] || m).join(" / ")}</p>
    ${o.img?.length ? `<div class="plaatjes">${o.img.map((i) => `<img loading="lazy" src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${esc(i)}" alt="">`).join("")}</div>` : ""}
    ${o.tip ? `<p>${esc(o.tip)}</p>` : ""}
    ${o.uitvoering ? `<p>${esc(o.uitvoering)}</p>` : ""}
    ${o.instr?.length ? `<details><summary>Uitvoering (Engels)</summary><ol class="stappen">${o.instr.map((x) => `<li>${esc(x)}</li>`).join("")}</ol></details>` : ""}
    <p class="zacht klein">Standaard: ${dosis(o)}</p>
    <div class="knoppen"><a class="knop hoofd" href="${L.youtube(o)}" target="_blank" rel="noopener">Bekijk video op YouTube</a></div>
    ${p.schema ? `<label>Toevoegen aan</label><div class="rij"><select id="naarDag">${p.schema.dagen.map((d, i) => `<option value="${i}">${DAGNAAM[d.weekdag]} · ${esc(d.naam)}</option>`).join("")}</select><button data-act="voegToe" data-id="${esc(id)}">Voeg toe</button></div>` : ""}`);
}
function voegOefToe(p, id, dagIndex, extra) {
  const o = vindOef(p, id) || extra;
  if (!OEF[id]) p.eigenOef[id] = { ...o, img: o.img, instr: o.instr };
  p.schema.dagen[dagIndex].items.push(L.nieuwItem(p, id, null));
  opslaan();
}

function fotoView(p, r) {
  if (r.laden) return `<div class="kaart">${r.img ? `<img class="voorbeeld" src="${r.img}">` : ""}<p><span class="laden"></span> Toestel herkennen…</p></div>`;
  if (r.fout) return `<div class="kaart"><p>${esc(r.fout)}</p></div>`;
  return `<div class="kaart">${r.img ? `<img class="voorbeeld" src="${r.img}">` : ""}<h3>${esc(r.machine)}</h3><p class="zacht">${esc(r.beschrijving)}</p>
    ${r.oefeningen.map((o, i) => `<div class="oef" style="align-items:flex-start"><div class="groei"><div class="naam">${esc(o.naam)}</div><div class="dosis">${esc(o.spieren)} · ${esc(o.advies)}</div><p class="klein">${esc(o.uitvoering)}</p>
      <div class="knoppen"><a class="knop mini" target="_blank" rel="noopener" href="${L.youtube({ en: o.engelse_naam })}">Video</a>${p.schema ? `<button class="mini" data-act="fotoToevoegen" data-i="${i}">Aan schema toevoegen</button>` : ""}</div></div></div>`).join("")}</div>`;
}

// ---------- acties ----------
const ACT = {
  tab: (el) => { tab = el.dataset.t; render(); },
  sluit,
  preset: (el) => { const lijst = el.dataset.p === "thuis" ? THUIS : SPORTSCHOOL; document.querySelectorAll("input[name=mat]").forEach((c) => { c.checked = lijst.includes(c.value); c.parentElement.classList.toggle("aan", c.checked); }); },
  maakProfiel: () => {
    const p = L.nieuwProfiel(leesForm());
    if (!p.materiaal.length) p.materiaal = SPORTSCHOOL;
    p.schema = L.maakSchema(p);
    S.profielen[p.id] = p; S.actief = p.id; opslaan(); tab = "vandaag"; render(); toast("Je schema staat klaar");
  },
  bewaarProfiel: (el) => {
    const p = P(); Object.assign(p, leesForm());
    if (!p.materiaal.length) p.materiaal = SPORTSCHOOL;
    if (el.dataset.nieuw) p.schema = L.maakSchema(p, p.schema?.week || 1);
    opslaan(); render(); toast(el.dataset.nieuw ? "Opgeslagen, nieuw schema gemaakt" : "Opgeslagen");
  },
  nieuwProfiel: () => { S.actief = null; render(); },
  wisselProfiel: (el) => { S.actief = el.dataset.id; opslaan(); tab = "vandaag"; render(); },
  verwijderProfiel: () => {
    const p = P(); if (!confirm(`Profiel ${p.naam} en alle trainingen en voeding verwijderen? Dit kan niet ongedaan worden.`)) return;
    delete S.profielen[p.id]; S.actief = Object.keys(S.profielen)[0] || null; opslaan(); render();
  },
  bewaarAI: () => { S.ai.sleutel = $("#aiSleutel").value.trim(); S.ai.model = $("#aiModel").value; opslaan(); toast("AI-instellingen opgeslagen"); },
  export: () => {
    const blob = new Blob([JSON.stringify({ ...S, ai: { ...S.ai, sleutel: "" } }, null, 1)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `vormcoach-backup-${L.vandaag()}.json`; a.click();
  },
  maakSchema: () => { const p = P(); if (p.schema && !confirm("Nieuw schema maken? Je aanpassingen gaan verloren.")) return; p.schema = L.maakSchema(p, p.schema?.week || 1); opslaan(); render(); toast("Nieuw schema gemaakt"); },
  volgendeWeek: () => { const p = P(); L.volgendeWeek(p); opslaan(); render(); toast(p.modus === "vast" ? `Week ${p.schema.week}: zelfde oefeningen, probeer zwaarder` : `Week ${p.schema.week}: nieuwe variatie`); },
  wisselModus: () => { const p = P(); p.modus = p.modus === "vast" ? "variatie" : "vast"; opslaan(); render(); },
  start: (el) => startSessie(el.dataset.d),
  detail: (el) => detail(el.dataset.id),
  wissel: (el) => {
    const p = P(); const d = +el.dataset.d, i = +el.dataset.i; const it = p.schema.dagen[d].items[i];
    const alt = L.alternatieven(p, it);
    sheet(`<h2>Wissel ${esc(L.oef(p, it.id).naam)}</h2><p class="zacht">Kies een alternatief, of zoek er zelf een bij Oefeningen.</p><div class="kaart">${alt.map((id) => `<div class="oef" data-act="kiesAlt" data-d="${d}" data-i="${i}" data-id="${id}"><div class="groei"><div class="naam">${esc(L.oef(p, id).naam)}</div><div class="dosis">${esc(L.oef(p, id).spier)}</div></div><span class="zacht">›</span></div>`).join("") || '<p class="leeg">Geen alternatieven met jouw materiaal.</p>'}</div>`);
  },
  kiesAlt: (el) => { const p = P(); const d = p.schema.dagen[+el.dataset.d]; const oud = d.items[+el.dataset.i]; d.items[+el.dataset.i] = Object.assign(L.nieuwItem(p, el.dataset.id, oud.slot), { vast: true, prio: oud.prio }); opslaan(); sluit(); render(); toast("Gewisseld en vastgezet"); },
  bewerk: (el) => {
    const p = P(); const d = +el.dataset.d, i = +el.dataset.i; const it = p.schema.dagen[d].items[i];
    const veld = (k, n, t = "number") => `<div><label>${n}</label><input id="b_${k}" type="${t}" value="${esc(it[k])}"></div>`;
    sheet(`<h2>${esc(L.oef(p, it.id).naam)}</h2>
      <div class="raster">${it.rondes != null ? veld("rondes", "Rondes") + veld("werk", "Werk (sec)") + veld("rust", "Rust (sec)") : veld("s", "Sets") + veld("r", "Herhalingen", "text")}</div>
      <label class="chip ${it.vast ? "aan" : ""}" style="display:inline-block;margin-top:12px"><input type="checkbox" id="b_vast" ${it.vast ? "checked" : ""} onchange="this.parentElement.classList.toggle('aan',this.checked)">Vastzetten (niet wisselen bij nieuwe week)</label>
      <div class="knoppen"><button class="hoofd" data-act="bewaarItem" data-d="${d}" data-i="${i}">Opslaan</button><button data-act="schuif" data-d="${d}" data-i="${i}" data-n="-1">Omhoog</button><button data-act="schuif" data-d="${d}" data-i="${i}" data-n="1">Omlaag</button><button class="gevaar" data-act="verwijderItem" data-d="${d}" data-i="${i}">Verwijderen</button></div>`);
  },
  bewaarItem: (el) => {
    const p = P(); const it = p.schema.dagen[+el.dataset.d].items[+el.dataset.i];
    for (const k of ["rondes", "werk", "rust", "s"]) if ($("#b_" + k)) it[k] = Math.max(0, +$("#b_" + k).value || 0);
    if ($("#b_r")) it.r = /^\d+$/.test($("#b_r").value) ? +$("#b_r").value : $("#b_r").value;
    it.vast = $("#b_vast").checked; opslaan(); sluit(); render();
  },
  schuif: (el) => { const p = P(); const xs = p.schema.dagen[+el.dataset.d].items; const i = +el.dataset.i, j = i + +el.dataset.n; if (j < 0 || j >= xs.length) return; [xs[i], xs[j]] = [xs[j], xs[i]]; opslaan(); sluit(); render(); },
  verwijderItem: (el) => { const p = P(); p.schema.dagen[+el.dataset.d].items.splice(+el.dataset.i, 1); opslaan(); sluit(); render(); },
  toevoegen: (el) => { zoekTerm = ""; tab = "oefeningen"; render(); toast("Kies een oefening en tik op Voeg toe"); },
  voegToe: (el) => { const p = P(); voegOefToe(p, el.dataset.id, +$("#naarDag").value); sluit(); toast("Toegevoegd aan je schema"); },
  fotoToevoegen: (el) => {
    const p = P(); const o = fotoResultaat.oefeningen[+el.dataset.i];
    const id = "c:" + o.engelse_naam.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const ronde = o.categorie === "interval";
    p.eigenOef[id] = { id, naam: o.naam, en: o.engelse_naam, cat: o.categorie, mat: ["geen"], spier: o.spieren, uitvoering: o.uitvoering, tip: o.advies, ...(ronde ? { rondes: 5, werk: 30, rust: 30 } : { s: 3, r: 10 }) };
    sheet(`<h2>${esc(o.naam)} toevoegen</h2><label>Aan welke dag?</label><select id="naarDag">${p.schema.dagen.map((d, i) => `<option value="${i}">${DAGNAAM[d.weekdag]} · ${esc(d.naam)}</option>`).join("")}</select><div class="knoppen"><button class="hoofd" data-act="voegToe" data-id="${id}">Voeg toe</button></div>`);
  },
  snelZoek: (el) => { zoekTerm = el.dataset.t; $("#zoek").value = zoekTerm; $("#zoekLijst").innerHTML = zoekLijst(P()); },
  // sessie
  setKlaar: (el) => { const st = P().lopend.items[+el.dataset.i].sets[+el.dataset.j]; st.klaar = !st.klaar; opslaan(); el.classList.toggle("ok", st.klaar); if (st.klaar) piep(990, 0.08); },
  extraSet: (el) => { const it = P().lopend.items[+el.dataset.i]; const l = it.sets[it.sets.length - 1] || { kg: "", reps: "" }; it.sets.push({ kg: l.kg, reps: l.reps, klaar: false }); opslaan(); render(); },
  ronde: (el) => { const it = P().lopend.items[+el.dataset.i]; it.rondesKlaar = Math.max(0, Math.min(it.rondes, it.rondesKlaar + +el.dataset.n)); opslaan(); render(); },
  timer: (el) => startTimer(+el.dataset.i),
  timerPauze: () => { timer.pauze = !timer.pauze; tekenTimer(); },
  timerStop: stopTimer,
  afronden: () => {
    const p = P(); const s = p.lopend;
    const minuten = Math.max(1, Math.round((Date.now() - s.start) / 60000));
    const gedaan = s.items.filter((it) => it.rondes != null ? it.rondesKlaar > 0 : it.sets.some((x) => x.klaar));
    if (!gedaan.length && !confirm("Je hebt nog niets afgevinkt. Toch opslaan?")) return;
    const log = { id: L.uid(), datum: L.vandaag(), naam: s.naam, minuten, rpe: +$("#rpe").value, notitie: $("#notitie").value, kcal: L.kcalTraining(p, gedaan.length ? gedaan : s.items, minuten), items: s.items.map((it) => ({ id: it.id, sets: it.sets, rondes: it.rondes, rondesKlaar: it.rondesKlaar })) };
    p.logs.push(log); delete p.lopend; opslaan(); render(); toast(`Opgeslagen: ${minuten} min, ~${log.kcal} kcal`);
  },
  stoppen: () => { if (!confirm("Training annuleren? Wat je hebt ingevuld gaat verloren.")) return; delete P().lopend; opslaan(); render(); },
  logDetail: (el) => {
    const p = P(); const l = p.logs.find((x) => x.id === el.dataset.id);
    sheet(`<h2>${esc(l.naam)}</h2><p class="zacht">${l.datum} · ${l.minuten} min · ~${l.kcal} kcal · zwaarte ${l.rpe}/10</p>${l.notitie ? `<p>${esc(l.notitie)}</p>` : ""}
      <div class="kaart">${l.items.map((it) => `<div class="oef"><div class="groei"><div class="naam">${esc(L.oef(p, it.id).naam)}</div><div class="dosis">${it.rondes != null ? `${it.rondesKlaar}/${it.rondes} rondes` : it.sets.filter((s) => s.klaar).map((s) => `${s.kg || 0} kg × ${s.reps}`).join(", ") || "niet gedaan"}</div></div></div>`).join("")}</div>
      <button class="gevaar mini" data-act="verwijderLog" data-id="${l.id}">Training verwijderen</button>`);
  },
  verwijderLog: (el) => { const p = P(); if (!confirm("Deze training verwijderen?")) return; p.logs = p.logs.filter((x) => x.id !== el.dataset.id); opslaan(); sluit(); render(); },
  // coach
  coach: async () => {
    const p = P(); const v = $("#coachVraag").value.trim(); if (!v) return;
    const uit = $("#coachAntwoord");
    if (!S.ai.sleutel) { uit.innerHTML = '<p class="zacht">Zet eerst een API-sleutel in Profiel → AI-instellingen.</p>'; return; }
    uit.innerHTML = '<p><span class="laden"></span> Even denken…</p>';
    const h = L.herstel(p);
    const ctx = `Doel: ${DOELEN[p.doel].naam}. Focus: ${p.focus.map((f) => FOCUS[f]).join(", ") || "geen"}. ${p.geslacht === "v" ? "Vrouw" : "Man"}, ${p.leeftijd} jaar, ${p.gewicht} kg, ${p.lengte} cm. Traint ${p.dagen}× per week, ${p.duur} min. Materiaal: ${p.materiaal.map((m) => MATERIAAL[m]).join(", ")}.
Huidig schema: ${p.schema?.dagen.map((d) => `${d.naam}: ${d.items.map((it) => L.oef(p, it.id).naam + " " + dosis(it)).join(", ")}`).join(" | ")}
Laatste trainingen: ${p.logs.slice(-5).map((l) => `${l.datum} ${l.naam} RPE ${l.rpe}`).join("; ") || "geen"}.
${h ? `Herstel vandaag: ${h.score}/100 (${h.redenen.join(", ")}).` : ""}`;
    try { const t = await AI.coach(S.ai, p, ctx, v); uit.innerHTML = `<div class="kaart" style="background:var(--kaart2)">${esc(t).replace(/\n/g, "<br>")}</div>`; }
    catch (e) { uit.innerHTML = `<p class="zacht">${esc(e.message)}</p>`; }
  },
  // voeding
  dag: (el) => { const d = new Date(voedingDatum + "T12:00"); d.setDate(d.getDate() + +el.dataset.n); voedingDatum = L.vandaag(d); render(); },
  productZoeken: () => sheet(`<h2>Product zoeken</h2><div class="rij"><input id="pz" type="search" placeholder="Bijv. kwark, havermout, AH kipfilet"><button class="hoofd" data-act="zoekProduct">Zoek</button></div><div id="pzRes"></div>`),
  zoekProduct: async () => {
    const t = $("#pz").value.trim(); if (!t) return;
    const res = $("#pzRes"); res.innerHTML = '<p><span class="laden"></span> Zoeken…</p>';
    try { const xs = await F.zoekProduct(t); zoekResultaten = xs; res.innerHTML = xs.length ? `<div class="kaart">${xs.map((x, i) => `<div class="oef" data-act="kiesProduct" data-i="${i}"><div class="groei"><div class="naam">${esc(x.naam)}</div><div class="dosis">${x.per100.kcal} kcal · E ${x.per100.eiwit} g per 100 g</div></div><span class="zacht">›</span></div>`).join("")}</div>` : '<p class="leeg">Niets gevonden.</p>'; }
    catch { res.innerHTML = '<p class="zacht">Zoeken lukte niet. Check je internet.</p>'; }
  },
  kiesProduct: (el) => portieSheet(zoekResultaten[+el.dataset.i]),
  barcode: () => sheet(`<h2>Barcode</h2>${F.kanScannen() ? '<video id="scanVid" playsinline style="width:100%;border-radius:12px"></video><button class="vol" data-act="scan">Scan met camera</button>' : '<p class="zacht">Typ de cijfers onder de streepjescode.</p>'}<div class="rij" style="margin-top:10px"><input id="bc" inputmode="numeric" placeholder="8712345678901"><button class="hoofd" data-act="zoekBarcode">Zoek</button></div><div id="bcRes"></div>`),
  scan: async () => { try { const c = await F.scanBarcode($("#scanVid")); if (c) { $("#bc").value = c; ACT.zoekBarcode(); } } catch (e) { toast("Camera niet beschikbaar"); } },
  zoekBarcode: async () => {
    const c = $("#bc").value.trim(); if (!c) return; $("#bcRes").innerHTML = '<p><span class="laden"></span></p>';
    try { const prod = await F.zoekBarcode(c); if (prod) portieSheet(prod); else $("#bcRes").innerHTML = '<p class="zacht">Product niet gevonden. Zoek op naam of voer het snel in.</p>'; }
    catch { $("#bcRes").innerHTML = '<p class="zacht">Zoeken lukte niet.</p>'; }
  },
  voegEtenToe: (el) => {
    const g = +$("#gram").value || 0;
    const item = el.dataset.vast ? JSON.parse(el.dataset.vast) : F.voorGram(gekozenProduct, g);
    eetToevoegen(item, $("#moment").value);
  },
  snelKcal: () => sheet(`<h2>Snel invoeren</h2><label>Wat?</label><input id="sk_naam" placeholder="Bijv. shake na training">
    <div class="raster"><div><label>kcal</label><input id="sk_kcal" type="number" inputmode="numeric"></div><div><label>Eiwit (g)</label><input id="sk_eiwit" type="number" inputmode="decimal"></div><div><label>Koolhydraten (g)</label><input id="sk_kh" type="number" inputmode="decimal"></div><div><label>Vet (g)</label><input id="sk_vet" type="number" inputmode="decimal"></div></div>
    ${momentSelect()}<div class="knoppen"><button class="hoofd" data-act="bewaarSnel">Toevoegen</button></div>`),
  bewaarSnel: () => { const v = (k) => +$("#sk_" + k).value || 0; eetToevoegen({ naam: $("#sk_naam").value || "Snel ingevoerd", kcal: v("kcal"), eiwit: v("eiwit"), kh: v("kh"), vet: v("vet") }, $("#moment").value); },
  recent: (el) => { const r = P().recent[+el.dataset.i]; eetToevoegen({ ...r }, gokMoment(), true); },
  verwijderEten: (el) => { const p = P(); p.voeding[voedingDatum] = (p.voeding[voedingDatum] || []).filter((x) => x.id !== el.dataset.id); opslaan(); render(); },
  // eetideeën
  ideeMoment: (el) => { ideeMoment = ideeMoment === el.dataset.m ? null : el.dataset.m; ideeZoek = ""; ideeAantal = 5; tekenIdeeen(); },
  meerIdeeen: () => { ideeAantal += 5; tekenIdeeen(); },
  gerecht: (el) => gerechtSheet(el.dataset.id, +el.dataset.f, el.dataset.m),
  eetGerecht: (el) => {
    const p = P(); const { id, m } = el.dataset; const g = M.GERECHT[id]; const { regels, ...t } = M.portie(g, +el.dataset.f);
    if (p.menu?.datum === voedingDatum) p.menu.items = p.menu.items.filter((x) => x.moment !== m);
    ideeMoment = null; eetToevoegen({ naam: g.naam, ...t }, m);
  },
  maakMenu: () => {
    const p = P(); const rest = restVan(p); const open = Object.keys(M.MOMENTEN).filter((m) => !gehad(p).includes(m));
    if (!open.length) return toast("Je hebt alle maaltijden van deze dag al gelogd");
    if (rest.kcal < 150) return toast("Je kcal voor deze dag zijn al op");
    const items = M.dagmenu(p, rest, gehad(p));
    if (!items) return toast("Geen menu mogelijk met deze eetwensen");
    p.menu = { datum: voedingDatum, items }; opslaan(); $("#menu").innerHTML = menuView(p); $("#menu").scrollIntoView({ behavior: "smooth", block: "start" });
  },
  menuAnders: (el) => {
    const p = P(); const xs = p.menu.items; const x = xs[+el.dataset.i];
    // Ruimte = wat over is als de andere gerechten van het menu blijven staan.
    const anderen = xs.filter((y) => y !== x).map((y) => M.portie(M.GERECHT[y.id], y.f));
    const bud = M.past(restVan(p), L.totaal(anderen)); for (const k in bud) bud[k] = Math.max(0, bud[k]);
    const opties = M.ideeen(p, x.moment, bud).filter((o) => !xs.some((y) => y.id === o.g.id)).slice(0, 5);
    if (!opties.length) return toast("Geen andere keuze met deze eetwensen");
    const o = opties[Math.floor(Math.random() * opties.length)];
    Object.assign(x, { id: o.g.id, f: o.f }); opslaan(); $("#menu").innerHTML = menuView(p);
  },
  wisMenu: () => { const p = P(); delete p.menu; opslaan(); $("#menu").innerHTML = ""; },
  dieet: () => sheet(`<h2>Eetwensen</h2><p class="zacht">Gerechten die niet passen, zie je niet meer. In geen enkel gerecht zit varkensvlees.</p><div class="chips">${Object.entries(M.DIEET).map(([k, n]) => { const aan = P().dieet?.includes(k); return `<label class="chip ${aan ? "aan" : ""}"><input type="checkbox" name="dieet" value="${k}" ${aan ? "checked" : ""}>${n}</label>`; }).join("")}</div><p class="zacht klein">Heb je een allergie? Controleer altijd zelf het etiket.</p><div class="knoppen"><button class="hoofd" data-act="bewaarDieet">Opslaan</button></div>`),
  bewaarDieet: () => { const p = P(); p.dieet = [...document.querySelectorAll("input[name=dieet]:checked")].map((x) => x.value); delete p.menu; opslaan(); sluit(); render(); toast("Eetwensen opgeslagen"); },
  // gezondheid
  plakData: async () => {
    let tekst = "";
    try { tekst = await navigator.clipboard.readText(); } catch {}
    if (!tekst.trim().startsWith("{") && !tekst.trim().startsWith("[")) {
      sheet(`<h2>Plak je data</h2><p class="zacht">Plak hier de tekst die de iPhone-opdracht heeft gekopieerd.</p><textarea id="plak" rows="6" placeholder='{"slaap": 7.4, "rustHR": 52, "hrv": 61, "stappen": 9000, "actief": 640}'></textarea><div class="knoppen"><button class="hoofd" data-act="verwerkPlak">Verwerken</button></div>`);
      return;
    }
    verwerkGezondheid(tekst);
  },
  verwerkPlak: () => verwerkGezondheid($("#plak").value),
  handmatig: () => {
    const x = P().gezondheid[L.vandaag()] || {};
    const veld = (k, n, s = "1") => `<div><label>${n}</label><input id="g_${k}" type="number" step="${s}" inputmode="decimal" value="${x[k] ?? ""}"></div>`;
    sheet(`<h2>Vandaag invullen</h2><div class="raster">${veld("slaap", "Slaap (uren)", "0.1")}${veld("rustHR", "Rusthartslag")}${veld("hrv", "HRV (ms)")}${veld("stappen", "Stappen")}${veld("actief", "Actieve kcal")}${veld("gewicht", "Gewicht (kg)", "0.1")}</div><div class="knoppen"><button class="hoofd" data-act="bewaarHandmatig">Opslaan</button></div>`);
  },
  bewaarHandmatig: () => {
    const p = P(); const r = {};
    for (const k of ["slaap", "rustHR", "hrv", "stappen", "actief", "gewicht"]) { const v = $("#g_" + k).value; if (v !== "") r[k] = +v; }
    p.gezondheid[L.vandaag()] = { ...(p.gezondheid[L.vandaag()] || {}), ...r };
    if (r.gewicht) p.gewicht = r.gewicht;
    opslaan(); sluit(); render(); toast("Opgeslagen");
  },
};
let zoekResultaten = [];
let gekozenProduct = null;

const gokMoment = () => { const u = new Date().getHours(); return u < 11 ? "ontbijt" : u < 15 ? "lunch" : u >= 17 && u < 21 ? "diner" : "snack"; };
const momentSelect = () => `<label>Moment</label><select id="moment">${Object.entries(M.MOMENTEN).map(([m, n]) => `<option value="${m}" ${m === gokMoment() ? "selected" : ""}>${n}</option>`).join("")}</select>`;
function portieSheet(prod) {
  gekozenProduct = prod;
  sheet(`<h2>${esc(prod.naam)}</h2><p class="zacht">Per 100 g: ${prod.per100.kcal} kcal · eiwit ${prod.per100.eiwit} g · kh ${prod.per100.kh} g · vet ${prod.per100.vet} g</p>
    <label>Hoeveel gram?</label><input id="gram" type="number" inputmode="decimal" value="${prod.portie}">${momentSelect()}
    <div class="knoppen"><button class="hoofd" data-act="voegEtenToe">Toevoegen</button></div>`);
}
function eetToevoegen(item, moment, stil) {
  const p = P();
  const x = { ...item, id: L.uid(), moment };
  (p.voeding[voedingDatum] ||= []).push(x);
  const { id, moment: _m, ...basis } = x;
  p.recent = [basis, ...p.recent.filter((r) => r.naam !== basis.naam)].slice(0, 20);
  opslaan(); sluit(); render(); toast(`${Math.round(x.kcal)} kcal toegevoegd`);
}
function verwerkGezondheid(tekst) {
  const p = P();
  try {
    const data = L.leesGezondheid(JSON.parse(tekst));
    const n = Object.keys(data).length;
    if (!n) throw new Error();
    for (const [d, v] of Object.entries(data)) p.gezondheid[d] = { ...(p.gezondheid[d] || {}), ...v };
    const laatsteGewicht = Object.entries(data).sort().reverse().find(([, v]) => v.gewicht)?.[1].gewicht;
    if (laatsteGewicht) p.gewicht = laatsteGewicht;
    opslaan(); sluit(); render(); toast(`${n} ${n === 1 ? "dag" : "dagen"} binnengehaald`);
  } catch { toast("Kon de data niet lezen. Is het JSON?"); }
}

// ---------- events ----------
document.addEventListener("click", (e) => {
  const tb = e.target.closest("#tabs button"); if (tb) { tab = tb.dataset.tab; render(); return; }
  const el = e.target.closest("[data-act]"); if (!el) return;
  const f = ACT[el.dataset.act]; if (f) { e.preventDefault(); f(el, e); }
});
document.addEventListener("change", async (e) => {
  const el = e.target;
  if (["focus", "mat", "dieet"].includes(el.name)) el.parentElement.classList.toggle("aan", el.checked);
  const ch = el.dataset.ch; if (!ch) return;
  const p = P();
  if (ch === "weekdag") { p.schema.dagen[+el.dataset.d].weekdag = +el.value; opslaan(); return; }
  const file = el.files?.[0]; if (!file) return;
  if (ch === "machineFoto") {
    const img = URL.createObjectURL(file);
    if (!S.ai.sleutel) { fotoResultaat = { fout: "Zet eerst je API-sleutel in Profiel → AI-instellingen. Je kan ook hieronder zoeken op de naam van het toestel." }; render(); return; }
    fotoResultaat = { laden: true, img }; $("#fotoResultaat").innerHTML = fotoView(p, fotoResultaat);
    try { fotoResultaat = { ...(await AI.herkenMachine(S.ai, await AI.fotoNaarBase64(file), p)), img }; }
    catch (err) { fotoResultaat = { fout: err.message }; }
    if (tab === "oefeningen") $("#fotoResultaat").innerHTML = fotoView(p, fotoResultaat);
  }
  if (ch === "maaltijdFoto") {
    if (!S.ai.sleutel) { toast("Zet eerst je API-sleutel in Profiel"); return; }
    sheet('<h2>Maaltijd schatten</h2><p><span class="laden"></span> Foto bekijken…</p>');
    try {
      const r = await AI.schatMaaltijd(S.ai, await AI.fotoNaarBase64(file));
      const item = { naam: r.naam, kcal: Math.round(r.kcal), eiwit: Math.round(r.eiwit), kh: Math.round(r.kh), vet: Math.round(r.vet) };
      sheet(`<h2>${esc(r.naam)}</h2><p class="zacht">${esc(r.toelichting)}</p><p><b>${item.kcal} kcal</b> · eiwit ${item.eiwit} g · kh ${item.kh} g · vet ${item.vet} g</p>${momentSelect()}<div class="knoppen"><button class="hoofd" data-act="voegEtenToe" data-vast='${esc(JSON.stringify(item))}'>Toevoegen</button><button data-act="sluit">Annuleren</button></div>`);
    } catch (err) { sheet(`<h2>Dat lukte niet</h2><p>${esc(err.message)}</p>`); }
  }
  if (ch === "healthBestand") verwerkGezondheid(await file.text());
  if (ch === "import") {
    try { const d = JSON.parse(await file.text()); if (!d.profielen) throw 0; d.ai = { ...d.ai, sleutel: S.ai.sleutel }; S = d; opslaan(); render(); toast("Back-up teruggezet"); }
    catch { toast("Dit is geen geldige back-up"); }
  }
  el.value = "";
});
document.addEventListener("input", (e) => {
  const el = e.target; const k = el.dataset.in; if (!k) return;
  if (k === "zoek") { zoekTerm = el.value; clearTimeout(zoekLijst.t); zoekLijst.t = setTimeout(() => ($("#zoekLijst").innerHTML = zoekLijst(P())), 200); }
  if (k === "ideeZoek") { ideeZoek = el.value; const p = P(); $("#ideeLijst").innerHTML = ideeLijst(M.ideeen(p, ideeMoment, M.budget(restVan(p), ideeMoment, gehad(p)), ideeZoek)); }
  if (k === "set") { P().lopend.items[+el.dataset.i].sets[+el.dataset.j][el.dataset.k] = el.value; opslaan(); }
});

if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
render();
