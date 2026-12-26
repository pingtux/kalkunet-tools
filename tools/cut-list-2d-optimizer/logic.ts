export interface PartSpec {
  label: string;
  w: number;
  h: number;
  qty: number;
}

export interface PlacedRect {
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  sheet: number;
}

export interface CutPlanResult {
  sheetsUsed: number;
  utilizationPct: number;
  wastePct: number;
  placed: PlacedRect[];
  unfitted: number;
}

/** Shelf-based First-Fit Decreasing Height (FFDH) 2D sheet packing with rotation support.
 * Each part consumes `kerfMm` of extra width/height for the saw cut (default 3mm). */
export function optimizeCutList(sheetW: number, sheetH: number, parts: PartSpec[], kerfMm = 3): CutPlanResult {
  const kerf = Math.max(0, Number.isFinite(kerfMm) ? kerfMm : 0);
  const sw = Math.max(1, sheetW);
  const sh = Math.max(1, sheetH);
  const items: Array<{ label: string; w: number; h: number }> = [];
  for (const p of parts) {
    const qty = Math.max(0, Math.min(200, Math.round(p.qty)));
    for (let i = 0; i < qty; i++) {
      if (p.w > 0 && p.h > 0) items.push({ label: p.label || "Part", w: p.w, h: p.h });
    }
  }
  items.sort((a, b) => Math.max(b.w, b.h) - Math.max(a.w, a.h));

  interface Shelf { y: number; h: number; x: number; }
  const sheets: Shelf[][] = [];
  const placed: PlacedRect[] = [];
  let unfitted = 0;

  for (const it of items) {
    let done = false;
    const orientations: Array<[number, number]> = it.w === it.h ? [[it.w, it.h]] : [[it.w, it.h], [it.h, it.w]];

    for (let sIdx = 0; sIdx < sheets.length && !done; sIdx++) {
      const shelves = sheets[sIdx];
      for (const shelf of shelves) {
        for (const [rw, rh] of orientations) {
          if (rh <= shelf.h && shelf.x + rw <= sw) {
            placed.push({ label: it.label, x: shelf.x, y: shelf.y, w: rw, h: rh, sheet: sIdx + 1 });
            shelf.x += rw + kerf;
            done = true;
            break;
          }
        }
        if (done) break;
      }
      if (!done) {
        const usedH = shelves.reduce((sum, s) => sum + s.h + kerf, 0);
        for (const [rw, rh] of orientations) {
          if (rw <= sw && usedH + rh <= sh) {
            shelves.push({ y: usedH, h: rh, x: rw + kerf });
            placed.push({ label: it.label, x: 0, y: usedH, w: rw, h: rh, sheet: sIdx + 1 });
            done = true;
            break;
          }
        }
      }
    }

    if (!done) {
      const fit = orientations.find(([rw, rh]) => rw <= sw && rh <= sh);
      if (!fit) {
        unfitted++;
        continue;
      }
      const [rw, rh] = fit;
      sheets.push([{ y: 0, h: rh, x: rw + kerf }]);
      placed.push({ label: it.label, x: 0, y: 0, w: rw, h: rh, sheet: sheets.length });
    }
  }

  const sheetsUsed = sheets.length;
  const usedArea = placed.reduce((s, r) => s + r.w * r.h, 0);
  const totalArea = sheetsUsed * sw * sh;
  const utilizationPct = totalArea > 0 ? (usedArea / totalArea) * 100 : 0;
  return { sheetsUsed, utilizationPct, wastePct: Math.max(0, 100 - utilizationPct), placed, unfitted };
}
