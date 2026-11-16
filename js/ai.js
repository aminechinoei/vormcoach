// Claude-koppeling voor fotoherkenning (machines, maaltijden) en coachadvies.
// De API-sleutel staat alleen op dit toestel en gaat rechtstreeks naar Anthropic.
let Anthropic = null;
async function client(cfg) {
  if (!cfg?.sleutel) throw new Error("Geen API-sleutel ingesteld. Ga naar Profiel → AI-instellingen.");
  if (!Anthropic) Anthropic = (await import("https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@1.3.0/+esm")).default;
  return new Anthropic({ apiKey: cfg.sleutel, dangerouslyAllowBrowser: true });
}

async function vraag(cfg, content, schema, system) {
  const c = await client(cfg);
  const body = {
    model: cfg.model || "claude-opus-5-5",
    max_tokens: 16000,
    system,
    output_config: { effort: "low", ...(schema ? { format: { type: "json_schema", schema } } : {}) },
    messages: [{ role: "user", content }],
  };
  let res;
  try {
    // Bij een weigering door de veiligheidsfilters neemt een ander model het automatisch over.
    res = await c.beta.messages.create({ ...body, betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" });
  } catch (e) {
    if (e instanceof Anthropic.BadRequestError) res = await c.messages.create(body);
    else if (e instanceof Anthropic.AuthenticationError) throw new Error("API-sleutel klopt niet.");
    else if (e instanceof Anthropic.RateLimitError) throw new Error("Even te veel verzoeken. Probeer het over een minuut opnieuw.");
    else if (e instanceof Anthropic.APIConnectionError) throw new Error("Geen verbinding met Anthropic. Check je internet.");
    else throw e;
  }
  if (res.stop_reason === "refusal") throw new Error("Claude kon deze vraag niet beantwoorden.");
  const tekst = res.content.filter((b) => b.type === "text").map((b) => b.text).join("");
  return schema ? JSON.parse(tekst) : tekst;
}

// Verkleint een foto tot max 1280 px en geeft base64-JPEG terug.
export async function fotoNaarBase64(file) {
  const img = await createImageBitmap(file);
  const schaal = Math.min(1, 1280 / Math.max(img.width, img.height));
  const cv = document.createElement("canvas");
  cv.width = Math.round(img.width * schaal); cv.height = Math.round(img.height * schaal);
  cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
  return cv.toDataURL("image/jpeg", 0.85).split(",")[1];
}

const OEF_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["machine", "beschrijving", "oefeningen"],
  properties: {
    machine: { type: "string" },
    beschrijving: { type: "string" },
    oefeningen: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["naam", "engelse_naam", "spieren", "uitvoering", "advies", "categorie"],
        properties: {
          naam: { type: "string" },
          engelse_naam: { type: "string" },
          spieren: { type: "string" },
          uitvoering: { type: "string" },
          advies: { type: "string" },
          categorie: { type: "string", enum: ["kracht", "power", "core", "mobiliteit", "interval"] },
        },
      },
    },
  },
};

export async function herkenMachine(cfg, b64, profiel) {
  return vraag(cfg, [
    { type: "image", source: { type: "base64", media_type: "image/jpeg", data: b64 } },
    { type: "text", text: `Welk fitnesstoestel of materiaal staat op deze foto? Geef 2 tot 5 oefeningen die je ermee kan doen, de meest gangbare eerst. De sporter traint voor: ${profiel.doel}, focus: ${profiel.focus.join(", ") || "algemeen"}. Kies oefeningen die daarbij passen. Schrijf in eenvoudig Nederlands. "engelse_naam" is de gangbare Engelse naam om een instructievideo te zoeken. "uitvoering" is 2-3 korte zinnen. "advies" is sets × herhalingen voor dit doel. Als er geen fitnesstoestel op de foto staat, zet dat in "machine" en geef een lege lijst.` },
  ], OEF_SCHEMA);
}

const MAAL_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["naam", "kcal", "eiwit", "kh", "vet", "toelichting"],
  properties: { naam: { type: "string" }, kcal: { type: "number" }, eiwit: { type: "number" }, kh: { type: "number" }, vet: { type: "number" }, toelichting: { type: "string" } },
};

export async function schatMaaltijd(cfg, b64, extra) {
  return vraag(cfg, [
    { type: "image", source: { type: "base64", media_type: "image/jpeg", data: b64 } },
    { type: "text", text: `Schat de voedingswaarde van deze maaltijd (hele portie op de foto). ${extra ? "Extra info van de gebruiker: " + extra : ""} Geef kcal en grammen eiwit, koolhydraten (kh) en vet. "naam" is een korte Nederlandse naam, "toelichting" één zin met wat je ziet en je aanname over de portiegrootte.` },
  ], MAAL_SCHEMA);
}

export async function coach(cfg, profiel, context, vraagTekst) {
  return vraag(cfg, [{ type: "text", text: `Gegevens van de sporter:\n${context}\n\nVraag: ${vraagTekst}` }], null,
    "Je bent een ervaren kracht- en conditiecoach voor vechtsporters en fitnessers. Antwoord in eenvoudig Nederlands, praktisch en kort (max 150 woorden), met concrete oefeningen, sets en herhalingen waar nuttig. Geen medische diagnoses; bij pijn of blessures verwijs je naar een fysiotherapeut.");
}
