import { createProFurniture } from './ar-furniture-pro.js?v=2';

// =============================================================================
// ARQUITECTURA EXACTA 1:1 - DPTO. C-502 DÚPLEX TORRE C (158.85 m²) - PROYECTO MIAMI
// Geometría fiel al Plano Acotado Oficial (12.10 × 9.33 m en L N1 · Azotea N2)
//   - N1: Planta en L C-202 (Sala-Comedor 6.80×2.96, Cocina 2.41×3.10, B-V 1.37×1.56,
//     Dorm 1 3.41×2.67 + B-1 1.70, Ducto 0.50, B-2 1.70 + Dorm 2 2.27×2.67)
//     + Escalera U (pasos 1..6 continuos N1, 7..9 descanso Sur, 10..15 subiendo Norte).
//   - N2 Azotea: 100% Porcelanato Gris 60x60 (incl. Sala Estar 4.77×2.66), Baño Visitas,
//     Lavandería, Terraza Oeste con alféizar H=0.60m + baranda cristal H=1.20m,
//     Áreas Verdes +30 cm con sardinel (Sur 1.15m, Norte 1.92m, Este 2.18×2.67m).
// =============================================================================

const WALL_H = 2.49;
const FLOOR_H = 2.65;
const EXPLODED_Y = 5.40;
const CX = 6.05;
const CZ = 4.665;

function buildTextures(THREE) {
  const mkTex = (w, h, drawFn, repeatX = 1, repeatY = 1) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    drawFn(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
    if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  function makeSeededRand(seed) {
    let s = seed;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  const woodMelSpec = {
    w: 256, h: 256, rx: 1, ry: 1,
    draw: (ctx, w, h) => {
      ctx.fillStyle = "#8a5a32";
      ctx.fillRect(0, 0, w, h);
      const r = makeSeededRand(103);
      for (let i = 0; i < 65; i++) {
        ctx.fillStyle = r() > 0.5 ? "rgba(52,28,12,0.16)" : "rgba(182,130,78,0.14)";
        ctx.fillRect(r() * w, 0, 2 + r() * 8, h);
      }
    },
  };

  const subwaySpec = {
    w: 256, h: 256, rx: 3, ry: 3,
    draw: (ctx, w, h) => {
      ctx.fillStyle = "#f7f6f2";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(175,180,186,0.58)";
      ctx.lineWidth = 2;
      const rows = 8, rh = h / rows, bw = w / 2;
      for (let i = 0; i < rows; i++) {
        const y = i * rh, off = (i % 2) * (bw * 0.5);
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        for (let x = -bw; x < w + bw; x += bw) {
          ctx.beginPath(); ctx.moveTo(x + off, y); ctx.lineTo(x + off, y + rh); ctx.stroke();
        }
      }
    },
  };

  const bathTile30x60Spec = {
    w: 256, h: 256, rx: 2, ry: 2,
    draw: (ctx, w, h) => {
      ctx.fillStyle = "#f1efea";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(170,174,180,0.48)";
      ctx.lineWidth = 2;
      const cols = 2, rows = 4, cw = w / cols, ch = h / rows;
      for (let i = 0; i <= rows; i++) {
        ctx.beginPath(); ctx.moveTo(0, i * ch); ctx.lineTo(w, i * ch); ctx.stroke();
      }
      for (let j = 0; j <= cols; j++) {
        ctx.beginPath(); ctx.moveTo(j * cw, 0); ctx.lineTo(j * cw, h); ctx.stroke();
      }
    },
  };

  const rugSpec = {
    w: 256, h: 256, rx: 4, ry: 4,
    draw: (ctx, w, h) => {
      ctx.fillStyle = "#dfd9cf";
      ctx.fillRect(0, 0, w, h);
      const r = makeSeededRand(707);
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.22)" : "rgba(145,135,120,0.16)";
        ctx.fillRect(r() * w, r() * h, 4, 2);
      }
    },
  };

  const toTex = (sp) => mkTex(sp.w, sp.h, sp.draw, sp.rx, sp.ry);

  function loadPhotoTex(url) {
    const tex = new THREE.TextureLoader().load(url);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  return {
    woodMap: loadPhotoTex('./tex-spc-oak-miami.jpg?v=1'),
    greyTileMap: loadPhotoTex('./tex-porcelanato-gris-60x60.jpg?v=1'),
    ivoryTileMap: loadPhotoTex('./tex-ceramico-marfil-60x60.jpg?v=1'),
    grassMap: loadPhotoTex('./tex-pasto-natural-miami.jpg?v=1'),
    rugMap: toTex(rugSpec),
    subwayMap: toTex(subwaySpec),
    bathWallMap: toTex(bathTile30x60Spec),
    woodMelMap: toTex(woodMelSpec),
  };
}

function makeMaterials(THREE, texs) {
  return {
    wallBody: new THREE.MeshStandardMaterial({ color: 0xe8e4dc, roughness: 0.88, metalness: 0.01 }),
    wallCap: new THREE.MeshStandardMaterial({ color: 0x4f4d49, roughness: 0.76, metalness: 0.04 }),
    slabEdge: new THREE.MeshStandardMaterial({ color: 0xd3cec4, roughness: 0.88, metalness: 0.02 }),
    woodFloor: new THREE.MeshStandardMaterial({ map: texs.woodMap, bumpMap: texs.woodMap, bumpScale: 0.012, roughness: 0.58, metalness: 0.03 }),
    greyTile: new THREE.MeshStandardMaterial({ color: 0xd2d7de, map: texs.greyTileMap, roughness: 0.50, metalness: 0.04 }),
    ivoryTile: new THREE.MeshStandardMaterial({ color: 0xeae3d6, map: texs.ivoryTileMap, roughness: 0.46, metalness: 0.03 }),
    grass: new THREE.MeshStandardMaterial({ map: texs.grassMap, roughness: 0.94, metalness: 0.0 }),
    oakWood: new THREE.MeshStandardMaterial({ color: 0xb78452, roughness: 0.54, metalness: 0.04 }),
    walnutWood: new THREE.MeshStandardMaterial({ color: 0x6b4c33, roughness: 0.50, metalness: 0.05 }),
    darkWood: new THREE.MeshStandardMaterial({ color: 0x453528, roughness: 0.58, metalness: 0.05 }),
    closetWhite: new THREE.MeshStandardMaterial({ color: 0xedeae3, roughness: 0.46, metalness: 0.02 }),
    cabinetWhiteDoor: new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.38, metalness: 0.03 }),
    cabinetGap: new THREE.MeshStandardMaterial({ color: 0x3b3f46, roughness: 0.72, metalness: 0.10 }),
    woodMelamine: new THREE.MeshStandardMaterial({ map: texs.woodMelMap, roughness: 0.50, metalness: 0.04 }),
    subwayTile: new THREE.MeshStandardMaterial({ map: texs.subwayMap, roughness: 0.24, metalness: 0.05 }),
    bathWallTile: new THREE.MeshStandardMaterial({ map: texs.bathWallMap, roughness: 0.22, metalness: 0.05 }),
    cedarWood: new THREE.MeshStandardMaterial({ color: 0x7b4226, roughness: 0.46, metalness: 0.05 }),
    glossWhiteDoor: new THREE.MeshStandardMaterial({ color: 0xf6f4ef, roughness: 0.20, metalness: 0.06 }),
    zocaloSPC: new THREE.MeshStandardMaterial({ color: 0xa67648, roughness: 0.50, metalness: 0.04 }),
    zocaloGris: new THREE.MeshStandardMaterial({ color: 0x8e969e, roughness: 0.46, metalness: 0.06 }),
    zocaloMarfil: new THREE.MeshStandardMaterial({ color: 0xcfc7b8, roughness: 0.48, metalness: 0.04 }),
    castIron: new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.78, metalness: 0.35 }),
    burnerAlum: new THREE.MeshStandardMaterial({ color: 0xb8bec6, roughness: 0.34, metalness: 0.62 }),
    porcelain: new THREE.MeshStandardMaterial({ color: 0xf4f2ed, roughness: 0.22, metalness: 0.04 }),
    porcelainInner: new THREE.MeshStandardMaterial({ color: 0xdbe0e5, roughness: 0.26, metalness: 0.05 }),
    quartz: new THREE.MeshStandardMaterial({ color: 0xf0ede6, roughness: 0.26, metalness: 0.06 }),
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
      color: 0xc2e0f0, transparent: true, opacity: 0.26, roughness: 0.05, metalness: 0.12, side: THREE.DoubleSide,
    }),
    novaSeam: new THREE.MeshStandardMaterial({
      color: 0xf0f6fa, transparent: true, opacity: 0.52, roughness: 0.1, metalness: 0.22,
    }),
    novaRail: new THREE.MeshStandardMaterial({ color: 0x2f2722, roughness: 0.34, metalness: 0.56 }),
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
      color: 0xe2e8f0, transparent: true, opacity: 0.38, roughness: 0.5, metalness: 0.05,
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
  sp.scale.set(1.55, 0.45, 1);
  sp.renderOrder = 20;
  return sp;
}

export function createC502DuplexModel(THREE) {
  const texs = buildTextures(THREE);
  const mats = makeMaterials(THREE, texs);

  const root = new THREE.Group();
  root.name = "C502_Duplex_Root";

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
  level1Group.add(labelsGroupN1);

  const labelsGroupN2 = new THREE.Group();
  labelsGroupN2.name = "Cotas_N2";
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
    uv.setXY(8, x0 / tileW, z0 / tileD);
    uv.setXY(9, x1 / tileW, z0 / tileD);
    uv.setXY(10, x0 / tileW, z1 / tileD);
    uv.setXY(11, x1 / tileW, z1 / tileD);
    uv.needsUpdate = true;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(px((x0 + x1) * 0.5), (y0 + y1) * 0.5, pz((z0 + z1) * 0.5));
    parent.add(mesh);
    return mesh;
  }

  function addZocalo(parent, x0, x1, z0, z1, h = 0.07, mat = mats.zocaloSPC) {
    addBox(parent, x0, x1, 0.015, 0.015 + h, z0, z1, mat);
    addBox(parent, x0, x1, 0.015 + h, 0.015 + h + 0.007, z0, z1, mat === mats.zocaloSPC ? mats.darkWood : mats.cabinetGap);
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
    if (topH - sillH <= 0.05) return;
    const isNS = (x1 - x0) < (z1 - z0);
    const cx = (x0 + x1) * 0.5;
    const cz = (z0 + z1) * 0.5;
    const isFullHeight = sillH <= 0.15 && (topH - sillH) > 1.80;
    const railY0 = Math.max(sillH + 0.45, 0.88);
    const railY1 = railY0 + 0.04;

    if (isNS) {
      addBox(parent, cx - 0.026, cx + 0.026, sillH, sillH + 0.032, z0, z1, (mats.novaAlum || mats.novaRail));
      addBox(parent, cx - 0.026, cx + 0.026, topH - 0.04, topH, z0, z1, (mats.novaAlum || mats.novaRail));
      addBox(parent, cx - 0.026, cx + 0.026, sillH, topH, z0, z0 + 0.022, (mats.novaAlum || mats.novaRail));
      addBox(parent, cx - 0.026, cx + 0.026, sillH, topH, z1 - 0.022, z1, (mats.novaAlum || mats.novaRail));
      if (isFullHeight && !isMampara) {
        addBox(parent, cx - 0.038, cx + 0.038, railY0, railY1, z0, z1, (mats.novaAlum || mats.novaRail));
        addBox(parent, cx - 0.008, cx + 0.008, sillH + 0.032, railY0, z0 + 0.022, z1 - 0.022, mats.glass);
        for (let i = 0; i < panes; i++) {
          const za = z0 + 0.022 + ((z1 - z0 - 0.044) * i) / panes;
          const zb = z0 + 0.022 + ((z1 - z0 - 0.044) * (i + 1)) / panes;
          const off = (i % 2 === 0) ? -0.009 : 0.009;
          addBox(parent, cx + off - 0.005, cx + off + 0.005, railY1, topH - 0.04, za, zb, mats.glass);
        }
        for (let i = 1; i < panes; i++) {
          const mz = z0 + ((z1 - z0) * i) / panes;
          addBox(parent, cx - 0.012, cx + 0.012, sillH + 0.032, railY0, mz - 0.004, mz + 0.004, mats.novaSeam);
          addBox(parent, cx - 0.015, cx + 0.015, railY1, topH - 0.04, mz - 0.004, mz + 0.004, mats.novaSeam);
        }
      } else {
        for (let i = 0; i < panes; i++) {
          const za = z0 + 0.022 + ((z1 - z0 - 0.044) * i) / panes;
          const zb = z0 + 0.022 + ((z1 - z0 - 0.044) * (i + 1)) / panes;
          const off = (i % 2 === 0) ? -0.008 : 0.008;
          addBox(parent, cx + off - 0.005, cx + off + 0.005, sillH + 0.032, topH - 0.04, za, zb, mats.glass);
        }
        for (let i = 1; i < panes; i++) {
          const mz = z0 + ((z1 - z0) * i) / panes;
          addBox(parent, cx - 0.014, cx + 0.014, sillH + 0.032, topH - 0.04, mz - 0.004, mz + 0.004, mats.novaSeam);
        }
        if (isMampara && panes >= 2) {
          const hMat = mats.chrome || (mats.novaAlum || mats.novaRail);
          for (let i = 1; i < panes; i++) {
            const mz = z0 + ((z1 - z0) * i) / panes;
            addBox(parent, cx - 0.022, cx + 0.022, 0.96, 1.26, mz + 0.047, mz + 0.063, hMat);
          }
        }
      }
    } else {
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
  }

  function addBalconyRail(parent, x0, x1, z0, z1, totalH = 1.20, baseH = 0.30) {
    const isNS = (x1 - x0) < (z1 - z0);
    const glassTop = Math.max(baseH + 0.05, totalH - 0.04);
    if (isNS) {
      const cx = (x0 + x1) * 0.5;
      const hw = Math.max(0.045, (x1 - x0) * 0.5);
      if (baseH > 0.16) addWall(parent, cx - hw, cx + hw, z0, z1, baseH, 0);
      else addBox(parent, cx - 0.045, cx + 0.045, 0.0, baseH, z0, z1, mats.wallCap);
      addBox(parent, cx - 0.010, cx + 0.010, baseH, glassTop, z0, z1, mats.glass);
      addBox(parent, cx - 0.020, cx + 0.020, glassTop, totalH, z0, z1, mats.chrome);
    } else {
      const cz = (z0 + z1) * 0.5;
      const hd = Math.max(0.045, (z1 - z0) * 0.5);
      if (baseH > 0.16) addWall(parent, x0, x1, cz - hd, cz + hd, baseH, 0);
      else addBox(parent, x0, x1, 0.0, baseH, cz - 0.045, cz + 0.045, mats.wallCap);
      addBox(parent, x0, x1, baseH, glassTop, cz - 0.010, cz + 0.010, mats.glass);
      addBox(parent, x0, x1, glassTop, totalH, cz - 0.020, cz + 0.020, mats.chrome);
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
      uv.setXY(base + 2, 0, 0); uv.setXY(base + 3, uZ, 0);
    }
    const uX = w / tileW;
    for (const base of [16, 20]) {
      uv.setXY(base + 0, 0, vY); uv.setXY(base + 1, uX, vY);
      uv.setXY(base + 2, 0, 0); uv.setXY(base + 3, uX, 0);
    }
    uv.needsUpdate = true;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(px((x0 + x1) * 0.5), (y0 + y1) * 0.5, pz((z0 + z1) * 0.5));
    parent.add(mesh);
    return mesh;
  }

  function addPart(parent, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    if (rx || ry || rz) m.rotation.set(rx, ry, rz);
    parent.add(m);
    return m;
  }

  function placeGroup(parent, x, y, z, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(px(x), y, pz(z));
    g.rotation.y = rotY;
    parent.add(g);
    return g;
  }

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

  function addDetailedVanity(parent, cx, cz, width, rotY = 0, hasCabinet = true) {
    const g = placeGroup(parent, cx, 0.016, cz, rotY);
    if (hasCabinet) addPart(g, new THREE.BoxGeometry(width, 0.54, 0.44), mats.oakWood, 0, 0.47, 0);
    addPart(g, new THREE.BoxGeometry(width + 0.02, 0.04, 0.46), mats.quartz, 0, 0.76, 0);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.016, 10, 24), mats.porcelain);
    rim.rotation.x = Math.PI / 2; rim.scale.set(1.22, 0.88, 1); rim.position.set(0, 0.786, 0.025); g.add(rim);
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.125, 0.022, 22), mats.porcelainInner);
    inner.scale.set(1.20, 1, 0.86); inner.position.set(0, 0.775, 0.025); g.add(inner);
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
    addPart(g, new THREE.BoxGeometry(width * 0.836, 0.736, 0.014), mats.inoxSatin, 0, 1.48, -0.214);
    addPart(g, new THREE.BoxGeometry(width * 0.82, 0.72, 0.022), mats.mirrorGlass, 0, 1.48, -0.206);
  }

  function addDetailedShowerZ(parent, zGlass, x0, x1, showerWallX, showerWallZ, headDir = "N") {
    const midX = (x0 + x1) * 0.5;
    addBox(parent, x0 + 0.02, midX + 0.01, 0.08, 1.98, zGlass - 0.01, zGlass + 0.01, mats.glass);
    addBox(parent, midX - 0.03, x1 - 0.02, 0.08, 1.98, zGlass + 0.012, zGlass + 0.032, mats.glass);
    addBox(parent, x0 + 0.01, x1 - 0.01, 1.95, 1.99, zGlass - 0.015, zGlass + 0.035, mats.chrome);
    addBox(parent, midX + 0.05, midX + 0.08, 0.95, 1.12, zGlass + 0.004, zGlass + 0.055, mats.chrome);
    const isX = headDir === "W" || headDir === "E";
    const sx = headDir === "W" ? 1 : (headDir === "E" ? -1 : 0);
    const sz = headDir === "N" ? 1 : (headDir === "S" ? -1 : 0);
    const hx = isX ? showerWallX + sx * 0.24 : showerWallX;
    const hz = !isX ? showerWallZ + sz * 0.24 : showerWallZ;
    if (isX) addBox(parent, showerWallX, hx, 2.02, 2.05, showerWallZ - 0.012, showerWallZ + 0.012, mats.chrome);
    else addBox(parent, showerWallX - 0.012, showerWallX + 0.012, 2.02, 2.05, showerWallZ, hz, mats.chrome);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.018, 18), mats.chrome);
    head.position.set(px(hx), 2.00, pz(hz));
    parent.add(head);
    const mx = isX ? showerWallX + sx * 0.02 : showerWallX;
    const mz = !isX ? showerWallZ + sz * 0.02 : showerWallZ;
    addBox(parent, mx - 0.03, mx + 0.03, 1.02, 1.12, mz - 0.03, mz + 0.03, mats.chrome);
  }

  function addEncimeraGasFDV60(parent, cx, cz, yTop, rotY = 0) {
    const g = placeGroup(parent, cx, yTop, cz, rotY);
    addPart(g, new THREE.BoxGeometry(0.60, 0.018, 0.51), mats.blackGlass, 0, 0.009, 0);
    const burners = [
      [-0.145, 0.065, 0.062, true],
      [-0.145, -0.125, 0.042, false],
      [0.145, -0.125, 0.042, false],
      [0.145, 0.065, 0.030, false],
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
    }
    return g;
  }

  function addLavaderoInox3D(parent, cx, cz, yTop, rotY = 0, wL = 0.48, wD = 0.40, depth = 0.17) {
    const g = placeGroup(parent, cx, yTop, cz, rotY);
    const r = 0.026;
    addPart(g, new THREE.BoxGeometry(wL + 2 * r, 0.012, r), mats.inoxSatin, 0, 0.006, -wD * 0.5 - r * 0.5);
    addPart(g, new THREE.BoxGeometry(wL + 2 * r, 0.012, r), mats.inoxSatin, 0, 0.006, wD * 0.5 + r * 0.5);
    addPart(g, new THREE.BoxGeometry(r, 0.012, wD), mats.inoxSatin, -wL * 0.5 - r * 0.5, 0.006, 0);
    addPart(g, new THREE.BoxGeometry(r, 0.012, wD), mats.inoxSatin, wL * 0.5 + r * 0.5, 0.006, 0);
    addPart(g, new THREE.BoxGeometry(wL, 0.012, wD), mats.inoxSinkInner, 0, -depth, 0);
    addPart(g, new THREE.BoxGeometry(wL, depth, 0.01), mats.inoxSinkInner, 0, -depth * 0.5, -wD * 0.5);
    addPart(g, new THREE.BoxGeometry(wL, depth, 0.01), mats.inoxSinkInner, 0, -depth * 0.5, wD * 0.5);
    addPart(g, new THREE.BoxGeometry(0.01, depth, wD), mats.inoxSinkInner, -wL * 0.5, -depth * 0.5, 0);
    addPart(g, new THREE.BoxGeometry(0.01, depth, wD), mats.inoxSinkInner, wL * 0.5, -depth * 0.5, 0);
    addPart(g, new THREE.CylinderGeometry(0.032, 0.032, 0.006, 16), mats.chrome, 0, -depth + 0.009, 0);
    addPart(g, new THREE.CylinderGeometry(0.020, 0.024, 0.026, 14), mats.chrome, 0, 0.024, -wD * 0.5 - 0.018);
    addPart(g, new THREE.CylinderGeometry(0.011, 0.013, 0.14, 12), mats.chrome, 0, 0.10, -wD * 0.5 - 0.018);
    const spout = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.16, -wD * 0.5 - 0.018),
      new THREE.Vector3(0, 0.27, -wD * 0.5 + 0.03),
      new THREE.Vector3(0, 0.25, -wD * 0.5 + 0.13),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(spout, 12, 0.009, 10, false), mats.chrome));
    return g;
  }

  function addLavarropaAmazonas3D(parent, cx, cz, rotY = 0) {
    const g = placeGroup(parent, cx, 0.016, cz, rotY);
    addPart(g, new THREE.BoxGeometry(0.042, 0.53, 0.042), mats.porcelain, -0.18, 0.265, -0.17);
    addPart(g, new THREE.BoxGeometry(0.042, 0.53, 0.042), mats.porcelain, 0.18, 0.265, -0.17);
    addPart(g, new THREE.BoxGeometry(0.042, 0.53, 0.042), mats.porcelain, -0.18, 0.265, 0.17);
    addPart(g, new THREE.BoxGeometry(0.042, 0.53, 0.042), mats.porcelain, 0.18, 0.265, 0.17);
    addPart(g, new THREE.BoxGeometry(0.49, 0.04, 0.45), mats.porcelain, 0, 0.55, 0);
    addPart(g, new THREE.BoxGeometry(0.51, 0.035, 0.47), mats.porcelain, 0, 0.84, 0);
    addPart(g, new THREE.BoxGeometry(0.49, 0.28, 0.025), mats.porcelain, 0, 0.70, -0.21);
    addPart(g, new THREE.BoxGeometry(0.49, 0.28, 0.025), mats.porcelain, 0, 0.70, 0.21);
    addPart(g, new THREE.BoxGeometry(0.025, 0.28, 0.45), mats.porcelain, -0.23, 0.70, 0);
    addPart(g, new THREE.BoxGeometry(0.025, 0.28, 0.45), mats.porcelain, 0.23, 0.70, 0);
    addPart(g, new THREE.BoxGeometry(0.44, 0.014, 0.40), mats.porcelainInner, 0, 0.578, 0);
    for (let s = 0; s < 5; s++) {
      addPart(g, new THREE.BoxGeometry(0.16, 0.014, 0.016), mats.porcelain, -0.11, 0.71 - s * 0.028, 0.02 + s * 0.038, 0.42, 0, 0);
    }
    addPart(g, new THREE.CylinderGeometry(0.012, 0.014, 0.14, 10), mats.chrome, 0, 0.92, -0.19);
    const spout = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.98, -0.19),
      new THREE.Vector3(0, 1.05, -0.14),
      new THREE.Vector3(0, 1.02, -0.04),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(spout, 10, 0.008, 8, false), mats.chrome));
    return g;
  }

  function addWasher3D(parent, cx, cz, rotY = 0) {
    const g = placeGroup(parent, cx, 0.018, cz, rotY);
    addPart(g, new THREE.BoxGeometry(0.60, 0.84, 0.58), mats.closetWhite, 0, 0.42, 0);
    addPart(g, new THREE.BoxGeometry(0.60, 0.03, 0.58), mats.quartz, 0, 0.845, 0);
    addPart(g, new THREE.CylinderGeometry(0.20, 0.20, 0.04, 20), mats.blackGlass, 0, 0.44, 0.29, Math.PI / 2, 0, 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.02, 8, 20), mats.chrome);
    ring.position.set(0, 0.44, 0.305);
    g.add(ring);
    addPart(g, new THREE.BoxGeometry(0.56, 0.09, 0.02), mats.darkFrame, 0, 0.77, 0.292);
    addPart(g, new THREE.CylinderGeometry(0.022, 0.022, 0.02, 12), mats.chrome, 0, 0.77, 0.305, Math.PI / 2, 0, 0);
    return g;
  }

  function addRefriNegra3D(parent, cx, cz, rotY = 0, W = 0.70, H = 1.80, D = 0.64) {
    const g = placeGroup(parent, cx, 0.015, cz, rotY);
    const bodyD = D - 0.055, doorT = 0.048, fz = D * 0.5 - doorT * 0.5;
    addPart(g, new THREE.BoxGeometry(W, H, bodyD), mats.blackFridge, 0, H * 0.5, -0.027);
    addPart(g, new THREE.BoxGeometry(W - 0.01, H - 0.02, 0.012), mats.blackGlass, 0, H * 0.5, fz - doorT * 0.5 - 0.002);
    const upH = H - 0.63, doorW = (W - 0.016) * 0.5;
    addPart(g, new THREE.BoxGeometry(doorW, upH, doorT), mats.blackFridge, -(doorW * 0.5 + 0.008), 0.63 + upH * 0.5, fz);
    addPart(g, new THREE.BoxGeometry(doorW, upH, doorT), mats.blackFridge, (doorW * 0.5 + 0.008), 0.63 + upH * 0.5, fz);
    addPart(g, new THREE.BoxGeometry(W, 0.57, doorT), mats.blackFridge, 0, 0.325, fz);
    const hZ = D * 0.5 + 0.022;
    for (const sx of [-0.045, 0.045]) {
      addPart(g, new THREE.CylinderGeometry(0.009, 0.009, 0.54, 10), mats.blackFridgeHandle, sx, 1.14, hZ);
    }
    addPart(g, new THREE.CylinderGeometry(0.009, 0.009, W * 0.68, 10), mats.blackFridgeHandle, 0, 0.535, hZ, 0, 0, Math.PI / 2);
    return g;
  }

  function addHornoNeo20FDV(parent, cx, cz, rotY = 0) {
    const g = placeGroup(parent, cx, 0.44, cz, rotY);
    addPart(g, new THREE.BoxGeometry(0.595, 0.595, 0.028), mats.blackGlass, 0, 0, 0);
    addPart(g, new THREE.BoxGeometry(0.595, 0.10, 0.032), (mats.steel || mats.inoxSatin), 0, 0.245, 0);
    addPart(g, new THREE.BoxGeometry(0.48, 0.018, 0.036), mats.chrome, 0, 0.14, 0.024);
  }

  function addCampanaFDVClass60(parent, wallX, wallZ, yBottom, rotY = 0) {
    const g = placeGroup(parent, wallX, yBottom, wallZ, rotY);
    const shape = new THREE.Shape();
    shape.moveTo(0, 0); shape.lineTo(0.49, 0); shape.lineTo(0.49, 0.04); shape.lineTo(0.34, 0.14); shape.lineTo(0, 0.14); shape.closePath();
    const extrudeGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.60, bevelEnabled: false });
    extrudeGeo.rotateY(-Math.PI / 2);
    extrudeGeo.translate(0.30, 0, 0);
    g.add(new THREE.Mesh(extrudeGeo, mats.inoxSatin));
    addPart(g, new THREE.BoxGeometry(0.52, 0.006, 0.32), mats.darkFrame, 0, -0.002, 0.27);
    addPart(g, new THREE.CylinderGeometry(0.022, 0.022, 0.006, 12), mats.warmLed, -0.17, -0.002, 0.07);
    addPart(g, new THREE.CylinderGeometry(0.022, 0.022, 0.006, 12), mats.warmLed, 0.17, -0.002, 0.07);
    return g;
  }

  function addUpperCabinetRow(parent, x0, x1, z0, z1, y0, y1, faceDir, numDoors) {
    const gap = 0.008, doorT = 0.018;
    const isXFace = (faceDir === "+X" || faceDir === "-X");
    const span = isXFace ? (z1 - z0) : (x1 - x0);
    const doors = numDoors || Math.max(1, Math.round(span / 0.40));
    const step = span / doors;
    if (faceDir === "+Z") {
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
    } else if (faceDir === "+X") {
      addBox(parent, x0, x1 - doorT - 0.006, y0, y1, z0, z1, mats.closetWhite);
      addBox(parent, x1 - doorT - 0.005, x1 - doorT - 0.001, y0 + 0.005, y1 - 0.005, z0 + 0.005, z1 - 0.005, mats.cabinetGap);
      for (let i = 0; i < doors; i++) {
        addBox(parent, x1 - doorT, x1, y0 + 0.004, y1 - 0.004, z0 + i * step + gap * 0.5, z0 + (i + 1) * step - gap * 0.5, mats.cabinetWhiteDoor);
      }
    }
  }

  function addLowerCabinetRow(parent, x0, x1, z0, z1, yBottom, yTop, faceDir, numDoors) {
    const gap = 0.008, doorT = 0.020, toeH = 0.095, golaH = 0.028;
    const doorY0 = yBottom + toeH, doorY1 = yTop - golaH;
    const isXFace = (faceDir === "+X" || faceDir === "-X");
    const span = isXFace ? (z1 - z0) : (x1 - x0);
    const doors = numDoors || Math.max(1, Math.round(span / 0.48));
    const step = span / doors;
    if (faceDir === "+Z") {
      addBox(parent, x0 + 0.005, x1 - 0.005, yBottom, doorY0, z0, z1 - 0.06, mats.darkWood);
      addBox(parent, x0, x1, doorY0, yTop, z0, z1 - doorT - 0.006, mats.woodMelamine);
      addBox(parent, x0 + 0.005, x1 - 0.005, doorY0 + 0.005, doorY1, z1 - doorT - 0.005, z1 - doorT - 0.001, mats.cabinetGap);
      addBox(parent, x0, x1, doorY1, yTop, z1 - doorT - 0.015, z1 - 0.004, mats.darkFrame);
      for (let i = 0; i < doors; i++) {
        const xa = x0 + i * step + gap * 0.5, xb = x0 + (i + 1) * step - gap * 0.5;
        addBox(parent, xa, xb, doorY0 + 0.004, doorY1 - 0.004, z1 - doorT, z1, mats.woodMelamine);
      }
    } else if (faceDir === "-Z") {
      addBox(parent, x0 + 0.005, x1 - 0.005, yBottom, doorY0, z0 + 0.06, z1, mats.darkWood);
      addBox(parent, x0, x1, doorY0, yTop, z0 + doorT + 0.006, z1, mats.woodMelamine);
      addBox(parent, x0 + 0.005, x1 - 0.005, doorY0 + 0.005, doorY1, z0 + doorT + 0.001, z0 + doorT + 0.005, mats.cabinetGap);
      addBox(parent, x0, x1, doorY1, yTop, z0 + 0.004, z0 + doorT + 0.015, mats.darkFrame);
      for (let i = 0; i < doors; i++) {
        const xa = x0 + i * step + gap * 0.5, xb = x0 + (i + 1) * step - gap * 0.5;
        addBox(parent, xa, xb, doorY0 + 0.004, doorY1 - 0.004, z0, z0 + doorT, mats.woodMelamine);
      }
    } else if (faceDir === "+X") {
      addBox(parent, x0, x1 - 0.06, yBottom, doorY0, z0 + 0.005, z1 - 0.005, mats.darkWood);
      addBox(parent, x0, x1 - doorT - 0.006, doorY0, yTop, z0, z1, mats.woodMelamine);
      addBox(parent, x1 - doorT - 0.005, x1 - doorT - 0.001, doorY0 + 0.005, doorY1, z0 + 0.005, z1 - 0.005, mats.cabinetGap);
      addBox(parent, x1 - doorT - 0.015, x1 - 0.004, doorY1, yTop, z0, z1, mats.darkFrame);
      for (let i = 0; i < doors; i++) {
        const za = z0 + i * step + gap * 0.5, zb = z0 + (i + 1) * step - gap * 0.5;
        addBox(parent, x1 - doorT, x1, doorY0 + 0.004, doorY1 - 0.004, za, zb, mats.woodMelamine);
      }
    }
  }

  function addClosetMIAMI(parent, x0, x1, z0, z1, faceDir, doors, yTop = 2.47, singleEdge = "min") {
    const doorT = 0.018;
    const isX = faceDir === "+X" || faceDir === "-X";
    const span = isX ? (z1 - z0) : (x1 - x0);
    const step = span / doors;
    const drawHandle = (uPos) => {
      const y0 = 0.94, y1 = 1.36, p1a = 0.99, p1b = 1.006, p2a = 1.294, p2b = 1.310;
      if (faceDir === "+Z") {
        addBox(parent, uPos - 0.007, uPos + 0.007, p1a, p1b, z1 + 0.001, z1 + 0.027, mats.aluminumPost);
        addBox(parent, uPos - 0.007, uPos + 0.007, p2a, p2b, z1 + 0.001, z1 + 0.027, mats.aluminumPost);
        addBox(parent, uPos - 0.008, uPos + 0.008, y0, y1, z1 + 0.028, z1 + 0.044, mats.aluminumHandle);
      } else if (faceDir === "-Z") {
        addBox(parent, uPos - 0.007, uPos + 0.007, p1a, p1b, z0 - 0.027, z0 - 0.001, mats.aluminumPost);
        addBox(parent, uPos - 0.007, uPos + 0.007, p2a, p2b, z0 - 0.027, z0 - 0.001, mats.aluminumPost);
        addBox(parent, uPos - 0.008, uPos + 0.008, y0, y1, z0 - 0.044, z0 - 0.028, mats.aluminumHandle);
      } else if (faceDir === "+X") {
        addBox(parent, x1 + 0.001, x1 + 0.027, p1a, p1b, uPos - 0.007, uPos + 0.007, mats.aluminumPost);
        addBox(parent, x1 + 0.001, x1 + 0.027, p2a, p2b, uPos - 0.007, uPos + 0.007, mats.aluminumPost);
        addBox(parent, x1 + 0.028, x1 + 0.044, y0, y1, uPos - 0.008, uPos + 0.008, mats.aluminumHandle);
      } else {
        addBox(parent, x0 - 0.027, x0 - 0.001, p1a, p1b, uPos - 0.007, uPos + 0.007, mats.aluminumPost);
        addBox(parent, x0 - 0.027, x0 - 0.001, p2a, p2b, uPos - 0.007, uPos + 0.007, mats.aluminumPost);
        addBox(parent, x0 - 0.044, x0 - 0.028, y0, y1, uPos - 0.008, uPos + 0.008, mats.aluminumHandle);
      }
    };
    const handlePosForDoor = (i, u0, u1) => {
      if (doors === 1) return singleEdge === "max" ? (u1 - 0.055) : (u0 + 0.055);
      if (i % 2 === 0) return (i + 1 < doors) ? (u1 - 0.048) : (u0 + 0.048);
      return u0 + 0.048;
    };
    if (faceDir === "+Z") {
      addBox(parent, x0, x1, 0.015, yTop, z0, z1 - doorT - 0.006, mats.closetWhite);
      addBox(parent, x0 + 0.004, x1 - 0.004, 0.065, yTop - 0.004, z1 - doorT - 0.005, z1 - doorT - 0.001, mats.cabinetGap);
      addBox(parent, x0, x1, 0.015, 0.064, z1 - doorT - 0.005, z1 - 0.012, mats.closetWhite);
      for (let i = 0; i < doors; i++) {
        const u0 = x0 + i * step + (i === 0 ? 0.002 : 0.003), u1 = x0 + (i + 1) * step - (i === doors - 1 ? 0.002 : 0.003);
        addBox(parent, u0, u1, 0.066, yTop - 0.003, z1 - doorT, z1, mats.cabinetWhiteDoor);
        drawHandle(handlePosForDoor(i, u0, u1));
      }
    } else if (faceDir === "-Z") {
      addBox(parent, x0, x1, 0.015, yTop, z0 + doorT + 0.006, z1, mats.closetWhite);
      addBox(parent, x0 + 0.004, x1 - 0.004, 0.065, yTop - 0.004, z0 + doorT + 0.001, z0 + doorT + 0.005, mats.cabinetGap);
      addBox(parent, x0, x1, 0.015, 0.064, z0 + 0.012, z0 + doorT + 0.005, mats.closetWhite);
      for (let i = 0; i < doors; i++) {
        const u0 = x0 + i * step + (i === 0 ? 0.002 : 0.003), u1 = x0 + (i + 1) * step - (i === doors - 1 ? 0.002 : 0.003);
        addBox(parent, u0, u1, 0.066, yTop - 0.003, z0, z0 + doorT, mats.cabinetWhiteDoor);
        drawHandle(handlePosForDoor(i, u0, u1));
      }
    } else if (faceDir === "+X") {
      addBox(parent, x0, x1 - doorT - 0.006, 0.015, yTop, z0, z1, mats.closetWhite);
      addBox(parent, x1 - doorT - 0.005, x1 - doorT - 0.001, 0.065, yTop - 0.004, z0 + 0.004, z1 - 0.004, mats.cabinetGap);
      addBox(parent, x1 - doorT - 0.005, x1 - 0.012, 0.015, 0.064, z0, z1, mats.closetWhite);
      for (let i = 0; i < doors; i++) {
        const u0 = z0 + i * step + (i === 0 ? 0.002 : 0.003), u1 = z0 + (i + 1) * step - (i === doors - 1 ? 0.002 : 0.003);
        addBox(parent, x1 - doorT, x1, 0.066, yTop - 0.003, u0, u1, mats.cabinetWhiteDoor);
        drawHandle(handlePosForDoor(i, u0, u1));
      }
    } else {
      addBox(parent, x0 + doorT + 0.006, x1, 0.015, yTop, z0, z1, mats.closetWhite);
      addBox(parent, x0 + doorT + 0.001, x0 + doorT + 0.005, 0.065, yTop - 0.004, z0 + 0.004, z1 - 0.004, mats.cabinetGap);
      addBox(parent, x0 + 0.012, x0 + doorT + 0.005, 0.015, 0.064, z0, z1, mats.closetWhite);
      for (let i = 0; i < doors; i++) {
        const u0 = z0 + i * step + (i === 0 ? 0.002 : 0.003), u1 = z0 + (i + 1) * step - (i === doors - 1 ? 0.002 : 0.003);
        addBox(parent, x0, x0 + doorT, 0.066, yTop - 0.003, u0, u1, mats.cabinetWhiteDoor);
        drawHandle(handlePosForDoor(i, u0, u1));
      }
    }
  }

  function addGardenShrub(parent, cx, cz, scale = 1.0, yBase = 0.24) {
    const g = placeGroup(parent, cx, yBase, cz, 0);
    g.scale.setScalar(scale);
    addPart(g, new THREE.CylinderGeometry(0.18, 0.14, 0.14, 16), mats.closetWhite, 0, 0.07, 0);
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

  function addPortableGrill3D(parent, cx, cz, rotY = 0) {
    const g = placeGroup(parent, cx, 0.016, cz, rotY);
    for (const sx of [-0.36, 0.36]) for (const sz of [-0.22, 0.22]) {
      addPart(g, new THREE.CylinderGeometry(0.018, 0.018, 0.78, 10), mats.chrome, sx, 0.39, sz);
    }
    addPart(g, new THREE.BoxGeometry(0.76, 0.04, 0.48), mats.darkFrame, 0, 0.18, 0);
    addPart(g, new THREE.BoxGeometry(0.84, 0.22, 0.52), mats.castIron, 0, 0.86, 0);
    addPart(g, new THREE.BoxGeometry(0.78, 0.20, 0.46), mats.inoxSatin, 0, 1.06, 0);
    addPart(g, new THREE.BoxGeometry(0.28, 0.03, 0.44), mats.oakWood, -0.56, 0.88, 0);
    addPart(g, new THREE.BoxGeometry(0.28, 0.03, 0.44), mats.oakWood, 0.56, 0.88, 0);
    return g;
  }

  // =========================================================================
  // NIVEL 1 (PLANTA EN L C-202 · 12.10 × 9.33 m + VESTÍBULO NORTE 0.98 m)
  // =========================================================================
  addBox(level1Group, 5.57, 7.20, -0.14, 0.00, -0.98, 0.00, mats.slabEdge);
  addBox(level1Group, 0.00, 7.20, -0.14, 0.00, 0.00, 6.46, mats.slabEdge);
  addBox(level1Group, 0.00, 12.10, -0.14, 0.00, 6.33, 9.33, mats.slabEdge);

  addFloorBox(level1Group, 5.72, 7.05, 0.00, 0.015, -0.83, 0.15, mats.woodFloor, 2.40, 2.16);
  addFloorBox(level1Group, 0.12, 7.05, 0.00, 0.015, 0.15, 3.11, mats.woodFloor, 2.40, 2.16);
  addFloorBox(level1Group, 2.65, 7.05, 0.00, 0.015, 3.11, 6.33, mats.woodFloor, 2.40, 2.16);
  addFloorBox(level1Group, 0.12, 2.53, 0.002, 0.018, 3.23, 6.33, mats.ivoryTile, 2.40, 2.40);
  addFloorBox(level1Group, 4.57, 5.94, 0.002, 0.020, 4.26, 5.82, mats.greyTile, 2.40, 2.40);
  addFloorBox(level1Group, 0.12, 4.73, 0.00, 0.015, 6.46, 9.13, mats.woodFloor, 2.40, 2.16);
  addFloorBox(level1Group, 4.85, 6.55, 0.002, 0.020, 6.46, 9.13, mats.greyTile, 2.40, 2.40);
  addFloorBox(level1Group, 7.29, 8.99, 0.002, 0.020, 6.46, 9.13, mats.greyTile, 2.40, 2.40);
  addFloorBox(level1Group, 9.11, 11.98, 0.00, 0.015, 6.46, 9.13, mats.woodFloor, 2.40, 2.16);

  // Envolvente Perimetral N1
  addWall(level1Group, 5.57, 7.20, -0.98, -0.83);
  addWall(level1Group, 5.57, 5.72, -0.83, 0.15);
  addWall(level1Group, 7.05, 7.20, -0.83, 0.00, WALL_H - 2.08, 2.08);
  addDoor(level1Group, 7.05, 0.00, 0.83, Math.PI / 2, 2.08, true);
  addWall(level1Group, 0.00, 5.72, 0.00, 0.15);
  addWall(level1Group, 7.05, 7.20, 0.00, 6.46);
  addWall(level1Group, 7.05, 12.10, 6.33, 6.46);
  addWall(level1Group, 11.98, 12.10, 6.33, 9.33);
  addWall(level1Group, 0.00, 12.10, 9.13, 9.33);
  addWindowSegment(level1Group, 0.00, 0.12, 0.15, 3.11, 0.04, WALL_H, 3, false);
  addWall(level1Group, 0.00, 0.12, 3.11, 6.46);
  addWall(level1Group, 0.00, 0.12, 6.46, 7.25);
  addWindowSegment(level1Group, 0.00, 0.12, 7.25, 8.95, 0.85, WALL_H, 2, false);
  addWall(level1Group, 0.00, 0.12, 8.95, 9.13);

  // Tabiques Interiores N1
  addWall(level1Group, 0.12, 2.53, 3.11, 3.23);
  addWall(level1Group, 2.53, 2.65, 3.11, 3.45);
  addWall(level1Group, 2.53, 2.65, 3.45, 4.35, WALL_H - 2.08, 2.08);
  addDoor(level1Group, 2.65, 3.45, 0.86, -Math.PI / 4);
  addWall(level1Group, 2.53, 2.65, 4.35, 6.33);
  addWall(level1Group, 0.12, 4.73, 6.33, 6.46);
  addWall(level1Group, 4.45, 4.57, 4.26, 6.33);
  addWall(level1Group, 4.57, 6.06, 4.14, 4.26);
  addWall(level1Group, 5.94, 6.06, 4.14, 4.40);
  addWall(level1Group, 5.94, 6.06, 5.12, 6.33);
  addWall(level1Group, 4.57, 5.94, 5.82, 5.94);
  addDoor(level1Group, 5.94, 4.40, 0.68, Math.PI);
  addWall(level1Group, 4.73, 4.85, 6.46, 9.13);
  addWall(level1Group, 6.55, 6.67, 6.46, 9.13);
  addWall(level1Group, 7.17, 7.29, 6.46, 9.13);
  addWall(level1Group, 8.99, 9.11, 6.46, 9.13);
  addDoor(level1Group, 5.70, 6.46, 0.78, Math.PI / 2);
  addDoor(level1Group, 8.10, 6.46, 0.78, Math.PI / 2);
  addDoor(level1Group, 4.73, 6.46, 0.85, Math.PI);
  addDoor(level1Group, 9.11, 6.46, 0.85, 0);

  // Escalera U N1 (1..6 continuos N1, 7..9 descanso Sur, 10..15 subiendo Norte)
  for (let i = 0; i < 6; i++) {
    const zA = 4.26 + i * 0.25;
    const hStep = ((i + 1) * FLOOR_H) / 15;
    addBox(level1Group, 3.55, 4.45, 0.015, hStep - 0.03, zA, zA + 0.25, mats.wallBody);
    addBox(level1Group, 3.55, 4.45, hStep - 0.03, hStep, zA - 0.008, zA + 0.25, mats.oakWood);
  }
  addBox(level1Group, 3.55, 4.45, 0.015, (7 * FLOOR_H) / 15 - 0.03, 5.76, 6.33, mats.wallBody);
  addBox(level1Group, 3.55, 4.45, (7 * FLOOR_H) / 15 - 0.03, (7 * FLOOR_H) / 15, 5.76, 6.33, mats.oakWood);
  addBox(level1Group, 2.65, 3.55, (8 * FLOOR_H) / 15 - 0.22, (9 * FLOOR_H) / 15 - 0.03, 5.76, 6.33, mats.wallBody);
  addBox(level1Group, 2.65, 3.55, (9 * FLOOR_H) / 15 - 0.03, (9 * FLOOR_H) / 15, 5.76, 6.33, mats.oakWood);
  for (let i = 9; i < 15; i++) {
    const k = i - 9;
    const zB = 5.76 - k * 0.25;
    const hStep = ((i + 1) * FLOOR_H) / 15;
    addBox(level1Group, 2.65, 3.55, Math.max(0.015, hStep - 0.22), hStep - 0.03, zB - 0.25, zB, mats.wallBody);
    addBox(level1Group, 2.65, 3.55, hStep - 0.03, hStep, zB - 0.25, zB + 0.008, mats.oakWood);
  }
  addBox(level1Group, 3.53, 3.57, 0.015, FLOOR_H, 4.26, 5.76, mats.wallBody);

  // Mobiliario N1
  addBox(level1Group, 0.85, 3.55, 0.015, 0.024, 0.45, 2.75, mats.rug);
  addDetailedSofa(level1Group, 2.15, 0.65, 2.00, 0.84, Math.PI);
  addDetailedCoffeeTable(level1Group, 2.15, 1.72, 0.44, 0.26, 0.36);
  addDetailedTVConsole(level1Group, 2.15, 2.86, 1.44, 0);
  addDetailedDiningTable(level1Group, 5.15, 1.75, 0.54, true);
  for (let c = 0; c < 4; c++) {
    const a = (Math.PI / 4) + (c * Math.PI) / 2;
    const cx = 5.15 + Math.cos(a) * 0.58, cz = 1.75 + Math.sin(a) * 0.58;
    addDetailedDiningChair(level1Group, cx, cz, Math.atan2(-(5.15 - cx), -(1.75 - cz)));
  }

  // Cocina N1
  addLowerCabinetRow(level1Group, 0.14, 0.74, 3.60, 6.30, 0.018, 0.86, "+X", 5);
  addBox(level1Group, 0.12, 0.76, 0.86, 0.90, 3.60, 4.30, mats.quartz);
  addBox(level1Group, 0.12, 0.76, 0.86, 0.90, 4.82, 6.32, mats.quartz);
  addWallTilePanel(level1Group, 0.12, 0.14, 0.90, 1.56, 3.60, 6.30, mats.subwayTile, 0.81, 0.856);
  addLavaderoInox3D(level1Group, 0.44, 4.56, 0.90, Math.PI / 2, 0.46, 0.38, 0.17);
  addEncimeraGasFDV60(level1Group, 0.44, 5.65, 0.90, Math.PI / 2);
  addHornoNeo20FDV(level1Group, 0.73, 5.65, Math.PI / 2);
  addUpperCabinetRow(level1Group, 0.14, 0.48, 3.60, 5.30, 1.56, WALL_H - 0.035, "+X", 4);
  addUpperCabinetRow(level1Group, 0.14, 0.48, 5.30, 6.00, 1.70, WALL_H - 0.035, "+X", 2);
  addCampanaFDVClass60(level1Group, 0.14, 5.65, 1.56, Math.PI / 2);
  addRefriNegra3D(level1Group, 2.10, 5.85, Math.PI, 0.70, 1.80, 0.64);

  // Baños N1
  addWallTilePanel(level1Group, 4.57, 5.94, 0.02, WALL_H - 0.04, 4.26, 4.276, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 4.57, 4.586, 0.02, WALL_H - 0.04, 4.26, 5.82, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 4.57, 5.94, 0.02, WALL_H - 0.04, 5.804, 5.82, mats.bathWallTile, 1.20, 1.20);
  addDetailedVanity(level1Group, 4.82, 4.65, 0.52, Math.PI / 2, true);
  addDetailedToilet(level1Group, 4.92, 5.38, Math.PI / 2);

  addWallTilePanel(level1Group, 4.85, 6.55, 0.02, WALL_H - 0.04, 9.114, 9.13, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 4.85, 4.866, 0.02, WALL_H - 0.04, 6.46, 9.13, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 6.534, 6.55, 0.02, WALL_H - 0.04, 6.46, 9.13, mats.bathWallTile, 1.20, 1.20);
  addBox(level1Group, 4.85, 6.55, 0.016, 0.095, 8.18, 8.26, mats.greyTile);
  addDetailedShowerZ(level1Group, 8.22, 4.86, 6.54, 5.70, 9.11, "S");
  addDetailedVanity(level1Group, 6.30, 6.95, 0.62, -Math.PI / 2, true);
  addDetailedToilet(level1Group, 5.20, 7.75, Math.PI / 2);

  addWallTilePanel(level1Group, 7.29, 8.99, 0.02, WALL_H - 0.04, 9.114, 9.13, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 7.29, 7.306, 0.02, WALL_H - 0.04, 6.46, 9.13, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level1Group, 8.974, 8.99, 0.02, WALL_H - 0.04, 6.46, 9.13, mats.bathWallTile, 1.20, 1.20);
  addBox(level1Group, 7.29, 8.99, 0.016, 0.095, 8.18, 8.26, mats.greyTile);
  addDetailedShowerZ(level1Group, 8.22, 7.30, 8.98, 8.14, 9.11, "S");
  addDetailedVanity(level1Group, 7.54, 6.95, 0.62, Math.PI / 2, true);
  addDetailedToilet(level1Group, 8.64, 7.75, -Math.PI / 2);

  // Dormitorios N1 + Clósets y=0.015..2.47
  addClosetMIAMI(level1Group, 0.14, 0.72, 7.45, 9.11, "+X", 3, 2.47);
  addClosetMIAMI(level1Group, 4.13, 4.71, 6.48, 9.11, "-X", 4, 2.47);
  addBox(level1Group, 1.35, 3.55, 0.015, 0.024, 6.95, 8.85, mats.rug);
  addDetailedBed(level1Group, 2.45, 8.05, 1.56, 1.98, 0, "both");

  addClosetMIAMI(level1Group, 9.13, 9.71, 6.48, 9.11, "+X", 4, 2.47);
  addDetailedBed(level1Group, 10.95, 8.05, 1.05, 1.92, 0, "left");

  // Zócalos N1 (7 cm SPC)
  addZocalo(level1Group, 0.12, 5.72, 0.151, 0.165, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 7.035, 7.049, 0.00, 6.33, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 0.12, 2.53, 3.095, 3.109, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 0.72, 4.13, 9.115, 9.129, 0.07, mats.zocaloSPC);
  addZocalo(level1Group, 9.71, 11.98, 9.115, 9.129, 0.07, mats.zocaloSPC);

  // =========================================================================
  // NIVEL 2 AZOTEA (100% PORCELANATO GRIS 60x60 + SALA ESTAR + B-V + TERRAZA + LAVANDERÍA + ÁREAS VERDES)
  // =========================================================================
  addBox(level2Group, 0.00, 7.20, -0.16, 0.00, 0.00, 4.26, mats.slabEdge);
  addBox(level2Group, 0.00, 2.65, -0.16, 0.00, 4.26, 6.33, mats.slabEdge);
  addBox(level2Group, 4.45, 7.20, -0.16, 0.00, 4.26, 6.33, mats.slabEdge);
  addBox(level2Group, 0.00, 12.10, -0.16, 0.00, 6.33, 9.33, mats.slabEdge);

  addFloorBox(level2Group, 0.66, 2.27, 0.00, 0.016, 2.04, 8.06, mats.greyTile, 2.40, 2.40);
  addFloorBox(level2Group, 2.27, 7.05, 0.00, 0.016, 6.46, 8.06, mats.greyTile, 2.40, 2.40);
  addFloorBox(level2Group, 2.27, 7.05, 0.00, 0.016, 0.15, 4.14, mats.greyTile, 2.40, 2.40);
  addFloorBox(level2Group, 4.45, 7.05, 0.00, 0.016, 4.14, 6.46, mats.greyTile, 2.40, 2.40);
  addFloorBox(level2Group, 7.29, 9.80, 0.00, 0.016, 6.46, 9.13, mats.greyTile, 2.40, 2.40);

  addFloorBox(level2Group, 0.12, 0.54, 0.00, 0.24, 0.15, 9.13, mats.grass, 2.60, 2.60);
  addFloorBox(level2Group, 0.66, 2.27, 0.00, 0.24, 0.15, 1.92, mats.grass, 2.60, 2.60);
  addFloorBox(level2Group, 0.66, 6.67, 0.00, 0.24, 8.06, 9.13, mats.grass, 2.60, 2.60);
  addFloorBox(level2Group, 9.80, 11.98, 0.00, 0.24, 6.46, 9.13, mats.grass, 2.60, 2.60);

  addWall(level2Group, 0.66, 2.27, 1.92, 2.04, 0.30, 0);
  addWall(level2Group, 0.66, 6.67, 7.94, 8.06, 0.30, 0);
  addWall(level2Group, 9.68, 9.80, 6.46, 9.13, 0.30, 0);

  addWall(level2Group, 0.00, 0.12, 0.00, 9.33, 0.60, 0);
  addBalconyRail(level2Group, 0.54, 0.66, 0.15, 9.13, 1.20, 0.30);
  addWall(level2Group, 0.00, 7.20, 0.00, 0.15);
  addWall(level2Group, 7.05, 7.20, 0.15, 6.46);
  addWall(level2Group, 2.27, 2.39, 0.15, 1.15);
  addWindowSegment(level2Group, 2.27, 2.39, 1.15, 4.14, 0.04, WALL_H, 3, true);
  addWall(level2Group, 0.00, 6.67, 9.13, 9.33, 2.50, 0);
  addWall(level2Group, 6.67, 7.29, 6.46, 9.33);
  addWall(level2Group, 7.29, 12.10, 6.33, 6.46, 2.50, 0);
  addWall(level2Group, 7.29, 12.10, 9.13, 9.33, 2.50, 0);
  addWall(level2Group, 11.98, 12.10, 6.33, 9.33, 1.80, 0);

  addWall(level2Group, 4.45, 4.57, 4.26, 6.33);
  addWall(level2Group, 4.57, 6.06, 4.14, 4.26);
  addWall(level2Group, 5.94, 6.06, 4.14, 4.40);
  addWall(level2Group, 5.94, 6.06, 5.12, 6.33);
  addWall(level2Group, 4.57, 5.94, 5.82, 5.94);
  addDoor(level2Group, 5.94, 4.40, 0.68, Math.PI);
  addWallTilePanel(level2Group, 4.57, 5.94, 0.02, WALL_H - 0.04, 4.26, 4.276, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(level2Group, 4.57, 4.586, 0.02, WALL_H - 0.04, 4.26, 5.82, mats.bathWallTile, 1.20, 1.20);
  addDetailedVanity(level2Group, 4.82, 4.65, 0.52, Math.PI / 2, true);
  addDetailedToilet(level2Group, 4.92, 5.38, Math.PI / 2);

  addWall(level2Group, 2.53, 2.65, 4.26, 6.33);
  addWall(level2Group, 2.65, 4.45, 6.20, 6.33);
  addBalconyRail(level2Group, 2.65, 3.55, 4.20, 4.30, 0.95, 0.04);
  for (let i = 0; i < 6; i++) {
    const zB = 4.26 + i * 0.25;
    const yTop = -(i + 1) * (FLOOR_H / 15) + 0.04;
    addBox(level2Group, 2.65, 3.55, yTop - 0.14, yTop - 0.02, zB, zB + 0.25, mats.wallBody);
    addBox(level2Group, 2.65, 3.55, yTop - 0.02, yTop + 0.01, zB - 0.008, zB + 0.25, mats.oakWood);
  }

  addBox(level2Group, 3.20, 6.10, 0.016, 0.025, 0.45, 2.55, mats.rug);
  addDetailedSofa(level2Group, 4.65, 0.72, 1.95, 0.82, Math.PI);
  addDetailedCoffeeTable(level2Group, 4.65, 1.65, 0.44, 0.26, 0.36);
  addDetailedArmchair(level2Group, 6.10, 1.55, -Math.PI / 2, mats.fabricCream);
  addDetailedTVConsole(level2Group, 4.65, 2.75, 1.40, 0);

  addDetailedSofa(level2Group, 1.35, 4.40, 1.60, 0.76, -Math.PI / 2, mats.oakWood, mats.fabricWarm);
  addPortableGrill3D(level2Group, 1.45, 6.75, Math.PI / 2);

  addLavarropaAmazonas3D(level2Group, 8.95, 8.65, Math.PI);
  addWasher3D(level2Group, 8.20, 8.65, Math.PI);

  addGardenShrub(level2Group, 0.33, 4.50, 0.60, 0.24);
  addGardenShrub(level2Group, 1.45, 1.05, 0.85, 0.24);
  addGardenShrub(level2Group, 3.65, 8.55, 0.95, 0.24);
  addGardenShrub(level2Group, 10.90, 7.80, 1.00, 0.24);

  addZocalo(level2Group, 2.39, 7.05, 0.151, 0.165, 0.10, mats.zocaloGris);
  addZocalo(level2Group, 7.035, 7.049, 0.15, 6.33, 0.10, mats.zocaloGris);
  addZocalo(level2Group, 7.29, 9.68, 6.461, 6.475, 0.10, mats.zocaloGris);

  addBox(roofGroup, 2.27, 7.20, WALL_H + 0.01, WALL_H + 0.09, 0.00, 4.26, mats.roofGlass);
  addBox(roofGroup, 4.45, 7.20, WALL_H + 0.01, WALL_H + 0.09, 4.26, 6.33, mats.roofGlass);

  const n1Labels = [
    ["SALA - COMEDOR", "6.80 × 2.96 m", 3.55, 1.85, 1.65],
    ["COCINA", "2.41 × 3.10 m", 1.35, 1.75, 4.75],
    ["B-V N1", "1.37 × 1.56 m", 5.25, 1.70, 5.05],
    ["DORM. 1", "3.41 × 2.67 m", 2.45, 1.75, 7.85],
    ["BAÑO 1", "1.70 × 2.67 m", 5.70, 1.70, 7.85],
    ["BAÑO 2", "1.70 × 2.67 m", 8.15, 1.70, 7.85],
    ["DORM. 2", "2.27 × 2.67 m", 10.65, 1.75, 7.85],
  ];
  for (const [t, d, lx, ly, lz] of n1Labels) {
    const sp = makeRoomLabelSprite(THREE, t, d); sp.position.set(px(lx), ly, pz(lz)); labelsGroupN1.add(sp);
  }

  const n2Labels = [
    ["SALA ESTAR N2", "4.77 × 2.66 m", 4.65, 1.85, 1.55],
    ["TERRAZA OESTE", "1.61 × 6.37 m", 1.45, 1.55, 4.90],
    ["BAÑO VIS N2", "1.37 × 1.56 m", 5.25, 1.70, 5.05],
    ["LAVANDERÍA N2", "2.61 × 2.67 m", 8.55, 1.65, 7.80],
    ["ÁREA VERDE", "Jardines +30 cm", 3.65, 1.45, 8.60],
  ];
  for (const [t, d, lx, ly, lz] of n2Labels) {
    const sp = makeRoomLabelSprite(THREE, t, d); sp.position.set(px(lx), ly, pz(lz)); labelsGroupN2.add(sp);
  }

  const guideMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 });
  for (const [gx, gz] of [[0.05, 0.05], [7.15, 0.05], [0.05, 9.28], [12.05, 9.28]]) {
    const geom = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(px(gx), 0.1, pz(gz)),
      new THREE.Vector3(px(gx), 5.6, pz(gz)),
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
  let riseActive = false, riseElapsed = 0;
  const RISE_DURATION = 1.45;

  function easeOutCubic(t) { const c = Math.max(0, Math.min(1, t)); return 1 - Math.pow(1 - c, 3); }

  function syncLabelsVisibility() {
    labelsGroupN1.visible = labelsEnabled && !riseActive && (mode === "n1" || mode === "exploded");
    labelsGroupN2.visible = labelsEnabled && !riseActive && (mode === "stacked" || mode === "exploded" || mode === "n2");
  }

  function playRiseAnimation() {
    riseActive = true; riseElapsed = 0;
    level1Group.scale.y = 0.015;
    level2Group.scale.y = 0.015;
    if (n2VisibleTarget) {
      level2Group.visible = false;
      level2Group.position.y = FLOOR_H * 0.72;
    }
    syncLabelsVisibility();
  }

  function setMode(nextMode) {
    mode = nextMode || "stacked";
    riseActive = false;
    level1Group.scale.y = 1.0;
    level2Group.scale.y = 1.0;
    if (mode === "stacked") {
      level1Group.visible = true; level2Group.visible = true; n2VisibleTarget = true; targetY = FLOOR_H; guideLinesGroup.visible = false;
    } else if (mode === "exploded") {
      level1Group.visible = true; level2Group.visible = true; n2VisibleTarget = true; targetY = EXPLODED_Y; guideLinesGroup.visible = true;
    } else if (mode === "n1") {
      level1Group.visible = true; level2Group.visible = false; n2VisibleTarget = false; guideLinesGroup.visible = false;
    } else if (mode === "n2") {
      level1Group.visible = false; level2Group.visible = true; n2VisibleTarget = true; targetY = 0.0; guideLinesGroup.visible = false;
    }
    syncLabelsVisibility();
  }

  function updateAnimation(dt = 0.016) {
    if (riseActive) {
      riseElapsed += dt;
      const p1 = easeOutCubic(riseElapsed / 0.68);
      level1Group.scale.y = 0.015 + 0.985 * p1;
      if (n2VisibleTarget && riseElapsed >= 0.48) {
        level2Group.visible = true;
        const p2 = easeOutCubic((riseElapsed - 0.48) / 0.85);
        level2Group.scale.y = 0.015 + 0.985 * p2;
        level2Group.position.y = FLOOR_H * 0.72 + (targetY - FLOOR_H * 0.72) * p2;
      }
      if (riseElapsed >= RISE_DURATION) {
        riseActive = false;
        level1Group.scale.y = 1.0; level2Group.scale.y = 1.0;
        if (n2VisibleTarget) { level2Group.visible = true; level2Group.position.y = targetY; }
        syncLabelsVisibility();
      }
      return;
    }
    if (!n2VisibleTarget) return;
    level2Group.position.y += (targetY - level2Group.position.y) * Math.min(1, dt * 8.0);
  }

  function setLabelsVisible(visible) { labelsEnabled = Boolean(visible); syncLabelsVisibility(); }
  function setRoofVisible(visible) { roofGroup.visible = Boolean(visible); }

  syncLabelsVisibility();

  return {
    root, level1Group, level2Group, roofGroup, labelsGroupN1, labelsGroupN2, guideLinesGroup,
    setMode, getMode: () => mode, playRiseAnimation, updateAnimation, setLabelsVisible, setRoofVisible,
    dims: { width: 12.10, mainWidth: 12.10, length: 9.33, wallHeight: WALL_H, floorHeight: FLOOR_H, centerX: CX, centerZ: CZ },
  };
}
