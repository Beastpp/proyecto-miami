import { createProFurniture } from './ar-furniture-pro.js?v=2';

/**
 * Dpto. C-105 Flat + Terraza Este (1 Dorm + W-CL · 94.62 m²)
 * Modelo 3D Arquitectónico CAD-Exacto 1:1 (Proyecto MIAMI · Torre C · Piso 1)
 * Interior 5.15 × 10.89 m + Baño Visitas / Ducto + Terraza Este 2.48 m ancho (Muro H=2.50m)
 */

const CX = 4.25;   // Centro en X (0.00..8.50 m)
const CZ = 6.275;  // Centro en Z (0.00..12.55 m)
const WALL_H = 2.49;
const TERRAZA_WALL_H = 2.50;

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
  };
}

function makeMaterials(THREE, texs) {
  return {
    wallBody: new THREE.MeshStandardMaterial({ color: 0xe3ded4, roughness: 0.90, metalness: 0.01 }),
    wallCap: new THREE.MeshStandardMaterial({ color: 0x4b4945, roughness: 0.78, metalness: 0.04 }),
    slabEdge: new THREE.MeshStandardMaterial({ color: 0xcfcac0, roughness: 0.90, metalness: 0.02 }),
    woodFloor: new THREE.MeshStandardMaterial({ map: texs.woodMap, bumpMap: texs.woodMap, bumpScale: 0.012, roughness: 0.60, metalness: 0.03 }),
    greyTile: new THREE.MeshStandardMaterial({ color: 0xc6ccd4, map: texs.greyTileMap, roughness: 0.52, metalness: 0.04 }),
    ivoryTile: new THREE.MeshStandardMaterial({ color: 0xe8e1d4, map: texs.ivoryTileMap, roughness: 0.48, metalness: 0.03 }),
    oakWood: new THREE.MeshStandardMaterial({ color: 0xb78452, roughness: 0.54, metalness: 0.04 }),
    walnutWood: new THREE.MeshStandardMaterial({ color: 0x6b4c33, roughness: 0.50, metalness: 0.05 }),
    darkWood: new THREE.MeshStandardMaterial({ color: 0x453528, roughness: 0.58, metalness: 0.05 }),
    closetWhite: new THREE.MeshStandardMaterial({ color: 0xe8e4dc, roughness: 0.48, metalness: 0.02 }),
    cabinetWhiteDoor: new THREE.MeshStandardMaterial({ color: 0xede9e1, roughness: 0.42, metalness: 0.03 }),
    cabinetGap: new THREE.MeshStandardMaterial({ color: 0x3b3f46, roughness: 0.74, metalness: 0.10 }),
    woodMelamine: new THREE.MeshStandardMaterial({ map: texs.woodMelMap, roughness: 0.50, metalness: 0.04 }),
    subwayTile: new THREE.MeshStandardMaterial({ map: texs.subwayMap, roughness: 0.28, metalness: 0.04 }),
    bathWallTile: new THREE.MeshStandardMaterial({ map: texs.bathWallMap, roughness: 0.26, metalness: 0.04 }),
    cedarWood: new THREE.MeshStandardMaterial({ color: 0x7b4226, roughness: 0.46, metalness: 0.05 }),
    glossWhiteDoor: new THREE.MeshStandardMaterial({ color: 0xf0eee8, roughness: 0.24, metalness: 0.06 }),
    zocaloSPC: new THREE.MeshStandardMaterial({ color: 0xa67648, roughness: 0.50, metalness: 0.04 }),
    zocaloGris: new THREE.MeshStandardMaterial({ color: 0x8e969e, roughness: 0.46, metalness: 0.06 }),
    zocaloMarfil: new THREE.MeshStandardMaterial({ color: 0xcfc7b8, roughness: 0.48, metalness: 0.04 }),
    castIron: new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.78, metalness: 0.35 }),
    burnerAlum: new THREE.MeshStandardMaterial({ color: 0xb8bec6, roughness: 0.34, metalness: 0.62 }),
    porcelain: new THREE.MeshStandardMaterial({ color: 0xf1efea, roughness: 0.22, metalness: 0.04 }),
    porcelainInner: new THREE.MeshStandardMaterial({ color: 0xdbe0e5, roughness: 0.26, metalness: 0.05 }),
    quartz: new THREE.MeshStandardMaterial({ color: 0xeeebe4, roughness: 0.28, metalness: 0.06 }),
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

export function createC105FlatModel(THREE) {
  const texs = buildTextures(THREE);
  const mats = makeMaterials(THREE, texs);

  const root = new THREE.Group();
  root.name = "C105";

  const level1Group = new THREE.Group();
  level1Group.name = "Planta_C105";

  const wallsGroup = new THREE.Group();
  wallsGroup.name = "Muros_C105";
  level1Group.add(wallsGroup);

  const furnitureGroup = new THREE.Group();
  furnitureGroup.name = "Mobiliario_C105";
  level1Group.add(furnitureGroup);

  const roofGroup = new THREE.Group();
  roofGroup.name = "Techo_C105";
  roofGroup.visible = false;
  level1Group.add(roofGroup);

  const labelsGroup = new THREE.Group();
  labelsGroup.name = "Cotas_C105";
  level1Group.add(labelsGroup);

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
    if (topH - sillH <= 0.05) return;
    const isNS = (x1 - x0) < (z1 - z0);
    const cx = (x0 + x1) * 0.5;
    const cz = (z0 + z1) * 0.5;

    if (isNS) {
      addBox(parent, cx - 0.026, cx + 0.026, sillH, sillH + 0.032, z0, z1, mats.novaAlum || mats.novaRail);
      addBox(parent, cx - 0.026, cx + 0.026, topH - 0.04, topH, z0, z1, mats.novaAlum || mats.novaRail);
      addBox(parent, cx - 0.026, cx + 0.026, sillH, topH, z0, z0 + 0.022, mats.novaAlum || mats.novaRail);
      addBox(parent, cx - 0.026, cx + 0.026, sillH, topH, z1 - 0.022, z1, mats.novaAlum || mats.novaRail);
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
        const hMat = mats.chrome || mats.novaAlum;
        for (let i = 1; i < panes; i++) {
          const mz = z0 + ((z1 - z0) * i) / panes;
          addBox(parent, cx - 0.022, cx + 0.022, 0.96, 1.26, mz + 0.047, mz + 0.063, hMat);
        }
      }
    } else {
      addBox(parent, x0, x1, sillH, sillH + 0.032, cz - 0.026, cz + 0.026, mats.novaAlum || mats.novaRail);
      addBox(parent, x0, x1, topH - 0.04, topH, cz - 0.026, cz + 0.026, mats.novaAlum || mats.novaRail);
      addBox(parent, x0, x0 + 0.022, sillH, topH, cz - 0.026, cz + 0.026, mats.novaAlum || mats.novaRail);
      addBox(parent, x1 - 0.022, x1, sillH, topH, cz - 0.026, cz + 0.026, mats.novaAlum || mats.novaRail);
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
        const hMat = mats.chrome || mats.novaAlum;
        for (let i = 1; i < panes; i++) {
          const mx = x0 + ((x1 - x0) * i) / panes;
          addBox(parent, mx + 0.047, mx + 0.063, 0.96, 1.26, cz - 0.022, cz + 0.022, hMat);
        }
      }
    }
  }

  function addWindowSegmentZ(parent, x0, x1, z0, z1, sillH, topH = WALL_H, panes = 3, isMampara = false) {
    return addWindowSegment(parent, x0, x1, z0, z1, sillH, topH, panes, isMampara);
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

  function addClosetMIAMI(parent, x0, x1, z0, z1, faceDir, numDoors, yTop = 2.47) {
    const doorT = 0.020;
    const isXFace = (faceDir === "+X" || faceDir === "-X");
    const span = isXFace ? (z1 - z0) : (x1 - x0);
    const doors = numDoors || Math.max(1, Math.round(span / 0.55));
    const step = span / doors;
    const drawHandle = (uPos) => {
      const y0 = 0.88, y1 = 1.48, p1a = 0.97, p1b = 1.00, p2a = 1.36, p2b = 1.39;
      if (faceDir === "+Z") {
        addBox(parent, uPos - 0.007, uPos + 0.007, p1a, p1b, z1 + 0.001, z1 + 0.027, mats.aluminumPost);
        addBox(parent, uPos - 0.007, uPos + 0.007, p2a, p2b, z1 + 0.001, z1 + 0.027, mats.aluminumPost);
        addBox(parent, uPos - 0.008, uPos + 0.008, y0, y1, z1 + 0.028, z1 + 0.044, mats.aluminumHandle);
      } else if (faceDir === "+X") {
        addBox(parent, x1 + 0.001, x1 + 0.027, p1a, p1b, uPos - 0.007, uPos + 0.007, mats.aluminumPost);
        addBox(parent, x1 + 0.001, x1 + 0.027, p2a, p2b, uPos - 0.007, uPos + 0.007, mats.aluminumPost);
        addBox(parent, x1 + 0.028, x1 + 0.044, y0, y1, uPos - 0.008, uPos + 0.008, mats.aluminumHandle);
      } else if (faceDir === "-X") {
        addBox(parent, x0 - 0.027, x0 - 0.001, p1a, p1b, uPos - 0.007, uPos + 0.007, mats.aluminumPost);
        addBox(parent, x0 - 0.027, x0 - 0.001, p2a, p2b, uPos - 0.007, uPos + 0.007, mats.aluminumPost);
        addBox(parent, x0 - 0.044, x0 - 0.028, y0, y1, uPos - 0.008, uPos + 0.008, mats.aluminumHandle);
      }
    };
    const handlePosForDoor = (i, u0, u1) => {
      if (doors === 1) return u0 + 0.055;
      if (i % 2 === 0) return (i + 1 < doors) ? (u1 - 0.048) : (u0 + 0.048);
      return u0 + 0.048;
    };
    if (faceDir === "+Z") {
      addBox(parent, x0, x1, 0.015, yTop, z0, z1 - doorT - 0.006, mats.closetWhite);
      addBox(parent, x0 + 0.004, x1 - 0.004, 0.065, yTop - 0.004, z1 - doorT - 0.005, z1 - doorT - 0.001, mats.cabinetGap);
      for (let i = 0; i < doors; i++) {
        const u0 = x0 + i * step + 0.003, u1 = x0 + (i + 1) * step - 0.003;
        addBox(parent, u0, u1, 0.066, yTop - 0.003, z1 - doorT, z1, mats.cabinetWhiteDoor);
        drawHandle(handlePosForDoor(i, u0, u1));
      }
    } else if (faceDir === "+X") {
      addBox(parent, x0, x1 - doorT - 0.006, 0.015, yTop, z0, z1, mats.closetWhite);
      addBox(parent, x1 - doorT - 0.005, x1 - doorT - 0.001, 0.065, yTop - 0.004, z0 + 0.004, z1 - 0.004, mats.cabinetGap);
      for (let i = 0; i < doors; i++) {
        const u0 = z0 + i * step + 0.003, u1 = z0 + (i + 1) * step - 0.003;
        addBox(parent, x1 - doorT, x1, 0.066, yTop - 0.003, u0, u1, mats.cabinetWhiteDoor);
        drawHandle(handlePosForDoor(i, u0, u1));
      }
    } else if (faceDir === "-X") {
      addBox(parent, x0 + doorT + 0.006, x1, 0.015, yTop, z0, z1, mats.closetWhite);
      addBox(parent, x0 + doorT + 0.001, x0 + doorT + 0.005, 0.065, yTop - 0.004, z0 + 0.004, z1 - 0.004, mats.cabinetGap);
      for (let i = 0; i < doors; i++) {
        const u0 = z0 + i * step + 0.003, u1 = z0 + (i + 1) * step - 0.003;
        addBox(parent, x0, x0 + doorT, 0.066, yTop - 0.003, u0, u1, mats.cabinetWhiteDoor);
        drawHandle(handlePosForDoor(i, u0, u1));
      }
    }
  }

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
    } else {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.016, 10, 24), mats.porcelain);
      rim.rotation.x = Math.PI / 2; rim.scale.set(1.22, 0.88, 1); rim.position.set(0, 0.786, 0.025); g.add(rim);
      const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.125, 0.022, 22), mats.porcelainInner);
      inner.scale.set(1.20, 1, 0.86); inner.position.set(0, 0.775, 0.025); g.add(inner);
      addPart(g, new THREE.CylinderGeometry(0.024, 0.024, 0.008, 14), mats.chrome, 0, 0.787, 0.025);
      addPart(g, new THREE.CylinderGeometry(0.022, 0.024, 0.01, 14), mats.chrome, 0, 0.785, -0.155);
      addPart(g, new THREE.CylinderGeometry(0.015, 0.017, 0.13, 14), mats.chrome, 0, 0.85, -0.155);
    }
    addPart(g, new THREE.BoxGeometry(width * 0.836, 0.736, 0.014), mats.inoxSatin, 0, 1.48, -0.214);
    addPart(g, new THREE.BoxGeometry(width * 0.82, 0.72, 0.022), mats.mirrorGlass, 0, 1.48, -0.206);
    return g;
  }

  function addEncimeraGasFDV60(parent, cx, cz, yTop, rotY = 0) {
    const g = placeGroup(parent, cx, yTop, cz, rotY);
    addPart(g, new THREE.BoxGeometry(0.60, 0.018, 0.51), mats.blackGlass, 0, 0.009, 0);
    const burners = [[-0.145, 0.065, 0.062], [-0.145, -0.125, 0.042], [0.145, -0.125, 0.042], [0.145, 0.065, 0.030]];
    for (const [bx, bz, r] of burners) {
      addPart(g, new THREE.CylinderGeometry(r * 0.92, r, 0.016, 18), mats.burnerAlum, bx, 0.024, bz);
      addPart(g, new THREE.CylinderGeometry(r * 0.96, r * 0.96, 0.008, 18), mats.castIron, bx, 0.034, bz);
    }
    return g;
  }

  function addHornoNeo20FDV(parent, cx, cz, rotY = 0) {
    const g = placeGroup(parent, cx, 0.44, cz, rotY);
    addPart(g, new THREE.BoxGeometry(0.595, 0.595, 0.028), mats.blackGlass, 0, 0, 0);
    addPart(g, new THREE.BoxGeometry(0.595, 0.10, 0.032), mats.inoxSatin, 0, 0.245, 0);
    addPart(g, new THREE.BoxGeometry(0.48, 0.018, 0.036), mats.chrome, 0, 0.14, 0.024);
  }

  function addLavaderoInox3D(parent, cx, cz, yTop, rotY = 0, wL = 0.48, wD = 0.40, depth = 0.17) {
    const g = placeGroup(parent, cx, yTop, cz, rotY);
    const rimW = 0.022, inW = wL - rimW * 2, inD = wD - rimW * 2, t = 0.008;
    addPart(g, new THREE.BoxGeometry(wL, 0.008, rimW), mats.inoxSatin, 0, 0.004, -(inD + rimW) * 0.5);
    addPart(g, new THREE.BoxGeometry(wL, 0.008, rimW), mats.inoxSatin, 0, 0.004, (inD + rimW) * 0.5);
    addPart(g, new THREE.BoxGeometry(rimW, 0.008, inD), mats.inoxSatin, -(inW + rimW) * 0.5, 0.004, 0);
    addPart(g, new THREE.BoxGeometry(rimW, 0.008, inD), mats.inoxSatin, (inW + rimW) * 0.5, 0.004, 0);
    addPart(g, new THREE.BoxGeometry(inW, 0.008, inD), mats.inoxSinkInner, 0, -depth + 0.004, 0);
    addPart(g, new THREE.BoxGeometry(inW + t * 2, depth, t), mats.inoxSinkInner, 0, -depth * 0.5, -inD * 0.5);
    addPart(g, new THREE.BoxGeometry(inW + t * 2, depth, t), mats.inoxSinkInner, 0, -depth * 0.5, inD * 0.5);
    addPart(g, new THREE.BoxGeometry(t, depth, inD), mats.inoxSinkInner, -inW * 0.5, -depth * 0.5, 0);
    addPart(g, new THREE.BoxGeometry(t, depth, inD), mats.inoxSinkInner, inW * 0.5, -depth * 0.5, 0);
    const fz = -(wD * 0.5 + 0.042);
    addPart(g, new THREE.CylinderGeometry(0.020, 0.022, 0.14, 14), mats.chrome, 0, 0.07, fz);
    return g;
  }

  function addLavarropaAmazonas3D(parent, cx, cz, rotY = 0) {
    const g = placeGroup(parent, cx, 0.015, cz, rotY);
    addPart(g, new THREE.BoxGeometry(0.56, 0.85, 0.54), mats.porcelain, 0, 0.425, 0);
    addPart(g, new THREE.BoxGeometry(0.46, 0.05, 0.40), mats.porcelainInner, 0, 0.855, 0.02);
    return g;
  }

  function addRefriNegra3D(parent, cx, cz, rotY = 0, W = 0.72, H = 1.80, D = 0.64) {
    const g = placeGroup(parent, cx, 0.015, cz, rotY);
    addPart(g, new THREE.BoxGeometry(W, H, D - 0.05), mats.blackFridge, 0, H * 0.5, -0.025);
    addPart(g, new THREE.BoxGeometry(W - 0.01, H - 0.02, 0.045), mats.blackFridge, 0, H * 0.5, D * 0.5 - 0.025);
    addPart(g, new THREE.BoxGeometry(0.15, 0.25, 0.012), mats.blackGlass, -W * 0.25, 1.18, D * 0.5 + 0.002);
    return g;
  }

  function addCampanaFDVClass60(parent, wallX, wallZ, yBottom, rotY = 0) {
    const g = placeGroup(parent, wallX, yBottom, wallZ, rotY);
    addPart(g, new THREE.BoxGeometry(0.60, 0.14, 0.49), mats.inoxSatin, 0, 0.07, 0.245);
    addPart(g, new THREE.BoxGeometry(0.52, 0.006, 0.32), mats.darkFrame, 0, -0.002, 0.27);
    return g;
  }

  function addUpperCabinetRow(parent, x0, x1, z0, z1, y0, y1, faceDir, numDoors) {
    const gap = 0.008, doorT = 0.020;
    const span = x1 - x0;
    const doors = numDoors || Math.max(1, Math.round(span / 0.40));
    const step = span / doors;
    if (faceDir === "+Z") {
      addBox(parent, x0, x1, y0, y1, z0, z1 - doorT - 0.006, mats.closetWhite);
      addBox(parent, x0 + 0.005, x1 - 0.005, y0 + 0.005, y1 - 0.005, z1 - doorT - 0.005, z1 - doorT - 0.001, mats.cabinetGap);
      for (let i = 0; i < doors; i++) {
        addBox(parent, x0 + i * step + gap * 0.5, x0 + (i + 1) * step - gap * 0.5, y0 + 0.004, y1 - 0.004, z1 - doorT, z1, mats.cabinetWhiteDoor);
      }
    } else {
      addBox(parent, x0, x1, y0, y1, z0 + doorT + 0.006, z1, mats.closetWhite);
      addBox(parent, x0 + 0.005, x1 - 0.005, y0 + 0.005, y1 - 0.005, z0 + doorT + 0.001, z0 + doorT + 0.005, mats.cabinetGap);
      for (let i = 0; i < doors; i++) {
        addBox(parent, x0 + i * step + gap * 0.5, x0 + (i + 1) * step - gap * 0.5, y0 + 0.004, y1 - 0.004, z0, z0 + doorT, mats.cabinetWhiteDoor);
      }
    }
  }

  function addLowerCabinetRow(parent, x0, x1, z0, z1, yBottom, yTop, faceDir, numDoors, drawerIdx = -1) {
    const gap = 0.008, doorT = 0.020, toeH = 0.095, golaH = 0.028;
    const doorY0 = yBottom + toeH, doorY1 = yTop - golaH;
    const span = x1 - x0;
    const doors = numDoors || Math.max(1, Math.round(span / 0.48));
    const step = span / doors;
    if (faceDir === "+Z") {
      addBox(parent, x0, x1, yBottom, doorY0, z0 + 0.005, z1 - 0.05, mats.darkWood);
      addBox(parent, x0, x1, doorY0, yTop, z0, z1 - doorT - 0.006, mats.woodMelamine);
      addBox(parent, x0 + 0.005, x1 - 0.005, doorY0 + 0.005, doorY1, z1 - doorT - 0.005, z1 - doorT - 0.001, mats.cabinetGap);
      for (let i = 0; i < doors; i++) {
        const xa = x0 + i * step + gap * 0.5, xb = x0 + (i + 1) * step - gap * 0.5;
        if (i === drawerIdx) {
          const h3 = (doorY1 - doorY0) / 3;
          for (let d = 0; d < 3; d++) addBox(parent, xa, xb, doorY0 + d * h3 + gap * 0.5, doorY0 + (d + 1) * h3 - gap * 0.5, z1 - doorT, z1, mats.woodMelamine);
        } else {
          addBox(parent, xa, xb, doorY0 + 0.004, doorY1 - 0.004, z1 - doorT, z1, mats.woodMelamine);
        }
      }
    } else {
      addBox(parent, x0, x1, yBottom, doorY0, z0 + 0.05, z1 - 0.005, mats.darkWood);
      addBox(parent, x0, x1, doorY0, yTop, z0 + doorT + 0.006, z1, mats.woodMelamine);
      addBox(parent, x0 + 0.005, x1 - 0.005, doorY0 + 0.005, doorY1, z0 + doorT + 0.001, z0 + doorT + 0.005, mats.cabinetGap);
      for (let i = 0; i < doors; i++) {
        const xa = x0 + i * step + gap * 0.5, xb = x0 + (i + 1) * step - gap * 0.5;
        if (i === drawerIdx) {
          const h3 = (doorY1 - doorY0) / 3;
          for (let d = 0; d < 3; d++) addBox(parent, xa, xb, doorY0 + d * h3 + gap * 0.5, doorY0 + (d + 1) * h3 - gap * 0.5, z0, z0 + doorT, mats.woodMelamine);
        } else {
          addBox(parent, xa, xb, doorY0 + 0.004, doorY1 - 0.004, z0, z0 + doorT, mats.woodMelamine);
        }
      }
    }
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
  }

  // =========================================================================
  // 1. LOSA BASE Y PISOS ACABADOS (1:1 CAD C-105 · Interior 5.15x10.89 + Baño Vis + Terraza Este 2.48m)
  // =========================================================================
  addBox(level1Group, 0.00, 5.30, -0.14, 0.00, 0.00, 11.00, mats.slabEdge);
  addBox(level1Group, 0.00, 3.96, -0.14, 0.00, 11.00, 12.55, mats.slabEdge);
  addBox(level1Group, 5.30, 7.93, -0.14, 0.00, 0.00, 11.00, mats.slabEdge);
  addBox(level1Group, 7.93, 8.50, -0.14, 0.00, 8.61, 11.00, mats.slabEdge);

  // Terraza Este (2.48 m ancho · Porcelanato Gris 60x60)
  addFloorBox(level1Group, 5.30, 7.78, 0.002, 0.016, 0.15, 10.85, mats.greyTile, 2.40, 2.40);
  addFloorBox(level1Group, 7.78, 8.35, 0.002, 0.016, 8.76, 10.85, mats.greyTile, 2.40, 2.40);
  // Interior SPC Roble Natural (W-CL, Dorm 1, Sala-Comedor, Pasillo)
  addFloorBox(level1Group, 0.15, 5.18, 0.00, 0.014, 0.15, 10.85, mats.woodFloor, 2.40, 2.16);
  addFloorBox(level1Group, 0.15, 1.56, 0.00, 0.014, 10.85, 12.40, mats.woodFloor, 2.40, 2.16);
  // Cocina-Lav (3.90 x 2.33 · Cerámico Marfil 60x60)
  addFloorBox(level1Group, 1.27, 5.17, 0.002, 0.016, 8.52, 10.85, mats.ivoryTile, 2.40, 2.40);
  // Baño 1 (2.15 x 1.91) y Baño Visitas (1.45 x 1.40) (Porcelanato Gris 60x60)
  addFloorBox(level1Group, 2.90, 5.05, 0.002, 0.016, 0.15, 2.06, mats.greyTile, 2.40, 2.40);
  addFloorBox(level1Group, 1.68, 3.13, 0.002, 0.016, 11.00, 12.40, mats.greyTile, 2.40, 2.40);

  // =========================================================================
  // 2. MUROS PERIMETRALES Y TERRAZA ESTE (H=2.50M)
  // =========================================================================
  addWall(wallsGroup, 0.00, 7.93, 0.00, 0.15, TERRAZA_WALL_H);   // Norte total
  addWall(wallsGroup, 7.78, 7.93, 0.15, 8.76, TERRAZA_WALL_H);   // Este Terraza tramo Norte
  addWall(wallsGroup, 7.78, 8.50, 8.61, 8.76, TERRAZA_WALL_H);   // Quiebre SE (2.24m)
  addWall(wallsGroup, 8.35, 8.50, 8.61, 11.00, TERRAZA_WALL_H);  // Este Terraza SE
  addWall(wallsGroup, 3.71, 8.50, 10.85, 11.00, TERRAZA_WALL_H); // Sur Terraza + Cocina
  addWall(wallsGroup, 3.71, 3.96, 10.85, 12.55);                 // Muro Este Ducto 0.25m
  addWall(wallsGroup, 0.00, 3.96, 12.40, 12.55);                 // Sur Baño Vis + Pasillo
  // Oeste total con vano puerta principal SW (z=11.50..12.40)
  addWall(wallsGroup, 0.00, 0.15, 0.00, 11.50);
  addWall(wallsGroup, 0.00, 0.15, 11.50, 12.40, WALL_H - 2.08, 2.08);
  addDoor(wallsGroup, 0.15, 12.40, 0.90, -Math.PI / 2, 2.08, true);

  // Fachada Interior Este hacia Terraza Este (x=5.06..5.30) con addWindowSegmentZ
  addWall(wallsGroup, 5.05, 5.30, 0.15, 2.35);
  addWindowSegmentZ(wallsGroup, 5.18, 5.30, 2.35, 4.90, 0.04, WALL_H, 3, true); // Mampara Dorm 1
  addWall(wallsGroup, 5.18, 5.30, 4.90, 5.40);
  addWindowSegmentZ(wallsGroup, 5.18, 5.30, 5.40, 8.25, 0.04, WALL_H, 3, true); // Mampara Sala-Comedor
  addWall(wallsGroup, 5.18, 5.30, 8.25, 10.85);

  // =========================================================================
  // 3. TABIQUES INTERIORES 1:1 CAD C-105
  // =========================================================================
  // W-CL (2.63 x 1.91) y Baño 1 (2.15 x 1.91)
  addWall(wallsGroup, 2.78, 2.90, 0.15, 2.18);
  addWall(wallsGroup, 0.15, 1.00, 2.06, 2.18);
  addWall(wallsGroup, 1.75, 3.60, 2.06, 2.18);
  addWall(wallsGroup, 4.35, 5.06, 2.06, 2.18);
  addDoor(wallsGroup, 1.75, 2.06, 0.75, Math.PI / 2);
  addDoor(wallsGroup, 4.35, 2.06, 0.75, Math.PI / 2);

  // Divisor Dorm 1 (4.91 x 2.90) | Sala-Comedor (5.03 x 3.20)
  addWall(wallsGroup, 1.00, 5.18, 5.08, 5.20);
  addDoor(wallsGroup, 0.15, 5.08, 0.85, Math.PI / 2);

  // Cocina-Lav (3.90 x 2.33)
  addWall(wallsGroup, 1.15, 5.18, 8.40, 8.52);
  addWall(wallsGroup, 1.15, 1.27, 8.52, 9.05);
  addWall(wallsGroup, 1.15, 1.27, 9.90, 10.85);
  addDoor(wallsGroup, 1.27, 9.05, 0.82, Math.PI / 2);

  // Baño Visitas (1.45 x 1.40) + Ducto (0.46)
  addWall(wallsGroup, 1.56, 3.71, 10.85, 11.00);
  addWall(wallsGroup, 1.56, 1.68, 11.00, 11.70);
  addWall(wallsGroup, 3.13, 3.25, 11.00, 12.40); // Divisor Baño Visitas / Ducto 0.46m
  addDoor(wallsGroup, 1.68, 12.40, 0.70, -Math.PI / 2);

  // =========================================================================
  // 4. CLÓSETS ESTÁNDAR TORRE A (y=0.015..2.47) Y BAÑOS 30×60 BLANCO
  // =========================================================================
  // W-CL: Muebles laterales Oeste (+X) y Este (-X) a altura Torre A y=0.015..2.47
  addClosetMIAMI(furnitureGroup, 0.15, 0.75, 0.15, 2.06, "+X", 3, 2.47);
  addClosetMIAMI(furnitureGroup, 2.18, 2.78, 0.15, 2.06, "-X", 3, 2.47);

  // Baño 1: Enchape 30x60 + Sardinel + Ducha + Vanitorio + Inodoro
  addWallTilePanel(wallsGroup, 2.90, 2.916, 0.02, WALL_H - 0.04, 0.15, 2.06, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(wallsGroup, 2.90, 5.05, 0.02, WALL_H - 0.04, 0.15, 0.166, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(wallsGroup, 5.034, 5.05, 0.02, WALL_H - 0.04, 0.15, 2.06, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(wallsGroup, 2.90, 3.60, 0.02, WALL_H - 0.04, 2.044, 2.06, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(wallsGroup, 4.35, 5.05, 0.02, WALL_H - 0.04, 2.044, 2.06, mats.bathWallTile, 1.20, 1.20);
  addBox(furnitureGroup, 3.66, 3.74, 0.016, 0.095, 0.15, 2.06, mats.greyTile);
  addDetailedVanity(furnitureGroup, 4.70, 1.50, 0.56, -Math.PI / 2, false);
  addDetailedToilet(furnitureGroup, 4.70, 0.70, -Math.PI / 2);
  addDetailedShowerX(furnitureGroup, 3.70, 0.16, 2.05, 2.92, 1.10);

  // Dormitorio 1
  addDetailedBed(furnitureGroup, 2.60, 4.00, 1.62, 2.02, 0, "both");

  // Sala-Comedor
  addBox(furnitureGroup, 2.40, 4.80, 0.015, 0.024, 5.55, 8.05, mats.rug);
  addDetailedSofa(furnitureGroup, 3.55, 5.70, 2.05, 0.84, Math.PI, mats.oakWood, mats.fabricCream);
  addDetailedCoffeeTable(furnitureGroup, 3.55, 6.80, 0.28, 0.52, 0.36);
  addDetailedArmchair(furnitureGroup, 4.68, 6.85, -Math.PI / 2, mats.fabricCream);
  addDetailedTVConsole(furnitureGroup, 3.55, 8.18, 1.50, 0);
  addDetailedDiningTable(furnitureGroup, 1.75, 6.85, 0.52, true);
  addDetailedDiningChair(furnitureGroup, 1.25, 6.35, -Math.PI * 0.75);
  addDetailedDiningChair(furnitureGroup, 2.25, 6.35,  Math.PI * 0.75);
  addDetailedDiningChair(furnitureGroup, 1.25, 7.35, -Math.PI * 0.25);
  addDetailedDiningChair(furnitureGroup, 2.25, 7.35,  Math.PI * 0.25);

  // =========================================================================
  // 5. COCINA-LAVANDERÍA (SUBWAY 10.7×27 + MELAMINA + CUARZO)
  // =========================================================================
  addRefriNegra3D(furnitureGroup, 1.70, 8.85, 0, 0.72, 1.80, 0.64);
  addLowerCabinetRow(furnitureGroup, 2.30, 4.30, 8.53, 9.13, 0.015, 0.86, "+Z", 3, -1);
  addBox(furnitureGroup, 2.28, 4.32, 0.86, 0.90, 8.53, 9.15, mats.quartz);
  addWallTilePanel(furnitureGroup, 2.28, 4.32, 0.90, 1.62, 8.52, 8.542, mats.subwayTile, 0.81, 0.856);
  addLavaderoInox3D(furnitureGroup, 3.55, 8.83, 0.90, 0, 0.48, 0.40, 0.17);
  addLavarropaAmazonas3D(furnitureGroup, 4.78, 8.85, 0);

  addLowerCabinetRow(furnitureGroup, 1.60, 3.80, 10.24, 10.84, 0.015, 0.86, "-Z", 3, 1);
  addBox(furnitureGroup, 1.58, 3.82, 0.86, 0.90, 10.22, 10.84, mats.quartz);
  addWallTilePanel(furnitureGroup, 1.58, 3.82, 0.90, 1.62, 10.828, 10.85, mats.subwayTile, 0.81, 0.856);
  addEncimeraGasFDV60(furnitureGroup, 2.55, 10.54, 0.90, Math.PI);
  addHornoNeo20FDV(furnitureGroup, 2.55, 10.255, Math.PI);
  addCampanaFDVClass60(furnitureGroup, 2.55, 10.84, 1.56, Math.PI);
  addUpperCabinetRow(furnitureGroup, 1.60, 3.80, 10.50, 10.84, 1.56, 2.28, "-Z", 3);
  addBox(furnitureGroup, 4.45, 5.05, 0.015, 0.86, 10.15, 10.75, mats.porcelain);
  addBox(furnitureGroup, 4.57, 4.93, 0.25, 0.61, 10.10, 10.17, mats.blackGlass);

  // Baño Visitas (Enchape 30x60 + Vanitorio + Inodoro)
  addWallTilePanel(wallsGroup, 1.68, 3.13, 0.02, WALL_H - 0.04, 11.00, 11.016, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(wallsGroup, 3.114, 3.13, 0.02, WALL_H - 0.04, 11.00, 12.40, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(wallsGroup, 1.68, 3.13, 0.02, WALL_H - 0.04, 12.384, 12.40, mats.bathWallTile, 1.20, 1.20);
  addWallTilePanel(wallsGroup, 1.68, 1.696, 0.02, WALL_H - 0.04, 11.00, 11.70, mats.bathWallTile, 1.20, 1.20);
  addDetailedVanity(furnitureGroup, 2.15, 12.05, 0.50, Math.PI, true);
  addDetailedToilet(furnitureGroup, 2.85, 12.00, Math.PI);

  // Terraza Este equipada
  addDetailedSofa(furnitureGroup, 6.50, 2.80, 1.90, 0.78, Math.PI, mats.oakWood, mats.fabricWarm);
  addDetailedCoffeeTable(furnitureGroup, 6.50, 3.90, 0.25, 0.45, 0.34);
  addDetailedPlant(furnitureGroup, 7.20, 0.80, 0.75, 0.02);
  addDetailedPlant(furnitureGroup, 7.20, 10.20, 0.75, 0.02);

  // =========================================================================
  // 6. ZÓCALOS ESTÁNDAR TORRE A (SPC 7 cm / COCINA MARFIL 10 cm)
  // =========================================================================
  addZocalo(wallsGroup, 0.151, 0.165, 2.18, 5.05, 0.07, mats.zocaloSPC);
  addZocalo(wallsGroup, 0.151, 0.165, 5.20, 11.45, 0.07, mats.zocaloSPC);
  addZocalo(wallsGroup, 1.00, 5.06, 5.065, 5.079, 0.07, mats.zocaloSPC);
  addZocalo(wallsGroup, 1.00, 5.18, 5.201, 5.215, 0.07, mats.zocaloSPC);
  addZocalo(wallsGroup, 1.15, 5.18, 8.385, 8.399, 0.07, mats.zocaloSPC);
  addZocalo(wallsGroup, 1.135, 1.149, 8.40, 10.85, 0.07, mats.zocaloSPC);
  addZocalo(wallsGroup, 4.35, 5.17, 8.521, 8.535, 0.10, mats.zocaloMarfil);
  addZocalo(wallsGroup, 3.85, 5.17, 10.835, 10.849, 0.10, mats.zocaloMarfil);

  // =========================================================================
  // 7. TECHO TRASLÚCIDO OPCIONAL & RÓTULOS CAD
  // =========================================================================
  addBox(roofGroup, 0.00, 5.30, WALL_H + 0.01, WALL_H + 0.09, 0.00, 12.55, mats.roofGlass);
  const roomLabels = [
    ["W-CL", "2.63 × 1.91 m", 1.45, 1.75, 1.10],
    ["BAÑO 1", "2.15 × 1.91 m", 3.95, 1.75, 1.10],
    ["DORM. 1", "4.91 × 2.90 m", 2.60, 1.75, 3.55],
    ["SALA - COMEDOR", "5.03 × 3.20 m", 2.75, 1.85, 6.80],
    ["COCINA · LAV", "3.90 × 2.33 m", 3.20, 1.75, 9.65],
    ["BAÑO VIS", "1.45 × 1.40 m", 2.40, 1.75, 11.70],
    ["TERRAZA ESTE", "2.48 m ancho", 6.55, 1.65, 6.00],
  ];
  for (const [t, d, lx, ly, lz] of roomLabels) {
    const sp = makeRoomLabelSprite(THREE, t, d);
    sp.position.set(px(lx), ly, pz(lz));
    labelsGroup.add(sp);
  }

  root.add(level1Group);

  let mode = "full";
  let labelsEnabled = true;
  let riseActive = false;
  let riseElapsed = 0;
  const RISE_DURATION = 1.15;

  function easeOutCubic(t) {
    const c = Math.max(0, Math.min(1, t));
    return 1 - Math.pow(1 - c, 3);
  }
  function playRiseAnimation() {
    riseActive = true;
    riseElapsed = 0;
    level1Group.scale.y = 0.015;
    syncLabelsVisibility();
  }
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
    dims: { width: 8.50, mainWidth: 5.15, length: 10.89, wallHeight: WALL_H, centerX: CX, centerZ: CZ },
  };
}
