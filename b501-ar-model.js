import { createProFurniture } from './ar-furniture-pro.js?v=2';

/**
 * Dpto. B-504 Dúplex — Modelo 3D Arquitectónico CAD-Exacto (Proyecto MIAMI · Torre B)
 * Escala: 1 unidad Three.js = 1 metro real.
 * Ejes locales antes de centrar:
 *   X: Oeste (0.00) -> Este (15.38) [interior 15.08 m]
 *   Z: Norte (0.00) -> Sur (7.17)
 *      - Nivel 1 ocupa Z: 1.30..7.17 (profundidad real 5.87 m)
 *      - Nivel 2 Azotea ocupa Z: 0.00..7.17 (profundidad real 7.17 m, alineado 1:1 en escalera, ductos y fachada sur)
 *   Y: Altura (0.00 piso N1; 2.65 piso N2 Azotea apilado)
 */

const CX = 7.02;   // Centro en X (0.00..15.38)
const CZ = 2.65;  // Centro exacto de Nivel 1 (1.30..7.17) para anclaje 1:1 sobre el plano N1 impreso
const FLOOR_H = 2.65;
const WALL_H = 2.49; // Altura de corte exacto (FLOOR_H 2.65 - losa N2 0.16)

function makeCanvasTex(width, height, drawFn, repeatX = 1, repeatY = 1) {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  const ctx = c.getContext("2d");
  drawFn(ctx, width, height);
  return { canvas: c, repeatX, repeatY };
}

function buildTextures(THREE) {
  const toTex = (spec, srgb = true) => {
    const tex = new THREE.CanvasTexture(spec.canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(spec.repeatX, spec.repeatY);
    if (srgb && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  // SPC Madera Roble Cálido
  const woodSpec = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#c9a87c";
    ctx.fillRect(0, 0, w, h);
    const rows = 8;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      const offset = (r % 2) * 84;
      const tone = 188 + ((r * 17) % 24);
      ctx.fillStyle = `rgb(${tone}, ${Math.round(tone * 0.82)}, ${Math.round(tone * 0.61)})`;
      ctx.fillRect(0, y + 1, w, rh - 2);
      ctx.strokeStyle = "rgba(110,75,42,0.22)";
      ctx.lineWidth = 1;
      for (let g = 0; g < 6; g++) {
        ctx.beginPath();
        ctx.moveTo(0, y + 4 + g * 4.5);
        ctx.bezierCurveTo(w * 0.3, y + 3 + g * 4.5, w * 0.7, y + 6 + g * 4.5, w, y + 4 + g * 4.5);
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(85,58,32,0.35)";
      ctx.fillRect((offset + 128) % w, y, 2, rh);
      ctx.fillRect(0, y, w, 1.4);
    }
  }, 8, 4);

  // Porcelanato Gris 60x60
  const greyTileSpec = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#b9c0c7";
    ctx.fillRect(0, 0, w, h);
    const n = 2;
    const s = w / n;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const d = ((x + y) % 2) * 5;
        ctx.fillStyle = `rgb(${184 + d}, ${191 + d}, ${198 + d})`;
        ctx.fillRect(x * s + 2, y * s + 2, s - 4, s - 4);
      }
    }
    ctx.strokeStyle = "rgba(95,104,114,0.45)";
    ctx.lineWidth = 2;
    for (let i = 0; i <= n; i++) {
      ctx.beginPath();
      ctx.moveTo(i * s, 0);
      ctx.lineTo(i * s, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * s);
      ctx.lineTo(w, i * s);
      ctx.stroke();
    }
  }, 8, 4);

  // Cerámico Marfil / Cocina & Lavandería
  const ivoryTileSpec = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#e6e1d7";
    ctx.fillRect(0, 0, w, h);
    const n = 2;
    const s = w / n;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const d = ((x + y) % 2) * 4;
        ctx.fillStyle = `rgb(${232 + d}, ${227 + d}, ${217 + d})`;
        ctx.fillRect(x * s + 2, y * s + 2, s - 4, s - 4);
      }
    }
    ctx.strokeStyle = "rgba(165,158,145,0.42)";
    ctx.lineWidth = 2;
    for (let i = 0; i <= n; i++) {
      ctx.beginPath();
      ctx.moveTo(i * s, 0);
      ctx.lineTo(i * s, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * s);
      ctx.lineTo(w, i * s);
      ctx.stroke();
    }
  }, 3, 4);

  // Césped Natural Área Verde (tono oliva-esmeralda aterciopelado estilo C-501)
  const grassSpec = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#3f5d24";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 3200; i++) {
      const gx = (i * 73) % w;
      const gy = (i * 137) % h;
      const v = i % 6;
      ctx.fillStyle = v === 0 ? "#4c6d2c" : v === 1 ? "#314c1b" : v === 2 ? "#597c36" : v === 3 ? "#395520" : v === 4 ? "#2b4217" : "#62863d";
      ctx.fillRect(gx, gy, 2, 4);
    }
  }, 6, 4);

  // Alfombra tejida greige
  const rugSpec = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#c8c4bd";
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) {
      ctx.fillStyle = (y % 6 === 0) ? "rgba(92,86,80,0.12)" : "rgba(255,254,250,0.12)";
      ctx.fillRect(0, y, w, 1.5);
    }
    for (let x = 0; x < w; x += 4) {
      ctx.fillStyle = (x % 8 === 0) ? "rgba(84,78,72,0.09)" : "rgba(255,254,250,0.09)";
      ctx.fillRect(x, 0, 1.5, h);
    }
  }, 2, 2);

  // Enchape cerámico blanco tipo ladrillo 10.7x27 cm (Salpicadero Cocina — Memoria Oficial MIAMI)
  const subwaySpec = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#faf9f6";
    ctx.fillRect(0, 0, w, h);
    const rows = 8, rh = h / rows, cols = 3, cw = w / cols;
    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + off;
        const v = 247 + ((r * 3 + c * 5 + 10) % 6);
        ctx.fillStyle = `rgb(${v},${v - 1},${v - 3})`;
        ctx.fillRect(x + 2, y + 2, cw - 4, rh - 4);
      }
    }
    ctx.strokeStyle = "#919aa6";
    ctx.lineWidth = 4;
    for (let r = 0; r <= rows; r++) {
      const y = r * rh;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      if (r < rows) {
        const off = (r % 2) * (cw * 0.5);
        for (let c = 0; c <= cols; c++) {
          const x = (c * cw + off) % w;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + rh); ctx.stroke();
        }
      }
    }
  }, 1, 1);

  // Enchape cerámico blanco 30x60 cm (Paredes Baño Principal y Secundario — Memoria Oficial MIAMI)
  const bathTile30x60Spec = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#f7f7f5";
    ctx.fillRect(0, 0, w, h);
    const rows = 4, rh = h / rows, cols = 2, cw = w / cols;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const v = 245 + ((r + c) % 2) * 3;
        ctx.fillStyle = `rgb(${v},${v},${v - 2})`;
        ctx.fillRect(c * cw + 2, r * rh + 2, cw - 4, rh - 4);
      }
    }
    ctx.strokeStyle = "#9aa3ae";
    ctx.lineWidth = 4;
    for (let r = 0; r <= rows; r++) {
      ctx.beginPath(); ctx.moveTo(0, r * rh); ctx.lineTo(w, r * rh); ctx.stroke();
    }
    for (let c = 0; c <= cols; c++) {
      ctx.beginPath(); ctx.moveTo(c * cw, 0); ctx.lineTo(c * cw, h); ctx.stroke();
    }
  }, 1, 1);

  // Melamina tipo madera vertical (Muebles bajos cocina Memoria MIAMI)
  const woodMelSpec = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#8a603c";
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 4) {
      const t = 122 + ((x * 13) % 24);
      ctx.fillStyle = `rgb(${t}, ${Math.round(t * 0.69)}, ${Math.round(t * 0.44)})`;
      ctx.fillRect(x, 0, 4, h);
    }
    ctx.strokeStyle = "rgba(58,36,18,0.22)";
    ctx.lineWidth = 1;
    for (let g = 0; g < 18; g++) {
      const gx = (g * 15) % w;
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.bezierCurveTo(gx + 3, h * 0.35, gx - 3, h * 0.7, gx, h);
      ctx.stroke();
    }
  }, 2, 1);

  function loadPhotoTex(url) {
    const tex = new THREE.TextureLoader().load(url);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 8;
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  return {
    woodMap: loadPhotoTex('./tex-spc-oak-miami.jpg?v=1'),
    greyTileMap: loadPhotoTex('./tex-porcelanato-gris-60x60.jpg?v=1'),
    ivoryTileMap: loadPhotoTex('./tex-ceramico-marfil-60x60.jpg?v=1'),
    grassMap: loadPhotoTex('./tex-pasto-natural-miami.jpg?v=1'),
    rugMap: toTex(rugSpec),
    subwayMap: loadPhotoTex('./tex-enchape-ladrillo-107x27.webp?v=1'),
    bathWallMap: loadPhotoTex('./tex-enchape-bano-30x60.webp?v=1'),
    woodMelMap: loadPhotoTex('./tex-melamina-madera-18mm.webp?v=1'),
  };
}

function makeMaterials(THREE, texs) {
  return {
    wallBody: new THREE.MeshStandardMaterial({ color: 0xf1eee9, roughness: 0.85, metalness: 0.02 }),
    wallCap: new THREE.MeshStandardMaterial({ color: 0xb8b5ae, roughness: 0.78, metalness: 0.04 }),
    slabEdge: new THREE.MeshStandardMaterial({ color: 0xd9d4cc, roughness: 0.88, metalness: 0.02 }),
    woodFloor: new THREE.MeshStandardMaterial({ map: texs.woodMap, bumpMap: texs.woodMap, bumpScale: 0.012, roughness: 0.56, metalness: 0.04 }),
    greyTile: new THREE.MeshStandardMaterial({ map: texs.greyTileMap, roughness: 0.48, metalness: 0.05 }),
    ivoryTile: new THREE.MeshStandardMaterial({ map: texs.ivoryTileMap, roughness: 0.44, metalness: 0.04 }),
    grass: new THREE.MeshStandardMaterial({ map: texs.grassMap, roughness: 0.94, metalness: 0.0 }),
    oakWood: new THREE.MeshStandardMaterial({ color: 0xb78452, roughness: 0.52, metalness: 0.04 }),
    walnutWood: new THREE.MeshStandardMaterial({ color: 0x6b4c33, roughness: 0.48, metalness: 0.05 }),
    darkWood: new THREE.MeshStandardMaterial({ color: 0x453528, roughness: 0.56, metalness: 0.05 }),
    closetWood: new THREE.MeshStandardMaterial({ color: 0xcdbca7, roughness: 0.54, metalness: 0.03 }),
    closetWhite: new THREE.MeshStandardMaterial({ color: 0xf5f3ef, roughness: 0.42, metalness: 0.03 }),
    cabinetWhiteDoor: new THREE.MeshStandardMaterial({ color: 0xf9f8f5, roughness: 0.36, metalness: 0.04 }),
    cabinetGap: new THREE.MeshStandardMaterial({ color: 0xd8d5ce, roughness: 0.68, metalness: 0.02 }),
    woodMelamine: new THREE.MeshStandardMaterial({ map: texs.woodMelMap, roughness: 0.48, metalness: 0.04 }),
    subwayTile: new THREE.MeshStandardMaterial({ map: texs.subwayMap, roughness: 0.22, metalness: 0.06 }),
    bathWallTile: new THREE.MeshStandardMaterial({ map: texs.bathWallMap, roughness: 0.20, metalness: 0.06 }),
    cedarWood: new THREE.MeshStandardMaterial({ color: 0x7b4226, roughness: 0.44, metalness: 0.05 }),
    glossWhiteDoor: new THREE.MeshStandardMaterial({ color: 0xfefefd, roughness: 0.14, metalness: 0.08 }),
    zocaloSPC: new THREE.MeshStandardMaterial({ color: 0xa67648, roughness: 0.48, metalness: 0.04 }),
    zocaloGris: new THREE.MeshStandardMaterial({ color: 0x8e969e, roughness: 0.44, metalness: 0.06 }),
    zocaloMarfil: new THREE.MeshStandardMaterial({ color: 0xd6cfc0, roughness: 0.44, metalness: 0.05 }),
    castIron: new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.78, metalness: 0.35 }),
    burnerAlum: new THREE.MeshStandardMaterial({ color: 0xc2c8d0, roughness: 0.30, metalness: 0.65 }),
    porcelain: new THREE.MeshStandardMaterial({ color: 0xfcfcfa, roughness: 0.16, metalness: 0.06 }),
    porcelainInner: new THREE.MeshStandardMaterial({ color: 0xe6eaee, roughness: 0.22, metalness: 0.06 }),
    quartz: new THREE.MeshStandardMaterial({ color: 0xfaf8f5, roughness: 0.22, metalness: 0.08 }),
    darkFrame: new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.38, metalness: 0.55 }),
    blackFridge: new THREE.MeshStandardMaterial({ color: 0x1a1d21, roughness: 0.28, metalness: 0.36 }),
    blackFridgeHandle: new THREE.MeshStandardMaterial({ color: 0x353b42, roughness: 0.22, metalness: 0.44 }),
    blackGlass: new THREE.MeshStandardMaterial({ color: 0x11151b, roughness: 0.12, metalness: 0.35 }),
    steel: new THREE.MeshStandardMaterial({ color: 0xd0d6dc, roughness: 0.28, metalness: 0.38 }),
    inoxSatin: new THREE.MeshStandardMaterial({ color: 0xdce2e8, roughness: 0.28, metalness: 0.35 }),
    inoxSinkInner: new THREE.MeshStandardMaterial({ color: 0xb2bbc4, roughness: 0.32, metalness: 0.36 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xf2f6fa, roughness: 0.15, metalness: 0.34 }),
    aluminumHandle: new THREE.MeshStandardMaterial({ color: 0x8f9aa6, roughness: 0.28, metalness: 0.62 }),
    aluminumPost: new THREE.MeshStandardMaterial({ color: 0x6c7682, roughness: 0.34, metalness: 0.58 }),
    warmLed: new THREE.MeshBasicMaterial({ color: 0xffd78a }),
    mirrorGlass: new THREE.MeshStandardMaterial({ color: 0xcfe0ef, roughness: 0.12, metalness: 0.35 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xc2e0f0,
      transparent: true,
      opacity: 0.26,
      roughness: 0.05,
      metalness: 0.12,
      side: THREE.DoubleSide,
    }),
    novaSeam: new THREE.MeshStandardMaterial({
      color: 0xf0f6fa,
      transparent: true,
      opacity: 0.52,
      roughness: 0.1,
      metalness: 0.22,
    }),
    novaRail: new THREE.MeshStandardMaterial({ color: 0xc8cfd6, roughness: 0.28, metalness: 0.45 }),
    novaAlum: new THREE.MeshStandardMaterial({ color: 0xc8cfd6, roughness: 0.28, metalness: 0.45 }),
    fabricLight: new THREE.MeshStandardMaterial({ color: 0xdcd7cf, roughness: 0.88, metalness: 0.0 }),
    fabricCream: new THREE.MeshStandardMaterial({ color: 0xe8e4dc, roughness: 0.86, metalness: 0.0 }),
    fabricWarm: new THREE.MeshStandardMaterial({ color: 0x9b8e7e, roughness: 0.86, metalness: 0.0 }),
    fabricCharcoal: new THREE.MeshStandardMaterial({ color: 0x56524d, roughness: 0.88, metalness: 0.0 }),
    bedSheet: new THREE.MeshStandardMaterial({ color: 0xf4f2ec, roughness: 0.82, metalness: 0.0 }),
    duvetGrey: new THREE.MeshStandardMaterial({ color: 0xb9b4ac, roughness: 0.86, metalness: 0.0 }),
    rug: new THREE.MeshStandardMaterial({ map: texs.rugMap, roughness: 0.95, metalness: 0.0 }),
    plantLeaf: new THREE.MeshStandardMaterial({ color: 0x3b6e2f, roughness: 0.72, metalness: 0.0, side: THREE.DoubleSide }),
    plantLeafLight: new THREE.MeshStandardMaterial({ color: 0x52883f, roughness: 0.70, metalness: 0.0, side: THREE.DoubleSide }),
    soil: new THREE.MeshStandardMaterial({ color: 0x3b2c20, roughness: 0.96, metalness: 0.0 }),
    terracotta: new THREE.MeshStandardMaterial({ color: 0xc2b8ac, roughness: 0.65, metalness: 0.02 }),
    roofGlass: new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.42,
      roughness: 0.5,
      metalness: 0.05,
    }),
  };
}

function makeRoomLabelSprite(THREE, title, dim) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 148;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "rgba(15, 23, 36, 0.88)";
  ctx.beginPath();
  ctx.roundRect(14, 14, 484, 120, 26);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#e6b85c";
  ctx.stroke();

  ctx.fillStyle = "#f8fafc";
  ctx.font = "700 38px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(title, 256, 56);

  if (dim) {
    ctx.fillStyle = "#ffd87a";
    ctx.font = "600 30px system-ui, -apple-system, sans-serif";
    ctx.fillText(dim, 256, 102);
  }

  const tex = new THREE.CanvasTexture(c);
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(1.65, 0.48, 1);
  sp.renderOrder = 20;
  return sp;
}

export function createB501DuplexModel(THREE) {
  const texs = buildTextures(THREE);
  const mats = makeMaterials(THREE, texs);

  const root = new THREE.Group();
  root.name = "B504_Duplex_Root";

  const level1Group = new THREE.Group();
  level1Group.name = "Nivel_1";
  const level2Group = new THREE.Group();
  level2Group.name = "Nivel_2_Azotea";
  level2Group.position.y = FLOOR_H;

  const roofGroup = new THREE.Group();
  roofGroup.name = "Techo_N2";
  roofGroup.visible = false;
  level2Group.add(roofGroup);

  const labelsGroupN1 = new THREE.Group();
  labelsGroupN1.name = "Cotas_N1";
  const labelsGroupN2 = new THREE.Group();
  labelsGroupN2.name = "Cotas_N2";
  level1Group.add(labelsGroupN1);
  level2Group.add(labelsGroupN2);

  const guideLinesGroup = new THREE.Group();
  guideLinesGroup.name = "Guias_Apilado";
  guideLinesGroup.visible = false;

  const px = (x) => x - CX;
  const pz = (z) => z - CZ;

  const {
    addDetailedSofa,
    addDetailedArmchair,
    addDetailedDiningChair,
    addDetailedBarstool,
    addDetailedDiningTable,
    addDetailedCoffeeTable,
    addDetailedTVConsole,
    addDetailedBed,
    addDetailedToilet,
    addDetailedPlant,
  } = createProFurniture(THREE, mats, px, pz);

  function addBox(parent, x0, x1, y0, y1, z0, z1, mat) {
    const w = Math.max(0.005, x1 - x0);
    const h = Math.max(0.005, y1 - y0);
    const d = Math.max(0.005, z1 - z0);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(px((x0 + x1) * 0.5), (y0 + y1) * 0.5, pz((z0 + z1) * 0.5));
    parent.add(mesh);
    return mesh;
  }

  function addFloorBox(parent, x0, x1, y0, y1, z0, z1, mat, tileW = 2.40, tileD = 2.40) {
    const w = Math.max(0.005, x1 - x0);
    const h = Math.max(0.005, y1 - y0);
    const d = Math.max(0.005, z1 - z0);
    const geo = new THREE.BoxGeometry(w, h, d);
    const uv = geo.attributes.uv;
    uv.setXY(8,  x0 / tileW, z0 / tileD);
    uv.setXY(9,  x1 / tileW, z0 / tileD);
    uv.setXY(10, x0 / tileW, z1 / tileD);
    uv.setXY(11, x1 / tileW, z1 / tileD);
    uv.needsUpdate = true;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(px((x0 + x1) * 0.5), (y0 + y1) * 0.5, pz((z0 + z1) * 0.5));
    parent.add(mesh);
    return mesh;
  }

  // Zócalo oficial Memoria MIAMI (h=7cm SPC en zonas secas; h=10cm Cerámico en Baños/Cocina/Terrazas/Azotea)
  function addZocalo(parent, x0, x1, z0, z1, h = 0.07, mat = mats.zocaloSPC) {
    addBox(parent, x0, x1, 0.014, 0.014 + h, z0, z1, mat);
    addBox(parent, x0, x1, 0.014 + h, 0.014 + h + 0.007, z0, z1, mat === mats.zocaloSPC ? mats.darkWood : mats.cabinetGap);
  }

  function addWall(parent, x0, x1, z0, z1, height = WALL_H, yBase = 0) {
    const capH = 0.035;
    if (height > capH) {
      addBox(parent, x0, x1, yBase, yBase + height - capH, z0, z1, mats.wallBody);
      addBox(parent, x0, x1, yBase + height - capH, yBase + height, z0, z1, mats.wallCap);
    } else {
      addBox(parent, x0, x1, yBase, yBase + height, z0, z1, mats.wallCap);
    }
  }

  // Ventanal / Mampara Sistema Nova Puro (Memoria Oficial MIAMI: aluminio anodizado claro, cero parantes negros)
  function addWindowSegment(parent, x0, x1, z0, z1, sillH, topH = WALL_H, panes = 3, isMampara = false) {
    if (sillH > 0.02) {
      addWall(parent, x0, x1, z0, z1, sillH, 0);
    }
    if (topH - sillH <= 0.05) return;
    const isNS = (x1 - x0) < (z1 - z0);
    const cx = (x0 + x1) * 0.5;
    const cz = (z0 + z1) * 0.5;
    const railMat = mats.novaAlum || mats.novaRail;

    if (isNS) {
      // Rieles superior/inferior + jambas perimetrales en extremos (encuentro limpio muro-cristal)
      addBox(parent, cx - 0.018, cx + 0.018, sillH, sillH + 0.024, z0, z1, railMat);
      addBox(parent, cx - 0.018, cx + 0.018, topH - 0.028, topH, z0, z1, railMat);
      addBox(parent, cx - 0.018, cx + 0.018, sillH, topH, z0, z0 + 0.024, railMat);
      addBox(parent, cx - 0.018, cx + 0.018, sillH, topH, z1 - 0.024, z1, railMat);
      for (let i = 0; i < panes; i++) {
        const za = z0 + ((z1 - z0) * i) / panes;
        const zb = z0 + ((z1 - z0) * (i + 1)) / panes;
        const off = (i % 2 === 0) ? -0.007 : 0.007;
        addBox(parent, cx + off - 0.004, cx + off + 0.004, sillH + 0.024, topH - 0.028, za, zb, mats.glass);
      }
      for (let i = 1; i < panes; i++) {
        const mz = z0 + ((z1 - z0) * i) / panes;
        addBox(parent, cx - 0.011, cx + 0.011, sillH + 0.024, topH - 0.028, mz - 0.003, mz + 0.003, mats.novaSeam);
      }
      if (isMampara && panes >= 2) {
        const hMat = mats.chrome || railMat;
        for (let i = 1; i < panes; i++) {
          const mz = z0 + ((z1 - z0) * i) / panes;
          addBox(parent, cx - 0.020, cx + 0.020, 0.96, 1.24, mz + 0.045, mz + 0.059, hMat);
        }
      }
    } else {
      addBox(parent, x0, x1, sillH, sillH + 0.024, cz - 0.018, cz + 0.018, railMat);
      addBox(parent, x0, x1, topH - 0.028, topH, cz - 0.018, cz + 0.018, railMat);
      addBox(parent, x0, x0 + 0.024, sillH, topH, cz - 0.018, cz + 0.018, railMat);
      addBox(parent, x1 - 0.024, x1, sillH, topH, cz - 0.018, cz + 0.018, railMat);
      for (let i = 0; i < panes; i++) {
        const xa = x0 + ((x1 - x0) * i) / panes;
        const xb = x0 + ((x1 - x0) * (i + 1)) / panes;
        const off = (i % 2 === 0) ? -0.007 : 0.007;
        addBox(parent, xa, xb, sillH + 0.024, topH - 0.028, cz + off - 0.004, cz + off + 0.004, mats.glass);
      }
      for (let i = 1; i < panes; i++) {
        const mx = x0 + ((x1 - x0) * i) / panes;
        addBox(parent, mx - 0.003, mx + 0.003, sillH + 0.024, topH - 0.028, cz - 0.011, cz + 0.011, mats.novaSeam);
      }
      if (isMampara && panes >= 2) {
        const hMat = mats.chrome || railMat;
        for (let i = 1; i < panes; i++) {
          const mx = x0 + ((x1 - x0) * i) / panes;
          addBox(parent, mx + 0.045, mx + 0.059, 0.96, 1.24, cz - 0.020, cz + 0.020, hMat);
        }
      }
    }
  }

  function addWallTilePanel(parent, x0, x1, y0, y1, z0, z1, mat, tileW = 0.81, tileH = 0.856) {
    const w = Math.max(0.005, x1 - x0);
    const h = Math.max(0.005, y1 - y0);
    const d = Math.max(0.005, z1 - z0);
    const geo = new THREE.BoxGeometry(w, h, d);
    const uv = geo.attributes.uv;
    const uZ = d / tileW, vY = h / tileH;
    for (const base of [0, 4]) {
      uv.setXY(base + 0, 0, vY); uv.setXY(base + 1, uZ, vY);
      uv.setXY(base + 2, 0, 0);  uv.setXY(base + 3, uZ, 0);
    }
    const uX = w / tileW;
    for (const base of [16, 20]) {
      uv.setXY(base + 0, 0, vY); uv.setXY(base + 1, uX, vY);
      uv.setXY(base + 2, 0, 0);  uv.setXY(base + 3, uX, 0);
    }
    uv.needsUpdate = true;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(px((x0 + x1) * 0.5), (y0 + y1) * 0.5, pz((z0 + z1) * 0.5));
    parent.add(mesh);
    return mesh;
  }

  function addEncimeraGasFDV60(parent, cx, cz, yTop, rotY = 0) {
    const g = placeGroup(parent, cx, yTop, cz, rotY);
    addPart(g, new THREE.BoxGeometry(0.60, 0.018, 0.51), mats.blackGlass, 0, 0.009, 0);
    const burners = [
      [-0.145,  0.065, 0.062, true],
      [-0.145, -0.125, 0.042, false],
      [ 0.145, -0.125, 0.042, false],
      [ 0.145,  0.065, 0.030, false],
    ];
    for (const [bx, bz, r, isTriple] of burners) {
      addPart(g, new THREE.CylinderGeometry(r * 0.92, r, 0.016, 18), mats.burnerAlum, bx, 0.024, bz);
      addPart(g, new THREE.CylinderGeometry(r * 0.96, r * 0.96, 0.008, 18), mats.castIron, bx, 0.034, bz);
      if (isTriple) {
        addPart(g, new THREE.CylinderGeometry(r * 0.42, r * 0.46, 0.014, 14), mats.burnerAlum, bx, 0.036, bz);
        addPart(g, new THREE.CylinderGeometry(r * 0.36, r * 0.36, 0.006, 14), mats.castIron, bx, 0.044, bz);
      }
      const gw = 0.22, gd = 0.19, gh = 0.042;
      addPart(g, new THREE.BoxGeometry(gw, 0.012, 0.014), mats.castIron, bx, gh, bz - gd * 0.5);
      addPart(g, new THREE.BoxGeometry(gw, 0.012, 0.014), mats.castIron, bx, gh, bz + gd * 0.5);
      addPart(g, new THREE.BoxGeometry(0.014, 0.012, gd), mats.castIron, bx - gw * 0.5, gh, bz);
      addPart(g, new THREE.BoxGeometry(0.014, 0.012, gd), mats.castIron, bx + gw * 0.5, gh, bz);
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          addPart(g, new THREE.BoxGeometry(0.012, 0.028, 0.012), mats.castIron, bx + sx * gw * 0.48, 0.028, bz + sz * gd * 0.48);
        }
      }
      addPart(g, new THREE.BoxGeometry(0.075, 0.011, 0.012), mats.castIron, bx - 0.07, gh + 0.003, bz);
      addPart(g, new THREE.BoxGeometry(0.075, 0.011, 0.012), mats.castIron, bx + 0.07, gh + 0.003, bz);
      addPart(g, new THREE.BoxGeometry(0.012, 0.011, 0.065), mats.castIron, bx, gh + 0.003, bz - 0.06);
      addPart(g, new THREE.BoxGeometry(0.012, 0.011, 0.065), mats.castIron, bx, gh + 0.003, bz + 0.06);
    }
    for (let k = 0; k < 4; k++) {
      const kx = 0.02 + k * 0.072;
      addPart(g, new THREE.CylinderGeometry(0.018, 0.020, 0.026, 14), mats.castIron, kx, 0.029, 0.215);
      addPart(g, new THREE.CylinderGeometry(0.015, 0.015, 0.005, 14), mats.chrome, kx, 0.043, 0.215);
    }
    return g;
  }

  function addDoor(parent, hx, hz, width, dirRad, swingRad, height = 2.08, isMain = false) {
    const pivot = new THREE.Group();
    pivot.position.set(px(hx), 0, pz(hz));
    pivot.rotation.y = dirRad + swingRad;
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.042), isMain ? mats.cedarWood : mats.glossWhiteDoor);
    leaf.position.set(width * 0.5, height * 0.5, 0);
    pivot.add(leaf);
    if (isMain) {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.026, 0.085), mats.chrome);
      handle.position.set(width - 0.09, 0.98, 0);
      pivot.add(handle);
    } else {
      for (const sz of [-1, 1]) {
        const rosette = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.008, 16), mats.chrome);
        rosette.rotation.x = Math.PI * 0.5;
        rosette.position.set(width - 0.085, 0.95, sz * 0.024);
        pivot.add(rosette);
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.026, 12), mats.chrome);
        neck.rotation.x = Math.PI * 0.5;
        neck.position.set(width - 0.085, 0.95, sz * 0.037);
        pivot.add(neck);
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.028, 16, 12), mats.chrome);
        knob.position.set(width - 0.085, 0.95, sz * 0.056);
        pivot.add(knob);
      }
    }
    parent.add(pivot);
  }

  function placeGroup(parent, x, y, z, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(px(x), y, pz(z));
    g.rotation.y = rotY;
    parent.add(g);
    return g;
  }

  function addPart(parent, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    if (rx || ry || rz) m.rotation.set(rx, ry, rz);
    parent.add(m);
    return m;
  }

  function addPlushCushion(parent, w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.set(rx, ry, rz);
    g.add(new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, h * 0.92, d * 0.88), mat));
    const sph = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), mat);
    sph.scale.set(w, h, d);
    g.add(sph);
    parent.add(g);
    return g;
  }

  // Mobiliario orgánico y texturas PBR importadas de ./ar-furniture-pro.js

  // Vanitorio Memoria MIAMI: tablero cuarzo blanco + ovalín empotrar (baños) o bowl sobreponer (visita) + grifería monocomando cromada curva + espejo LED
  function addDetailedVanity(parent, cx, cz, width, rotY = 0, isGuestBowl = false) {
    const g = placeGroup(parent, cx, 0.016, cz, rotY);
    addPart(g, new THREE.BoxGeometry(width, 0.54, 0.44), mats.oakWood, 0, 0.47, 0);
    addPart(g, new THREE.BoxGeometry(width + 0.02, 0.04, 0.46), mats.quartz, 0, 0.76, 0);
    if (isGuestBowl) {
      const outer = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.145, 0.12, 22, 1, true), mats.porcelain);
      outer.scale.set(1.08, 1, 0.96);
      outer.position.set(0, 0.84, 0.02);
      g.add(outer);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.014, 10, 24), mats.porcelain);
      rim.rotation.x = Math.PI / 2;
      rim.scale.set(1.08, 0.96, 1);
      rim.position.set(0, 0.896, 0.02);
      g.add(rim);
      const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.125, 0.09, 20), mats.porcelainInner);
      inner.scale.set(1.06, 1, 0.94);
      inner.position.set(0, 0.832, 0.02);
      g.add(inner);
      addPart(g, new THREE.CylinderGeometry(0.024, 0.024, 0.006, 14), mats.chrome, 0, 0.878, 0.02);
      addPart(g, new THREE.CylinderGeometry(0.022, 0.024, 0.01, 14), mats.chrome, 0, 0.785, -0.155);
      addPart(g, new THREE.CylinderGeometry(0.015, 0.017, 0.21, 14), mats.chrome, 0, 0.89, -0.155);
      const spoutCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.98, -0.155),
        new THREE.Vector3(0, 1.02, -0.11),
        new THREE.Vector3(0, 1.00, -0.05),
        new THREE.Vector3(0, 0.97, -0.03),
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 14, 0.010, 10, false), mats.chrome));
      addPart(g, new THREE.BoxGeometry(0.012, 0.012, 0.065), mats.chrome, 0, 1.005, -0.13, -0.22, 0, 0);
    } else {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.016, 10, 24), mats.porcelain);
      rim.rotation.x = Math.PI / 2;
      rim.scale.set(1.22, 0.88, 1);
      rim.position.set(0, 0.786, 0.025);
      g.add(rim);
      const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.125, 0.022, 22), mats.porcelainInner);
      inner.scale.set(1.20, 1, 0.86);
      inner.position.set(0, 0.775, 0.025);
      g.add(inner);
      addPart(g, new THREE.CylinderGeometry(0.024, 0.024, 0.008, 14), mats.chrome, 0, 0.787, 0.025);
      addPart(g, new THREE.CylinderGeometry(0.022, 0.024, 0.01, 14), mats.chrome, 0, 0.785, -0.155);
      addPart(g, new THREE.CylinderGeometry(0.015, 0.017, 0.13, 14), mats.chrome, 0, 0.85, -0.155);
      const spoutCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.90, -0.155),
        new THREE.Vector3(0, 0.93, -0.105),
        new THREE.Vector3(0, 0.905, -0.045),
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 14, 0.010, 10, false), mats.chrome));
      addPart(g, new THREE.BoxGeometry(0.012, 0.012, 0.065), mats.chrome, 0, 0.925, -0.13, -0.22, 0, 0);
    }
    addPart(g, new THREE.BoxGeometry(width * 0.836, 0.736, 0.014), mats.inoxSatin, 0, 1.48, -0.214);
    addPart(g, new THREE.BoxGeometry(width * 0.82, 0.72, 0.022), mats.mirrorGlass, 0, 1.48, -0.206);
    return g;
  }

  // Poza de Cocina Acero Inoxidable 304 (FDV Small Square 1C / Tramontina Lavinia) + Grifería Monocomando Cuello de Cisne Cromada
  function addLavaderoInox3D(parent, cx, cz, yTop, rotY = 0, wL = 0.48, wD = 0.40, depth = 0.17) {
    const g = placeGroup(parent, cx, yTop, cz, rotY);
    const rimW = 0.022;
    const inW = wL - rimW * 2;
    const inD = wD - rimW * 2;
    const t = 0.008;

    addPart(g, new THREE.BoxGeometry(wL, 0.008, rimW), mats.inoxSatin, 0, 0.004, -(inD + rimW) * 0.5);
    addPart(g, new THREE.BoxGeometry(wL, 0.008, rimW), mats.inoxSatin, 0, 0.004,  (inD + rimW) * 0.5);
    addPart(g, new THREE.BoxGeometry(rimW, 0.008, inD), mats.inoxSatin, -(inW + rimW) * 0.5, 0.004, 0);
    addPart(g, new THREE.BoxGeometry(rimW, 0.008, inD), mats.inoxSatin,  (inW + rimW) * 0.5, 0.004, 0);

    addPart(g, new THREE.BoxGeometry(inW + t * 2, depth, t), mats.inoxSinkInner, 0, -depth * 0.5 + 0.002, -inD * 0.5);
    addPart(g, new THREE.BoxGeometry(inW + t * 2, depth, t), mats.inoxSinkInner, 0, -depth * 0.5 + 0.002,  inD * 0.5);
    addPart(g, new THREE.BoxGeometry(t, depth, inD), mats.inoxSinkInner, -inW * 0.5, -depth * 0.5 + 0.002, 0);
    addPart(g, new THREE.BoxGeometry(t, depth, inD), mats.inoxSinkInner,  inW * 0.5, -depth * 0.5 + 0.002, 0);
    addPart(g, new THREE.BoxGeometry(inW, 0.008, inD), mats.inoxSinkInner, 0, -depth + 0.004, 0);

    const diagLen = Math.hypot(inW * 0.82, inD * 0.82);
    const diagAng = Math.atan2(inD, inW);
    addPart(g, new THREE.BoxGeometry(diagLen, 0.002, 0.004), mats.inoxSatin, 0, -depth + 0.009, 0, 0,  diagAng, 0);
    addPart(g, new THREE.BoxGeometry(diagLen, 0.002, 0.004), mats.inoxSatin, 0, -depth + 0.009, 0, 0, -diagAng, 0);

    addPart(g, new THREE.BoxGeometry(0.082, 0.006, 0.082), mats.chrome, 0, -depth + 0.010, -0.025);
    addPart(g, new THREE.CylinderGeometry(0.028, 0.028, 0.007, 16), mats.darkFrame, 0, -depth + 0.011, -0.025);
    addPart(g, new THREE.BoxGeometry(0.044, 0.003, 0.006), mats.chrome, 0, -depth + 0.014, -0.025);
    addPart(g, new THREE.BoxGeometry(0.006, 0.003, 0.044), mats.chrome, 0, -depth + 0.014, -0.025);
    addPart(g, new THREE.BoxGeometry(0.056, 0.016, 0.006), mats.chrome, 0, -0.042, -inD * 0.5 + 0.005);
    addPart(g, new THREE.BoxGeometry(0.042, 0.008, 0.007), mats.darkFrame, 0, -0.042, -inD * 0.5 + 0.006);

    const fz = -(wD * 0.5 + 0.042);
    addPart(g, new THREE.CylinderGeometry(0.026, 0.028, 0.010, 16), mats.chrome, 0, 0.005, fz);
    addPart(g, new THREE.CylinderGeometry(0.020, 0.022, 0.105, 16), mats.chrome, 0, 0.058, fz);
    addPart(g, new THREE.CylinderGeometry(0.014, 0.014, 0.028, 12), mats.chrome, 0.024, 0.072, fz, 0, 0, Math.PI / 2);
    addPart(g, new THREE.CylinderGeometry(0.006, 0.008, 0.085, 10), mats.chrome, 0.036, 0.105, fz + 0.015, 0.25, 0, -0.18);
    const neckCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.100, fz),
      new THREE.Vector3(0, 0.265, fz),
      new THREE.Vector3(0, 0.345, fz + 0.065),
      new THREE.Vector3(0, 0.340, fz + 0.150),
      new THREE.Vector3(0, 0.275, fz + 0.195),
      new THREE.Vector3(0, 0.235, fz + 0.198),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 24, 0.0105, 12, false), mats.chrome));
    addPart(g, new THREE.CylinderGeometry(0.0135, 0.0125, 0.020, 14), mats.chrome, 0, 0.228, fz + 0.198);
    return g;
  }

  // Lavarropa Trébol Amazonas 2.0 Blanco 3D (Poza honda + restregador acanalado + espaldar + pedestal + grifería curva cromada)
  function addLavarropaAmazonas3D(parent, cx, cz, rotY = 0) {
    const g = placeGroup(parent, cx, 0.015, cz, rotY);
    const W = 0.56, D = 0.54;
    const yBase = 0.56, yRim = 0.85;
    const wallT = 0.042;

    addPart(g, new THREE.BoxGeometry(0.24, 0.03, 0.24), mats.porcelain, 0, 0.015, -0.04);
    addPart(g, new THREE.CylinderGeometry(0.095, 0.115, 0.55, 16), mats.porcelain, 0, 0.295, -0.04);
    addPart(g, new THREE.BoxGeometry(0.46, 0.055, 0.055), mats.porcelain, 0, 0.55, -D * 0.5 + 0.035);
    addPart(g, new THREE.CylinderGeometry(0.018, 0.018, 0.14, 10), mats.chrome, 0, 0.52, 0.05);

    addPart(g, new THREE.BoxGeometry(W, 0.065, D), mats.porcelain, 0, yBase + 0.032, 0);
    addPart(g, new THREE.BoxGeometry(wallT, yRim - yBase, D), mats.porcelain, -W * 0.5 + wallT * 0.5, (yBase + yRim) * 0.5, 0);
    addPart(g, new THREE.BoxGeometry(wallT, yRim - yBase, D), mats.porcelain,  W * 0.5 - wallT * 0.5, (yBase + yRim) * 0.5, 0);
    addPart(g, new THREE.BoxGeometry(W - wallT * 2, yRim - yBase, wallT), mats.porcelain, 0, (yBase + yRim) * 0.5,  D * 0.5 - wallT * 0.5);
    addPart(g, new THREE.BoxGeometry(W - wallT * 2, yRim - yBase, 0.095), mats.porcelain, 0, (yBase + yRim) * 0.5, -D * 0.5 + 0.0475);
    addPart(g, new THREE.BoxGeometry(W, 0.075, 0.036), mats.porcelain, 0, yRim + 0.0375, -D * 0.5 + 0.018);

    const inW = W - wallT * 2;
    addPart(g, new THREE.BoxGeometry(inW, 0.012, 0.24), mats.porcelainInner, 0, yBase + 0.068, -0.055);
    addPart(g, new THREE.CylinderGeometry(0.032, 0.032, 0.008, 16), mats.chrome, 0, yBase + 0.075, -0.065);
    addPart(g, new THREE.CylinderGeometry(0.020, 0.020, 0.010, 14), mats.darkFrame, 0, yBase + 0.076, -0.065);

    const slope = new THREE.Mesh(new THREE.BoxGeometry(inW - 0.004, 0.024, 0.25), mats.porcelainInner);
    slope.position.set(0, 0.725, 0.12);
    slope.rotation.x = -0.68;
    g.add(slope);
    for (let r = 0; r < 6; r++) {
      const t = (r + 0.5) / 6;
      const ry = 0.655 + t * 0.145;
      const rz = 0.035 + t * 0.175;
      addPart(g, new THREE.BoxGeometry(inW - 0.035, 0.011, 0.015), mats.porcelain, 0, ry, rz, -0.68, 0, 0);
    }

    const fz = -D * 0.5 + 0.068;
    addPart(g, new THREE.CylinderGeometry(0.024, 0.026, 0.010, 14), mats.chrome, 0, yRim + 0.005, fz);
    addPart(g, new THREE.CylinderGeometry(0.017, 0.019, 0.085, 14), mats.chrome, 0, yRim + 0.048, fz);
    addPart(g, new THREE.CylinderGeometry(0.011, 0.011, 0.026, 10), mats.chrome, 0.020, yRim + 0.062, fz, 0, 0, Math.PI / 2);
    addPart(g, new THREE.BoxGeometry(0.010, 0.010, 0.062), mats.chrome, 0.032, yRim + 0.062, fz + 0.024);
    const lCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, yRim + 0.080, fz),
      new THREE.Vector3(0, yRim + 0.190, fz),
      new THREE.Vector3(0, yRim + 0.245, fz + 0.055),
      new THREE.Vector3(0, yRim + 0.235, fz + 0.130),
      new THREE.Vector3(0, yRim + 0.185, fz + 0.155),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(lCurve, 20, 0.0095, 10, false), mats.chrome));
    addPart(g, new THREE.CylinderGeometry(0.012, 0.011, 0.018, 12), mats.chrome, 0, yRim + 0.178, fz + 0.155);
    return g;
  }

  // Ducha recta con doble mampara cristal templado + regadera montada 100% en muro sólido
  function addDetailedShower(parent, xGlass, z0, z1, showerWallX, showerWallZ, wallSide = "north") {
    const midZ = (z0 + z1) * 0.5;
    addBox(parent, xGlass - 0.012, xGlass + 0.012, 0.02, 2.02, z0 + 0.01, midZ - 0.01, mats.glass);
    addBox(parent, xGlass - 0.012, xGlass + 0.012, 0.02, 2.02, midZ + 0.01, z1 - 0.01, mats.glass);
    addBox(parent, xGlass - 0.02, xGlass + 0.02, 2.00, 2.04, z0, z1, mats.chrome);
    addBox(parent, xGlass - 0.02, xGlass + 0.02, 0.02, 2.02, midZ - 0.015, midZ + 0.015, mats.chrome);
    addBox(parent, xGlass - 0.04, xGlass + 0.04, 0.96, 1.18, midZ + 0.12, midZ + 0.15, mats.chrome);
    const sg = placeGroup(parent, showerWallX, 0.02, showerWallZ, 0);
    if (wallSide === "north") {
      // Muro sólido norte (z = z0): brazo sale hacia el Sur (+Z)
      addPart(sg, new THREE.CylinderGeometry(0.014, 0.014, 0.30, 8), mats.chrome, 0, 2.02, 0.15, Math.PI / 2, 0, 0);
      addPart(sg, new THREE.CylinderGeometry(0.11, 0.11, 0.02, 14), mats.chrome, 0, 1.98, 0.29);
      addPart(sg, new THREE.CylinderGeometry(0.04, 0.04, 0.01, 10), mats.chrome, 0, 0.01, 0.35);
    } else if (wallSide === "west") {
      // Muro sólido oeste (x = showerWallX): brazo sale hacia el Este (+X)
      addPart(sg, new THREE.CylinderGeometry(0.014, 0.014, 0.30, 8), mats.chrome, 0.15, 2.02, 0, 0, 0, Math.PI / 2);
      addPart(sg, new THREE.CylinderGeometry(0.11, 0.11, 0.02, 14), mats.chrome, 0.29, 1.98, 0);
      addPart(sg, new THREE.CylinderGeometry(0.04, 0.04, 0.01, 10), mats.chrome, 0.32, 0.01, 0);
    } else {
      addPart(sg, new THREE.CylinderGeometry(0.014, 0.014, 0.30, 8), mats.chrome, -0.15, 2.02, 0, 0, 0, Math.PI / 2);
      addPart(sg, new THREE.CylinderGeometry(0.11, 0.11, 0.02, 14), mats.chrome, -0.29, 1.98, 0);
      addPart(sg, new THREE.CylinderGeometry(0.04, 0.04, 0.01, 10), mats.chrome, -0.26, 0.01, 0);
    }
  }

  // Puerta mampara batiente de 1 sola hoja de cristal templado (sin parante central ni riel superior)
  function addSingleHingedShower(parent, xGlass, z0, z1, showerWallX, showerWallZ, openAngleRad = 0.36) {
    const span = (z1 - z0) - 0.02;
    // Perfil fino vertical de acople fijo en el borde Norte de la placa
    addBox(parent, xGlass - 0.011, xGlass + 0.011, 0.03, 2.02, z0, z0 + 0.018, mats.chrome);
    // Hoja única batiente con bisagras y tirador
    const pivot = placeGroup(parent, xGlass, 0, z0 + 0.01, openAngleRad);
    addPart(pivot, new THREE.BoxGeometry(0.012, 1.99, span), mats.glass, 0, 1.025, span * 0.5);
    addPart(pivot, new THREE.BoxGeometry(0.045, 0.075, 0.055), mats.chrome, 0, 0.36, 0.025);
    addPart(pivot, new THREE.BoxGeometry(0.045, 0.075, 0.055), mats.chrome, 0, 1.66, 0.025);
    // Tirador cromado vertical a ambos lados del vidrio cerca del borde libre
    const hZ = span - 0.09;
    addPart(pivot, new THREE.BoxGeometry(0.016, 0.24, 0.018), mats.chrome, -0.036, 1.06, hZ);
    addPart(pivot, new THREE.BoxGeometry(0.016, 0.24, 0.018), mats.chrome,  0.036, 1.06, hZ);
    addPart(pivot, new THREE.BoxGeometry(0.072, 0.016, 0.016), mats.chrome, 0, 1.15, hZ);
    addPart(pivot, new THREE.BoxGeometry(0.072, 0.016, 0.016), mats.chrome, 0, 0.97, hZ);
    // Regadera montada en el muro sólido Oeste
    const sg = placeGroup(parent, showerWallX, 0.02, showerWallZ, 0);
    addPart(sg, new THREE.CylinderGeometry(0.014, 0.014, 0.30, 8), mats.chrome, 0.15, 2.02, 0, 0, 0, Math.PI / 2);
    addPart(sg, new THREE.CylinderGeometry(0.11, 0.11, 0.02, 14), mats.chrome, 0.29, 1.98, 0);
    addPart(sg, new THREE.CylinderGeometry(0.04, 0.04, 0.01, 10), mats.chrome, 0.32, 0.01, 0);
  }

  // Ducha cuadrada en esquina 90° (Baño Visita N2): doble mampara en L (panel Norte + panel Este) + regadera en muro sólido Oeste
  function addCornerLShower(parent, x0, x1, z0, z1) {
    // Panel cristal Norte (z = z0, x0..x1)
    addBox(parent, x0 + 0.01, x1 - 0.01, 0.02, 2.02, z0 - 0.012, z0 + 0.012, mats.glass);
    addBox(parent, x0, x1, 2.00, 2.04, z0 - 0.02, z0 + 0.02, mats.chrome);
    // Panel cristal Este (x = x1, z0..z1) — puerta batiente
    addBox(parent, x1 - 0.012, x1 + 0.012, 0.02, 2.02, z0 + 0.01, z1 - 0.01, mats.glass);
    addBox(parent, x1 - 0.02, x1 + 0.02, 2.00, 2.04, z0, z1, mats.chrome);
    // Perfil esquinero vertical cromado + tirador
    addBox(parent, x1 - 0.022, x1 + 0.022, 0.02, 2.04, z0 - 0.022, z0 + 0.022, mats.chrome);
    addBox(parent, x1 - 0.04, x1 + 0.04, 0.96, 1.18, (z0 + z1) * 0.5 - 0.02, (z0 + z1) * 0.5 + 0.02, mats.chrome);
    // Regadera en muro sólido Oeste (x = x0), mirando al Este (+X)
    const sg = placeGroup(parent, x0 + 0.01, 0.02, (z0 + z1) * 0.5, 0);
    addPart(sg, new THREE.CylinderGeometry(0.014, 0.014, 0.30, 8), mats.chrome, 0.15, 2.02, 0, 0, 0, Math.PI / 2);
    addPart(sg, new THREE.CylinderGeometry(0.11, 0.11, 0.02, 14), mats.chrome, 0.29, 1.98, 0);
    addPart(sg, new THREE.CylinderGeometry(0.04, 0.04, 0.01, 10), mats.chrome, 0.35, 0.01, 0);
  }

  // Muebles Altos Cocina Memoria MIAMI: melamina blanca 18mm HASTA EL TECHO con puertas moduladas y bruñas finas
  function addUpperCabinetRow(parent, x0, x1, z0, z1, y0, y1, faceDir, numDoors) {
    const gap = 0.002;
    const doorT = 0.020;
    const isXFace = (faceDir === "+X" || faceDir === "-X");
    const span = isXFace ? (z1 - z0) : (x1 - x0);
    const doors = numDoors || Math.max(1, Math.round(span / 0.40));
    const step = span / doors;
    if (faceDir === "+X") {
      addBox(parent, x0, x1 - doorT - 0.006, y0, y1, z0, z1, mats.closetWhite);
      addBox(parent, x1 - doorT - 0.005, x1 - doorT - 0.001, y0 + 0.005, y1 - 0.005, z0 + 0.005, z1 - 0.005, mats.cabinetGap);
      for (let i = 0; i < doors; i++) {
        const za = z0 + i * step + gap * 0.5;
        const zb = z0 + (i + 1) * step - gap * 0.5;
        addBox(parent, x1 - doorT, x1, y0 + 0.004, y1 - 0.004, za, zb, mats.cabinetWhiteDoor);
      }
    } else if (faceDir === "-X") {
      addBox(parent, x0 + doorT + 0.006, x1, y0, y1, z0, z1, mats.closetWhite);
      addBox(parent, x0 + doorT + 0.001, x0 + doorT + 0.005, y0 + 0.005, y1 - 0.005, z0 + 0.005, z1 - 0.005, mats.cabinetGap);
      for (let i = 0; i < doors; i++) {
        const za = z0 + i * step + gap * 0.5;
        const zb = z0 + (i + 1) * step - gap * 0.5;
        addBox(parent, x0, x0 + doorT, y0 + 0.004, y1 - 0.004, za, zb, mats.cabinetWhiteDoor);
      }
    } else if (faceDir === "+Z") {
      addBox(parent, x0, x1, y0, y1, z0, z1 - doorT - 0.006, mats.closetWhite);
      addBox(parent, x0 + 0.005, x1 - 0.005, y0 + 0.005, y1 - 0.005, z1 - doorT - 0.005, z1 - doorT - 0.001, mats.cabinetGap);
      for (let i = 0; i < doors; i++) {
        const xa = x0 + i * step + gap * 0.5;
        const xb = x0 + (i + 1) * step - gap * 0.5;
        addBox(parent, xa, xb, y0 + 0.004, y1 - 0.004, z1 - doorT, z1, mats.cabinetWhiteDoor);
      }
    } else if (faceDir === "-Z") {
      addBox(parent, x0, x1, y0, y1, z0 + doorT + 0.006, z1, mats.closetWhite);
      addBox(parent, x0 + 0.005, x1 - 0.005, y0 + 0.005, y1 - 0.005, z0 + doorT + 0.001, z0 + doorT + 0.005, mats.cabinetGap);
      for (let i = 0; i < doors; i++) {
        const xa = x0 + i * step + gap * 0.5;
        const xb = x0 + (i + 1) * step - gap * 0.5;
        addBox(parent, xa, xb, y0 + 0.004, y1 - 0.004, z0, z0 + doorT, mats.cabinetWhiteDoor);
      }
    }
  }

  // Muebles Bajos Cocina Memoria MIAMI: melamina madera 18mm con zócalo remetido, perfil gola y puertas/cajones modulados
  function addLowerCabinetRow(parent, x0, x1, z0, z1, yBottom, yTop, faceDir, numDoors, drawerIdx = -1, topDrop = 0) {
    const gap = 0.008;
    const doorT = 0.020;
    const toeH = 0.095;
    const golaH = 0.028;
    const doorY0 = yBottom + toeH;
    const doorY1 = yTop - golaH;
    const bodyY1 = yTop - topDrop;
    const isXFace = (faceDir === "+X" || faceDir === "-X");
    const span = isXFace ? (z1 - z0) : (x1 - x0);
    const doors = numDoors || Math.max(1, Math.round(span / 0.48));
    const step = span / doors;
    if (faceDir === "+X") {
      addBox(parent, x0, x1 - 0.06, yBottom, doorY0, z0 + 0.005, z1 - 0.005, mats.darkWood);
      addBox(parent, x0, x1 - doorT - 0.006, doorY0, bodyY1, z0, z1, mats.woodMelamine);
      if (topDrop > 0) {
        addBox(parent, x0, x1 - doorT - 0.006, bodyY1, yTop, z0, z0 + 0.02, mats.woodMelamine);
        addBox(parent, x0, x1 - doorT - 0.006, bodyY1, yTop, z1 - 0.02, z1, mats.woodMelamine);
      }
      addBox(parent, x1 - doorT - 0.005, x1 - doorT - 0.001, doorY0 + 0.005, doorY1, z0 + 0.005, z1 - 0.005, mats.cabinetGap);
      addBox(parent, x1 - doorT - 0.015, x1 - 0.004, doorY1, yTop, z0, z1, mats.darkFrame);
      for (let i = 0; i < doors; i++) {
        const za = z0 + i * step + gap * 0.5;
        const zb = z0 + (i + 1) * step - gap * 0.5;
        if (i === drawerIdx) {
          const h3 = (doorY1 - doorY0) / 3;
          for (let d = 0; d < 3; d++) {
            addBox(parent, x1 - doorT, x1, doorY0 + d * h3 + gap * 0.5, doorY0 + (d + 1) * h3 - gap * 0.5, za, zb, mats.woodMelamine);
          }
        } else {
          addBox(parent, x1 - doorT, x1, doorY0 + 0.004, doorY1 - 0.004, za, zb, mats.woodMelamine);
        }
      }
    } else if (faceDir === "-X") {
      addBox(parent, x0 + 0.06, x1, yBottom, doorY0, z0 + 0.005, z1 - 0.005, mats.darkWood);
      addBox(parent, x0 + doorT + 0.006, x1, doorY0, bodyY1, z0, z1, mats.woodMelamine);
      if (topDrop > 0) {
        addBox(parent, x0 + doorT + 0.006, x1, bodyY1, yTop, z0, z0 + 0.02, mats.woodMelamine);
        addBox(parent, x0 + doorT + 0.006, x1, bodyY1, yTop, z1 - 0.02, z1, mats.woodMelamine);
        addBox(parent, x1 - 0.02, x1, bodyY1, yTop, z0, z1, mats.woodMelamine);
      }
      addBox(parent, x0 + doorT + 0.001, x0 + doorT + 0.005, doorY0 + 0.005, doorY1, z0 + 0.005, z1 - 0.005, mats.cabinetGap);
      addBox(parent, x0 + 0.004, x0 + doorT + 0.015, doorY1, yTop, z0, z1, mats.darkFrame);
      for (let i = 0; i < doors; i++) {
        const za = z0 + i * step + gap * 0.5;
        const zb = z0 + (i + 1) * step - gap * 0.5;
        addBox(parent, x0, x0 + doorT, doorY0 + 0.004, doorY1 - 0.004, za, zb, mats.woodMelamine);
      }
    } else if (faceDir === "-Z") {
      addBox(parent, x0 + 0.005, x1 - 0.005, yBottom, doorY0, z0 + 0.06, z1, mats.darkWood);
      addBox(parent, x0, x1, doorY0, bodyY1, z0 + doorT + 0.006, z1, mats.woodMelamine);
      if (topDrop > 0) {
        addBox(parent, x0, x0 + 0.02, bodyY1, yTop, z0 + doorT + 0.006, z1, mats.woodMelamine);
        addBox(parent, x1 - 0.02, x1, bodyY1, yTop, z0 + doorT + 0.006, z1, mats.woodMelamine);
        addBox(parent, x0, x1, bodyY1, yTop, z1 - 0.02, z1, mats.woodMelamine);
      }
      addBox(parent, x0 + 0.005, x1 - 0.005, doorY0 + 0.005, doorY1, z0 + doorT + 0.001, z0 + doorT + 0.005, mats.cabinetGap);
      addBox(parent, x0, x1, doorY1, yTop, z0 + 0.004, z0 + doorT + 0.015, mats.darkFrame);
      for (let i = 0; i < doors; i++) {
        const xa = x0 + i * step + gap * 0.5;
        const xb = x0 + (i + 1) * step - gap * 0.5;
        addBox(parent, xa, xb, doorY0 + 0.004, doorY1 - 0.004, z0, z0 + doorT, mats.woodMelamine);
      }
    } else if (faceDir === "+Z") {
      addBox(parent, x0 + 0.005, x1 - 0.005, yBottom, doorY0, z0, z1 - 0.06, mats.darkWood);
      addBox(parent, x0, x1, doorY0, bodyY1, z0, z1 - doorT - 0.006, mats.woodMelamine);
      if (topDrop > 0) {
        addBox(parent, x0, x0 + 0.02, bodyY1, yTop, z0, z1 - doorT - 0.006, mats.woodMelamine);
        addBox(parent, x1 - 0.02, x1, bodyY1, yTop, z0, z1 - doorT - 0.006, mats.woodMelamine);
        addBox(parent, x0, x1, bodyY1, yTop, z0, z0 + 0.02, mats.woodMelamine);
      }
      addBox(parent, x0 + 0.005, x1 - 0.005, doorY0 + 0.005, doorY1, z1 - doorT - 0.005, z1 - doorT - 0.001, mats.cabinetGap);
      addBox(parent, x0, x1, doorY1, yTop, z1 - doorT - 0.015, z1 - 0.004, mats.darkFrame);
      for (let i = 0; i < doors; i++) {
        const xa = x0 + i * step + gap * 0.5;
        const xb = x0 + (i + 1) * step - gap * 0.5;
        addBox(parent, xa, xb, doorY0 + 0.004, doorY1 - 0.004, z1 - doorT, z1, mats.woodMelamine);
      }
    }
  }

  // Campana Extractora Oficial MIAMI: FDV Class 60 (SAP 13446) — Acero inoxidable, instalación BAJO MUEBLE
  
  function addHornoNeo20FDV(parent, cx, cz, rotY = 0) {
    // Horno a Gas Empotrado FDV Neo 2.0 GN (SAP 50533): 0.595 x 0.595 m + rejilla inferior
    const g = placeGroup(parent, cx, 0.02, cz, rotY);
    addPart(g, new THREE.BoxGeometry(0.60, 0.86, 0.58), mats.blackFridge, 0, 0.43, 0);
    addPart(g, new THREE.BoxGeometry(0.56, 0.10, 0.014), mats.darkFrame, 0, 0.08, 0.292);
    addPart(g, new THREE.BoxGeometry(0.595, 0.045, 0.018), mats.inoxSatin, 0, 0.82, 0.294);
    addPart(g, new THREE.BoxGeometry(0.595, 0.040, 0.018), mats.inoxSatin, 0, 0.18, 0.294);
    addPart(g, new THREE.BoxGeometry(0.595, 0.095, 0.018), mats.blackGlass, 0, 0.74, 0.294);
    for (const kx of [-0.14, 0.0, 0.14]) {
      addPart(g, new THREE.CylinderGeometry(0.018, 0.018, 0.022, 14), mats.chrome, kx, 0.74, 0.305, Math.PI / 2, 0, 0);
    }
    addPart(g, new THREE.BoxGeometry(0.595, 0.46, 0.018), mats.blackGlass, 0, 0.44, 0.294);
    addPart(g, new THREE.CylinderGeometry(0.010, 0.010, 0.48, 12), mats.inoxSatin, 0, 0.62, 0.322, 0, 0, Math.PI / 2);
    return g;
  }
  function addTrioFDV(parent, cx, cz, wallX, wallZ, rotY = 0) {
    addHornoNeo20FDV(parent, cx, cz, rotY);
    addEncimeraGasFDV60(parent, cx, cz, 0.92, rotY);
    addCampanaFDVClass60(parent, wallX, wallZ, 1.62, rotY);
  }
  function addClosetLiso(parent, x0, x1, z0, z1, faceDir, doors = 3, yTop = 2.40) {
    // Closet melamina blanca 18mm con tiradores verticales de aluminio (Memoria Acabados MIAMI)
    addBox(parent, x0, x1, 0.015, 0.065, z0, z1, mats.closetWhite);
    addUpperCabinetRow(parent, x0, x1, z0, z1, 0.065, yTop, faceDir, doors);
    const h0 = 1.05, h1 = Math.min(1.23, yTop - 0.15);
    if (h1 > h0) {
      const span = (faceDir === "+X" || faceDir === "-X") ? (z1 - z0) : (x1 - x0);
      const step = span / doors;
      const edgeOff = Math.min(0.055, step * 0.16);
      for (let i = 0; i < doors; i++) {
        const pairRight = (i % 2 === 0);
        if (faceDir === "+X") {
          const zH = pairRight ? (z0 + (i + 1) * step - edgeOff) : (z0 + i * step + edgeOff);
          addBox(parent, x1, x1 + 0.018, h0, h1, zH - 0.007, zH + 0.007, mats.inoxSatin);
        } else if (faceDir === "-X") {
          const zH = pairRight ? (z0 + (i + 1) * step - edgeOff) : (z0 + i * step + edgeOff);
          addBox(parent, x0 - 0.018, x0, h0, h1, zH - 0.007, zH + 0.007, mats.inoxSatin);
        } else if (faceDir === "+Z") {
          const xH = pairRight ? (x0 + (i + 1) * step - edgeOff) : (x0 + i * step + edgeOff);
          addBox(parent, xH - 0.007, xH + 0.007, h0, h1, z1, z1 + 0.018, mats.inoxSatin);
        } else if (faceDir === "-Z") {
          const xH = pairRight ? (x0 + (i + 1) * step - edgeOff) : (x0 + i * step + edgeOff);
          addBox(parent, xH - 0.007, xH + 0.007, h0, h1, z0 - 0.018, z0, mats.inoxSatin);
        }
      }
    }
  }
  function addDoorOpening(parent, axis, fixed0, fixed1, open0, open1, hx, hz, dirRad, swingRad = 0, height = 2.08, isMain = false) {
    const frameMat = isMain ? mats.cedarWood : mats.closetWhite;
    const frameT = 0.034;
    const trimW = 0.06;
    const trimProtrude = 0.015;
    if (axis === "z") {
      addWall(parent, fixed0, fixed1, open0, open1, WALL_H - height, height);
      // Marco interior + umbral
      addBox(parent, fixed0 - 0.004, fixed1 + 0.004, 0, height, open0, open0 + frameT, frameMat);
      addBox(parent, fixed0 - 0.004, fixed1 + 0.004, 0, height, open1 - frameT, open1, frameMat);
      addBox(parent, fixed0 - 0.004, fixed1 + 0.004, height - frameT, height, open0, open1, frameMat);
      addBox(parent, fixed0 - 0.002, fixed1 + 0.002, 0, 0.018, open0, open1, frameMat);
      // Tapajuntas visibles a ambos lados del muro
      addBox(parent, fixed0 - trimProtrude, fixed1 + trimProtrude, 0, height + trimW * 0.6, open0 - trimW * 0.5, open0 + frameT, frameMat);
      addBox(parent, fixed0 - trimProtrude, fixed1 + trimProtrude, 0, height + trimW * 0.6, open1 - frameT, open1 + trimW * 0.5, frameMat);
      addBox(parent, fixed0 - trimProtrude, fixed1 + trimProtrude, height - frameT, height + trimW * 0.6, open0 - trimW * 0.5, open1 + trimW * 0.5, frameMat);
    } else {
      addWall(parent, open0, open1, fixed0, fixed1, WALL_H - height, height);
      addBox(parent, open0, open0 + frameT, 0, height, fixed0 - 0.004, fixed1 + 0.004, frameMat);
      addBox(parent, open1 - frameT, open1, 0, height, fixed0 - 0.004, fixed1 + 0.004, frameMat);
      addBox(parent, open0, open1, height - frameT, height, fixed0 - 0.004, fixed1 + 0.004, frameMat);
      addBox(parent, open0, open1, 0, 0.018, fixed0 - 0.002, fixed1 + 0.002, frameMat);
      addBox(parent, open0 - trimW * 0.5, open0 + frameT, 0, height + trimW * 0.6, fixed0 - trimProtrude, fixed1 + trimProtrude, frameMat);
      addBox(parent, open1 - frameT, open1 + trimW * 0.5, 0, height + trimW * 0.6, fixed0 - trimProtrude, fixed1 + trimProtrude, frameMat);
      addBox(parent, open0 - trimW * 0.5, open1 + trimW * 0.5, height - frameT, height + trimW * 0.6, fixed0 - trimProtrude, fixed1 + trimProtrude, frameMat);
    }
    addDoor(parent, hx, hz, Math.max(0.68, open1 - open0 - frameT * 2), dirRad, swingRad, height, isMain);
  }
  function addStairLinearSolid(parent, x0, x1, z0, z1, dirX = 1, stepsShown = 15, totalSteps = 15, floorH = FLOOR_H) {
    const riser = floorH / totalSteps;
    const tread = (x1 - x0) / totalSteps;
    const count = totalSteps;
    for (let i = 0; i < count; i++) {
      const yTop = (i + 1) * riser;
      const yBase = i < 4 ? 0 : Math.max(0, yTop - 0.34);
      const sx0 = dirX > 0 ? (x0 + i * tread) : (x1 - (i + 1) * tread);
      const sx1 = dirX > 0 ? (x0 + (i + 1) * tread) : (x1 - i * tread);
      addBox(parent, sx0, sx1, yBase, yTop, z0, z1, mats.oakWood);
    }
  }

  function addCampanaFDVClass60(parent, wallX, wallZ, yBottom, rotY = 0) {
    const g = placeGroup(parent, wallX, yBottom, wallZ, rotY);
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(0.49, 0);
    shape.lineTo(0.49, 0.04);
    shape.lineTo(0.34, 0.14);
    shape.lineTo(0, 0.14);
    shape.closePath();
    const extrudeGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.60, bevelEnabled: false });
    extrudeGeo.rotateY(-Math.PI / 2);
    extrudeGeo.translate(0.30, 0, 0);
    g.add(new THREE.Mesh(extrudeGeo, mats.inoxSatin));
    addPart(g, new THREE.BoxGeometry(0.18, 0.008, 0.035), mats.darkFrame, 0, 0.108, 0.39, 0.59, 0, 0);
    for (let i = 0; i < 5; i++) {
      addPart(g, new THREE.BoxGeometry(0.014, 0.012, 0.008), mats.darkFrame, -0.06 + i * 0.024, 0.022, 0.494);
    }
    addPart(g, new THREE.BoxGeometry(0.05, 0.010, 0.006), mats.darkFrame, 0.18, 0.022, 0.493);
    addPart(g, new THREE.BoxGeometry(0.52, 0.006, 0.32), mats.darkFrame, 0, -0.002, 0.27);
    addPart(g, new THREE.CylinderGeometry(0.022, 0.022, 0.006, 12), mats.warmLed, -0.17, -0.002, 0.07);
    addPart(g, new THREE.CylinderGeometry(0.022, 0.022, 0.006, 12), mats.warmLed,  0.17, -0.002, 0.07);
    return g;
  }

  // Planta ornamental compacta provista por ./ar-furniture-pro.js

  // Planta ornamental directamente en césped (sin maceta)
  function addGardenShrub(parent, cx, cz, scale = 1.0, yBase = 0.18) {
    const g = placeGroup(parent, cx, yBase, cz, 0);
    g.scale.setScalar(scale);
    // Arbusto ornamental redondeado con macetero bajo limpio (sin puntas poligonales)
    addPart(g, new THREE.CylinderGeometry(0.18, 0.14, 0.14, 16), mats.concrete, 0, 0.07, 0);
    const spheres = [
      [0, 0.28, 0, 0.22, mats.plantLeaf],
      [-0.14, 0.23, 0.08, 0.16, mats.plantLeafLight],
      [0.14, 0.24, -0.06, 0.16, mats.plantLeafLight],
      [0.05, 0.22, 0.14, 0.15, mats.plantLeaf],
      [-0.08, 0.24, -0.12, 0.15, mats.plantLeaf],
    ];
    for (const [sx, sy, sz, sr, sm] of spheres) {
      addPart(g, new THREE.SphereGeometry(sr, 14, 12), sm, sx, sy, sz);
    }
    return g;
  }

  function addDetailedKamadoBBQ(parent, cx, cz) {
    const g = placeGroup(parent, cx, 0.015, cz, 0);
    const legGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.54, 8);
    for (const lx of [-0.22, 0.22]) {
      for (const lz of [-0.22, 0.22]) {
        addPart(g, legGeo, mats.darkFrame, lx, 0.27, lz);
      }
    }
    addPart(g, new THREE.BoxGeometry(0.46, 0.02, 0.46), mats.darkFrame, 0, 0.18, 0);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), mats.blackGlass);
    body.scale.set(1, 1.15, 1);
    body.position.set(0, 0.72, 0);
    g.add(body);
    addPart(g, new THREE.CylinderGeometry(0.285, 0.285, 0.04, 16), mats.chrome, 0, 0.72, 0);
    addPart(g, new THREE.CylinderGeometry(0.055, 0.065, 0.08, 12), mats.darkFrame, 0, 1.05, 0);
    addPart(g, new THREE.BoxGeometry(0.20, 0.035, 0.04), mats.oakWood, 0, 0.74, 0.31);
    addPart(g, new THREE.BoxGeometry(0.24, 0.03, 0.32), mats.oakWood, -0.39, 0.72, 0);
    addPart(g, new THREE.BoxGeometry(0.24, 0.03, 0.32), mats.oakWood,  0.39, 0.72, 0);
    return g;
  }

  
  function addRefriNegra3D(parent, cx, cz, rotY = 0, W = 0.74, H = 1.80, D = 0.64) {
    const g = placeGroup(parent, cx, 0.015, cz, rotY);
    const bodyD = D - 0.055;
    const doorT = 0.048;
    const fz = D * 0.5 - doorT * 0.5;
    addPart(g, new THREE.BoxGeometry(W, H, bodyD), mats.blackFridge, 0, H * 0.5, -0.027);
    addPart(g, new THREE.BoxGeometry(W - 0.01, H - 0.02, 0.012), mats.blackGlass, 0, H * 0.5, fz - doorT * 0.5 - 0.002);
    addPart(g, new THREE.BoxGeometry(W * 0.49, H * 0.64, doorT), mats.blackFridge, -W * 0.25, H * 0.66, fz);
    addPart(g, new THREE.BoxGeometry(W * 0.49, H * 0.64, doorT), mats.blackFridge, W * 0.25, H * 0.66, fz);
    addPart(g, new THREE.BoxGeometry(W * 0.99, H * 0.32, doorT), mats.blackFridge, 0, H * 0.17, fz);
    addPart(g, new THREE.BoxGeometry(0.018, H * 0.44, 0.020), mats.inoxSatin, -0.032, H * 0.62, fz + doorT * 0.5 + 0.012);
    addPart(g, new THREE.BoxGeometry(0.018, H * 0.44, 0.020), mats.inoxSatin, 0.032, H * 0.62, fz + doorT * 0.5 + 0.012);
    return g;
  }
  function addDetailedWasher(parent, cx, cz, rotY = 0) {
    const g = placeGroup(parent, cx, 0.015, cz, rotY);
    addPart(g, new THREE.BoxGeometry(0.60, 0.85, 0.60), mats.closetWhite, 0, 0.425, 0);
    addPart(g, new THREE.CylinderGeometry(0.20, 0.20, 0.04, 18), mats.steel, 0, 0.44, 0.30, Math.PI / 2, 0, 0);
    addPart(g, new THREE.CylinderGeometry(0.15, 0.15, 0.05, 16), mats.blackGlass, 0, 0.44, 0.305, Math.PI / 2, 0, 0);
    addPart(g, new THREE.BoxGeometry(0.56, 0.11, 0.02), mats.darkFrame, 0, 0.77, 0.30);
    return g;
  }

  // === NIVEL 1 (PISO 5 · B-501 · 86.37 m2) ===
  addBox(level1Group, 0.00, 10.90, -0.14, 0.00, 0.00, 4.27, mats.slabEdge);
  addBox(level1Group, 3.32, 12.54, -0.14, 0.00, 4.27, 5.29, mats.slabEdge);
  addBox(level1Group, 10.77, 12.54, -0.14, 0.00, 1.40, 4.27, mats.slabEdge);

  // Pisos N1
  addFloorBox(level1Group, 0.15, 8.54, 0.00, 0.014, 0.12, 4.12, mats.woodFloor, 2.40, 2.16);
  addFloorBox(level1Group, 3.44, 12.42, 0.00, 0.014, 4.12, 5.14, mats.woodFloor, 2.40, 2.16);
  addFloorBox(level1Group, 8.54, 10.77, 0.002, 0.016, 0.12, 4.12, mats.ivoryTile, 2.40, 2.40);
  addFloorBox(level1Group, 3.44, 4.87, 0.002, 0.016, 0.12, 2.85, mats.greyTile, 2.40, 2.40);
  addFloorBox(level1Group, 11.02, 12.42, 0.002, 0.016, 2.14, 4.00, mats.greyTile, 2.40, 2.40);

  // Muros perimetrales N1 (vanos recortados)
  addWall(level1Group, 0.00, 0.15, 0.00, 4.27);
  addWall(level1Group, 0.00, 3.44, 4.12, 4.27);
  addWall(level1Group, 3.32, 3.44, 4.27, 5.29);
  addWall(level1Group, 3.32, 12.54, 5.14, 5.29); // Muro Sur continuo escalera + pasillo ingreso
  addWall(level1Group, 10.17, 11.02, 4.00, 4.12); // Tabique corto respaldo refrigeradora (pasillo abierto x=8.54..10.17)
  addWall(level1Group, 12.42, 12.54, 1.40, 4.18); // Muro Este BV hasta vano ingreso principal (z=4.18..5.12)
  addWall(level1Group, 12.42, 12.54, 5.12, 5.29); // Jamba Sur ingreso principal
  addWall(level1Group, 10.77, 12.54, 1.40, 2.14); // Ducto cerrado Norte BV
  addWall(level1Group, 10.77, 11.02, 0.00, 4.12); // Muro E Cocina (100% solido, sin puerta aqui)
  // Norte N1 con ventanales Sistema Nova (con antepecho 0.90m, sin balcon en Piso 5)
  addWall(level1Group, 0.00, 0.65, 0.00, 0.12);
  addWindowSegment(level1Group, 0.65, 3.32, 0.00, 0.12, 0.90, WALL_H, 2, false);
  addWall(level1Group, 3.32, 5.05, 0.00, 0.12);
  addWindowSegment(level1Group, 5.05, 8.40, 0.00, 0.12, 0.90, WALL_H, 3, false);
  addWall(level1Group, 8.40, 11.02, 0.00, 0.12);

  // Tabiques internos N1 (vanos exactos 1:1 acotado)
  addWall(level1Group, 3.32, 3.44, 0.12, 3.22);  // Dorm 1 / Bano 1 sólido hasta paso 0.90m (z=3.22..4.12)
  addWall(level1Group, 4.20, 4.99, 2.85, 2.97);  // Sur Bano 1 tramo Este (vano puerta B1 x=3.44..4.20)
  addWall(level1Group, 4.87, 4.99, 0.12, 2.97);  // Este Bano 1
  addWall(level1Group, 4.87, 4.99, 2.97, 3.20);  // Pilar acceso Dorm 1
  addWall(level1Group, 4.84, 7.80, 4.12, 4.27);  // Parapeto/muro Norte cierre escalera
  // BV N1: puerta en muro Sur (z=4.00..4.12, x=11.05..11.80) hacia Pasillo
  addWall(level1Group, 11.80, 12.54, 4.00, 4.12); // Sur BV tramo E hacia Pasillo

  // Puertas con marco + tapajuntas + dintel (puertas abiertas 90 deg segun acotado)
  addDoorOpening(level1Group, "z", 12.42, 12.54, 4.18, 5.12, 12.48, 5.086, Math.PI / 2, Math.PI / 2, 2.08, true); // Ingreso principal cedro abierta 90 deg hacia Pasillo
  addDoorOpening(level1Group, "x", 2.85, 2.97, 3.44, 4.20, 3.474, 2.91, 0, Math.PI / 2); // Bano 1 en muro Sur abierta 90 deg Norte
  addDoorOpening(level1Group, "z", 4.87, 4.99, 3.20, 4.10, 4.87, 3.23, -Math.PI / 2, 0); // Acceso Dorm 1
  addDoorOpening(level1Group, "x", 4.00, 4.12, 11.05, 11.80, 11.084, 4.06, 0, 0); // BV N1 cerrada hacia Pasillo

  // Escalera lineal N1 -> N2 con zanca solida + closet bajo escalera + cerramiento
  addStairLinearSolid(level1Group, 4.84, 8.54, 4.27, 5.14, -1, 15, 15, FLOOR_H);
  addClosetLiso(level1Group, 3.44, 4.84, 4.27, 5.14, "-Z", 2, WALL_H);

  // Mobiliario N1 (fuera de cocina)
  addZocalo(level1Group, 0.15, 8.54, 0.12, 0.132, 0.07, mats.zocaloSPC);
  addDetailedBed(level1Group, 1.20, 2.25, 1.50, 1.95, -Math.PI / 2, "both"); // Cabecera al Oeste (pegada x=0.15)
  addClosetLiso(level1Group, 0.15, 1.95, 0.12, 0.72, "+Z", 3, WALL_H);
  addWallTilePanel(level1Group, 3.44, 4.87, 0.02, WALL_H - 0.04, 0.12, 0.135, mats.bathWallTile, 1.20, 1.20);
  addDetailedShower(level1Group, 4.16, 0.12, 1.05, 3.44, 0.58, "west");
  addDetailedToilet(level1Group, 4.48, 1.45, -Math.PI / 2);
  addDetailedVanity(level1Group, 4.48, 2.35, 0.72, -Math.PI / 2, false);

  addDetailedToilet(level1Group, 12.02, 2.60, -Math.PI / 2);
  addDetailedVanity(level1Group, 12.05, 3.45, 0.56, -Math.PI / 2, true);
  // Zocalo SPC continuo Sur del Pasillo de ingreso
  addZocalo(level1Group, 8.54, 12.42, 5.126, 5.14, 0.07, mats.zocaloSPC);
  // Zocalos continuos en Bano 1 y BV N1 a ambos lados del marco
  addZocalo(level1Group, 11.83, 12.42, 3.986, 4.00, 0.10, mats.zocaloGris); // Sur BV N1 tramo E
  addZocalo(level1Group, 11.02, 11.034, 2.14, 4.00, 0.10, mats.zocaloGris); // Oeste BV N1
  addZocalo(level1Group, 12.406, 12.42, 2.14, 4.00, 0.10, mats.zocaloGris); // Este BV N1
  addZocalo(level1Group, 11.02, 12.42, 2.14, 2.154, 0.10, mats.zocaloGris); // Norte BV N1
  addZocalo(level1Group, 3.44, 3.454, 1.05, 1.92, 0.10, mats.zocaloGris); // Oeste Bano 1 lado N marco
  addZocalo(level1Group, 3.44, 3.454, 2.78, 2.85, 0.10, mats.zocaloGris); // Oeste Bano 1 lado S marco
  addZocalo(level1Group, 3.44, 4.87, 2.836, 2.85, 0.10, mats.zocaloGris); // Sur Bano 1
  addZocalo(level1Group, 4.856, 4.87, 1.05, 2.85, 0.10, mats.zocaloGris); // Este Bano 1

  // Sala y Comedor sobre SPC cedro (holgura >= 0.90m de tránsito + TV en muro Oeste)
  addDetailedTVConsole(level1Group, 5.18, 1.95, 1.50, -Math.PI / 2);
  addDetailedSofa(level1Group, 6.40, 3.05, 1.75, 0.80, 0, mats.oakWood, mats.fabricCream);
  addDetailedCoffeeTable(level1Group, 6.40, 2.00, 0.44, 0.28, 0.35);
  addDetailedArmchair(level1Group, 6.40, 0.90, Math.PI, mats.fabricCream);
  addDetailedDiningTable(level1Group, 8.05, 3.10, 0.46, false);
  addDetailedDiningChair(level1Group, 8.05, 2.60, Math.PI);
  addDetailedDiningChair(level1Group, 8.05, 3.60, 0);
  addDetailedDiningChair(level1Group, 7.55, 3.10, -Math.PI / 2);
  addDetailedDiningChair(level1Group, 8.55, 3.10, Math.PI / 2);

  // COCINA B-501: en L Norte + Peninsula barra Oeste + Modulo Este FDV + Nicho Refri libre SE (esquina NE 100% cerrada a escuadra)
  // 1) Tramo Norte (+Z) con esquinero ciego macizo en x=10.17..10.77 e igual cota Y (sin escalón ni ranura)
  addLowerCabinetRow(level1Group, 8.54, 9.65, 0.12, 0.72, 0.015, 0.88, "+Z", 2);
  addLowerCabinetRow(level1Group, 9.65, 10.17, 0.12, 0.72, 0.015, 0.88, "+Z", 1, -1, 0.20);
  addBox(level1Group, 9.65, 10.17, 0.68, 0.88, 0.70, 0.72, mats.woodMelamine); // Frente puerta alineado sin escalón ni madera bajo poza
  addBox(level1Group, 10.17, 10.77, 0.015, 0.88, 0.12, 0.72, mats.woodMelamine);
  addBox(level1Group, 8.54, 9.65, 0.88, 0.92, 0.12, 0.72, mats.quartz);
  addBox(level1Group, 10.17, 10.77, 0.88, 0.92, 0.12, 0.72, mats.quartz);
  addBox(level1Group, 9.65, 10.17, 0.88, 0.92, 0.12, 0.24, mats.quartz);
  addBox(level1Group, 9.65, 10.17, 0.88, 0.92, 0.60, 0.72, mats.quartz);
  addLavaderoInox3D(level1Group, 9.90, 0.42, 0.92, 0, 0.48, 0.40, 0.17);
  addUpperCabinetRow(level1Group, 8.54, 10.77, 0.12, 0.46, 1.62, WALL_H - 0.035, "+Z", 4);
  addWallTilePanel(level1Group, 8.54, 10.77, 0.92, 1.62, 0.12, 0.135, mats.subwayTile, 0.81, 0.856);
  // 2) Peninsula barra desayunadora Oeste (-X) con muebles bajos madera + cuarzo continuo + 2 banquetas
  addLowerCabinetRow(level1Group, 8.54, 9.14, 0.72, 1.92, 0.015, 0.88, "-X", 2);
  addBox(level1Group, 8.42, 9.14, 0.88, 0.92, 0.72, 1.92, mats.quartz);
  addDetailedBarstool(level1Group, 8.20, 1.02, -Math.PI / 2);
  addDetailedBarstool(level1Group, 8.20, 1.60, -Math.PI / 2);
  // 3) Modulo Este (-X) a ras con esquina NE: muebles bajos desde z=0.72, altos desde z=0.46, subwayTile desde z=0.12
  addLowerCabinetRow(level1Group, 10.17, 10.77, 0.72, 1.85, 0.015, 0.88, "-X", 2);
  addLowerCabinetRow(level1Group, 10.17, 10.77, 2.45, 3.05, 0.015, 0.88, "-X", 1);
  addBox(level1Group, 10.17, 10.77, 0.88, 0.92, 0.72, 3.05, mats.quartz);
  addTrioFDV(level1Group, 10.47, 2.15, 10.77, 2.15, -Math.PI / 2);
  addUpperCabinetRow(level1Group, 10.43, 10.77, 0.46, 1.85, 1.62, WALL_H - 0.035, "-X", 2);
  addUpperCabinetRow(level1Group, 10.43, 10.77, 1.85, 2.45, 1.76, WALL_H - 0.035, "-X", 2);
  addUpperCabinetRow(level1Group, 10.43, 10.77, 2.45, 3.05, 1.62, WALL_H - 0.035, "-X", 1);
  addWallTilePanel(level1Group, 10.755, 10.77, 0.92, 1.62, 0.12, 3.05, mats.subwayTile, 0.81, 0.856);
  addRefriNegra3D(level1Group, 10.40, 3.55, -Math.PI / 2);
  addWallTilePanel(level1Group, 10.755, 10.77, 0.02, WALL_H - 0.04, 3.05, 4.12, mats.subwayTile, 0.81, 0.856);

  // === NIVEL 2 (AZOTEA · B-501 · 37.00 m2 libres) ===
  // Losa N2 con hueco abierto para escalera x=4.84..8.54, z=4.12..5.14
  addBox(level2Group, 0.00, 14.05, -0.14, 0.00, 0.00, 4.12, mats.slabEdge);
  addBox(level2Group, 0.00, 4.84, -0.14, 0.00, 4.12, 5.29, mats.slabEdge);
  addBox(level2Group, 8.54, 14.05, -0.14, 0.00, 4.12, 5.29, mats.slabEdge);
  // Pisos N2
  addFloorBox(level2Group, 0.15, 3.32, 0.00, 0.015, 1.62, 4.01, mats.greyTile, 2.40, 2.40); // Lavanderia
  addFloorBox(level2Group, 3.44, 4.87, 0.00, 0.015, 0.12, 2.85, mats.greyTile, 2.40, 2.40); // Bano Vis Azotea
  addFloorBox(level2Group, 4.99, 7.88, 0.00, 0.015, 0.12, 4.00, mats.greyTile, 2.40, 2.40); // Sala Estar
  addFloorBox(level2Group, 3.44, 4.84, 0.00, 0.015, 2.85, 5.14, mats.greyTile, 2.40, 2.40); // Desembarco escalera
  addFloorBox(level2Group, 7.88, 10.74, 0.00, 0.015, 0.72, 3.85, mats.greyTile, 2.40, 2.40); // Terraza
  // Areas verdes N2
  addFloorBox(level2Group, 0.15, 3.32, 0.00, 0.24, 0.12, 1.50, mats.grass, 2.60, 2.60);
  addFloorBox(level2Group, 7.88, 10.74, 0.00, 0.24, 0.12, 0.60, mats.grass, 2.60, 2.60);
  addFloorBox(level2Group, 10.74, 13.90, 0.00, 0.24, 1.50, 5.14, mats.grass, 2.60, 2.60);
  addFloorBox(level2Group, 8.66, 10.74, 0.00, 0.24, 3.97, 5.14, mats.grass, 2.60, 2.60);
  // Sardineles
  addWall(level2Group, 0.15, 3.32, 1.50, 1.62, 0.30);
  addWall(level2Group, 7.88, 10.74, 0.60, 0.72, 0.30);
  addWall(level2Group, 8.66, 10.74, 3.85, 3.97, 0.30);
  addWall(level2Group, 10.62, 10.74, 1.52, 3.85, 0.30); // Sardinel Este Terraza / Area Verde Este
  // Muros perimetrales N2 completos (incl. muro Sur Lavanderia)
  addWall(level2Group, 0.00, 0.15, 0.00, 4.16, WALL_H);
  addWall(level2Group, 0.00, 3.44, 4.01, 4.16, WALL_H); // Sur Lavanderia
  addWall(level2Group, 0.00, 3.32, 0.00, 0.12, 1.80);
  addWall(level2Group, 3.32, 8.00, 0.00, 0.12, WALL_H);
  addWall(level2Group, 3.32, 14.05, 5.14, 5.29, WALL_H);
  addWall(level2Group, 13.90, 14.05, 1.40, 5.29, WALL_H);
  addWall(level2Group, 10.74, 14.05, 1.40, 1.52, WALL_H);
  addWall(level2Group, 10.74, 12.10, 1.52, 2.15, WALL_H); // Ducto Area Verde Este
  // Tabiques internos N2 con vanos recortados (Lavanderia 1 sola puerta; Bano Vis puerta en Sur + ducha Norte)
  addWall(level2Group, 3.32, 3.44, 0.12, 3.10); // Lavanderia / Bano Vis 100% sólido (1 sola puerta Lavanderia z=3.10..4.01)
  addWall(level2Group, 4.87, 4.99, 0.12, 2.85, WALL_H); // Este Bano Vis
  addWall(level2Group, 4.20, 4.99, 2.85, 2.97, WALL_H); // Sur Bano Vis tramo Este (vano puerta x=3.44..4.20)
  addWall(level2Group, 4.87, 8.66, 4.00, 4.12, WALL_H); // Norte escalera / Sur Sala Estar hasta cierre escalera
  addWall(level2Group, 8.54, 8.66, 4.00, 5.29, WALL_H); // Muro Este caja de escalera
  addWall(level2Group, 7.88, 8.00, 0.00, 0.72, WALL_H); // Retorno Norte mampara Sala Estar
  addWall(level2Group, 7.88, 8.00, 3.85, 4.00, WALL_H); // Retorno Sur mampara Sala Estar
  addWall(level2Group, 10.74, 10.89, 0.00, 1.52, WALL_H); // Muro estructural Este Terraza
  addBox(level2Group, 7.88, 10.74, 0.02, 1.08, 0.02, 0.06, mats.glass); // Baranda cristal Norte Terraza
  addBox(level2Group, 7.88, 10.74, 1.07, 1.11, 0.00, 0.08, mats.chrome); // Pasamanos cromado Norte Terraza
  addWindowSegment(level2Group, 7.88, 8.00, 0.72, 3.85, 0.04, WALL_H, 3, true);
  addDoorOpening(level2Group, "z", 3.32, 3.44, 3.10, 4.01, 3.38, 3.134, -Math.PI / 2, 0); // Lavanderia (única puerta)
  addDoorOpening(level2Group, "x", 2.85, 2.97, 3.44, 4.20, 3.474, 2.91, 0, Math.PI / 2); // Bano Vis Azotea en muro Sur abierta 90 deg Norte
  // Baranda escalera N2 (recortada en x=7.88 para no invadir jardinera/terraza)
  addBox(level2Group, 4.84, 7.88, 0.02, 1.00, 4.12, 4.16, mats.glass);
  addBox(level2Group, 4.84, 7.88, 0.99, 1.03, 4.11, 4.17, mats.chrome);
  addBox(roofGroup, 3.32, 8.00, WALL_H, WALL_H + 0.08, 0.00, 4.12, mats.roofGlass);
  // Mobiliario N2
  addLavarropaAmazonas3D(level2Group, 0.55, 2.15, Math.PI / 2);
  addDetailedWasher(level2Group, 0.55, 2.95, Math.PI / 2);
  addWallTilePanel(level2Group, 3.44, 4.87, 0.02, WALL_H - 0.04, 0.12, 0.135, mats.bathWallTile, 1.20, 1.20);
  addDetailedShower(level2Group, 4.16, 0.12, 0.98, 3.44, 0.55, "west");
  addDetailedToilet(level2Group, 4.48, 1.45, -Math.PI / 2);
  addDetailedVanity(level2Group, 4.48, 2.30, 0.64, -Math.PI / 2, true);
  // Zocalos continuos en Bano Vis Azotea (B-501 N2)
  addZocalo(level2Group, 3.44, 4.87, 0.12, 0.134, 0.10, mats.zocaloGris); // Norte BV N2
  addZocalo(level2Group, 4.856, 4.87, 0.12, 2.85, 0.10, mats.zocaloGris); // Este BV N2
  addZocalo(level2Group, 4.20, 4.87, 2.836, 2.85, 0.10, mats.zocaloGris); // Sur BV N2 tramo E
  addZocalo(level2Group, 3.44, 3.454, 0.12, 2.85, 0.10, mats.zocaloGris); // Oeste BV N2 continuo
  addDetailedTVConsole(level2Group, 5.18, 1.95, 1.50, -Math.PI / 2);
  addDetailedSofa(level2Group, 6.45, 2.95, 1.85, 0.82, 0, mats.oakWood, mats.fabricCream);
  addDetailedCoffeeTable(level2Group, 6.45, 2.05, 0.44, 0.28, 0.35);
  addDetailedArmchair(level2Group, 6.45, 1.05, Math.PI, mats.fabricCream);
  addDetailedSofa(level2Group, 9.90, 2.40, 1.85, 0.82, Math.PI / 2, mats.fabricCream, mats.fabricWarm);
  addDetailedKamadoBBQ(level2Group, 8.45, 1.25);
  addGardenShrub(level2Group, 1.60, 0.80, 1.05, 0.24);
  addGardenShrub(level2Group, 12.20, 3.30, 1.20, 0.24);
  addGardenShrub(level2Group, 9.30, 4.55, 0.75, 0.24);


  // Guías verticales cian cuando se eleva N2 (exploded)
  const guideMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 });
  for (const [gx, gz] of [[0.08, 1.35], [15.30, 1.35], [0.08, 7.10], [15.30, 7.10]]) {
    const geom = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(px(gx), 0.1, pz(gz)),
      new THREE.Vector3(px(gx), 6.2, pz(gz)),
    ]);
    guideLinesGroup.add(new THREE.Line(geom, guideMat));
  }

  root.add(level1Group);
  root.add(level2Group);
  root.add(guideLinesGroup);

  let mode = "stacked";
  let targetY = FLOOR_H;
  let n2VisibleTarget = true;
  let labelsEnabled = true;

  // Animación única 2D -> 3D al detectar la hoja por primera vez (levanta muros desde el piso)
  let riseActive = false;
  let riseElapsed = 0;
  const RISE_DURATION = 1.45; // segundos

  function easeOutCubic(t) {
    const c = Math.max(0, Math.min(1, t));
    return 1 - Math.pow(1 - c, 3);
  }

  function playRiseAnimation() {
    riseActive = true;
    riseElapsed = 0;
    level1Group.scale.y = 0.015;
    level2Group.scale.y = 0.015;
    if (n2VisibleTarget) {
      level2Group.visible = false;
      level2Group.position.y = FLOOR_H * 0.72;
    }
  }

  // Rótulos OCULTOS en Apilado (stacked), visibles solo en N1, N2 o Elevar N2
  function syncLabelsVisibility() {
    const show = labelsEnabled && mode !== "stacked" && !riseActive;
    labelsGroupN1.visible = show;
    labelsGroupN2.visible = show;
  }

  function setMode(nextMode) {
    mode = nextMode;
    riseActive = false;
    level1Group.scale.y = 1.0;
    level2Group.scale.y = 1.0;
    if (nextMode === "stacked" || nextMode === "full") {
      level1Group.visible = true;
      level2Group.visible = true;
      n2VisibleTarget = true;
      targetY = FLOOR_H;
      guideLinesGroup.visible = false;
    } else if (nextMode === "exploded") {
      level1Group.visible = true;
      level2Group.visible = true;
      n2VisibleTarget = true;
      targetY = 6.20;
      guideLinesGroup.visible = true;
    } else if (nextMode === "n1") {
      level1Group.visible = true;
      level2Group.visible = false;
      n2VisibleTarget = false;
      guideLinesGroup.visible = false;
    } else if (nextMode === "n2") {
      level1Group.visible = false;
      level2Group.visible = true;
      n2VisibleTarget = true;
      targetY = 0.0;
      guideLinesGroup.visible = false;
    }
    syncLabelsVisibility();
  }

  function updateAnimation(dt = 0.016) {
    if (riseActive) {
      riseElapsed += dt;
      const p1 = easeOutCubic(riseElapsed / 0.68);
      level1Group.scale.y = 0.015 + 0.985 * p1;

      if (n2VisibleTarget) {
        if (riseElapsed >= 0.48) {
          level2Group.visible = true;
          const p2 = easeOutCubic((riseElapsed - 0.48) / 0.85);
          level2Group.scale.y = 0.015 + 0.985 * p2;
          level2Group.position.y = FLOOR_H * 0.72 + (targetY - FLOOR_H * 0.72) * p2;
        }
      }

      if (riseElapsed >= RISE_DURATION) {
        riseActive = false;
        level1Group.scale.y = 1.0;
        level2Group.scale.y = 1.0;
        if (n2VisibleTarget) {
          level2Group.visible = true;
          level2Group.position.y = targetY;
        }
        syncLabelsVisibility();
      }
      return;
    }
    if (!n2VisibleTarget) return;
    const alpha = Math.min(1, dt * 8.0);
    level2Group.position.y += (targetY - level2Group.position.y) * alpha;
  }

  function setLabelsVisible(visible) {
    labelsEnabled = Boolean(visible);
    syncLabelsVisibility();
  }

  function setRoofVisible(visible) {
    roofGroup.visible = Boolean(visible);
  }

  syncLabelsVisibility();

  return {
    root,
    level1Group,
    level2Group,
    roofGroup,
    labelsGroupN1,
    labelsGroupN2,
    guideLinesGroup,
    setMode,
    getMode: () => mode,
    playRiseAnimation,
    updateAnimation,
    setLabelsVisible,
    setRoofVisible,
    dims: {
      width: 14.05,
      mainWidth: 12.54,
      lengthN1: 5.29,
      lengthN2: 5.29,
      floorHeight: FLOOR_H,
      centerX: CX,
      centerZ: CZ,
    },
  };
}
