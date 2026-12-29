import { createProFurniture } from './ar-furniture-pro.js?v=2';

/** Dpto. B-101 (92.12 m2, 1 Dorm + Terraza 9.67x2.45) */

const CX = 6.3;
const CZ = 2.585;
const WALL_H = 2.49;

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

  // Muro verde perimetral Piso 1 estilo B-104 (follaje oliva-esmeralda orgánico sin rayas)
  const hedgeSpec = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#24401b";
    ctx.fillRect(0, 0, w, h);
    const rnd = (n) => { const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
    for (let i = 0; i < 1200; i++) {
      const x = rnd(i * 3 + 1) * w;
      const y = rnd(i * 3 + 2) * h;
      const r = 3.5 + rnd(i * 3 + 3) * 6.5;
      const shade = i % 4;
      ctx.fillStyle = shade === 0 ? "#2d5322" : shade === 1 ? "#3c6c2c" : shade === 2 ? "#1e3616" : "#4a7d34";
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.68, rnd(i * 5) * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 6, 1);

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
    rugMap: toTex(rugSpec),
    subwayMap: loadPhotoTex('./tex-enchape-ladrillo-107x27.webp?v=1'),
    bathWallMap: loadPhotoTex('./tex-enchape-bano-30x60.webp?v=1'),
    woodMelMap: loadPhotoTex('./tex-melamina-madera-18mm.webp?v=1'),
    hedgeMap: toTex(hedgeSpec),
  };
}

function makeMaterials(THREE, texs) {
  return {
    wallBody: new THREE.MeshStandardMaterial({ color: 0xf1eee9, roughness: 0.85, metalness: 0.02 }),
    wallCap: new THREE.MeshStandardMaterial({ color: 0x5c5a56, roughness: 0.75, metalness: 0.05 }),
    slabEdge: new THREE.MeshStandardMaterial({ color: 0xd9d4cc, roughness: 0.88, metalness: 0.02 }),
    woodFloor: new THREE.MeshStandardMaterial({ map: texs.woodMap, bumpMap: texs.woodMap, bumpScale: 0.012, roughness: 0.56, metalness: 0.04 }),
    greyTile: new THREE.MeshStandardMaterial({ map: texs.greyTileMap, roughness: 0.48, metalness: 0.05 }),
    ivoryTile: new THREE.MeshStandardMaterial({ map: texs.ivoryTileMap, roughness: 0.44, metalness: 0.04 }),
    oakWood: new THREE.MeshStandardMaterial({ color: 0xb78452, roughness: 0.52, metalness: 0.04 }),
    walnutWood: new THREE.MeshStandardMaterial({ color: 0x6b4c33, roughness: 0.48, metalness: 0.05 }),
    darkWood: new THREE.MeshStandardMaterial({ color: 0x453528, roughness: 0.56, metalness: 0.05 }),
    closetWhite: new THREE.MeshStandardMaterial({ color: 0xf5f3ef, roughness: 0.42, metalness: 0.03 }),
    cabinetWhiteDoor: new THREE.MeshStandardMaterial({ color: 0xf9f8f5, roughness: 0.36, metalness: 0.04 }),
    cabinetGap: new THREE.MeshStandardMaterial({ color: 0x3b3f46, roughness: 0.72, metalness: 0.10 }),
    woodMelamine: new THREE.MeshStandardMaterial({ map: texs.woodMelMap, roughness: 0.48, metalness: 0.04 }),
    subwayTile: new THREE.MeshStandardMaterial({ map: texs.subwayMap, roughness: 0.22, metalness: 0.06 }),
    bathWallTile: new THREE.MeshStandardMaterial({ map: texs.bathWallMap, roughness: 0.20, metalness: 0.06 }),
    hedgeWall: new THREE.MeshStandardMaterial({ map: texs.hedgeMap, roughness: 0.86, metalness: 0.0 }),
    cedarWood: new THREE.MeshStandardMaterial({ color: 0x7b4226, roughness: 0.44, metalness: 0.05 }),
    glossWhiteDoor: new THREE.MeshStandardMaterial({ color: 0xfefefd, roughness: 0.14, metalness: 0.08 }),
    zocaloSPC: new THREE.MeshStandardMaterial({ color: 0xa67648, roughness: 0.48, metalness: 0.04 }),
    zocaloGris: new THREE.MeshStandardMaterial({ color: 0x8e969e, roughness: 0.44, metalness: 0.06 }),
    zocaloMarfil: new THREE.MeshStandardMaterial({ color: 0xd6cfc0, roughness: 0.44, metalness: 0.05 }),
    castIron: new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.78, metalness: 0.35 }),
    burnerAlum: new THREE.MeshStandardMaterial({ color: 0xc2c8d0, roughness: 0.30, metalness: 0.45 }),
    porcelain: new THREE.MeshStandardMaterial({ color: 0xfcfcfa, roughness: 0.16, metalness: 0.06 }),
    porcelainInner: new THREE.MeshStandardMaterial({ color: 0xe6eaee, roughness: 0.22, metalness: 0.06 }),
    quartz: new THREE.MeshStandardMaterial({ color: 0xfaf8f5, roughness: 0.22, metalness: 0.08 }),
    darkFrame: new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.38, metalness: 0.42 }),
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
      color: 0xc2e0f0, transparent: true, opacity: 0.26, roughness: 0.05, metalness: 0.12, side: THREE.DoubleSide,
    }),
    novaSeam: new THREE.MeshStandardMaterial({
      color: 0xf0f6fa, transparent: true, opacity: 0.52, roughness: 0.1, metalness: 0.22,
    }),
    novaRail: new THREE.MeshStandardMaterial({ color: 0x2f2722, roughness: 0.34, metalness: 0.45 }),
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
    roofGlass: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.38, roughness: 0.5, metalness: 0.05 }),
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

export function createB101FlatModel(THREE) {
  const texs = buildTextures(THREE);
  const mats = makeMaterials(THREE, texs);

  const root = new THREE.Group();
  root.name = "D101_Flat_Root";

  const level1Group = new THREE.Group();
  level1Group.name = "Planta_D101";

  const wallsGroup = new THREE.Group();
  wallsGroup.name = "Muros_D101";
  level1Group.add(wallsGroup);

  const furnitureGroup = new THREE.Group();
  furnitureGroup.name = "Mobiliario_D101";
  level1Group.add(furnitureGroup);

  const roofGroup = new THREE.Group();
  roofGroup.name = "Techo_D101";
  roofGroup.visible = false;
  level1Group.add(roofGroup);

  const labelsGroup = new THREE.Group();
  labelsGroup.name = "Cotas_D101";
  level1Group.add(labelsGroup);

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

  function addWindowSegment(parent, x0, x1, z0, z1, sillH, topH = WALL_H, panes = 3, isMampara = false) {
    if (sillH > 0.02) addWall(parent, x0, x1, z0, z1, sillH, 0);
    const cz = (z0 + z1) * 0.5;
    const isFullHeight = sillH <= 0.15 && (topH - sillH) > 1.80;
    const railY0 = 0.93, railY1 = 1.02;

    addBox(parent, x0, x1, sillH, sillH + 0.032, cz - 0.026, cz + 0.026, (mats.novaAlum || mats.novaRail));
    addBox(parent, x0, x1, topH - 0.04, topH, cz - 0.026, cz + 0.026, (mats.novaAlum || mats.novaRail));
    addBox(parent, x0, x0 + 0.022, sillH, topH, cz - 0.026, cz + 0.026, (mats.novaAlum || mats.novaRail));
    addBox(parent, x1 - 0.022, x1, sillH, topH, cz - 0.026, cz + 0.026, (mats.novaAlum || mats.novaRail));

    if (isFullHeight && !isMampara) {
      addBox(parent, x0, x1, railY0, railY1, cz - 0.038, cz + 0.038, (mats.novaAlum || mats.novaRail));
      addBox(parent, x0 + 0.022, x1 - 0.022, sillH + 0.032, railY0, cz - 0.008, cz + 0.008, mats.glass);
      for (let i = 0; i < panes; i++) {
        const xa = x0 + 0.022 + ((x1 - x0 - 0.044) * i) / panes;
        const xb = x0 + 0.022 + ((x1 - x0 - 0.044) * (i + 1)) / panes;
        const off = (i % 2 === 0) ? -0.009 : 0.009;
        addBox(parent, xa, xb, railY1, topH - 0.04, cz + off - 0.005, cz + off + 0.005, mats.glass);
      }
      for (let i = 1; i < panes; i++) {
        const mx = x0 + ((x1 - x0) * i) / panes;
        addBox(parent, mx - 0.004, mx + 0.004, sillH + 0.032, railY0, cz - 0.012, cz + 0.012, mats.novaSeam);
        addBox(parent, mx - 0.004, mx + 0.004, railY1, topH - 0.04, cz - 0.015, cz + 0.015, mats.novaSeam);
      }
    } else {
      for (let i = 0; i < panes; i++) {
        const xa = x0 + 0.022 + ((x1 - x0 - 0.044) * i) / panes;
        const xb = x0 + 0.022 + ((x1 - x0 - 0.044) * (i + 1)) / panes;
        const off = (i % 2 === 0) ? -0.008 : 0.008;
        addBox(parent, xa, xb, sillH + 0.032, topH - 0.04, cz + off - 0.005, cz + off + 0.005, mats.glass);
      }
      for (let i = 1; i < panes; i++) {
        const mx = x0 + ((x1 - x0) * i) / panes;
        addBox(parent, mx - 0.004, mx + 0.004, sillH + 0.032, topH - 0.04, cz - 0.014, cz + 0.014, mats.novaSeam);
      }
        if (isMampara && panes >= 2) {
          const hMat = mats.chrome || (mats.novaAlum || mats.novaRail);
          for (let i = 1; i < panes; i++) {
            const mx = x0 + ((x1 - x0) * i) / panes;
            addBox(parent, mx + 0.047, mx + 0.063, 0.96, 1.26, cz - 0.022, cz + 0.022, hMat);
          }
        }
    }
  }

  function addCelosia(parent, x0, x1, z0, z1, y0 = 0.04, y1 = WALL_H) {
    const cz = (z0 + z1) * 0.5;
    addBox(parent, x0, x0 + 0.04, y0, y1, z0, z1, mats.darkFrame);
    addBox(parent, x1 - 0.04, x1, y0, y1, z0, z1, mats.darkFrame);
    addBox(parent, x0, x1, y0, y0 + 0.04, z0, z1, mats.darkFrame);
    addBox(parent, x0, x1, y1 - 0.04, y1, z0, z1, mats.darkFrame);
    const slats = 18;
    for (let i = 1; i < slats; i++) {
      const sy = y0 + ((y1 - y0) * i) / slats;
      addBox(parent, x0 + 0.04, x1 - 0.04, sy - 0.018, sy + 0.018, cz - 0.035, cz + 0.035, mats.darkFrame);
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

  // Estandar DECAL: marco +0.015m y herrajes segun Memoria Acabados MIAMI (trimProtrude = 0.015)
  function addDoor(parent, hx, hz, width, angleRad, height = 2.08, isMain = false) {
    const pivot = new THREE.Group();
    pivot.position.set(px(hx), 0, pz(hz));
    pivot.rotation.y = angleRad;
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
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.028, 16, 12), mats.chrome);
        knob.position.set(width - 0.085, 0.95, sz * 0.052);
        pivot.add(knob);
      }
    }
    parent.add(pivot);
  }

  // Mobiliario orgánico y texturas PBR importadas de ./ar-furniture-pro.js

  function addDetailedVanity(parent, cx, cz, width, rotY = 0, isGuestBowl = false) {
    const g = placeGroup(parent, cx, 0.016, cz, rotY);
    addPart(g, new THREE.BoxGeometry(width, 0.54, 0.44), mats.oakWood, 0, 0.47, 0);
    addPart(g, new THREE.BoxGeometry(width + 0.02, 0.04, 0.46), mats.quartz, 0, 0.76, 0);
    if (isGuestBowl) {
      const outer = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.145, 0.12, 22, 1, true), mats.porcelain);
      outer.scale.set(1.08, 1, 0.96); outer.position.set(0, 0.84, 0.02); g.add(outer);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.014, 10, 24), mats.porcelain);
      rim.rotation.x = Math.PI / 2; rim.scale.set(1.08, 0.96, 1); rim.position.set(0, 0.896, 0.02); g.add(rim);
      const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.125, 0.09, 20), mats.porcelainInner);
      inner.scale.set(1.06, 1, 0.94); inner.position.set(0, 0.832, 0.02); g.add(inner);
      addPart(g, new THREE.CylinderGeometry(0.024, 0.024, 0.006, 14), mats.chrome, 0, 0.878, 0.02);
      addPart(g, new THREE.CylinderGeometry(0.022, 0.024, 0.01, 14), mats.chrome, 0, 0.785, -0.155);
      addPart(g, new THREE.CylinderGeometry(0.015, 0.017, 0.21, 14), mats.chrome, 0, 0.89, -0.155);
      const spoutCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.98, -0.155), new THREE.Vector3(0, 1.02, -0.11),
        new THREE.Vector3(0, 1.00, -0.05), new THREE.Vector3(0, 0.97, -0.03),
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 14, 0.010, 10, false), mats.chrome));
      addPart(g, new THREE.BoxGeometry(0.012, 0.012, 0.065), mats.chrome, 0, 1.005, -0.13, -0.22, 0, 0);
    } else {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.016, 10, 24), mats.porcelain);
      rim.rotation.x = Math.PI / 2; rim.scale.set(1.22, 0.88, 1); rim.position.set(0, 0.786, 0.025); g.add(rim);
      const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.125, 0.022, 22), mats.porcelainInner);
      inner.scale.set(1.20, 1, 0.86); inner.position.set(0, 0.775, 0.025); g.add(inner);
      addPart(g, new THREE.CylinderGeometry(0.024, 0.024, 0.008, 14), mats.chrome, 0, 0.787, 0.025);
      addPart(g, new THREE.CylinderGeometry(0.022, 0.024, 0.01, 14), mats.chrome, 0, 0.785, -0.155);
      addPart(g, new THREE.CylinderGeometry(0.015, 0.017, 0.13, 14), mats.chrome, 0, 0.85, -0.155);
      const spoutCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.90, -0.155), new THREE.Vector3(0, 0.93, -0.105), new THREE.Vector3(0, 0.905, -0.045),
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 14, 0.010, 10, false), mats.chrome));
      addPart(g, new THREE.BoxGeometry(0.012, 0.012, 0.065), mats.chrome, 0, 0.925, -0.13, -0.22, 0, 0);
    }
    addPart(g, new THREE.BoxGeometry(width * 0.836, 0.736, 0.014), mats.inoxSatin, 0, 1.48, -0.214);
    addPart(g, new THREE.BoxGeometry(width * 0.82, 0.72, 0.022), mats.mirrorGlass, 0, 1.48, -0.206);
    return g;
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

  function addLavaderoInox3D(parent, cx, cz, yTop, rotY = 0, wL = 0.48, wD = 0.40, depth = 0.17) {
    const g = placeGroup(parent, cx, yTop, cz, rotY);
    const rimW = 0.022, inW = wL - rimW * 2, inD = wD - rimW * 2, t = 0.008;
    addPart(g, new THREE.BoxGeometry(wL, 0.008, rimW), mats.inoxSatin, 0, 0.004, -(inD + rimW) * 0.5);
    addPart(g, new THREE.BoxGeometry(wL, 0.008, rimW), mats.inoxSatin, 0, 0.004,  (inD + rimW) * 0.5);
    addPart(g, new THREE.BoxGeometry(rimW, 0.008, inD), mats.inoxSatin, -(inW + rimW) * 0.5, 0.004, 0);
    addPart(g, new THREE.BoxGeometry(rimW, 0.008, inD), mats.inoxSatin,  (inW + rimW) * 0.5, 0.004, 0);
    addPart(g, new THREE.BoxGeometry(inW + t * 2, depth, t), mats.inoxSinkInner, 0, -depth * 0.5 + 0.002, -inD * 0.5);
    addPart(g, new THREE.BoxGeometry(inW + t * 2, depth, t), mats.inoxSinkInner, 0, -depth * 0.5 + 0.002,  inD * 0.5);
    addPart(g, new THREE.BoxGeometry(t, depth, inD), mats.inoxSinkInner, -inW * 0.5, -depth * 0.5 + 0.002, 0);
    addPart(g, new THREE.BoxGeometry(t, depth, inD), mats.inoxSinkInner,  inW * 0.5, -depth * 0.5 + 0.002, 0);
    addPart(g, new THREE.BoxGeometry(inW, 0.008, inD), mats.inoxSinkInner, 0, -depth + 0.004, 0);
    const diagLen = Math.hypot(inW * 0.82, inD * 0.82), diagAng = Math.atan2(inD, inW);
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
      new THREE.Vector3(0, 0.100, fz), new THREE.Vector3(0, 0.265, fz),
      new THREE.Vector3(0, 0.345, fz + 0.065), new THREE.Vector3(0, 0.340, fz + 0.150),
      new THREE.Vector3(0, 0.275, fz + 0.195), new THREE.Vector3(0, 0.235, fz + 0.198),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 24, 0.0105, 12, false), mats.chrome));
    addPart(g, new THREE.CylinderGeometry(0.0135, 0.0125, 0.020, 14), mats.chrome, 0, 0.228, fz + 0.198);
    return g;
  }

  function addLavarropaAmazonas3D(parent, cx, cz, rotY = 0) {
    const g = placeGroup(parent, cx, 0.015, cz, rotY);
    const W = 0.56, D = 0.54, yBase = 0.56, yRim = 0.85, wallT = 0.042;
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
    slope.position.set(0, 0.725, 0.12); slope.rotation.x = -0.68; g.add(slope);
    for (let r = 0; r < 6; r++) {
      const t = (r + 0.5) / 6;
      addPart(g, new THREE.BoxGeometry(inW - 0.035, 0.011, 0.015), mats.porcelain, 0, 0.655 + t * 0.145, 0.035 + t * 0.175, -0.68, 0, 0);
    }
    const fz = -D * 0.5 + 0.068;
    addPart(g, new THREE.CylinderGeometry(0.024, 0.026, 0.010, 14), mats.chrome, 0, yRim + 0.005, fz);
    addPart(g, new THREE.CylinderGeometry(0.017, 0.019, 0.085, 14), mats.chrome, 0, yRim + 0.048, fz);
    addPart(g, new THREE.CylinderGeometry(0.011, 0.011, 0.026, 10), mats.chrome, 0.020, yRim + 0.062, fz, 0, 0, Math.PI / 2);
    addPart(g, new THREE.BoxGeometry(0.010, 0.010, 0.062), mats.chrome, 0.032, yRim + 0.062, fz + 0.024);
    const lCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, yRim + 0.080, fz), new THREE.Vector3(0, yRim + 0.190, fz),
      new THREE.Vector3(0, yRim + 0.245, fz + 0.055), new THREE.Vector3(0, yRim + 0.235, fz + 0.130),
      new THREE.Vector3(0, yRim + 0.185, fz + 0.155),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(lCurve, 20, 0.0095, 10, false), mats.chrome));
    addPart(g, new THREE.CylinderGeometry(0.012, 0.011, 0.018, 12), mats.chrome, 0, yRim + 0.178, fz + 0.155);
    return g;
  }

  function addRefriNegra3D(parent, cx, cz, rotY = 0, W = 0.72, H = 1.80, D = 0.64) {
    const g = placeGroup(parent, cx, 0.015, cz, rotY);
    const bodyD = D - 0.055, doorT = 0.048, fz = D * 0.5 - doorT * 0.5;
    addPart(g, new THREE.BoxGeometry(W, H, bodyD), mats.blackFridge, 0, H * 0.5, -0.027);
    addPart(g, new THREE.BoxGeometry(W - 0.01, H - 0.02, 0.012), mats.blackGlass, 0, H * 0.5, fz - doorT * 0.5 - 0.002);
    const upH = H - 0.63, doorW = (W - 0.016) * 0.5;
    addPart(g, new THREE.BoxGeometry(doorW, upH, doorT), mats.blackFridge, -(doorW * 0.5 + 0.008), 0.63 + upH * 0.5, fz);
    addPart(g, new THREE.BoxGeometry(doorW, upH, doorT), mats.blackFridge,  (doorW * 0.5 + 0.008), 0.63 + upH * 0.5, fz);
    addPart(g, new THREE.BoxGeometry(W, 0.57, doorT), mats.blackFridge, 0, 0.325, fz);
    const hZ = D * 0.5 + 0.022;
    for (const sx of [-0.045, 0.045]) {
      addPart(g, new THREE.CylinderGeometry(0.009, 0.009, 0.54, 10), mats.blackFridgeHandle, sx, 1.14, hZ);
      addPart(g, new THREE.BoxGeometry(0.014, 0.016, 0.026), mats.blackFridgeHandle, sx, 1.38, D * 0.5 + 0.010);
      addPart(g, new THREE.BoxGeometry(0.014, 0.016, 0.026), mats.blackFridgeHandle, sx, 0.90, D * 0.5 + 0.010);
    }
    addPart(g, new THREE.CylinderGeometry(0.009, 0.009, W * 0.68, 10), mats.blackFridgeHandle, 0, 0.535, hZ, 0, 0, Math.PI / 2);
    addPart(g, new THREE.BoxGeometry(0.15, 0.25, 0.012), mats.blackGlass, -W * 0.25, 1.18, D * 0.5 + 0.002);
    addPart(g, new THREE.BoxGeometry(0.08, 0.014, 0.014), mats.chrome, -W * 0.25, 1.28, D * 0.5 + 0.004);
    return g;
  }

  
  function addHornoNeo20FDV(parent, cx, cz, rotY = 0) {
    // Horno a Gas Empotrado FDV Neo 2.0 GN (SAP 50533): 0.595 x 0.595 m + rejilla inferior h=0.10 m
    const g = placeGroup(parent, cx, 0.02, cz, rotY);
    addPart(g, new THREE.BoxGeometry(0.60, 0.86, 0.58), mats.blackFridge, 0, 0.43, 0);
    // Rejilla ventilacion inferior h=0.10 m
    addPart(g, new THREE.BoxGeometry(0.56, 0.10, 0.014), mats.darkFrame, 0, 0.08, 0.292);
    // Franjas inox superior e inferior
    addPart(g, new THREE.BoxGeometry(0.595, 0.045, 0.018), mats.inoxSatin, 0, 0.82, 0.294);
    addPart(g, new THREE.BoxGeometry(0.595, 0.040, 0.018), mats.inoxSatin, 0, 0.18, 0.294);
    // Panel central negro con 3 perillas
    addPart(g, new THREE.BoxGeometry(0.595, 0.095, 0.018), mats.blackGlass, 0, 0.74, 0.294);
    for (const kx of [-0.14, 0.0, 0.14]) {
      addPart(g, new THREE.CylinderGeometry(0.018, 0.018, 0.022, 14), mats.chrome, kx, 0.74, 0.305, Math.PI / 2, 0, 0);
    }
    // Puerta cristal negro + tirador horizontal inox
    addPart(g, new THREE.BoxGeometry(0.595, 0.46, 0.018), mats.blackGlass, 0, 0.44, 0.294);
    addPart(g, new THREE.CylinderGeometry(0.010, 0.010, 0.48, 12), mats.inoxSatin, 0, 0.62, 0.322, 0, 0, Math.PI / 2);
    return g;
  }
  function addTrioFDV(parent, cx, cz, wallX, wallZ, rotY = 0) {
    addHornoNeo20FDV(parent, cx, cz, rotY);
    addEncimeraGasFDV60(parent, cx, cz, 0.92, rotY);
    addCampanaFDVClass60(parent, wallX, wallZ, 1.62, rotY);
  }

  function addCampanaFDVClass60(parent, wallX, wallZ, yBottom, rotY = 0) {
    const g = placeGroup(parent, wallX, yBottom, wallZ, rotY);
    const shape = new THREE.Shape();
    shape.moveTo(0, 0); shape.lineTo(0.49, 0); shape.lineTo(0.49, 0.04); shape.lineTo(0.34, 0.14); shape.lineTo(0, 0.14); shape.closePath();
    const extrudeGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.60, bevelEnabled: false });
    extrudeGeo.rotateY(-Math.PI / 2);
    extrudeGeo.translate(0.30, 0, 0);
    g.add(new THREE.Mesh(extrudeGeo, mats.inoxSatin));
    addPart(g, new THREE.BoxGeometry(0.18, 0.008, 0.035), mats.darkFrame, 0, 0.108, 0.39, 0.59, 0, 0);
    for (let i = 0; i < 5; i++) addPart(g, new THREE.BoxGeometry(0.014, 0.012, 0.008), mats.darkFrame, -0.06 + i * 0.024, 0.022, 0.494);
    addPart(g, new THREE.BoxGeometry(0.05, 0.010, 0.006), mats.darkFrame, 0.18, 0.022, 0.493);
    addPart(g, new THREE.BoxGeometry(0.52, 0.006, 0.32), mats.darkFrame, 0, -0.002, 0.27);
    addPart(g, new THREE.CylinderGeometry(0.022, 0.022, 0.006, 12), mats.warmLed, -0.17, -0.002, 0.07);
    addPart(g, new THREE.CylinderGeometry(0.022, 0.022, 0.006, 12), mats.warmLed,  0.17, -0.002, 0.07);
    return g;
  }

  function addUpperCabinetRow(parent, x0, x1, z0, z1, y0, y1, faceDir, numDoors) {
    const gap = 0.008, doorT = 0.020;
    const isXFace = (faceDir === "+X" || faceDir === "-X");
    const span = isXFace ? (z1 - z0) : (x1 - x0);
    const doors = numDoors || Math.max(1, Math.round(span / 0.40));
    const step = span / doors;
    if (faceDir === "+X") {
      addBox(parent, x0, x1 - doorT - 0.006, y0, y1, z0, z1, mats.closetWhite);
      addBox(parent, x1 - doorT - 0.005, x1 - doorT - 0.001, y0 + 0.005, y1 - 0.005, z0 + 0.005, z1 - 0.005, mats.cabinetGap);
      for (let i = 0; i < doors; i++) {
        addBox(parent, x1 - doorT, x1, y0 + 0.004, y1 - 0.004, z0 + i * step + gap * 0.5, z0 + (i + 1) * step - gap * 0.5, mats.cabinetWhiteDoor);
      }
    } else if (faceDir === "-X") {
      addBox(parent, x0 + doorT + 0.006, x1, y0, y1, z0, z1, mats.closetWhite);
      addBox(parent, x0 + doorT + 0.001, x0 + doorT + 0.005, y0 + 0.005, y1 - 0.005, z0 + 0.005, z1 - 0.005, mats.cabinetGap);
      for (let i = 0; i < doors; i++) {
        addBox(parent, x0, x0 + doorT, y0 + 0.004, y1 - 0.004, z0 + i * step + gap * 0.5, z0 + (i + 1) * step - gap * 0.5, mats.cabinetWhiteDoor);
      }
    } else if (faceDir === "+Z") {
      addBox(parent, x0, x1, y0, y1, z0, z1 - doorT - 0.006, mats.closetWhite);
      addBox(parent, x0 + 0.005, x1 - 0.005, y0 + 0.005, y1 - 0.005, z1 - doorT - 0.005, z1 - doorT - 0.001, mats.cabinetGap);
      for (let i = 0; i < doors; i++) {
        addBox(parent, x0 + i * step + gap * 0.5, x0 + (i + 1) * step - gap * 0.5, y0 + 0.004, y1 - 0.004, z1 - doorT, z1, mats.cabinetWhiteDoor);
      }
    } else if (faceDir === "-Z") {
      addBox(parent, x0, x1, y0, y1, z0 + doorT + 0.006, z1, mats.closetWhite);
      addBox(parent, x0 + 0.005, x1 - 0.005, y0 + 0.005, y1 - 0.005, z0 + doorT + 0.001, z0 + doorT + 0.005, mats.cabinetGap);
      for (let i = 0; i < doors; i++) {
        addBox(parent, x0 + i * step + gap * 0.5, x0 + (i + 1) * step - gap * 0.5, y0 + 0.004, y1 - 0.004, z0, z0 + doorT, mats.cabinetWhiteDoor);
      }
    }
  }

  function addLowerCabinetRow(parent, x0, x1, z0, z1, yBottom, yTop, faceDir, numDoors, drawerIdx = -1, topDrop = 0) {
    const gap = 0.008, doorT = 0.020, toeH = 0.095, golaH = 0.028;
    const doorY0 = yBottom + toeH, doorY1 = yTop - golaH, bodyY1 = yTop - topDrop;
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
        const za = z0 + i * step + gap * 0.5, zb = z0 + (i + 1) * step - gap * 0.5;
        if (i === drawerIdx) {
          const h3 = (doorY1 - doorY0) / 3;
          for (let d = 0; d < 3; d++) addBox(parent, x1 - doorT, x1, doorY0 + d * h3 + gap * 0.5, doorY0 + (d + 1) * h3 - gap * 0.5, za, zb, mats.woodMelamine);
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
      }
      addBox(parent, x0 + doorT + 0.001, x0 + doorT + 0.005, doorY0 + 0.005, doorY1, z0 + 0.005, z1 - 0.005, mats.cabinetGap);
      addBox(parent, x0 + 0.004, x0 + doorT + 0.015, doorY1, yTop, z0, z1, mats.darkFrame);
      for (let i = 0; i < doors; i++) {
        const za = z0 + i * step + gap * 0.5, zb = z0 + (i + 1) * step - gap * 0.5;
        if (i === drawerIdx) {
          const h3 = (doorY1 - doorY0) / 3;
          for (let d = 0; d < 3; d++) addBox(parent, x0, x0 + doorT, doorY0 + d * h3 + gap * 0.5, doorY0 + (d + 1) * h3 - gap * 0.5, za, zb, mats.woodMelamine);
        } else {
          addBox(parent, x0, x0 + doorT, doorY0 + 0.004, doorY1 - 0.004, za, zb, mats.woodMelamine);
        }
      }
    }
  }

  function addNichoMicroondas3D(parent, x0, x1, z0, z1, y0, yTop, faceDir) {
    const nichoH = 0.40, yMid = y0 + nichoH, t = 0.020;
    const isXFace = (faceDir === "+X" || faceDir === "-X");
    addBox(parent, x0, x1, y0, y0 + t, z0, z1, mats.closetWhite);
    addBox(parent, x0, x1, yMid - t, yMid, z0, z1, mats.closetWhite);
    if (isXFace) {
      addBox(parent, x0, x1, y0 + t, yMid - t, z0, z0 + t, mats.closetWhite);
      addBox(parent, x0, x1, y0 + t, yMid - t, z1 - t, z1, mats.closetWhite);
      const bx0 = faceDir === "+X" ? x0 : x1 - t;
      addBox(parent, bx0, bx0 + t, y0 + t, yMid - t, z0 + t, z1 - t, mats.closetWhite);
      const mwW = (z1 - z0) - 0.085, mwD = (x1 - x0) - 0.035, mwH = 0.295;
      const cz = (z0 + z1) * 0.5;
      const cx = faceDir === "+X" ? (x1 - mwD * 0.5 - 0.008) : (x0 + mwD * 0.5 + 0.008);
      const mg = placeGroup(parent, cx, y0 + t, cz, faceDir === "+X" ? Math.PI / 2 : -Math.PI / 2);
      addPart(mg, new THREE.BoxGeometry(mwW, mwH, mwD), mats.blackFridge, 0, mwH * 0.5, 0);
      addPart(mg, new THREE.BoxGeometry(mwW * 0.68, mwH * 0.78, 0.014), mats.blackGlass, -mwW * 0.12, mwH * 0.5, mwD * 0.5 + 0.004);
      addPart(mg, new THREE.BoxGeometry(0.012, mwH * 0.66, 0.022), mats.chrome, mwW * 0.23, mwH * 0.5, mwD * 0.5 + 0.012);
      addPart(mg, new THREE.BoxGeometry(mwW * 0.20, 0.042, 0.012), mats.blackGlass, mwW * 0.36, mwH * 0.76, mwD * 0.5 + 0.004);
      addPart(mg, new THREE.BoxGeometry(0.055, 0.016, 0.014), mats.warmLed, mwW * 0.36, mwH * 0.76, mwD * 0.5 + 0.006);
      addPart(mg, new THREE.CylinderGeometry(0.016, 0.016, 0.018, 12), mats.chrome, mwW * 0.36, mwH * 0.34, mwD * 0.5 + 0.008, Math.PI / 2, 0, 0);
    }
    addUpperCabinetRow(parent, x0, x1, z0, z1, yMid, yTop, faceDir, 2);
  }

  function addDetailedShowerX(parent, xGlass, z0, z1, showerWallX, showerWallZ) {
    const midZ = (z0 + z1) * 0.5;
    addBox(parent, xGlass - 0.012, xGlass + 0.012, 0.02, 2.02, z0 + 0.01, midZ - 0.01, mats.glass);
    addBox(parent, xGlass - 0.012, xGlass + 0.012, 0.02, 2.02, midZ + 0.01, z1 - 0.01, mats.glass);
    addBox(parent, xGlass - 0.02, xGlass + 0.02, 2.00, 2.04, z0, z1, mats.chrome);
    addBox(parent, xGlass - 0.02, xGlass + 0.02, 0.02, 2.02, midZ - 0.015, midZ + 0.015, mats.chrome);
    addBox(parent, xGlass - 0.04, xGlass + 0.04, 0.96, 1.18, midZ + 0.12, midZ + 0.15, mats.chrome);
    const sg = placeGroup(parent, showerWallX, 0.02, showerWallZ, 0);
    addPart(sg, new THREE.CylinderGeometry(0.014, 0.014, 0.30, 8), mats.chrome, 0.15, 2.02, 0, 0, 0, Math.PI / 2);
    addPart(sg, new THREE.CylinderGeometry(0.11, 0.11, 0.02, 14), mats.chrome, 0.29, 1.98, 0);
    addPart(sg, new THREE.CylinderGeometry(0.04, 0.04, 0.01, 10), mats.chrome, 0.32, 0.01, 0);
  }

  function addDetailedShowerZ(parent, zGlass, x0, x1, showerWallX, showerWallZ) {
    const midX = (x0 + x1) * 0.5;
    addBox(parent, x0 + 0.01, midX - 0.01, 0.02, 2.02, zGlass - 0.012, zGlass + 0.012, mats.glass);
    addBox(parent, midX + 0.01, x1 - 0.01, 0.02, 2.02, zGlass - 0.012, zGlass + 0.012, mats.glass);
    addBox(parent, x0, x1, 2.00, 2.04, zGlass - 0.02, zGlass + 0.02, mats.chrome);
    addBox(parent, midX - 0.015, midX + 0.015, 0.02, 2.02, zGlass - 0.02, zGlass + 0.02, mats.chrome);
    addBox(parent, midX + 0.12, midX + 0.15, 0.96, 1.18, zGlass - 0.04, zGlass + 0.04, mats.chrome);
    const sg = placeGroup(parent, showerWallX, 0.02, showerWallZ, 0);
    addPart(sg, new THREE.CylinderGeometry(0.014, 0.014, 0.30, 8), mats.chrome, 0, 2.02, 0.15, Math.PI / 2, 0, 0);
    addPart(sg, new THREE.CylinderGeometry(0.11, 0.11, 0.02, 14), mats.chrome, 0, 1.98, 0.29);
    addPart(sg, new THREE.CylinderGeometry(0.04, 0.04, 0.01, 10), mats.chrome, 0, 0.01, 0.35);
  }

  // Planta ornamental compacta provista por ./ar-furniture-pro.js

  // =========================================================================

  
  const addWindow = (p, x0, x1, z0, z1, sillH, topH) => addWindowSegment(p, x0, x1, z0, z1, sillH, Math.min(WALL_H, sillH + topH), 2, false);
  const addDoorPanel = (p, hx, hz, w, dirRad, swingRad = 0, isMain = false) => addDoor(p, hx, hz, w, dirRad + swingRad, 2.08, isMain);
  const addDetailedCloset = (p, x0, x1, z0, z1, faceDir, n = 3) => addUpperCabinetRow(p, x0, x1, z0, z1, 0.02, 2.40, faceDir, n);
  const addDetailedKitchenCounter = (p, x0, x1, z0, z1) => {
    addBox(p, x0, x1, 0.02, 0.88, z0, z1, mats.oakWood);
    addBox(p, x0, x1, 0.88, 0.92, z0, z1, mats.quartz);
  };
  const addDetailedWasher = (p, cx, cz, rotY) => {
    const g = placeGroup(p, cx, 0.02, cz, rotY);
    addPart(g, new THREE.BoxGeometry(0.60, 0.85, 0.60), mats.closetWhite, 0, 0.425, 0);
    addPart(g, new THREE.CylinderGeometry(0.20, 0.20, 0.04, 16), mats.darkFrame, 0, 0.44, 0.30, Math.PI / 2, 0, 0);
  };
  const addDetailedLaundrySink = (p, cx, cz, rotY) => addLavarropaAmazonas3D(p, cx, cz, rotY);
  const addDetailedStove = (p, cx, cz, rotY) => addEncimeraGasFDV60(p, cx, cz, 0.92, rotY);
  const addDetailedFridge = (p, cx, cz, rotY) => addRefriNegra3D(p, cx, cz, rotY);
  const _origAddToilet = addDetailedToilet;
  const _origAddVanity = addDetailedVanity;
  const _origAddBed = addDetailedBed;
  const _origAddSofa = addDetailedSofa;
  const addDetailedDining = (p, cx, cz) => addDetailedDiningTable(p, cx, cz, 0.56, true);
  
  
  // Terraza Norte P1 (9.67 x 2.45 m, muro perimetral H=2.50 m, porcelanato gris 60x60)
  addBox(level1Group, 0.00, 9.82, -0.14, 0.00, -2.45, 0.00, mats.slabEdge);
  addFloorBox(level1Group, 0.15, 9.67, 0.00, 0.016, -2.30, 0.00, mats.greyTile, 2.40, 2.40);
  addWall(wallsGroup, 0.00, 9.82, -2.45, -2.30, 2.50);
  addWall(wallsGroup, 0.00, 0.15, -2.45, 0.00, 2.50);
  addWall(wallsGroup, 9.67, 9.82, -2.45, 0.00, 2.50);
  addDetailedSofa(furnitureGroup, 6.20, -1.84, 2.00, 0.82, Math.PI, mats.oakWood, mats.fabricCream);
  addDetailedCoffeeTable(furnitureGroup, 6.20, -0.98, 0.28, 0.45, 0.35);
  addDetailedArmchair(furnitureGroup, 4.45, -1.15, -Math.PI / 2, mats.fabricCream);
  addDetailedPlant(furnitureGroup, 1.00, -1.85, 0.95, 0.014);
  addDetailedPlant(furnitureGroup, 8.80, -1.85, 0.95, 0.014);
  // 1. LOSA BASE Y PISOS (B-101 · 64.36 m2 + Terraza)
  addBox(level1Group, 0.00, 10.95, -0.14, 0.00, 0.00, 5.17, mats.slabEdge);
  addBox(level1Group, 10.95, 13.07, -0.14, 0.00, 1.22, 5.17, mats.slabEdge);
  addFloorBox(level1Group, 0.15, 10.77, 0.00, 0.014, 0.12, 5.02, mats.woodFloor, 2.40, 2.16);
  addFloorBox(level1Group, 10.77, 12.92, 0.00, 0.014, 3.60, 5.02, mats.woodFloor, 2.40, 2.16);
  addFloorBox(level1Group, 8.74, 10.77, 0.002, 0.016, 0.12, 1.47, mats.ivoryTile, 2.40, 2.40);
  addFloorBox(level1Group, 8.74, 11.37, 0.002, 0.016, 1.47, 3.91, mats.ivoryTile, 2.40, 2.40);
  addFloorBox(level1Group, 3.44, 4.87, 0.002, 0.016, 0.12, 2.85, mats.greyTile, 2.40, 2.40);
  addFloorBox(level1Group, 11.52, 12.92, 0.002, 0.016, 2.20, 3.60, mats.greyTile, 2.40, 2.40);

  // 2. MUROS PERIMETRALES Y TABIQUES
  addWall(wallsGroup, 0.00, 0.15, 0.00, 5.17);   // Oeste
  addWall(wallsGroup, 0.15, 11.95, 5.02, 5.17);  // Sur principal (Ingreso 11.95..12.87)
  addWall(wallsGroup, 11.95, 12.87, 5.02, 5.17, WALL_H - 2.08, 2.08);
  addWall(wallsGroup, 12.87, 13.07, 5.02, 5.17);
  addWall(wallsGroup, 12.92, 13.07, 2.08, 5.17); // Este
  addWall(wallsGroup, 11.37, 13.07, 2.08, 2.20); // Norte B-V
  // Norte ventanales
  addWall(wallsGroup, 0.15, 1.95, 0.00, 0.12);
  addWall(wallsGroup, 3.25, 5.10, 0.00, 0.12);
  addWall(wallsGroup, 8.50, 8.85, 0.00, 0.12);
  addWall(wallsGroup, 10.65, 10.95, 0.00, 0.12);
  addWindow(wallsGroup, 1.95, 3.25, 0.02, 0.10, 0.15, 2.25);
  addWindow(wallsGroup, 5.10, 8.50, 0.02, 0.10, 0.15, 2.25);
  addWindow(wallsGroup, 8.85, 10.65, 0.02, 0.10, 0.90, 1.45);

  // Tabiques internos
  addWall(wallsGroup, 3.32, 3.44, 0.12, 3.70);   // Div Dorm / Bano 100% ciego (paso dorm 3.70..5.02)
  addWall(wallsGroup, 4.87, 4.99, 0.12, 4.10);   // Div Bano / Sala (puerta suite 4.10..5.02)
  addWall(wallsGroup, 4.87, 4.99, 4.10, 5.02, WALL_H - 2.08, 2.08);
  addWall(wallsGroup, 3.44, 4.16, 2.85, 2.97, WALL_H - 2.08, 2.08); // Puerta Bano 1 Sur (3.44..4.16)
  addWall(wallsGroup, 4.16, 4.87, 2.85, 2.97);   // Sur Bano 1 detrás lavatorio
  addWall(wallsGroup, 8.62, 8.74, 0.12, 3.91);   // Div Sala / Cocina
  addWall(wallsGroup, 8.62, 9.55, 3.91, 4.03);   // Sur Cocina (puerta 9.55..10.35)
  addWall(wallsGroup, 9.55, 10.35, 3.91, 4.03, WALL_H - 2.08, 2.08);
  addWall(wallsGroup, 10.35, 11.52, 3.91, 4.03);
  addWall(wallsGroup, 10.77, 11.02, 0.00, 1.47); // Placa Este LAV (2.03m)
  addWall(wallsGroup, 10.77, 11.52, 1.22, 1.47); // Quiebre horizontal nicho cocina
  addWall(wallsGroup, 11.37, 11.52, 1.47, 4.03); // Este Cocina / Oeste B-V (2.63m)
  addWall(wallsGroup, 11.52, 12.24, 3.60, 3.72, WALL_H - 2.08, 2.08); // Puerta B-V Oeste (11.52..12.24)
  addWall(wallsGroup, 12.24, 12.92, 3.60, 3.72);                      // Muro Sur B-V detrás lavatorio

  // Puertas 90 deg
  addDoorPanel(wallsGroup, 11.95, 5.02, 0.92, 0.0, -Math.PI / 2, true); // Ingreso SE
  addDoorPanel(wallsGroup, 4.87, 5.00, 0.88, Math.PI, 0);               // Dorm 1 Suite
  addDoorPanel(wallsGroup, 3.46, 2.85, 0.72, Math.PI / 2, 0);           // Bano 1 abre hacia adentro (-Z)
  addDoorPanel(wallsGroup, 9.55, 3.91, 0.80, 0.0, -Math.PI / 2);        // Cocina
  addDoorPanel(wallsGroup, 11.54, 3.60, 0.72, Math.PI / 2, 0);          // B-V abre hacia adentro (-Z) pegada a muro Oeste

  // 3. MOBILIARIO Y SANITARIOS
  addDetailedCloset(furnitureGroup, 0.15, 1.90, 0.12, 0.72, "+Z", 3);
  addDetailedCloset(furnitureGroup, 0.15, 2.30, 4.42, 5.02, "-Z", 3);
  addDetailedCloset(furnitureGroup, 4.52, 4.87, 2.97, 4.08, "-X", 2);
  addDetailedBed(furnitureGroup, 1.15, 2.55, 1.50, 1.95, -Math.PI / 2, "both");

  addDetailedShowerZ(furnitureGroup, 0.98, 3.44, 4.87, 4.15, 0.12);
  addDetailedToilet(furnitureGroup, 4.50, 1.50, -Math.PI / 2);
  addDetailedVanity(furnitureGroup, 4.58, 2.35, 0.72, -Math.PI / 2,false);

  addDetailedToilet(furnitureGroup, 12.615, 2.58, -Math.PI / 2);
  addDetailedVanity(furnitureGroup, 12.69, 3.24, 0.62, -Math.PI / 2, true);

  addBox(furnitureGroup, 5.20, 8.15, 0.015, 0.024, 0.45, 2.75, mats.rug);
  addDetailedSofa(furnitureGroup, 5.48, 1.65, 2.10, 0.84, -Math.PI / 2, mats.oakWood, mats.fabricCream);
  addDetailedCoffeeTable(furnitureGroup, 6.75, 1.65, 0.44, 0.44, 0.36);
  addDetailedArmchair(furnitureGroup, 6.80, 0.65, Math.PI, mats.fabricCream);
  addDetailedTVConsole(furnitureGroup, 8.38, 1.65, 1.44, -Math.PI / 2);
  const dtX = 6.80, dtZ = 3.80;
  addDetailedDining(furnitureGroup, dtX, dtZ, 4);
  for (let c = 0; c < 4; c++) {
    const a = (Math.PI / 4) + (c * Math.PI) / 2;
    const cx = dtX + Math.cos(a) * 0.62, cz = dtZ + Math.sin(a) * 0.62;
    addDetailedDiningChair(furnitureGroup, cx, cz, Math.atan2(-(dtX - cx), -(dtZ - cz)));
  }

  addDetailedLaundrySink(furnitureGroup, 9.02, 0.42, 0);
  addDetailedWasher(furnitureGroup, 10.42, 0.42, 0);
  addDetailedKitchenCounter(furnitureGroup, 8.74, 9.34, 1.15, 2.85);
  addUpperCabinetRow(furnitureGroup, 8.74, 9.08, 1.15, 2.85, 1.48, 2.47, "+X", 4);
  addLavaderoInox3D(furnitureGroup, 9.04, 1.95, 0.92, Math.PI / 2, 0.48, 0.40, 0.17);
  addWallTilePanel(furnitureGroup, 8.74, 8.76, 0.92, 1.62, 1.15, 2.85, mats.subwayTile, 0.81, 0.856);
  addDetailedFridge(furnitureGroup, 9.09, 3.45, -Math.PI / 2);
  addDetailedKitchenCounter(furnitureGroup, 10.77, 11.37, 1.47, 3.91);
  addWallTilePanel(furnitureGroup, 11.35, 11.37, 0.92, 1.62, 1.47, 3.91, mats.subwayTile, 0.81, 0.856);
  addTrioFDV(furnitureGroup, 11.07, 2.65, 11.37, 2.65, -Math.PI / 2);
  addUpperCabinetRow(furnitureGroup, 11.03, 11.37, 1.47, 3.91, 1.48, 2.47, "-X", 4);

  root.add(level1Group);
  let mode = "full";
  let labelsEnabled = false;
  let riseActive = false;
  let riseElapsed = 0;
  const RISE_DURATION = 1.25;
  const easeOutCubic = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
  function playRiseAnimation() { riseActive = true; riseElapsed = 0; }
  function syncLabelsVisibility() {
    labelsGroup.visible = labelsEnabled && !riseActive;
  }
  function setMode(nextMode) {
    mode = nextMode || "full";
    riseActive = false;
    level1Group.scale.y = 1.0;
    if (mode === "full") { wallsGroup.scale.y = 1.0; furnitureGroup.visible = true; }
    else if (mode === "low") { wallsGroup.scale.y = 0.52; furnitureGroup.visible = true; }
    else if (mode === "walls") { wallsGroup.scale.y = 1.0; furnitureGroup.visible = false; }
    syncLabelsVisibility();
  }
  function updateAnimation(dt = 0.016) {
    if (!riseActive) return;
    riseElapsed += dt;
    const p = easeOutCubic(riseElapsed / RISE_DURATION);
    level1Group.scale.y = 0.015 + 0.985 * p;
    if (riseElapsed >= RISE_DURATION) {
      riseActive = false;
      level1Group.scale.y = 1.0;
      syncLabelsVisibility();
    }
  }
  function setLabelsVisible(visible) { labelsEnabled = Boolean(visible); syncLabelsVisibility(); }
  function setRoofVisible(visible) { roofGroup.visible = Boolean(visible); }

  syncLabelsVisibility();

  return {
    root, level1Group, wallsGroup, furnitureGroup, roofGroup, labelsGroup,
    setMode, getMode: () => mode, playRiseAnimation, updateAnimation, setLabelsVisible, setRoofVisible,
    dims: { width: 13.07, mainWidth: 13.07, length: 5.17, wallHeight: WALL_H, centerX: CX, centerZ: CZ },
  };
}
