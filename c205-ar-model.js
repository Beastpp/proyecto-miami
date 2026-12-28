import { createProFurniture } from './ar-furniture-pro.js?v=2';

/** Dptos. C-205 / C-305 / C-405 (44.58 m2, 1 Dorm + W-CL, Plano Acotado 1:1) */

const CX = 3.265;
const CZ = 3.2;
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
    warmLed: new THREE.MeshBasicMaterial({ color: 0xffd78a }),
    mirrorGlass: new THREE.MeshStandardMaterial({ color: 0xcfe0ef, roughness: 0.12, metalness: 0.35 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xc2e0f0, transparent: true, opacity: 0.24, roughness: 0.05, metalness: 0.12, side: THREE.DoubleSide,
    }),
    novaSeam: new THREE.MeshStandardMaterial({
      color: 0xf0f6fa, transparent: true, opacity: 0.48, roughness: 0.1, metalness: 0.22,
    }),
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
  };
}

export function createC205FlatModel(THREE) {
  const texs = buildTextures(THREE);
  const mats = makeMaterials(THREE, texs);

  const root = new THREE.Group();
  root.name = "C205_Flat_Root";

  const level1Group = new THREE.Group();
  level1Group.name = "Planta_C205";

  const wallsGroup = new THREE.Group();
  wallsGroup.name = "Muros_C205";
  level1Group.add(wallsGroup);

  const furnitureGroup = new THREE.Group();
  furnitureGroup.name = "Mobiliario_C205";
  level1Group.add(furnitureGroup);

  const roofGroup = new THREE.Group();
  roofGroup.name = "Techo_C205";
  roofGroup.visible = false;
  level1Group.add(roofGroup);

  const labelsGroup = new THREE.Group();
  labelsGroup.name = "Cotas_C205";
  level1Group.add(labelsGroup);

  const px = (x) => x - CX;
  const pz = (z) => z - CZ;

  const {
    addDetailedSofa,
    addDetailedBarstool,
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

  // Sistema Nova puro (aluminio anodizado claro, sin parantes negros; soporta eje X y eje Z)
  function addWindowSegment(parent, x0, x1, z0, z1, sillH, topH = WALL_H, panes = 2, isMampara = false) {
    if (sillH > 0.02) addWall(parent, x0, x1, z0, z1, sillH, 0);
    if (topH < WALL_H - 0.02) addWall(parent, x0, x1, z0, z1, WALL_H - topH, topH);
    const isZWall = (z1 - z0) > (x1 - x0);
    if (isZWall) {
      const cx = (x0 + x1) * 0.5;
      addBox(parent, cx - 0.026, cx + 0.026, sillH, sillH + 0.032, z0, z1, mats.novaAlum);
      addBox(parent, cx - 0.026, cx + 0.026, topH - 0.04, topH, z0, z1, mats.novaAlum);
      addBox(parent, cx - 0.026, cx + 0.026, sillH, topH, z0, z0 + 0.022, mats.novaAlum);
      addBox(parent, cx - 0.026, cx + 0.026, sillH, topH, z1 - 0.022, z1, mats.novaAlum);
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
    } else {
      const cz = (z0 + z1) * 0.5;
      addBox(parent, x0, x1, sillH, sillH + 0.032, cz - 0.026, cz + 0.026, mats.novaAlum);
      addBox(parent, x0, x1, topH - 0.04, topH, cz - 0.026, cz + 0.026, mats.novaAlum);
      addBox(parent, x0, x0 + 0.022, sillH, topH, cz - 0.026, cz + 0.026, mats.novaAlum);
      addBox(parent, x1 - 0.022, x1, sillH, topH, cz - 0.026, cz + 0.026, mats.novaAlum);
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

  function addDoorOpening(parent, axis, fixed0, fixed1, open0, open1, hx, hz, dirRad, swingRad = 0, height = 2.08, isMain = false) {
    const frameMat = isMain ? mats.cedarWood : mats.closetWhite;
    const frameT = 0.034;
    const trimW = 0.06;
    const trimProtrude = 0.015;
    if (axis === "z") {
      addWall(parent, fixed0, fixed1, open0, open1, WALL_H - height, height);
      addBox(parent, fixed0 - 0.004, fixed1 + 0.004, 0, height, open0, open0 + frameT, frameMat);
      addBox(parent, fixed0 - 0.004, fixed1 + 0.004, 0, height, open1 - frameT, open1, frameMat);
      addBox(parent, fixed0 - 0.004, fixed1 + 0.004, height - frameT, height, open0, open1, frameMat);
      addBox(parent, fixed0 - 0.002, fixed1 + 0.002, 0, 0.018, open0, open1, frameMat);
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
    addDoor(parent, hx, hz, Math.max(0.66, open1 - open0 - frameT * 2), dirRad, swingRad, height, isMain);
  }

  function addDetailedVanity(parent, cx, cz, width, rotY = 0, isGuestBowl = false) {
    const g = placeGroup(parent, cx, 0.016, cz, rotY);
    addPart(g, new THREE.BoxGeometry(width, 0.54, 0.44), mats.oakWood, 0, 0.47, 0);
    addPart(g, new THREE.BoxGeometry(width + 0.02, 0.04, 0.46), mats.quartz, 0, 0.76, 0);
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
    }
    for (let k = 0; k < 4; k++) {
      const kx = 0.02 + k * 0.072;
      addPart(g, new THREE.CylinderGeometry(0.018, 0.020, 0.026, 14), mats.castIron, kx, 0.029, 0.215);
      addPart(g, new THREE.CylinderGeometry(0.015, 0.015, 0.005, 14), mats.chrome, kx, 0.043, 0.215);
    }
    return g;
  }

  function addHornoNeo20FDV(parent, cx, cz, rotY = 0) {
    // Horno a Gas Empotrado FDV Neo 2.0 GN (SAP 50533)
    const g = placeGroup(parent, cx, 0.016, cz, rotY);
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
    const fz = -(wD * 0.5 + 0.042);
    addPart(g, new THREE.CylinderGeometry(0.026, 0.028, 0.010, 16), mats.chrome, 0, 0.005, fz);
    addPart(g, new THREE.CylinderGeometry(0.020, 0.022, 0.105, 16), mats.chrome, 0, 0.058, fz);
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
    const g = placeGroup(parent, cx, 0.016, cz, rotY);
    const W = 0.56, D = 0.54, yBase = 0.56, yRim = 0.85, wallT = 0.042;
    addPart(g, new THREE.BoxGeometry(0.24, 0.03, 0.24), mats.porcelain, 0, 0.015, -0.04);
    addPart(g, new THREE.CylinderGeometry(0.095, 0.115, 0.55, 16), mats.porcelain, 0, 0.295, -0.04);
    addPart(g, new THREE.BoxGeometry(W, 0.065, D), mats.porcelain, 0, yBase + 0.032, 0);
    addPart(g, new THREE.BoxGeometry(wallT, yRim - yBase, D), mats.porcelain, -W * 0.5 + wallT * 0.5, (yBase + yRim) * 0.5, 0);
    addPart(g, new THREE.BoxGeometry(wallT, yRim - yBase, D), mats.porcelain,  W * 0.5 - wallT * 0.5, (yBase + yRim) * 0.5, 0);
    addPart(g, new THREE.BoxGeometry(W - wallT * 2, yRim - yBase, wallT), mats.porcelain, 0, (yBase + yRim) * 0.5,  D * 0.5 - wallT * 0.5);
    addPart(g, new THREE.BoxGeometry(W - wallT * 2, yRim - yBase, 0.095), mats.porcelain, 0, (yBase + yRim) * 0.5, -D * 0.5 + 0.0475);
    addPart(g, new THREE.BoxGeometry(W, 0.075, 0.036), mats.porcelain, 0, yRim + 0.0375, -D * 0.5 + 0.018);
    const fz = -D * 0.5 + 0.068;
    addPart(g, new THREE.CylinderGeometry(0.024, 0.026, 0.010, 14), mats.chrome, 0, yRim + 0.005, fz);
    addPart(g, new THREE.CylinderGeometry(0.017, 0.019, 0.085, 14), mats.chrome, 0, yRim + 0.048, fz);
    const lCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, yRim + 0.080, fz), new THREE.Vector3(0, yRim + 0.190, fz),
      new THREE.Vector3(0, yRim + 0.245, fz + 0.055), new THREE.Vector3(0, yRim + 0.235, fz + 0.130),
      new THREE.Vector3(0, yRim + 0.185, fz + 0.155),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(lCurve, 20, 0.0095, 10, false), mats.chrome));
    return g;
  }

  function addRefriNegra3D(parent, cx, cz, rotY = 0, W = 0.72, H = 1.80, D = 0.64) {
    const g = placeGroup(parent, cx, 0.016, cz, rotY);
    const bodyD = D - 0.055, doorT = 0.048, fz = D * 0.5 - doorT * 0.5;
    addPart(g, new THREE.BoxGeometry(W, H, bodyD), mats.blackFridge, 0, H * 0.5, -0.027);
    const upH = H - 0.63, doorW = (W - 0.016) * 0.5;
    addPart(g, new THREE.BoxGeometry(doorW, upH, doorT), mats.blackFridge, -(doorW * 0.5 + 0.008), 0.63 + upH * 0.5, fz);
    addPart(g, new THREE.BoxGeometry(doorW, upH, doorT), mats.blackFridge,  (doorW * 0.5 + 0.008), 0.63 + upH * 0.5, fz);
    addPart(g, new THREE.BoxGeometry(W, 0.57, doorT), mats.blackFridge, 0, 0.325, fz);
    const hZ = D * 0.5 + 0.022;
    for (const sx of [-0.045, 0.045]) {
      addPart(g, new THREE.CylinderGeometry(0.009, 0.009, 0.54, 10), mats.blackFridgeHandle, sx, 1.14, hZ);
    }
    addPart(g, new THREE.CylinderGeometry(0.009, 0.009, W * 0.68, 10), mats.blackFridgeHandle, 0, 0.535, hZ, 0, 0, Math.PI / 2);
    return g;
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
      for (let i = 0; i < doors; i++) addBox(parent, x1 - doorT, x1, y0 + 0.004, y1 - 0.004, z0 + i * step + gap * 0.5, z0 + (i + 1) * step - gap * 0.5, mats.cabinetWhiteDoor);
    } else if (faceDir === "-X") {
      addBox(parent, x0 + doorT + 0.006, x1, y0, y1, z0, z1, mats.closetWhite);
      addBox(parent, x0 + doorT + 0.001, x0 + doorT + 0.005, y0 + 0.005, y1 - 0.005, z0 + 0.005, z1 - 0.005, mats.cabinetGap);
      for (let i = 0; i < doors; i++) addBox(parent, x0, x0 + doorT, y0 + 0.004, y1 - 0.004, z0 + i * step + gap * 0.5, z0 + (i + 1) * step - gap * 0.5, mats.cabinetWhiteDoor);
    } else if (faceDir === "+Z") {
      addBox(parent, x0, x1, y0, y1, z0, z1 - doorT - 0.006, mats.closetWhite);
      addBox(parent, x0 + 0.005, x1 - 0.005, y0 + 0.005, y1 - 0.005, z1 - doorT - 0.005, z1 - doorT - 0.001, mats.cabinetGap);
      for (let i = 0; i < doors; i++) addBox(parent, x0 + i * step + gap * 0.5, x0 + (i + 1) * step - gap * 0.5, y0 + 0.004, y1 - 0.004, z1 - doorT, z1, mats.cabinetWhiteDoor);
    } else if (faceDir === "-Z") {
      addBox(parent, x0, x1, y0, y1, z0 + doorT + 0.006, z1, mats.closetWhite);
      addBox(parent, x0 + 0.005, x1 - 0.005, y0 + 0.005, y1 - 0.005, z0 + doorT + 0.001, z0 + doorT + 0.005, mats.cabinetGap);
      for (let i = 0; i < doors; i++) addBox(parent, x0 + i * step + gap * 0.5, x0 + (i + 1) * step - gap * 0.5, y0 + 0.004, y1 - 0.004, z0, z0 + doorT, mats.cabinetWhiteDoor);
    }
  }

  function addLowerCabinetRow(parent, x0, x1, z0, z1, yBottom, yTop, faceDir, numDoors, drawerIdx = -1) {
    const gap = 0.008, doorT = 0.020, toeH = 0.095, golaH = 0.028;
    const doorY0 = yBottom + toeH, doorY1 = yTop - golaH;
    const span = z1 - z0;
    const doors = numDoors || Math.max(1, Math.round(span / 0.48));
    const step = span / doors;
    if (faceDir === "+X") {
      addBox(parent, x0, x1 - 0.06, yBottom, doorY0, z0 + 0.005, z1 - 0.005, mats.darkWood);
      addBox(parent, x0, x1 - doorT - 0.006, doorY0, yTop, z0, z1, mats.woodMelamine);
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
      addBox(parent, x0 + doorT + 0.006, x1, doorY0, yTop, z0, z1, mats.woodMelamine);
      addBox(parent, x0 + doorT + 0.001, x0 + doorT + 0.005, doorY0 + 0.005, doorY1, z0 + 0.005, z1 - 0.005, mats.cabinetGap);
      addBox(parent, x0 + 0.004, x0 + doorT + 0.015, doorY1, yTop, z0, z1, mats.darkFrame);
      for (let i = 0; i < doors; i++) {
        const za = z0 + i * step + gap * 0.5, zb = z0 + (i + 1) * step - gap * 0.5;
        addBox(parent, x0, x0 + doorT, doorY0 + 0.004, doorY1 - 0.004, za, zb, mats.woodMelamine);
      }
    }
  }

  function addClosetLiso(parent, x0, x1, z0, z1, faceDir, doors = 3, yTop = 2.40) {
    addBox(parent, x0, x1, 0.015, 0.065, z0, z1, mats.closetWhite);
    addUpperCabinetRow(parent, x0, x1, z0, z1, 0.065, yTop, faceDir, doors);
    const h0 = 1.05, h1 = Math.min(1.23, yTop - 0.15);
    const span = (faceDir === "+X" || faceDir === "-X") ? (z1 - z0) : (x1 - x0);
    const step = span / doors;
    const edgeOff = Math.min(0.055, step * 0.16);
    for (let i = 0; i < doors; i++) {
      const pairRight = (i % 2 === 0);
      if (faceDir === "+X") {
        const zH = pairRight ? (z0 + (i + 1) * step - edgeOff) : (z0 + i * step + edgeOff);
        addBox(parent, x1, x1 + 0.018, h0, h1, zH - 0.007, zH + 0.007, mats.aluminumHandle);
      } else if (faceDir === "-X") {
        const zH = pairRight ? (z0 + (i + 1) * step - edgeOff) : (z0 + i * step + edgeOff);
        addBox(parent, x0 - 0.018, x0, h0, h1, zH - 0.007, zH + 0.007, mats.aluminumHandle);
      } else if (faceDir === "+Z") {
        const xH = pairRight ? (x0 + (i + 1) * step - edgeOff) : (x0 + i * step + edgeOff);
        addBox(parent, xH - 0.007, xH + 0.007, h0, h1, z1, z1 + 0.018, mats.aluminumHandle);
      } else if (faceDir === "-Z") {
        const xH = pairRight ? (x0 + (i + 1) * step - edgeOff) : (x0 + i * step + edgeOff);
        addBox(parent, xH - 0.007, xH + 0.007, h0, h1, z0 - 0.018, z0, mats.aluminumHandle);
      }
    }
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

  const addWindow = (p, x0, x1, z0, z1, sillH, topH) => addWindowSegment(p, x0, x1, z0, z1, sillH, Math.min(WALL_H, topH), 2, false);
  const addDetailedWasher = (p, cx, cz, rotY) => {
    const g = placeGroup(p, cx, 0.016, cz, rotY);
    addPart(g, new THREE.BoxGeometry(0.60, 0.85, 0.60), mats.closetWhite, 0, 0.425, 0);
    addPart(g, new THREE.CylinderGeometry(0.20, 0.20, 0.04, 16), mats.darkFrame, 0, 0.44, 0.30, Math.PI / 2, 0, 0);
  };

  // 1. LOSA BASE Y PISOS (C-205 / C-305 / C-405 · 44.58 m2)
  addBox(level1Group, 0.00, 6.53, -0.14, 0.00, 0.00, 6.40, mats.slabEdge);
  addBox(level1Group, 1.35, 2.45, -0.14, 0.00, 6.40, 7.16, mats.slabEdge);
  addFloorBox(level1Group, 1.60, 6.41, 0.00, 0.014, 0.20, 6.25, mats.woodFloor, 2.40, 2.16); // Dorm + W-CL + Sala
  addFloorBox(level1Group, 0.15, 1.60, 0.002, 0.016, 1.86, 3.33, mats.ivoryTile, 2.40, 2.40); // Lavanderia
  addFloorBox(level1Group, 0.15, 1.60, 0.002, 0.016, 3.33, 4.56, mats.ivoryTile, 2.40, 2.40); // Cocina N
  addFloorBox(level1Group, 0.15, 2.75, 0.002, 0.016, 4.56, 6.25, mats.ivoryTile, 2.40, 2.40); // Cocina S + Barra
  addFloorBox(level1Group, 1.47, 2.33, 0.002, 0.016, 6.25, 7.04, mats.ivoryTile, 2.40, 2.40); // Nicho Refri
  addFloorBox(level1Group, 1.72, 2.92, 0.002, 0.016, 1.37, 4.44, mats.greyTile, 2.40, 2.40);  // Bano 1 (100% gris)

  // 2. MUROS PERIMETRALES Y VENTANALES ESTE (Antepecho 0.90 m, Sistema Nova)
  addWall(wallsGroup, 1.60, 6.53, 0.00, 0.20);   // Norte Dorm + W-CL
  addWall(wallsGroup, 1.60, 1.72, 0.20, 1.86);   // Oeste W-CL
  addWall(wallsGroup, 0.00, 0.15, 1.72, 6.40);   // Oeste Lav + Cocina
  addWall(wallsGroup, 0.15, 1.60, 1.72, 1.86);   // Norte Lavanderia

  // Muro Este (x=6.41..6.53): 2 Ventanales con antepecho 0.90 m
  addWall(wallsGroup, 6.41, 6.53, 0.00, 0.60);
  addWindow(wallsGroup, 6.41, 6.53, 0.60, 3.10, 0.90, 2.40);
  addWall(wallsGroup, 6.41, 6.53, 3.10, 3.70);
  addWindow(wallsGroup, 6.41, 6.53, 3.70, 6.10, 0.90, 2.40);
  addWall(wallsGroup, 6.41, 6.53, 6.10, 6.40);

  // Muro Sur + Ingreso Principal Cedro (0.30..1.20) + Nicho Refri
  addWall(wallsGroup, 0.00, 0.30, 6.25, 6.40);
  addDoorOpening(wallsGroup, "x", 6.25, 6.40, 0.30, 1.20, 0.334, 6.28, 0, -Math.PI / 2, 2.08, true);
  addWall(wallsGroup, 1.20, 1.47, 6.25, 6.40);
  addWall(wallsGroup, 1.35, 1.47, 6.25, 7.16);
  addWall(wallsGroup, 1.35, 2.45, 7.04, 7.16);
  addWall(wallsGroup, 2.33, 2.45, 6.25, 7.16);
  addWall(wallsGroup, 2.45, 6.53, 6.25, 6.40);

  // 3. TABIQUES INTERNOS Y PUERTAS ABIERTAS 90°
  addWall(wallsGroup, 1.60, 1.72, 1.86, 4.56);   // Div Lav / Bano
  addWall(wallsGroup, 1.72, 2.92, 1.25, 1.37);   // Div W-CL / Bano 1
  addWall(wallsGroup, 2.92, 3.04, 0.20, 0.28);   // Este W-CL
  addDoorOpening(wallsGroup, "z", 2.92, 3.04, 0.28, 1.08, 2.95, 0.314, -Math.PI / 2, -Math.PI / 2, 2.08, false); // Puerta W-CL
  addWall(wallsGroup, 2.92, 3.04, 1.08, 4.56);   // Este Bano 1

  // Muro Sur Dormitorio 1: puerta abierta en x=3.04..3.84 + muro respaldo closet x=3.84..6.41
  addDoorOpening(wallsGroup, "x", 3.34, 3.46, 3.04, 3.84, 3.074, 3.37, 0, -Math.PI / 2, 2.08, false);
  addWall(wallsGroup, 3.84, 6.41, 3.34, 3.46);

  // Muro Sur Lavanderia (puerta 0.50..1.25 abierta 90°)
  addWall(wallsGroup, 0.15, 0.50, 3.21, 3.33);
  addDoorOpening(wallsGroup, "x", 3.21, 3.33, 0.50, 1.25, 0.534, 3.24, 0, -Math.PI / 2, 2.08, false);
  addWall(wallsGroup, 1.25, 1.60, 3.21, 3.33);

  // Muro Sur Bano 1 (puerta 2.05..2.80 abierta 90°)
  addWall(wallsGroup, 1.72, 2.05, 4.44, 4.56);
  addDoorOpening(wallsGroup, "x", 4.44, 4.56, 2.05, 2.80, 2.766, 4.47, Math.PI, Math.PI / 2, 2.08, false);
  addWall(wallsGroup, 2.80, 2.92, 4.44, 4.56);

  // Zocalos
  addZocalo(wallsGroup, 2.45, 6.41, 6.23, 6.25, 0.07, mats.zocaloSPC);
  addZocalo(wallsGroup, 3.84, 6.41, 3.46, 3.48, 0.07, mats.zocaloSPC);
  addZocalo(wallsGroup, 6.39, 6.41, 0.20, 6.25, 0.07, mats.zocaloSPC);
  addZocalo(wallsGroup, 3.04, 6.41, 0.20, 0.22, 0.07, mats.zocaloSPC);

  // 4. MOBILIARIO, SANITARIOS, CLOSETS Y COCINA 1:1
  // Vestidor W-CL (1.20 x 1.05 m)
  addClosetLiso(furnitureGroup, 1.72, 2.22, 0.45, 1.25, "+X", 2, 2.40);
  addClosetLiso(furnitureGroup, 2.22, 2.92, 0.82, 1.25, "-Z", 2, 2.40);

  // Dormitorio 1
  addDetailedBed(furnitureGroup, 4.72, 1.22, 1.50, 1.95, 0, "both");
  addClosetLiso(furnitureGroup, 3.84, 6.41, 2.74, 3.34, "-Z", 4, 2.40);

  // Bano 1 (Enchape 30x60 + Doble Mampara + Inodoro + Vanitorio)
  addWallTilePanel(furnitureGroup, 1.72, 1.74, 0.016, 2.38, 1.37, 2.32, mats.bathWallTile, 0.81, 0.856);
  addWallTilePanel(furnitureGroup, 2.90, 2.92, 0.016, 2.38, 1.37, 2.32, mats.bathWallTile, 0.81, 0.856);
  addWallTilePanel(furnitureGroup, 1.72, 2.92, 0.016, 2.38, 1.37, 1.39, mats.bathWallTile, 0.81, 0.856);
  addDetailedShowerZ(furnitureGroup, 2.32, 1.72, 2.92, 2.32, 1.37);
  addDetailedToilet(furnitureGroup, 2.08, 2.95, Math.PI / 2);
  addDetailedVanity(furnitureGroup, 2.00, 3.85, 0.68, Math.PI / 2, false);

  // Lavanderia
  addDetailedWasher(furnitureGroup, 0.52, 2.28, 0);
  addLavarropaAmazonas3D(furnitureGroup, 1.22, 2.24, 0);

  // Cocina (Muebles bajos madera + Cuarzo + Poza Inox + Trio FDV + subwayTile + Barra + 2 Taburetes + Refri)
  addLowerCabinetRow(furnitureGroup, 0.15, 0.75, 3.33, 4.85, 0.016, 0.88, "+X", 3, 2);
  addHornoNeo20FDV(furnitureGroup, 0.45, 5.15, Math.PI / 2);
  addLowerCabinetRow(furnitureGroup, 0.15, 0.75, 5.45, 6.00, 0.016, 0.88, "+X", 1);
  addBox(furnitureGroup, 0.15, 0.77, 0.88, 0.92, 3.33, 6.00, mats.quartz);
  addLavaderoInox3D(furnitureGroup, 0.45, 3.95, 0.92, Math.PI / 2);
  addEncimeraGasFDV60(furnitureGroup, 0.45, 5.15, 0.92, Math.PI / 2);
  addWallTilePanel(furnitureGroup, 0.15, 0.175, 0.92, 1.62, 3.33, 6.00, mats.subwayTile, 0.54, 0.43);
  addWallTilePanel(furnitureGroup, 1.47, 2.33, 0.016, 2.40, 7.01, 7.04, mats.subwayTile, 0.54, 0.43);
  addUpperCabinetRow(furnitureGroup, 0.15, 0.49, 3.33, 4.85, 1.62, 2.35, "+X", 3);
  addUpperCabinetRow(furnitureGroup, 0.15, 0.49, 4.85, 5.45, 1.78, 2.35, "+X", 2);
  addUpperCabinetRow(furnitureGroup, 0.15, 0.49, 5.45, 6.00, 1.62, 2.35, "+X", 1);
  addCampanaFDVClass60(furnitureGroup, 0.15, 5.15, 1.62, Math.PI / 2);

  // Barra + 2 Taburetes + Refrigeradora
  addLowerCabinetRow(furnitureGroup, 1.85, 2.75, 4.56, 6.00, 0.016, 0.88, "+X", 3);
  addBox(furnitureGroup, 1.83, 2.78, 0.88, 0.92, 4.54, 6.02, mats.quartz);
  addDetailedBarstool(furnitureGroup, 3.05, 4.98, -Math.PI / 2);
  addDetailedBarstool(furnitureGroup, 3.05, 5.62, -Math.PI / 2);
  addRefriNegra3D(furnitureGroup, 1.90, 6.66, Math.PI);

  // Sala completa (Sofa + Alfombra + Mesa Centro + Mueble TV + Planta)
  addBox(furnitureGroup, 3.70, 5.80, 0.015, 0.022, 4.30, 5.95, mats.rug);
  addDetailedSofa(furnitureGroup, 4.75, 5.72, 2.10, 0.86, Math.PI, mats.oakWood, mats.fabricCream);
  addDetailedCoffeeTable(furnitureGroup, 4.75, 4.80, 0.46, 0.28, 0.38);
  addDetailedTVConsole(furnitureGroup, 4.95, 3.66, 1.60, 0);
  addDetailedPlant(furnitureGroup, 6.08, 5.92, 0.85, 0.016);

  root.add(level1Group);
  let mode = "full";
  let labelsEnabled = false;
  let riseActive = false;
  let riseElapsed = 0;
  const RISE_DURATION = 1.25;
  const easeOutCubic = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
  function playRiseAnimation() { riseActive = true; riseElapsed = 0; }
  function syncLabelsVisibility() { labelsGroup.visible = labelsEnabled && !riseActive; }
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
    dims: { width: 6.53, mainWidth: 6.53, length: 7.16, wallHeight: WALL_H, centerX: CX, centerZ: CZ },
  };
}
