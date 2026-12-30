import { createProFurniture } from './ar-furniture-pro.js?v=2';

/** Dptos. B-203 / B-303 (82.60 m2, 2 Dorm + 2.5 Banos) — Reconstruccion 1:1 Plano Acotado */

const CX = 5.085;
const CZ = 5.945;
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
  ctx.clearRect(0, 0, 512, 148);
  ctx.fillStyle = "rgba(18, 28, 38, 0.84)";
  ctx.beginPath();
  ctx.roundRect(10, 10, 492, 128, 22);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.38)";
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 36px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText(title, 256, 62);
  ctx.fillStyle = "#93c5fd";
  ctx.font = "600 25px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText(dim, 256, 106);

  const tex = new THREE.CanvasTexture(c);
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(1.75, 0.51, 1);
  return sp;
}

export function createB203FlatModel(THREE) {
  const texs = buildTextures(THREE);
  const mats = makeMaterials(THREE, texs);
  const pro = createProFurniture(THREE, mats, (x) => x - CX, (z) => z - CZ);

  const root = new THREE.Group();
  root.name = "b203_flat_root";

  const level1Group = new THREE.Group();
  level1Group.name = "b203_level1";
  const wallsGroup = new THREE.Group();
  wallsGroup.name = "b203_walls";
  const furnitureGroup = new THREE.Group();
  furnitureGroup.name = "b203_furniture";
  const roofGroup = new THREE.Group();
  roofGroup.name = "b203_roof";
  const labelsGroup = new THREE.Group();
  labelsGroup.name = "b203_labels";

  level1Group.add(wallsGroup, furnitureGroup, roofGroup, labelsGroup);
  root.add(level1Group);

  function addBox(parent, w, h, d, cx, cy, cz, mat, cast = true, receive = true) {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(cx - CX, cy, cz - CZ);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    parent.add(mesh);
    return mesh;
  }

  function addFloorBox(parent, x0, x1, y0, y1, z0, z1, mat, tileW = 2.40, tileD = 2.16) {
    const w = x1 - x0, h = y1 - y0, d = z1 - z0;
    const geo = new THREE.BoxGeometry(w, h, d);
    const uv = geo.attributes.uv;
    const norm = geo.attributes.normal;
    for (let i = 0; i < uv.count; i++) {
      if (Math.abs(norm.getY(i)) > 0.5) {
        uv.setXY(i, uv.getX(i) * (w / tileW), uv.getY(i) * (d / tileD));
      }
    }
    uv.needsUpdate = true;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set((x0 + x1) * 0.5 - CX, (y0 + y1) * 0.5, (z0 + z1) * 0.5 - CZ);
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function addWallSegment(x0, z0, x1, z1, h = WALL_H, yBase = 0) {
    const w = Math.abs(x1 - x0);
    const d = Math.abs(z1 - z0);
    const cx = (x0 + x1) * 0.5;
    const cz = (z0 + z1) * 0.5;
    addBox(wallsGroup, w, h, d, cx, yBase + h * 0.5, cz, mats.wallBody, true, true);
    if (yBase + h >= WALL_H - 0.02) {
      addBox(wallsGroup, w + 0.002, 0.014, d + 0.002, cx, yBase + h + 0.007, cz, mats.wallCap, false, false);
    }
  }

  function addWallTilePanel(axis, coord, start, end, y0, y1, normalSign = 1, mat = mats.subwayTile) {
    const len = Math.abs(end - start);
    const h = y1 - y0;
    const mid = (start + end) * 0.5;
    const cy = (y0 + y1) * 0.5;
    const t = 0.008;
    const off = normalSign * 0.005;
    const w = axis === "X" ? len : t;
    const d = axis === "Z" ? len : t;
    const cx = axis === "X" ? mid : coord + off;
    const cz = axis === "Z" ? mid : coord + off;
    const mesh = addBox(wallsGroup, w, h, d, cx, cy, cz, mat, false, true);
    if (mesh.material && mesh.material.map) {
      const m = mesh.material.clone();
      const repX = Math.max(1, Math.round(len / 0.55));
      const repY = Math.max(1, Math.round(h / 0.55));
      m.map = mesh.material.map.clone();
      m.map.repeat.set(repX, repY);
      m.map.needsUpdate = true;
      mesh.material = m;
    }
  }

  function addZocaloLine(axis, coord, start, end, normalSign = 1, mat = mats.zocaloSPC, h = 0.07) {
    const len = Math.abs(end - start);
    if (len < 0.02) return;
    const mid = (start + end) * 0.5;
    const t = 0.012;
    const off = normalSign * 0.007;
    const w = axis === "X" ? len : t;
    const d = axis === "Z" ? len : t;
    const cx = axis === "X" ? mid : coord + off;
    const cz = axis === "Z" ? mid : coord + off;
    addBox(wallsGroup, w, h, d, cx, h * 0.5 + 0.014, cz, mat, false, true);
  }

  function addDoorOpening(axis, coord, wallThick, start, end, doorH = 2.12, hingeAtStart = true, swingRad = Math.PI / 2, isMain = false) {
    const width = Math.abs(end - start);
    const mid = (start + end) * 0.5;
    // Dintel sobre vano
    if (axis === "X") {
      addWallSegment(start, coord - wallThick * 0.5, end, coord + wallThick * 0.5, WALL_H - doorH, doorH);
    } else {
      addWallSegment(coord - wallThick * 0.5, start, coord + wallThick * 0.5, end, WALL_H - doorH, doorH);
    }

    const frameMat = isMain ? mats.cedarWood : mats.closetWhite;
    const leafMat = isMain ? mats.cedarWood : mats.glossWhiteDoor;
    const handleMat = mats.chrome;
    const frameW = 0.036;
    const trimD = wallThick + 0.030; // +0.015m por cara

    if (axis === "X") {
      addBox(wallsGroup, frameW, doorH, trimD, start + frameW * 0.5, doorH * 0.5, coord, frameMat, true, true);
      addBox(wallsGroup, frameW, doorH, trimD, end - frameW * 0.5, doorH * 0.5, coord, frameMat, true, true);
      addBox(wallsGroup, width, frameW, trimD, mid, doorH - frameW * 0.5, coord, frameMat, true, true);
    } else {
      addBox(wallsGroup, trimD, doorH, frameW, coord, doorH * 0.5, start + frameW * 0.5, frameMat, true, true);
      addBox(wallsGroup, trimD, doorH, frameW, coord, doorH * 0.5, end - frameW * 0.5, frameMat, true, true);
      addBox(wallsGroup, trimD, frameW, width, coord, doorH - frameW * 0.5, mid, frameMat, true, true);
    }

    // Hoja de puerta
    const leafW = Math.max(0.45, width - frameW * 2);
    const leafH = doorH - frameW;
    const leafT = 0.042;
    const pivot = new THREE.Group();
    const hingePos = hingeAtStart ? (start + frameW) : (end - frameW);
    const dir = hingeAtStart ? 1 : -1;

    if (axis === "X") {
      pivot.position.set(hingePos - CX, 0, coord - CZ);
      pivot.rotation.y = swingRad;
      const leafMesh = new THREE.Mesh(new THREE.BoxGeometry(leafW, leafH, leafT), leafMat);
      leafMesh.position.set(dir * leafW * 0.5, leafH * 0.5, 0);
      leafMesh.castShadow = true;
      leafMesh.receiveShadow = true;
      pivot.add(leafMesh);

      const handleX = dir * (leafW - 0.08);
      if (isMain) {
        const bar1 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.018, 0.02), handleMat);
        bar1.position.set(handleX, 0.96, leafT * 0.5 + 0.028);
        const bar2 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.018, 0.02), handleMat);
        bar2.position.set(handleX, 0.96, -leafT * 0.5 - 0.028);
        pivot.add(bar1, bar2);
      } else {
        const knob1 = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 12), handleMat);
        knob1.position.set(handleX, 0.95, leafT * 0.5 + 0.028);
        const knob2 = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 12), handleMat);
        knob2.position.set(handleX, 0.95, -leafT * 0.5 - 0.028);
        pivot.add(knob1, knob2);
      }
    } else {
      pivot.position.set(coord - CX, 0, hingePos - CZ);
      pivot.rotation.y = swingRad;
      const leafMesh = new THREE.Mesh(new THREE.BoxGeometry(leafT, leafH, leafW), leafMat);
      leafMesh.position.set(0, leafH * 0.5, dir * leafW * 0.5);
      leafMesh.castShadow = true;
      leafMesh.receiveShadow = true;
      pivot.add(leafMesh);

      const handleZ = dir * (leafW - 0.08);
      if (isMain) {
        const bar1 = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.018, 0.11), handleMat);
        bar1.position.set(leafT * 0.5 + 0.028, 0.96, handleZ);
        const bar2 = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.018, 0.11), handleMat);
        bar2.position.set(-leafT * 0.5 - 0.028, 0.96, handleZ);
        pivot.add(bar1, bar2);
      } else {
        const knob1 = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 12), handleMat);
        knob1.position.set(leafT * 0.5 + 0.028, 0.95, handleZ);
        const knob2 = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 12), handleMat);
        knob2.position.set(-leafT * 0.5 - 0.028, 0.95, handleZ);
        pivot.add(knob1, knob2);
      }
    }
    wallsGroup.add(pivot);
  }

  // Ventanal Sistema Nova (antepecho 0.90m, 0 tiradores) o Mampara piso-techo (isMampara = true)
  function addWindowSegment(axis, coord, wallThick, start, end, sillH = 0.90, isMampara = false) {
    const len = Math.abs(end - start);
    const mid = (start + end) * 0.5;
    const headH = isMampara ? 2.38 : 2.30;
    const glassH = headH - sillH;
    const glassCy = sillH + glassH * 0.5;

    if (axis === "X") {
      if (sillH > 0.02) addWallSegment(start, coord - wallThick * 0.5, end, coord + wallThick * 0.5, sillH, 0);
      if (WALL_H - headH > 0.02) addWallSegment(start, coord - wallThick * 0.5, end, coord + wallThick * 0.5, WALL_H - headH, headH);
      addBox(wallsGroup, len, 0.032, 0.052, mid, sillH + 0.016, coord, mats.novaAlum, false, true);
      addBox(wallsGroup, len, 0.032, 0.052, mid, headH - 0.016, coord, mats.novaAlum, false, true);
      addBox(wallsGroup, 0.032, glassH, 0.048, start + 0.016, glassCy, coord, mats.novaAlum, false, true);
      addBox(wallsGroup, 0.032, glassH, 0.048, end - 0.016, glassCy, coord, mats.novaAlum, false, true);
      const pW = len * 0.5 + 0.018;
      addBox(wallsGroup, pW, glassH - 0.04, 0.010, start + pW * 0.5, glassCy, coord - 0.010, mats.glass, false, false);
      addBox(wallsGroup, pW, glassH - 0.04, 0.010, end - pW * 0.5, glassCy, coord + 0.010, mats.glass, false, false);
      addBox(wallsGroup, 0.012, glassH - 0.04, 0.014, mid, glassCy, coord, mats.novaSeam, false, false);
      if (isMampara) {
        addBox(wallsGroup, 0.016, 0.24, 0.036, start + 0.09, 1.05, coord - 0.014, mats.aluminumHandle, false, false);
        addBox(wallsGroup, 0.016, 0.24, 0.036, end - 0.09, 1.05, coord + 0.014, mats.aluminumHandle, false, false);
      }
    } else {
      if (sillH > 0.02) addWallSegment(coord - wallThick * 0.5, start, coord + wallThick * 0.5, end, sillH, 0);
      if (WALL_H - headH > 0.02) addWallSegment(coord - wallThick * 0.5, start, coord + wallThick * 0.5, end, WALL_H - headH, headH);
      addBox(wallsGroup, 0.052, 0.032, len, coord, sillH + 0.016, mid, mats.novaAlum, false, true);
      addBox(wallsGroup, 0.052, 0.032, len, coord, headH - 0.016, mid, mats.novaAlum, false, true);
      addBox(wallsGroup, 0.048, glassH, 0.032, coord, glassCy, start + 0.016, mats.novaAlum, false, true);
      addBox(wallsGroup, 0.048, glassH, 0.032, coord, glassCy, end - 0.016, mats.novaAlum, false, true);
      const pL = len * 0.5 + 0.018;
      addBox(wallsGroup, 0.010, glassH - 0.04, pL, coord - 0.010, glassCy, start + pL * 0.5, mats.glass, false, false);
      addBox(wallsGroup, 0.010, glassH - 0.04, pL, coord + 0.010, glassCy, end - pL * 0.5, mats.glass, false, false);
      addBox(wallsGroup, 0.014, glassH - 0.04, 0.012, coord, glassCy, mid, mats.novaSeam, false, false);
      if (isMampara) {
        addBox(wallsGroup, 0.036, 0.24, 0.016, coord - 0.014, 1.05, start + 0.09, mats.aluminumHandle, false, false);
        addBox(wallsGroup, 0.036, 0.24, 0.016, coord + 0.014, 1.05, end - 0.09, mats.aluminumHandle, false, false);
      }
    }
  }

  function addClosetLiso(axis, backCoord, start, end, depth = 0.60, frontDir = 1) {
    const len = Math.abs(end - start);
    const mid = (start + end) * 0.5;
    const h = WALL_H - 0.02;
    const bodyDepth = depth - 0.022;
    const bodyMid = backCoord + frontDir * (bodyDepth * 0.5);
    const doorPlane = backCoord + frontDir * (depth - 0.010);

    if (axis === "X") {
      addBox(furnitureGroup, len, h, bodyDepth, mid, h * 0.5, bodyMid, mats.closetWhite, true, true);
      const doors = Math.max(2, Math.round(len / 0.58));
      const dw = len / doors;
      for (let i = 0; i < doors; i++) {
        const dx = start + (i + 0.5) * dw;
        addBox(furnitureGroup, dw - 0.005, h - 0.08, 0.018, dx, h * 0.5 + 0.02, doorPlane, mats.closetWhite, true, true);
        const hOff = (i % 2 === 0 ? 1 : -1) * (dw * 0.5 - 0.06);
        addBox(furnitureGroup, 0.014, 0.26, 0.022, dx + hOff, 1.25, doorPlane + frontDir * 0.016, mats.aluminumHandle, false, false);
      }
    } else {
      addBox(furnitureGroup, bodyDepth, h, len, bodyMid, h * 0.5, mid, mats.closetWhite, true, true);
      const doors = Math.max(2, Math.round(len / 0.58));
      const dz = len / doors;
      for (let i = 0; i < doors; i++) {
        const dzz = start + (i + 0.5) * dz;
        addBox(furnitureGroup, 0.018, h - 0.08, dz - 0.005, doorPlane, h * 0.5 + 0.02, dzz, mats.closetWhite, true, true);
        const hOff = (i % 2 === 0 ? 1 : -1) * (dz * 0.5 - 0.06);
        addBox(furnitureGroup, 0.022, 0.26, 0.014, doorPlane + frontDir * 0.016, 1.25, dzz + hOff, mats.aluminumHandle, false, false);
      }
    }
  }

  function addLowerCabinetRow(axis, backCoord, start, end, depth = 0.60, frontDir = 1) {
    const len = Math.abs(end - start);
    const mid = (start + end) * 0.5;
    const h = 0.87;
    const bodyDepth = depth - 0.024;
    const bodyMid = backCoord + frontDir * (bodyDepth * 0.5);
    const frontPlane = backCoord + frontDir * (depth - 0.012);
    if (axis === "X") {
      addBox(furnitureGroup, len, h, bodyDepth, mid, h * 0.5, bodyMid, mats.woodMelamine, true, true);
      addBox(furnitureGroup, len + 0.01, 0.036, depth + 0.02, mid, h + 0.018, backCoord + frontDir * (depth * 0.5 + 0.01), mats.quartz, true, true);
      const doors = Math.max(2, Math.round(len / 0.52));
      const dw = len / doors;
      for (let i = 0; i < doors; i++) {
        addBox(furnitureGroup, dw - 0.006, h - 0.12, 0.018, start + (i + 0.5) * dw, h * 0.5 + 0.03, frontPlane, mats.woodMelamine, true, true);
      }
    } else {
      addBox(furnitureGroup, bodyDepth, h, len, bodyMid, h * 0.5, mid, mats.woodMelamine, true, true);
      addBox(furnitureGroup, depth + 0.02, 0.036, len + 0.01, backCoord + frontDir * (depth * 0.5 + 0.01), h + 0.018, mid, mats.quartz, true, true);
      const doors = Math.max(2, Math.round(len / 0.52));
      const dz = len / doors;
      for (let i = 0; i < doors; i++) {
        addBox(furnitureGroup, 0.018, h - 0.12, dz - 0.006, frontPlane, h * 0.5 + 0.03, start + (i + 0.5) * dz, mats.woodMelamine, true, true);
      }
    }
  }

  function addUpperCabinetRow(axis, backCoord, start, end, depth = 0.34, frontDir = 1) {
    const len = Math.abs(end - start);
    const mid = (start + end) * 0.5;
    const y0 = 1.56;
    const h = 0.91;
    const bodyMid = backCoord + frontDir * (depth * 0.5);
    const frontPlane = backCoord + frontDir * (depth - 0.008);
    if (axis === "X") {
      addBox(furnitureGroup, len, h, depth - 0.016, mid, y0 + h * 0.5, bodyMid, mats.closetWhite, true, true);
      const doors = Math.max(2, Math.round(len / 0.52));
      const dw = len / doors;
      for (let i = 0; i < doors; i++) {
        addBox(furnitureGroup, dw - 0.006, h - 0.01, 0.016, start + (i + 0.5) * dw, y0 + h * 0.5, frontPlane, mats.cabinetWhiteDoor, true, true);
      }
      addBox(furnitureGroup, len - 0.04, 0.008, 0.02, mid, y0 + 0.004, backCoord + frontDir * 0.18, mats.warmLed, false, false);
    } else {
      addBox(furnitureGroup, depth - 0.016, h, len, bodyMid, y0 + h * 0.5, mid, mats.closetWhite, true, true);
      const doors = Math.max(2, Math.round(len / 0.52));
      const dz = len / doors;
      for (let i = 0; i < doors; i++) {
        addBox(furnitureGroup, 0.016, h - 0.01, dz - 0.006, frontPlane, y0 + h * 0.5, start + (i + 0.5) * dz, mats.cabinetWhiteDoor, true, true);
      }
      addBox(furnitureGroup, 0.02, 0.008, len - 0.04, backCoord + frontDir * 0.18, y0 + 0.004, mid, mats.warmLed, false, false);
    }
  }

  function addLavaderoInox3D(cx, cz, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(cx - CX, 0.908, cz - CZ);
    g.rotation.y = rotY;
    const basin = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.012, 0.44), mats.inoxSatin);
    const bowl = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.006, 0.36), mats.inoxSinkInner);
    bowl.position.y = 0.005;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.020, 0.24, 14), mats.chrome);
    stem.position.set(0, 0.12, -0.18);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.022, 0.14), mats.chrome);
    neck.position.set(0, 0.24, -0.12);
    g.add(basin, bowl, stem, neck);
    furnitureGroup.add(g);
  }

  function addEncimeraGasFDV60(cx, cz, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(cx - CX, 0.908, cz - CZ);
    g.rotation.y = rotY;
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.014, 0.51), mats.blackGlass);
    glass.position.y = 0.007;
    g.add(glass);
    const pos = [[-0.16, -0.12, 0.055], [0.16, -0.12, 0.042], [-0.16, 0.12, 0.042], [0.16, 0.12, 0.036]];
    for (const [bx, bz, br] of pos) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(br, br * 1.06, 0.012, 16), mats.burnerAlum);
      b.position.set(bx, 0.018, bz);
      const grate = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.014, 0.20), mats.castIron);
      grate.position.set(bx, 0.022, bz);
      g.add(b, grate);
    }
    furnitureGroup.add(g);
  }

  function addHornoNeo20FDV(cx, cz, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(cx - CX, 0.44, cz - CZ);
    g.rotation.y = rotY;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.595, 0.595, 0.028), mats.blackGlass);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.595, 0.10, 0.032), mats.steel);
    panel.position.y = 0.245;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.018, 0.036), mats.chrome);
    bar.position.set(0, 0.14, 0.024);
    g.add(body, panel, bar);
    furnitureGroup.add(g);
  }

  function addCampanaFDVClass60(cx, cz, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(cx - CX, 1.54, cz - CZ);
    g.rotation.y = rotY;
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.06, 0.34), mats.inoxSatin);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.036, 0.14), mats.inoxSatin);
    visor.position.set(0, -0.012, 0.18);
    g.add(hood, visor);
    furnitureGroup.add(g);
  }

  function addFridge(cx, cz, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(cx - CX, 0.90, cz - CZ);
    g.rotation.y = rotY;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.74, 1.78, 0.68), mats.blackFridge);
    body.castShadow = true;
    body.receiveShadow = true;
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.744, 0.012, 0.684), mats.cabinetGap);
    seam.position.y = -0.22;
    const h1 = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.72, 0.028), mats.blackFridgeHandle);
    h1.position.set(-0.30, 0.26, 0.352);
    const h2 = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.42, 0.028), mats.blackFridgeHandle);
    h2.position.set(-0.30, -0.52, 0.352);
    g.add(body, seam, h1, h2);
    furnitureGroup.add(g);
  }

  function addLavarropaAmazonas3D(cx, cz, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(cx - CX, 0.014, cz - CZ);
    g.rotation.y = rotY;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.85, 0.58), mats.porcelain);
    body.position.y = 0.425;
    body.castShadow = true;
    body.receiveShadow = true;
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.12, 0.016), mats.cabinetWhiteDoor);
    panel.position.set(0, 0.78, 0.292);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.028, 22), mats.steel);
    ring.rotation.x = Math.PI * 0.5;
    ring.position.set(0, 0.46, 0.296);
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.032, 22), mats.blackGlass);
    drum.rotation.x = Math.PI * 0.5;
    drum.position.set(0, 0.46, 0.302);
    g.add(body, panel, ring, drum);
    furnitureGroup.add(g);
  }

  function addDetailedVanity(cx, cz, width = 0.65, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(cx - CX, 0.016, cz - CZ);
    g.rotation.y = rotY;
    const cab = new THREE.Mesh(new THREE.BoxGeometry(width, 0.56, 0.45), mats.closetWhite);
    cab.position.set(0, 0.50, 0);
    cab.castShadow = true;
    cab.receiveShadow = true;
    const top = new THREE.Mesh(new THREE.BoxGeometry(width + 0.02, 0.036, 0.47), mats.quartz);
    top.position.set(0, 0.80, 0);
    const basin = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.03, 0.34), mats.porcelain);
    basin.position.set(0, 0.825, 0.02);
    const faucet = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.16, 12), mats.chrome);
    faucet.position.set(0, 0.90, -0.15);
    g.add(cab, top, basin, faucet);
    furnitureGroup.add(g);
  }

  function addMirror(cx, cz, width, height, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(cx - CX, 1.48, cz - CZ);
    g.rotation.y = rotY;
    const glass = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.014), mats.mirrorGlass);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(width + 0.02, height + 0.02, 0.010), mats.inoxSatin);
    frame.position.z = -0.004;
    g.add(frame, glass);
    furnitureGroup.add(g);
  }

  function addDetailedShowerX(cx, cz, width = 0.86, depth = 0.90, glassOnLeft = true) {
    const g = new THREE.Group();
    g.position.set(cx - CX, 0.016, cz - CZ);
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.06, depth), mats.porcelain);
    curb.position.set(glassOnLeft ? -width * 0.5 + 0.028 : width * 0.5 - 0.028, 0.03, 0);
    const pan = new THREE.Mesh(new THREE.BoxGeometry(width, 2.02, 0.010), mats.glass);
    pan.position.set(0, 1.07, 0);
    pan.rotation.y = Math.PI * 0.5;
    pan.position.x = glassOnLeft ? -width * 0.5 + 0.028 : width * 0.5 - 0.028;
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.025, depth), mats.chrome);
    rail.position.set(pan.position.x, 2.09, 0);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.016, 16), mats.chrome);
    head.position.set(glassOnLeft ? 0.15 : -0.15, 2.12, 0);
    g.add(curb, pan, rail, head);
    furnitureGroup.add(g);
  }

  function addDetailedShowerZ(cx, cz, width = 0.86, depth = 0.90, glassOnFront = true) {
    const g = new THREE.Group();
    g.position.set(cx - CX, 0.016, cz - CZ);
    const gz = glassOnFront ? depth * 0.5 - 0.028 : -depth * 0.5 + 0.028;
    const curb = new THREE.Mesh(new THREE.BoxGeometry(width, 0.06, 0.055), mats.porcelain);
    curb.position.set(0, 0.03, gz);
    const pan = new THREE.Mesh(new THREE.BoxGeometry(width, 2.02, 0.010), mats.glass);
    pan.position.set(0, 1.07, gz);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(width, 0.025, 0.03), mats.chrome);
    rail.position.set(0, 2.09, gz);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.016, 16), mats.chrome);
    head.position.set(0, 2.12, glassOnFront ? -0.15 : 0.15);
    g.add(curb, pan, rail, head);
    furnitureGroup.add(g);
  }

  // ==================== 1. LOSA Y PISOS EXACTOS ====================
  // Losa base (L-shape: sur 0..10.17 x 5.24..11.89, ala NE 6.99..10.17 x 0..5.24, balcon 2.97..6.54 x 11.89..12.85)
  addBox(wallsGroup, 10.17, 0.14, 6.65, 5.085, -0.07, 8.565, mats.slabEdge, false, true);
  addBox(wallsGroup, 3.18, 0.14, 5.24, 8.58, -0.07, 2.62, mats.slabEdge, false, true);
  addBox(wallsGroup, 3.57, 0.14, 0.96, 4.755, -0.07, 12.37, mats.slabEdge, false, true);

  // Pisos SPC Cedro (solo zonas secas: Sala-Comedor, Pasadizo, Dorm 1, Dorm 2; listones reales 18x120cm)
  addFloorBox(wallsGroup, 2.97, 6.42, 0.00, 0.014, 5.36, 11.77, mats.woodFloor, 2.40, 2.16); // Sala-Comedor
  addFloorBox(wallsGroup, 0.15, 2.85, 0.00, 0.014, 5.36, 6.20, mats.woodFloor, 2.40, 2.16);  // Vestibulo entrada + B.Vis
  addFloorBox(wallsGroup, 6.54, 9.92, 0.00, 0.014, 7.16, 11.77, mats.woodFloor, 2.40, 2.16); // Dorm 1
  addFloorBox(wallsGroup, 7.14, 8.01, 0.00, 0.014, 3.32, 7.16, mats.woodFloor, 2.40, 2.16);  // Pasadizo E
  addFloorBox(wallsGroup, 7.14, 9.92, 0.00, 0.014, 0.12, 3.20, mats.woodFloor, 2.40, 2.16);  // Dorm 2

  // Pisos Ceramico Marfil 60x60 (Cocina-Lav)
  addBox(wallsGroup, 2.70, 0.015, 4.04, 1.50, 0.0075, 9.75, mats.ivoryTile, false, true);

  // Pisos Porcelanato Gris 60x60 (Banos + Balcon)
  addBox(wallsGroup, 1.65, 0.016, 1.41, 0.975, 0.008, 6.905, mats.greyTile, false, true); // Bano Vis
  addBox(wallsGroup, 1.79, 0.016, 1.80, 9.025, 0.008, 6.14, mats.greyTile, false, true); // Bano 1
  addBox(wallsGroup, 1.79, 0.016, 1.80, 9.025, 0.008, 4.22, mats.greyTile, false, true); // Bano 2
  addBox(wallsGroup, 3.57, 0.016, 0.96, 4.755, 0.008, 12.37, mats.greyTile, false, true); // Balcon Sala

  // ==================== 2. MUROS PERIMETRALES E INTERIORES ====================
  // Perimetro Oeste (x = 0.00..0.15) con Puerta Principal (z = 5.36..6.28)
  addWallSegment(0.00, 6.28, 0.15, 11.89);
  addDoorOpening("Z", 0.075, 0.15, 5.36, 6.28, 2.12, true, Math.PI * 0.5, true);

  // Perimetro Norte bloque principal (z = 5.24..5.36, x = 0.00..7.14) 100% ciego
  addWallSegment(0.00, 5.24, 7.14, 5.36);

  // Ala NE (Dorm 2 + Bano 2 + Pasadizo): x = 6.99..10.17, z = 0.00..5.24
  addWallSegment(6.99, 0.00, 7.14, 5.24); // Muro Oeste ala NE
  addWallSegment(6.99, 0.00, 7.20, 0.12); // Norte Dorm 2 izq
  addWindowSegment("X", 0.06, 0.12, 7.20, 8.70, 0.90, false); // Ventanal Dorm 2
  addWallSegment(8.70, 0.00, 10.17, 0.12); // Norte Dorm 2 der
  addWallSegment(9.92, 0.12, 10.17, 11.89); // Perimetro Este completo (0.25m estructural)

  // Perimetro Sur (z = 11.77..11.89): Cocina 2 Ventanas separadas por placa central, Sala MAMPARA, Dorm 1 Ventanal
  addWallSegment(0.00, 11.77, 0.20, 11.89);
  addWindowSegment("X", 11.83, 0.12, 0.20, 0.90, 0.90, false); // Ventana Cocina Oeste
  addWallSegment(0.90, 11.77, 1.95, 11.89); // Placa central Cocina Sur
  addWindowSegment("X", 11.83, 0.12, 1.95, 2.80, 0.90, false); // Ventana Cocina Este
  addWallSegment(2.80, 11.77, 3.15, 11.89);
  addWindowSegment("X", 11.83, 0.12, 3.15, 6.42, 0.00, true); // MAMPARA Sala -> Balcon
  addWallSegment(6.42, 11.77, 6.75, 11.89);
  addWindowSegment("X", 11.83, 0.12, 6.75, 8.55, 0.90, false); // Ventanal Dorm 1
  addWallSegment(8.55, 11.77, 10.17, 11.89);

  // Baranda cristal balcon Sala
  addBox(wallsGroup, 3.57, 0.95, 0.016, 4.755, 0.475, 12.84, mats.glass, false, false);
  addBox(wallsGroup, 3.57, 0.035, 0.045, 4.755, 0.96, 12.84, mats.novaAlum, false, false);
  addBox(wallsGroup, 0.016, 0.95, 0.96, 2.98, 0.475, 12.37, mats.glass, false, false);
  addBox(wallsGroup, 0.016, 0.95, 0.96, 6.53, 0.475, 12.37, mats.glass, false, false);

  // Bano Visita (x = 0.15..1.80, z = 6.20..7.61) + Shaft SE (x = 1.20..1.80, z = 7.00..7.61)
  addWallSegment(0.15, 6.08, 0.45, 6.20);
  addDoorOpening("X", 6.14, 0.12, 0.45, 1.20, 2.12, true, -Math.PI * 0.5, false);
  addWallSegment(1.20, 6.08, 1.92, 6.20);
  addWallSegment(1.80, 6.20, 1.92, 7.61); // Muro Este Bano Visita
  addWallSegment(1.20, 7.00, 1.80, 7.61); // Shaft SE Bano Visita

  // Cocina (x = 0.15..2.85, z = 7.73..11.77)
  addWallSegment(0.15, 7.61, 1.95, 7.73); // Norte Cocina / Sur Bano Vis
  addDoorOpening("X", 7.67, 0.12, 1.95, 2.75, 2.12, false, Math.PI * 0.5, false);
  addWallSegment(2.75, 7.61, 2.97, 7.73);
  addWallSegment(2.85, 7.73, 2.97, 11.77); // Muro Este Cocina

  // Dorm 1 + Bano 1 + Bano 2 + Dorm 2 tabiques
  addWallSegment(6.42, 7.04, 6.54, 11.77); // Muro Oeste Dorm 1
  addWallSegment(6.54, 7.04, 6.65, 7.16);
  addDoorOpening("X", 7.10, 0.12, 6.65, 7.45, 2.12, true, -Math.PI * 0.5, false); // Puerta Dorm 1
  addWallSegment(7.45, 7.04, 8.15, 7.16);
  addDoorOpening("X", 7.10, 0.12, 8.15, 8.90, 2.12, true, Math.PI * 0.5, false); // Puerta Bano 1 (abre hacia N)
  addWallSegment(8.90, 7.04, 9.92, 7.16);

  // Muro Oeste Bano 1 y Bano 2 (x = 8.01..8.13, deja pasadizo 7.14..8.01 abierto!)
  addWallSegment(8.01, 5.12, 8.13, 7.04); // Oeste Bano 1
  addWallSegment(8.01, 5.12, 9.92, 5.24); // Tabique Bano 1 / Bano 2
  addWallSegment(8.01, 3.20, 8.13, 3.45);
  addDoorOpening("Z", 8.07, 0.12, 3.45, 4.20, 2.12, true, Math.PI * 0.5, false); // Puerta Bano 2 (abre hacia E)
  addWallSegment(8.01, 4.20, 8.13, 5.12);

  // Tabique Sur Dorm 2 (z = 3.20..3.32)
  addWallSegment(7.14, 3.20, 7.22, 3.32);
  addDoorOpening("X", 3.26, 0.12, 7.22, 7.97, 2.12, true, Math.PI * 0.5, false); // Puerta Dorm 2 (abre hacia N)
  addWallSegment(7.97, 3.20, 9.92, 3.32);

  // ==================== 3. ZOCALOS Y ENCHAPES ====================
  addZocaloLine("X", 11.77, 3.15, 6.42, -1, mats.zocaloSPC);
  addZocaloLine("Z", 6.42, 7.04, 11.77, -1, mats.zocaloSPC);
  addZocaloLine("Z", 2.97, 7.61, 11.77, 1, mats.zocaloSPC);
  addZocaloLine("Z", 6.54, 7.16, 11.77, 1, mats.zocaloSPC);
  addZocaloLine("Z", 9.92, 7.76, 11.17, -1, mats.zocaloSPC);
  addZocaloLine("Z", 7.14, 0.12, 7.04, 1, mats.zocaloSPC);
  addZocaloLine("Z", 9.92, 0.12, 2.60, -1, mats.zocaloSPC);

  // Salpicadero SubwayTile Cocina (Oeste y Este)
  addWallTilePanel("Z", 0.15, 8.40, 10.85, 0.90, 1.56, 1, mats.subwayTile);
  addWallTilePanel("Z", 2.85, 8.70, 11.20, 0.90, 1.56, -1, mats.subwayTile);

  // Enchape Bano 1 (30x60 en ducha NE)
  addWallTilePanel("X", 5.24, 9.05, 9.92, 0.02, 2.20, 1, mats.bathWallTile);
  addWallTilePanel("Z", 9.92, 5.24, 6.15, 0.02, 2.20, -1, mats.bathWallTile);

  // Enchape Bano 2 (30x60 en ducha SE)
  addWallTilePanel("X", 5.12, 9.05, 9.92, 0.02, 2.20, -1, mats.bathWallTile);
  addWallTilePanel("Z", 9.92, 4.20, 5.12, 0.02, 2.20, -1, mats.bathWallTile);

  // ==================== 4. MOBILIARIO Y EQUIPAMIENTO 1:1 ====================
  // SALA - COMEDOR
  pro.addDetailedDiningTable(furnitureGroup, 4.70, 7.40, 0.56, true);
  pro.addDetailedDiningChair(furnitureGroup, 4.70, 6.78, Math.PI);
  pro.addDetailedDiningChair(furnitureGroup, 4.70, 8.02, 0);
  pro.addDetailedDiningChair(furnitureGroup, 4.08, 7.40, -Math.PI * 0.5);
  pro.addDetailedDiningChair(furnitureGroup, 5.32, 7.40, Math.PI * 0.5);

  addBox(furnitureGroup, 2.30, 0.012, 1.80, 4.65, 0.020, 9.95, mats.rug, false, true);
  pro.addDetailedSofa(furnitureGroup, 5.88, 9.95, 2.15, 0.88, Math.PI * 0.5, mats.fabricCream, mats.fabricWarm);
  pro.addDetailedCoffeeTable(furnitureGroup, 4.82, 9.95, 0.42, 0.62, 0.40);
  pro.addDetailedTVConsole(furnitureGroup, 3.24, 9.95, 1.65, Math.PI * 0.5);
  pro.addDetailedArmchair(furnitureGroup, 4.70, 8.68, Math.PI, mats.fabricLight);
  pro.addDetailedPlant(furnitureGroup, 6.06, 11.35, 1.0, 0.014);

  // COCINA - LAVANDERIA (West: Refri + Lavadero; East: Trio FDV; SW: Lavarropa)
  addFridge(0.55, 8.05, Math.PI * 0.5);
  addLowerCabinetRow("Z", 0.15, 8.45, 10.85, 0.60, 1);
  addUpperCabinetRow("Z", 0.15, 8.45, 10.85, 0.34, 1);
  addLavaderoInox3D(0.47, 9.65, Math.PI * 0.5);
  addLavarropaAmazonas3D(0.48, 11.35, Math.PI * 0.5);
  addLavarropaAmazonas3D(2.50, 11.38, Math.PI);

  addLowerCabinetRow("Z", 2.85, 8.70, 11.20, 0.60, -1);
  addUpperCabinetRow("Z", 2.85, 8.70, 11.20, 0.34, -1);
  addEncimeraGasFDV60(2.53, 9.95, -Math.PI * 0.5);
  addHornoNeo20FDV(2.26, 9.95, -Math.PI * 0.5);
  addCampanaFDVClass60(2.67, 9.95, -Math.PI * 0.5);

  // BANO VISITA (sin ducha, inodoro contra muro Sur mirando al Norte)
  pro.addDetailedToilet(furnitureGroup, 0.62, 7.30, Math.PI);
  addDetailedVanity(1.54, 6.58, 0.54, -Math.PI * 0.5);
  addMirror(1.78, 6.58, 0.52, 0.85, -Math.PI * 0.5);

  // BANO 1 (Dorm Principal)
  addDetailedShowerX(9.48, 5.70, 0.86, 0.90, true);
  addDetailedVanity(8.54, 5.52, 0.70, 0);
  addMirror(8.54, 5.26, 0.66, 0.88, 0);
  pro.addDetailedToilet(furnitureGroup, 9.54, 6.66, -Math.PI * 0.5);

  // BANO 2 (Dorm Secundario)
  addDetailedShowerX(9.48, 4.66, 0.86, 0.90, true);
  addDetailedVanity(8.54, 4.84, 0.70, Math.PI);
  addMirror(8.54, 5.10, 0.66, 0.88, Math.PI);
  pro.addDetailedToilet(furnitureGroup, 9.54, 3.70, -Math.PI * 0.5);

  // DORMITORIO PRINCIPAL (Dorm 1, cabecera pegada a muro Este x = 9.92)
  addClosetLiso("X", 7.16, 7.80, 9.92, 0.60, 1);
  addClosetLiso("X", 11.77, 8.72, 9.92, 0.60, -1);
  pro.addDetailedBed(furnitureGroup, 8.92, 9.55, 1.56, 1.96, Math.PI * 0.5, "both");

  // DORMITORIO 2 (Dorm 2, cabecera pegada a muro Este x = 9.92 en esquina NE)
  addClosetLiso("X", 3.20, 8.05, 9.92, 0.60, -1);
  pro.addDetailedBed(furnitureGroup, 8.95, 0.88, 1.10, 1.90, Math.PI * 0.5, "right");

  // Techo de maqueta (oculto en modo cut)
  addBox(roofGroup, 10.17, 0.08, 6.65, 5.085, WALL_H + 0.04, 8.565, mats.roofGlass, false, false);
  addBox(roofGroup, 3.18, 0.08, 5.24, 8.58, WALL_H + 0.04, 2.62, mats.roofGlass, false, false);

  // Etiquetas
  const labels = [
    ["SALA - COMEDOR", "3.45 x 6.41 m", 4.70, 9.40],
    ["COCINA - LAV.", "2.70 x 4.04 m", 1.50, 9.75],
    ["BAÑO VIS.", "1.65 x 1.41 m", 0.95, 6.85],
    ["DORM. PRINCIPAL", "3.38 x 4.61 m", 8.20, 9.55],
    ["BAÑO 1", "1.79 x 1.80 m", 9.02, 6.14],
    ["DORM. 2", "2.78 x 3.08 m", 8.53, 1.66],
    ["BAÑO 2", "1.79 x 1.80 m", 9.02, 4.22],
  ];
  for (const [t, d, lx, lz] of labels) {
    const sp = makeRoomLabelSprite(THREE, t, d);
    sp.position.set(lx - CX, WALL_H + 0.35, lz - CZ);
    labelsGroup.add(sp);
  }

  let currentMode = "cut";
  function setMode(mode) {
    currentMode = mode;
    roofGroup.visible = mode === "roof";
  }
  setMode("cut");

  return {
    root,
    level1Group,
    wallsGroup,
    furnitureGroup,
    roofGroup,
    labelsGroup,
    setMode,
    getMode: () => currentMode,
    playRiseAnimation: () => {},
    updateAnimation: () => {},
    setLabelsVisible: (v) => { labelsGroup.visible = !!v; },
    setRoofVisible: (v) => { roofGroup.visible = !!v; },
    dims: {
      width: 10.17,
      mainWidth: 10.17,
      length: 11.89,
      wallHeight: WALL_H,
      centerX: CX,
      centerZ: CZ,
    },
  };
}
