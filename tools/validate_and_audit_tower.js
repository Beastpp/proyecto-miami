import fs from 'node:fs';
import path from 'node:path';

const REPO_DIR = 'C:/Users/VENTAS/.gemini/antigravity/brain/8811b01f-cc81-4399-83cf-5e5853034a02/scratch/proyecto-miami';
const SPECS_PATH = path.join(REPO_DIR, 'data', 'specs', 'torre_bc_specs_verificado.json');
const SVG_DIR = path.join(REPO_DIR, 'debug_svg');

fs.mkdirSync(SVG_DIR, { recursive: true });
const specs = JSON.parse(fs.readFileSync(SPECS_PATH, 'utf8'));

let passCount = 0;
const report = [];

for (const t of specs.typologies) {
  const errors = [];
  const warnings = [];

  // Candado 1: Cruce documental & terminos prohibidos
  const rawStr = JSON.stringify(t).toLowerCase();
  for (const term of specs.standards.forbidden_terms) {
    if (rawStr.includes(term)) errors.push(`C1_FORBIDDEN_TERM:${term}`);
  }
  if (specs.standards.melamina_mm !== 18) errors.push('C1_MELAMINA_NOT_18MM');
  if (!t.assets.hasAcotado) errors.push('C1_MISSING_ACOTADO');

  // Candado 2: Malla cardinal y cierre perimetral (< 0.01 m)
  let sumDx = 0;
  let sumDz = 0;
  const wallMap = new Map();
  for (const w of t.geometry.walls) {
    sumDx += (w.x2 - w.x1);
    sumDz += (w.z2 - w.z1);
    wallMap.set(w.id, w);
  }
  if (Math.abs(sumDx) >= 0.01 || Math.abs(sumDz) >= 0.01) {
    errors.push(`C2_PERIMETER_OPEN(dx=${sumDx.toFixed(4)},dz=${sumDz.toFixed(4)})`);
  }
  if (!t.compass || typeof t.compass.minimapAngleOffsetDeg !== 'number') {
    errors.push('C2_MISSING_COMPASS');
  }

  // Candado 3: Vanos y puertas contenidos dentro de su muro padre sin solapamiento
  const byWall = new Map();
  for (const op of t.geometry.openings) {
    const w = wallMap.get(op.wall_id);
    if (!w) {
      errors.push(`C3_INVALID_WALL(${op.id}->${op.wall_id})`);
      continue;
    }
    if (op.offset < 0 || op.offset + op.width > w.length + 0.001) {
      errors.push(`C3_OUT_OF_BOUNDS(${op.id})`);
    }
    if (!byWall.has(op.wall_id)) byWall.set(op.wall_id, []);
    byWall.get(op.wall_id).push(op);
  }
  for (const [wid, list] of byWall.entries()) {
    list.sort((a, b) => a.offset - b.offset);
    for (let i = 1; i < list.length; i++) {
      if (list[i].offset < list[i - 1].offset + list[i - 1].width - 0.001) {
        errors.push(`C3_OVERLAP(${wid}:${list[i - 1].id}&${list[i].id})`);
      }
    }
  }

  // Candado 4: Auditoría sanitaria
  for (const r of t.geometry.rooms) {
    if (r.sanitary) {
      if (!r.sanitary.hasToilet || !r.sanitary.hasVanity) errors.push(`C4_SANITARY_INCOMPLETE(${r.id})`);
      if (r.sanitary.kind === 'bano_completo' && !r.sanitary.hasShower) errors.push(`C4_MISSING_SHOWER(${r.id})`);
      if (r.sanitary.niches !== 0) errors.push(`C4_NICHES_NOT_ZERO(${r.id})`);
      if (r.sanitary.flag_revisar_acotado) warnings.push(r.sanitary.flag_revisar_acotado);
    }
  }

  // Candado 5: Escala real dormitorios + >= 0.90m tránsito
  const bedSummary = [];
  for (const r of t.geometry.rooms) {
    if (r.bedRule) {
      if (r.bedRule.freeClearance < specs.standards.min_walkway_m) {
        errors.push(`C5_CLEARANCE_LOW(${r.id}:${r.bedRule.freeClearance}m)`);
      }
      bedSummary.push(`${r.id}:${r.bedRule.type}(${Math.round(r.bedRule.freeClearance * 100)}cm)`);
    }
  }

  // Candado 6: Sincronización Cámara <-> Minimapa
  for (const r of t.geometry.rooms) {
    if (!r.minimap || r.minimap.u < 0 || r.minimap.u > 100 || r.minimap.v < 0 || r.minimap.v > 100) {
      errors.push(`C6_MINIMAP_OOB(${r.id})`);
    }
  }

  const passed = errors.length === 0;
  if (passed) passCount++;

  // Export debug SVG
  const scale = 38;
  const pad = 36;
  const svgW = Math.round(t.geometry.totalW * scale + pad * 2);
  const svgH = Math.round(t.geometry.totalD * scale + pad * 2 + 40);
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}" style="background:#0f172a;font-family:sans-serif">\n`;
  svg += `  <text x="${pad}" y="22" fill="#f8fafc" font-size="14" font-weight="bold">${t.id} (${t.coversUnits.join('/')}) · ${t.areaTotal} m² · ${passed ? 'PASS' : 'FAIL'}</text>\n`;
  svg += `  <text x="${pad}" y="38" fill="#94a3b8" font-size="10">Norte 44° NE | Top: ${t.compass.topOfPlan} | MinimapOffset: ${t.compass.minimapAngleOffsetDeg}°</text>\n`;
  svg += `  <g transform="translate(${pad},${pad + 20})">\n`;
  for (const w of t.geometry.walls) {
    svg += `    <line x1="${(w.x1 * scale).toFixed(1)}" y1="${(w.z1 * scale).toFixed(1)}" x2="${(w.x2 * scale).toFixed(1)}" y2="${(w.z2 * scale).toFixed(1)}" stroke="#e2e8f0" stroke-width="4" />\n`;
  }
  // Draw room blocks schematically
  let rx = 0.25, rz = 0.25, rowH = 0;
  for (const r of t.geometry.rooms) {
    const rw = Math.min(r.w, t.geometry.totalW - 0.5);
    const rd = Math.min(r.d, 3.2);
    if (rx + rw > t.geometry.totalW - 0.2) {
      rx = 0.25;
      rz += rowH + 0.35;
      rowH = 0;
    }
    const fill = r.bedRule ? '#1e3a8a' : (r.sanitary ? '#0f766e' : '#334155');
    svg += `    <rect x="${(rx * scale).toFixed(1)}" y="${(rz * scale).toFixed(1)}" width="${(rw * scale).toFixed(1)}" height="${(rd * scale).toFixed(1)}" fill="${fill}" fill-opacity="0.45" stroke="#64748b" stroke-width="1" />\n`;
    svg += `    <text x="${((rx + 0.1) * scale).toFixed(1)}" y="${((rz + 0.45) * scale).toFixed(1)}" fill="#f1f5f9" font-size="9">${r.id} (${r.w}×${r.d})</text>\n`;
    if (r.bedRule) {
      svg += `    <rect x="${((rx + 0.1) * scale).toFixed(1)}" y="${((rz + 0.65) * scale).toFixed(1)}" width="${(r.bedRule.bedW * scale * 0.6).toFixed(1)}" height="${(r.bedRule.bedL * scale * 0.5).toFixed(1)}" fill="#eab308" fill-opacity="0.7" />\n`;
      svg += `    <text x="${((rx + 0.1) * scale).toFixed(1)}" y="${((rz + 1.1) * scale).toFixed(1)}" fill="#86efac" font-size="8">${r.bedRule.type} libre ${Math.round(r.bedRule.freeClearance * 100)}cm</text>\n`;
    }
    rx += rw + 0.25;
    rowH = Math.max(rowH, rd);
  }
  svg += `  </g>\n</svg>\n`;
  fs.writeFileSync(path.join(SVG_DIR, `${t.id}.svg`), svg, 'utf8');

  report.push({
    id: t.id,
    units: t.coversUnits.join(','),
    area: t.areaTotal,
    ar: t.assets.hasAR ? 'EXISTE' : 'FALTA',
    missing360: `${t.assets.views360Missing}/${t.assets.totalRooms}`,
    beds: bedSummary.join('; ') || '-',
    warnings: warnings.length,
    status: passed ? 'PASS' : 'FAIL(' + errors.join(',') + ')'
  });
}

console.table(report);
console.log(`VALIDATE_SUMMARY: ${passCount}/${specs.typologies.length} PASS`);

// Audit existing 4 AR models (b202, b204, b504, c501)
console.log('\n=== EXISTING AR MODELS AUDIT ===');
for (const m of ['b202-ar-model.js', 'b204-ar-model.js', 'b504-ar-model.js', 'c501-ar-model.js']) {
  const txt = fs.readFileSync(path.join(REPO_DIR, m), 'utf8');
  const hasWallH249 = /2\.49|2\.485|2\.5/.test(txt);
  const bedMatches = [...txt.matchAll(/addDetailedBed\([^)]+\)/g)].map(x => x[0]);
  console.log(m, '| wallH_ok:', hasWallH249, '| beds:', bedMatches.length, bedMatches.slice(0, 3).join(' ; '));
}
