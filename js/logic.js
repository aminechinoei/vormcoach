import { OEF, SJABLONEN, FOCUS_SLOTS, ROOSTER, DOELEN, TIPS, SPORTSCHOOL } from "./data.js";

// ---------- opslag (lokaal op het toestel, per profiel) ----------
const KEY = "vormcoach:v1";
export const uid = () => Math.random().toString(36).slice(2, 10);
export const vandaag = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

export function laad() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.profielen) return s;
  } catch {}
  return { profielen: {}, actief: null, ai: { sleutel: "", model: "claude-opus-5-5" } };
}
export function bewaar(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { alert("Opslaan lukte niet: " + e.message); }
}

export function nieuwProfiel(inv) {
  return {
    id: uid(),
    naam: inv.naam || "Ik",
    geslacht: inv.geslacht || "m",
    leeftijd: +inv.leeftijd || 30,
    lengte: +inv.lengte || 180,
    gewicht: +inv.gewicht || 80,
    activiteit: inv.activiteit || "1.55",
    gewichtsdoel: inv.gewichtsdoel || "houden",
    doel: inv.doel || "kickboksen",
    focus: inv.focus || [],
    dagen: +inv.dagen || 4,
    duur: +inv.duur || 60,
    materiaal: inv.materiaal || SPORTSCHOOL,
    modus: inv.modus || "variatie",
    eigenOef: {},
    schema: null,
    logs: [],
    voeding: {},
    gezondheid: {},
    recent: [],
  };
}

// ---------- oefeningen ----------
export function oef(p, id) { return OEF[id] || p.eigenOef?.[id] || { id, naam: id, en: id, cat: "kracht", mat: ["geen"], s: 3, r: 10 }; }
export const isRondes = (o) => o.rondes != null;
export const youtube = (o) => "https://www.youtube.com/results?search_query=" + encodeURIComponent((o.en || o.naam) + " how to proper form");
const past = (p, id) => { const o = oef(p, id); return !o.mat || o.mat.some((m) => p.materiaal.includes(m)); };

function minuten(it) {
  if (it.rondes != null) return (it.rondes * (it.werk + it.rust)) / 60 + 1;
  return it.s * 2.5;
}

function kies(p, slot, week, i, bezet = []) {
  const lijst = slot.filter((id) => past(p, id) && !bezet.includes(id));
  if (!lijst.length) return null;
  return p.modus === "vast" ? lijst[0] : lijst[(week + i) % lijst.length];
}

function item(p, id, slot) {
  const o = oef(p, id);
  const it = { uid: uid(), id, slot: slot || null, vast: false };
  if (isRondes(o)) Object.assign(it, { rondes: o.rondes, werk: o.werk, rust: o.rust });
  else Object.assign(it, { s: o.s, r: o.r });
  if (p.focus.includes("massa") && it.s && o.cat === "kracht") it.s += 1;
  return it;
}

// Bouwt een weekschema op basis van doel, focus, dagen, duur, materiaal en modus.
export function maakSchema(p, week = 1) {
  const sj = SJABLONEN[p.doel] || SJABLONEN.kickboksen;
  const dagen = [];
  for (let d = 0; d < p.dagen; d++) {
    const s = sj[d % sj.length];
    let slots = s.slots.map((sl, i) => ({ sl, kern: i < 3 }));
    for (const f of p.focus) {
      const fs = FOCUS_SLOTS[f];
      if (!fs || !fs.dag.test(s.naam)) continue;
      if (fs.eenmalig && d > 0) continue;
      if (slots.some((x) => x.sl.join() === fs.slot.join())) continue;
      if (fs.achteraan) slots.push({ sl: fs.slot, prio: true });
      else slots.splice(1, 0, { sl: fs.slot, prio: true });
    }
    let items = [];
    slots.forEach((x, i) => {
      const id = kies(p, x.sl, week + d, i, items.map((it) => it.id));
      if (id) items.push(Object.assign(item(p, id, x.sl), { prio: !!x.prio, kern: !!x.kern }));
    });
    // Inkorten tot de gekozen duur (10 min warming-up meegerekend); focus-oefeningen blijven staan.
    const tijd = () => 10 + items.reduce((a, it) => a + minuten(it), 0);
    while (tijd() > p.duur && items.length > 3) {
      let j = items.map((it) => !it.prio && !it.kern).lastIndexOf(true);
      if (j < 0) j = items.map((it) => !it.kern).lastIndexOf(true);
      if (j < 0) j = items.length - 1;
      items.splice(j, 1);
    }
    dagen.push({ uid: uid(), naam: s.naam, focus: s.focus, items });
  }
  const r = ROOSTER[p.dagen] || ROOSTER[4];
  dagen.forEach((d, i) => (d.weekdag = r[i]));
  return { week, gemaakt: vandaag(), dagen };
}

// Nieuwe week: in variatiemodus wisselen niet-vastgezette oefeningen naar een alternatief.
export function volgendeWeek(p) {
  const sch = p.schema; sch.week += 1;
  if (p.modus === "vast") return;
  for (const d of sch.dagen) d.items = d.items.map((it, i) => {
    if (it.vast || !it.slot) return it;
    const id = kies(p, it.slot, sch.week + i, i, d.items.filter((x) => x !== it).map((x) => x.id));
    if (!id || id === it.id) return it;
    return Object.assign(item(p, id, it.slot), { prio: it.prio });
  });
}

export function alternatieven(p, it) {
  const ids = new Set((it.slot || []).filter((id) => id !== it.id && past(p, id)));
  const o = oef(p, it.id);
  for (const x of Object.values(OEF)) if (x.cat === o.cat && x.id !== it.id && past(p, x.id) && ids.size < 8) ids.add(x.id);
  return [...ids];
}
export const nieuwItem = item;
export const schemaTijd = (d) => Math.round(10 + d.items.reduce((a, it) => a + minuten(it), 0));

export function dagVoorVandaag(p, datum = new Date()) {
  if (!p.schema) return null;
  return p.schema.dagen.find((d) => d.weekdag === datum.getDay()) || null;
}

// ---------- progressie ----------
export function laatste(p, id) {
  for (let i = p.logs.length - 1; i >= 0; i--) {
    const x = p.logs[i].items.find((it) => it.id === id && it.sets?.some((s) => s.klaar));
    if (x) return { datum: p.logs[i].datum, sets: x.sets.filter((s) => s.klaar) };
  }
  return null;
}
export function advies(p, it) {
  const l = laatste(p, it.id);
  if (!l || it.rondes != null) return null;
  const doelReps = parseInt(it.r) || 0;
  const kg = Math.max(...l.sets.map((s) => +s.kg || 0));
  const gehaald = doelReps && l.sets.every((s) => (+s.reps || 0) >= doelReps);
  const o = oef(p, it.id);
  const stap = /benen|achterketen|billen|hamstrings/.test(o.spier || "") ? 5 : 2.5;
  if (!kg) return gehaald ? "Vorige keer alles gehaald: probeer meer herhalingen of een zwaardere variant." : null;
  return gehaald ? `Vorige keer ${kg} kg, alles gehaald → probeer ${kg + stap} kg` : `Vorige keer ${kg} kg → blijf op ${kg} kg tot je alle herhalingen haalt`;
}

const MET = { kracht: 5, power: 6, core: 3.8, mobiliteit: 2.5, rondes: 9, interval: 9.5 };
export function kcalTraining(p, items, minutenTotaal) {
  if (!items.length) return 0;
  const met = items.reduce((a, it) => a + (MET[oef(p, it.id).cat] || 5), 0) / items.length;
  return Math.round(met * p.gewicht * (minutenTotaal / 60));
}

// ---------- voeding ----------
export function doelen(p, extraKcal = 0) {
  const bmr = 10 * p.gewicht + 6.25 * p.lengte - 5 * p.leeftijd + (p.geslacht === "v" ? -161 : 5);
  let kcal = bmr * +p.activiteit;
  if (p.gewichtsdoel === "af") kcal -= 450;
  if (p.gewichtsdoel === "aan") kcal += 250;
  kcal = Math.round(kcal + extraKcal);
  const eiwit = Math.round(p.gewicht * (p.gewichtsdoel === "af" ? 2.2 : 2));
  const vet = Math.round(p.gewicht * 0.8);
  const kh = Math.max(0, Math.round((kcal - eiwit * 4 - vet * 9) / 4));
  return { kcal, eiwit, vet, kh, bmr: Math.round(bmr) };
}
export function totaal(lijst = []) {
  return lijst.reduce((a, x) => ({ kcal: a.kcal + (+x.kcal || 0), eiwit: a.eiwit + (+x.eiwit || 0), kh: a.kh + (+x.kh || 0), vet: a.vet + (+x.vet || 0) }), { kcal: 0, eiwit: 0, kh: 0, vet: 0 });
}

// ---------- gezondheid & herstel ----------
export function herstel(p, datum = vandaag()) {
  const g = p.gezondheid || {};
  const h = g[datum] || g[vorige(datum)];
  if (!h) return null;
  const hist = Object.entries(g).filter(([d]) => d < datum).sort().slice(-14).map(([, v]) => v);
  const gem = (k) => { const v = hist.map((x) => +x[k]).filter(Boolean); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  let score = 70; const redenen = [];
  if (h.slaap) {
    const s = +h.slaap;
    score += s >= 8 ? 15 : s >= 7 ? 8 : s >= 6 ? -10 : -25;
    redenen.push(`${s.toFixed(1)} u slaap`);
  }
  const rhr = gem("rustHR");
  if (h.rustHR && rhr) {
    const d = h.rustHR - rhr;
    score += d <= -2 ? 8 : d >= 5 ? -20 : d >= 3 ? -10 : 0;
    redenen.push(`rusthartslag ${h.rustHR} (gem. ${Math.round(rhr)})`);
  }
  const hrv = gem("hrv");
  if (h.hrv && hrv) {
    const r = h.hrv / hrv;
    score += r >= 1.05 ? 8 : r <= 0.8 ? -20 : r <= 0.9 ? -10 : 0;
    redenen.push(`HRV ${Math.round(h.hrv)} (gem. ${Math.round(hrv)})`);
  }
  score = Math.max(5, Math.min(100, Math.round(score)));
  const status = score >= 75 ? "groen" : score >= 50 ? "oranje" : "rood";
  const tekst = { groen: "Goed hersteld. Vandaag mag je zwaar trainen.", oranje: "Redelijk hersteld. Train normaal, maar ga niet tot het uiterste.", rood: "Slecht hersteld. Doe vandaag techniek, mobiliteit of rustige cardio." }[status];
  return { score, status, tekst, redenen, h };
}
export function vorige(datum) { const d = new Date(datum + "T12:00"); d.setDate(d.getDate() - 1); return vandaag(d); }

// Leest JSON van de iPhone-opdracht "Vormcoach sync", Health Auto Export of een eigen lijst.
export function leesGezondheid(json) {
  const uit = {};
  const zet = (datum, k, v) => { if (v == null || v === "" || isNaN(+v)) return; const d = String(datum).slice(0, 10); (uit[d] ||= {})[k] = Math.round(+v * 10) / 10; };
  const naam = {
    step_count: "stappen", stappen: "stappen", steps: "stappen",
    sleep_analysis: "slaap", slaap: "slaap", sleep: "slaap",
    resting_heart_rate: "rustHR", rusthartslag: "rustHR", restingHeartRate: "rustHR", rustHR: "rustHR",
    heart_rate_variability: "hrv", hrv: "hrv",
    active_energy: "actief", actieveKcal: "actief", activeEnergy: "actief", actief: "actief",
    weight_body_mass: "gewicht", gewicht: "gewicht", weight: "gewicht",
  };
  const metrics = json?.data?.metrics;
  if (Array.isArray(metrics)) {
    for (const m of metrics) {
      const k = naam[m.name]; if (!k) continue;
      for (const r of m.data || []) {
        let v = r.qty ?? r.Avg ?? r.avg;
        if (k === "slaap") v = r.totalSleep ?? r.asleep ?? (r.qty != null && /min/.test(m.units || "") ? r.qty / 60 : r.qty);
        if (k === "actief" && /kJ/i.test(m.units || "")) v = v / 4.184;
        zet(r.date || r.sleepEnd || r.startDate, k, v);
      }
    }
    return uit;
  }
  const rijen = Array.isArray(json) ? json : json?.dagen || [json];
  for (const r of rijen) {
    const d = r.datum || r.date || vandaag();
    for (const [key, v] of Object.entries(r)) if (naam[key]) zet(d, naam[key], key === "slaap" && +v > 24 ? +v / 60 : v);
  }
  return uit;
}

export function tip(p) {
  const lijst = DOELEN[p.doel]?.vecht ? TIPS.vecht : TIPS[p.doel] || TIPS.kracht;
  const dag = Math.floor(Date.now() / 864e5);
  return lijst[dag % lijst.length];
}
