// Open Food Facts: gratis, open database met producten (ook Nederlandse supermarktproducten).
const VELDEN = "code,product_name,product_name_nl,brands,nutriments,serving_quantity,serving_size";

function naarProduct(p) {
  const n = p.nutriments || {};
  const kcal = n["energy-kcal_100g"] ?? (n["energy_100g"] ? n["energy_100g"] / 4.184 : null);
  if (kcal == null) return null;
  return {
    code: p.code,
    naam: (p.product_name_nl || p.product_name || "Onbekend product") + (p.brands ? ` (${p.brands.split(",")[0]})` : ""),
    per100: { kcal: Math.round(kcal), eiwit: +(n.proteins_100g || 0), kh: +(n.carbohydrates_100g || 0), vet: +(n.fat_100g || 0) },
    portie: +p.serving_quantity || 100,
  };
}

export async function zoekProduct(term) {
  const url = `https://search.openfoodfacts.org/search?q=${encodeURIComponent(term)}&page_size=15&fields=${VELDEN}&langs=nl,en`;
  try {
    const r = await fetch(url);
    if (r.ok) { const j = await r.json(); return (j.hits || []).map(naarProduct).filter(Boolean); }
  } catch {}
  const r = await fetch(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(term)}&search_simple=1&json=1&page_size=15&fields=${VELDEN}`);
  const j = await r.json();
  return (j.products || []).map(naarProduct).filter(Boolean);
}

export async function zoekBarcode(code) {
  const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=${VELDEN}`);
  const j = await r.json();
  return j.status === 1 ? naarProduct(j.product) : null;
}

export function voorGram(prod, gram) {
  const f = gram / 100;
  return { naam: prod.naam, gram, kcal: Math.round(prod.per100.kcal * f), eiwit: +(prod.per100.eiwit * f).toFixed(1), kh: +(prod.per100.kh * f).toFixed(1), vet: +(prod.per100.vet * f).toFixed(1) };
}

// Barcodescanner via de camera (werkt in Chrome/Android; op iPhone typ je de code in).
export const kanScannen = () => "BarcodeDetector" in window;
export async function scanBarcode(video) {
  const det = new window.BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e"] });
  const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
  video.srcObject = stream; await video.play();
  try {
    for (let i = 0; i < 300; i++) {
      const codes = await det.detect(video);
      if (codes.length) return codes[0].rawValue;
      await new Promise((r) => setTimeout(r, 100));
    }
    return null;
  } finally { stream.getTracks().forEach((t) => t.stop()); }
}
