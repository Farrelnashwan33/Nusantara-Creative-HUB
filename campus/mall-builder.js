/* ==========================================================================
 * NUSANTARA CREATIVE MEDIA URBAN CAMPUS
 * Module: 3-Story Luxury Shopping Mall, Skybridge, North Promenade & Mall Parking
 * Coordinates: Mall x in [-46, +46], z in [-74, -28] (Behind the Office z = -14)
 * ========================================================================== */
(function () {
  'use strict';

  function buildLuxuryMall(core) {
    const {
      THREE, CSS2DObject, scene, M, GLASS, add, B, RB, CY, SP, G,
      rnd, pick, canvasTex, basic, plane, signTex, floorPatch
    } = core;
    const PI = Math.PI, HP = PI / 2;
    const boxGeo = (w, h, d) => new THREE.BoxGeometry(w, h, d);
    const cylGeo = (a, b, h, s = 18) => new THREE.CylinderGeometry(a, b, h, s);

    const mallRoot = G(scene, 0, 0, 0);
    const mallNightMats = [];
    const mallNightLights = [];
    const mallLabels = { 1: [], 2: [], 3: [], 4: [] };
    const escalatorTreads = [];
    const elevatorCabs = [];

    const H_MALL = 4.2;
    const B1_Y = -4.6;
    const MB1 = G(mallRoot, 0, 0, 0);
    const M1 = G(mallRoot, 0, 0, 0);
    const M2 = G(mallRoot, 0, H_MALL, 0);
    const M3 = G(mallRoot, 0, H_MALL * 2, 0);
    const MRoof = G(mallRoot, 0, H_MALL * 3, 0);
    mallLabels.b1 = [];

    const GOLD_LUX = M('#d6a84f', { r: .28, m: .76 });
    const BRONZE_LUX = M('#493b2f', { r: .38, m: .58 });
    const CREAM_STONE = M('#f4efe6', { r: .68 });
    const WARM_GLOW = new THREE.MeshStandardMaterial({
      color: '#fff5dc', emissive: new THREE.Color('#ffcf75'), emissiveIntensity: .65, roughness: .2
    });
    const NEON_CYAN = new THREE.MeshStandardMaterial({
      color: '#9cf6ff', emissive: new THREE.Color('#2bd9ff'), emissiveIntensity: .9, roughness: .2
    });
    const NEON_PINK = new THREE.MeshStandardMaterial({
      color: '#ffb5e8', emissive: new THREE.Color('#ff3ca8'), emissiveIntensity: .9, roughness: .2
    });
    const WATER_RILL = new THREE.MeshStandardMaterial({
      color: '#228b8d', roughness: .14, metalness: .25
    });
    mallNightMats.push(WARM_GLOW, NEON_CYAN, NEON_PINK);

    function mallTag(parent, flr, x, y, z, title, sub, color) {
      const el = document.createElement('div');
      el.className = 'room';
      el.style.setProperty('--c', color);
      el.innerHTML = `${title}${sub ? `<small>${sub}</small>` : ''}`;
      const o = new CSS2DObject(el);
      o.position.set(x, y, z);
      parent.add(o);
      mallLabels[flr].push(o);
      return o;
    }

    function palmTree(parent, x, y, z, scale = 1) {
      const g = G(parent, x, y, z);
      CY(g, .14 * scale, .22 * scale, 3.4 * scale, 0, 0, 0, '#7c5a3a', 8);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * PI * 2;
        const frond = G(g, 0, 3.35 * scale, 0, a);
        const leaf = add(frond, boxGeo(.36 * scale, .05 * scale, 1.9 * scale), '#3e8c47', 0, 0, .95 * scale);
        leaf.rotation.x = .38;
      }
      return g;
    }

    function lampBollard(parent, x, z, h = 3.6) {
      const g = G(parent, x, -.55, z);
      CY(g, .06, .08, h, 0, 0, 0, '#2a3130', 8);
      B(g, .26, .28, .26, 0, h, 0, WARM_GLOW, false);
      B(g, .34, .05, .34, 0, h + .28, 0, GOLD_LUX, false);
      return g;
    }

    /* ---------------------------------------------------------------------- */
    /* 1. NORTH PROMENADE, LANDSCAPED WALKWAY & GLASS SKYBRIDGE (z: -28..-14) */
    /* ---------------------------------------------------------------------- */
    /* Stone promenade connecting Office, Park (-x), Mall (-z), and Mosque (+x) */
    B(scene, 148, .08, 15.6, 2, -.57, -21.2, '#dcd5c7', false);
    /* Architectural diagonal stone inlays & teak outdoor cafe deck (inspired by ref photos) */
    B(scene, 24, .06, 9.2, 22, -.52, -20.8, '#9b6b45', false);
    /* Linear water rill + purple lavender & tropical flowerbed */
    B(scene, 22, .18, 4.2, -13, -.52, -21.0, '#cfc7b8');
    B(scene, 20.8, .06, 1.5, -13, -.36, -21.9, WATER_RILL, false);
    B(scene, 20.8, .16, 1.9, -13, -.38, -20.0, '#4f8c49');
    for (let x = -22.5; x <= -3.5; x += 1.1) {
      SP(scene, .28, x, -.14, -20.3 + (rnd() - .5) * .5, pick(['#7b4bb0', '#9b5de5', '#b565d9']), 8);
      SP(scene, .24, x + .4, -.16, -19.5 + (rnd() - .5) * .4, pick(['#e0538c', '#ffb703', '#6ab04c']), 8);
    }
    /* Outdoor Promenade Cafe Tables on Teak Deck */
    for (const [tx, tz] of [[15, -18.5], [19.5, -18.5], [24, -18.5], [17, -22.5], [22, -22.5], [27, -22.5]]) {
      CY(scene, .55, .55, .05, tx, .18, tz, '#f5efe6', 14);
      CY(scene, .07, .12, .72, tx, -.5, tz, '#2f3a37', 8);
      /* Patio umbrella */
      CY(scene, .04, .04, 2.2, tx, .22, tz, '#5a3d28', 6);
      CY(scene, .05, 1.35, .42, tx, 2.1, tz, pick(['#fbf7f0', '#0f5c5a', '#c4532d']), 10);
      for (const [ox, oz] of [[-.82, 0], [.82, 0], [0, -.82], [0, .82]]) {
        B(scene, .4, .05, .4, tx + ox, -.08, tz + oz, '#c99a6b');
        B(scene, .08, .42, .08, tx + ox, -.5, tz + oz, '#2f3a37');
      }
    }
    /* Promenade street banners & warm bollards */
    for (const bx of [-36, -24, -8, 8, 24, 38]) {
      lampBollard(scene, bx, -16.8, 3.8);
      lampBollard(scene, bx, -25.2, 3.8);
      B(scene, .04, 1.1, .42, bx, 2.1, -24.95, pick(['#c4532d', '#0f5c5a', '#e0a52e']), false);
    }

    /* Elevated White Steel-Truss & Glass Skybridge (Office Floor 2 <-> Mall Floor 2) */
    const skyBridge = G(scene, -6.5, 3.6, -21.0);
    B(skyBridge, 4.4, .24, 14.2, 0, -.12, 0, '#f4f1ea');
    B(skyBridge, 3.9, .04, 14.0, 0, .13, 0, '#d8d0c2', false);
    B(skyBridge, 4.5, .22, 14.2, 0, 3.15, 0, '#f4f1ea');
    B(skyBridge, 4.0, .06, 13.8, 0, 3.1, 0, WARM_GLOW, false);
    for (const sx of [-2.05, 2.05]) {
      add(skyBridge, boxGeo(.05, 2.95, 14.0), GLASS, sx, 1.6, 0, false);
      B(skyBridge, .12, .12, 14.1, sx, 1.05, 0, GOLD_LUX);
      for (let z = -6.5; z <= 6.5; z += 2.6) {
        B(skyBridge, .14, 3.15, .14, sx, 0, z, '#f4f1ea');
        if (z < 6.0) {
          const diag = add(skyBridge, boxGeo(.1, 3.85, .1), '#f4f1ea', sx, 1.58, z + 1.3);
          diag.rotation.x = .68;
        }
      }
    }
    /* Skybridge support columns */
    CY(scene, .28, .32, 4.15, -8.3, -.55, -21.0, '#f4f1ea', 14);
    CY(scene, .28, .32, 4.15, -4.7, -.55, -21.0, '#f4f1ea', 14);

    /* ---------------------------------------------------------------------- */
    /* 2. MALL EXTERIOR SHELL, PORTE-COCHERE & EAST MALL PARKING LOT          */
    /* ---------------------------------------------------------------------- */
    /* Foundation podium (x: -46..46, z: -74..-28) */
    B(M1, 92.6, .62, 46.6, 0, -.62, -51, '#e6dfd3');
    floorPatch(M1, -45.5, -73.5, 45.5, -28.5, 'marble', '#f7f3eb', 3.5);

    /* Hanging greenery planters along Mall South Facade terraces (ref image 2) */
    for (const [flrGrp, hOff] of [[M1, 3.85], [M2, 3.85], [M3, 3.85]]) {
      B(flrGrp, 93.2, .38, 1.6, 0, hOff, -27.7, CREAM_STONE);
      B(flrGrp, 93.4, .1, .14, 0, hOff + .22, -26.88, GOLD_LUX);
      for (let x = -43; x <= 43; x += 3.2) {
        if (Math.abs(x) < 7.5 && flrGrp === M1) continue;
        B(flrGrp, 2.4, .28, .55, x, hOff + .36, -27.2, '#417d43');
        SP(flrGrp, .32, x - .5, hOff + .66, -27.05, '#2f6e38', 8);
        SP(flrGrp, .28, x + .5, hOff + .62, -27.05, '#529b4a', 8);
      }
    }

    /* Grand South Entrance Canopy & VIP Drop-Off + Illuminated Signage */
    const mallPorte = G(M1, 0, 0, -26.2);
    B(mallPorte, 18.5, .36, 5.4, 0, 4.15, 0, BRONZE_LUX);
    B(mallPorte, 18.8, .12, 5.6, 0, 4.51, 0, GOLD_LUX);
    B(mallPorte, 16.5, .06, 4.2, 0, 4.11, 0, WARM_GLOW, false);
    for (const px of [-8.2, -3.6, 3.6, 8.2]) {
      CY(mallPorte, .22, .26, 4.7, px, -.55, 2.1, GOLD_LUX, 14);
    }
    plane(
      mallPorte, 13.6, 1.65,
      basic(signTex('GRAND NUSANTARA MALL', '#1a2422', '#f5c862', 1024, 160)),
      0, 5.55, 2.75
    );
    B(mallPorte, 14.0, 1.85, .24, 0, 4.62, 2.6, BRONZE_LUX);

    /* Curtain-wall glass facades for M1, M2, M3 (with South doorways x=0, x=-28, x=28 & East parking door z=-50) */
    const mallShells = [];
    function mallFacadeSegment(parent, x0, z0, x1, z1, h, nx, nz) {
      const len = Math.hypot(x1 - x0, z1 - z0);
      if (len < 0.2) return;
      const g = G(parent, (x0 + x1) / 2, 0, (z0 + z1) / 2, -Math.atan2(z1 - z0, x1 - x0));
      B(g, len, .38, .22, 0, 0, 0, CREAM_STONE);
      B(g, len, .34, .24, 0, h - .34, 0, BRONZE_LUX);
      add(g, boxGeo(len, h - .72, .05), GLASS, 0, .38 + (h - .72) / 2, 0, false);
      const cols = Math.max(1, Math.round(len / 3.4));
      for (let i = 0; i <= cols; i++) {
        B(g, .1, h, .16, -len / 2 + (i * len) / cols, 0, 0, GOLD_LUX);
      }
      mallShells.push({ group: g, nx, nz, cur: 1 });
    }

    /* South facade (z = -28): M1 has 3 grand entrances (-28, 0, +28) */
    for (const [a, b] of [[-46, -30.5], [-25.5, -5.5], [5.5, 25.5], [30.5, 46]]) {
      mallFacadeSegment(M1, a, -28, b, -28, H_MALL, 0, 1);
    }
    /* North facade (z = -74) & West facade (x = -46) & East facade (x = 46, door at z=-50) */
    mallFacadeSegment(M1, -46, -74, 46, -74, H_MALL, 0, -1);
    mallFacadeSegment(M1, -46, -74, -46, -28, H_MALL, -1, 0);
    mallFacadeSegment(M1, 46, -74, 46, -53, H_MALL, 1, 0);
    mallFacadeSegment(M1, 46, -47, 46, -28, H_MALL, 1, 0);

    for (const MF of [M2, M3]) {
      mallFacadeSegment(MF, -46, -28, 46, -28, H_MALL, 0, 1);
      mallFacadeSegment(MF, -46, -74, 46, -74, H_MALL, 0, -1);
      mallFacadeSegment(MF, -46, -74, -46, -28, H_MALL, -1, 0);
      mallFacadeSegment(MF, 46, -74, 46, -28, H_MALL, 1, 0);
    }

    /* ---------------------------------------------------------------------- */
    /* 3. MALL FLOOR 1: ATRIUM, ESCALATORS, ELEVATORS, FASHION, MART, CAFE    */
    /* ---------------------------------------------------------------------- */
    /* Central Atrium Marble Fountain & Indoor Palms (x: -13..13, z: -58..-36) */
    CY(M1, 4.4, 4.7, .48, 0, 0, -47, CREAM_STONE, 28);
    CY(M1, 3.85, 3.85, .12, 0, .42, -47, WATER_RILL, 28);
    CY(M1, 1.2, 1.4, .85, 0, .45, -47, GOLD_LUX, 18);
    SP(M1, .55, 0, 1.55, -47, '#a8f0f4', 14);
    for (const [px, pz] of [[-6.8, -42], [6.8, -42], [-6.8, -52], [6.8, -52]]) {
      CY(M1, .95, .8, .55, px, 0, pz, BRONZE_LUX, 14);
      palmTree(M1, px, .5, pz, 1.05);
      /* Curved atrium benches */
      RB(M1, 2.4, .46, .7, .08, px, 0, pz + (pz > -47 ? 1.55 : -1.55), '#c99a6b');
    }
    mallTag(M1, 1, 0, 3.1, -47, 'Grand Atrium', 'Lobi Utama & Air Mancur', '#9e6b18');

    /* Twin Panoramic Glass Elevators (x = -2.2 and +2.2, z = -61.5, spanning Basement B1..MRoof) */
    for (const ex of [-2.2, 2.2]) {
      const shaftBottom = B1_Y;
      const shaftH = H_MALL * 3 + 3.2 - shaftBottom;
      add(mallRoot, boxGeo(2.3, shaftH, 2.3), GLASS, ex, shaftBottom + shaftH / 2, -61.5, false);
      for (const cx of [-1.12, 1.12]) for (const cz of [-1.12, 1.12]) {
        B(mallRoot, .12, shaftH, .12, ex + cx, shaftBottom, -61.5 + cz, GOLD_LUX);
      }
      const cab = G(mallRoot, ex, 0, -61.5);
      B(cab, 1.95, .16, 1.95, 0, 0, 0, BRONZE_LUX);
      B(cab, 1.95, .14, 1.95, 0, 2.55, 0, GOLD_LUX);
      B(cab, 1.75, .05, 1.75, 0, 2.50, 0, WARM_GLOW, false);
      add(cab, boxGeo(1.88, 2.38, 1.88), GLASS, 0, 1.35, 0, false);
      elevatorCabs.push({ group: cab, phase: ex < 0 ? 0 : PI, minY: B1_Y + 0.08, maxH: H_MALL * 3 });
    }

    /* Escalator Builder between floors */
    function buildEscalator(parent, x, zStart, zEnd, hRise, goingUpNorth = true) {
      const lenPlan = Math.abs(zEnd - zStart);
      const slopeLen = Math.hypot(lenPlan, hRise);
      const midZ = (zStart + zEnd) / 2;
      const g = G(parent, x, 0, midZ);
      const sign = zEnd < zStart ? -1 : 1;
      const ang = Math.atan2(hRise, lenPlan) * (sign < 0 ? 1 : -1);

      const ramp = G(g, 0, hRise / 2, 0);
      ramp.rotation.x = ang;
      B(ramp, 1.55, .36, slopeLen, 0, -.22, 0, BRONZE_LUX);
      for (const sx of [-.72, .72]) {
        add(ramp, boxGeo(.05, .86, slopeLen), GLASS, sx, .42, 0, false);
        B(ramp, .12, .1, slopeLen + .3, sx, .88, 0, '#1e2423');
      }
      const steps = [];
      const nSteps = 14;
      for (let i = 0; i < nSteps; i++) {
        const st = B(M1, 1.28, .12, .52, 0, 0, 0, '#444b4a');
        parent.add(st);
        steps.push({ mesh: st, t: i / nSteps });
      }
      escalatorTreads.push({ steps, x, zStart, zEnd, hRise, dir: goingUpNorth ? 1 : -1 });
    }
    /* L1 <-> L2 escalators along Atrium sides */
    buildEscalator(M1, -10.8, -39.5, -53.5, H_MALL, true);
    buildEscalator(M1, 10.8, -39.5, -53.5, H_MALL, false);
    /* L2 <-> L3 escalators */
    buildEscalator(M2, -10.8, -53.5, -39.5, H_MALL, true);
    buildEscalator(M2, 10.8, -53.5, -39.5, H_MALL, false);

    /* Storefront Partition Helper */
    function storeWall(parent, x0, z0, x1, z1, h = 3.4, glass = false, col = '#efe9dd') {
      const len = Math.hypot(x1 - x0, z1 - z0);
      const g = G(parent, (x0 + x1) / 2, 0, (z0 + z1) / 2, -Math.atan2(z1 - z0, x1 - x0));
      if (glass) {
        add(g, boxGeo(len, h - .4, .04), GLASS, 0, .2 + (h - .4) / 2, 0, false);
        B(g, len, .2, .12, 0, 0, 0, BRONZE_LUX);
        B(g, len, .24, .14, 0, h - .24, 0, GOLD_LUX);
      } else {
        B(g, len, h, .18, 0, 0, 0, col);
      }
    }

    /* --- M1 WEST SOUTH: NUSANTARA COUTURE & BATIK FASHION (x: -44..-16, z: -50..-29) --- */
    floorPatch(M1, -44.8, -50.5, -16.2, -29.2, 'wood');
    storeWall(M1, -45, -51, -16, -51, 3.4, false, '#ebe3d5');
    storeWall(M1, -16, -51, -16, -43, 3.4, true);
    storeWall(M1, -16, -36, -16, -29, 3.4, true);
    plane(M1, 6.2, .95, basic(signTex('NUSANTARA COUTURE & BATIK', '#231c18', '#f5c862', 640, 110)), -15.88, 3.15, -39.5, HP);
    /* Clothing racks, mannequins & cashier */
    for (const rx of [-39, -33, -27]) {
      for (const rz of [-45, -36]) {
        B(M1, 3.2, .08, .85, rx, .04, rz, GOLD_LUX);
        B(M1, 3.0, .06, .06, rx, 1.48, rz, GOLD_LUX);
        B(M1, .07, 1.48, .07, rx - 1.45, 0, rz, GOLD_LUX);
        B(M1, .07, 1.48, .07, rx + 1.45, 0, rz, GOLD_LUX);
        for (let k = -1.2; k <= 1.2; k += .34) {
          B(M1, .16, .82, .48, rx + k, .62, rz, pick(['#c4532d', '#0f5c5a', '#e0a52e', '#7b4bb0', '#f3efe8', '#2b4c7e']));
        }
      }
    }
    /* Window mannequins */
    for (const mx of [-22, -19.5]) {
      CY(M1, .35, .38, .12, mx, 0, -31.5, GOLD_LUX, 14);
      CY(M1, .14, .18, 1.15, mx, .12, -31.5, pick(['#c4532d', '#0f5c5a']), 12);
      SP(M1, .14, mx, 1.42, -31.5, '#f2ede4', 10);
    }
    /* Boutique cashier counter */
    RB(M1, 3.8, 1.0, .85, .06, -40.5, 0, -32.2, '#2d241e');
    B(M1, 3.9, .06, .92, -40.5, 1.0, -32.2, GOLD_LUX);
    mallTag(M1, 1, -30, 2.9, -40, 'Fashion Store', 'Nusantara Couture & Batik', '#a83e1d');

    /* --- M1 WEST NORTH: NUSANTARA FRESH SUPERMARKET (x: -44..-16, z: -72..-52) --- */
    floorPatch(M1, -44.8, -72.8, -16.2, -51.6, 'tile', '#f4f7f5', 1.6);
    storeWall(M1, -16, -73, -16, -65, 3.4, true);
    storeWall(M1, -16, -58, -16, -51.5, 3.4, true);
    plane(M1, 6.0, .95, basic(signTex('NUSANTARA FRESH MART', '#145a38', '#ffffff', 640, 110)), -15.88, 3.15, -61.5, HP);
    /* Supermarket grocery gondola shelves */
    for (const gz of [-68.5, -64.0, -59.5]) {
      for (const gx of [-38, -29]) {
        B(M1, 5.8, 1.75, .95, gx, 0, gz, '#f3efe8');
        for (const sy of [.45, .95, 1.45]) {
          B(M1, 5.9, .05, 1.05, gx, sy, gz, '#1f7a4c');
          for (let px = -2.5; px <= 2.5; px += .55) {
            B(M1, .34, .28, .3, gx + px, sy + .05, gz - .28, pick(['#e74c3c', '#f1c40f', '#2ecc71', '#3498db', '#e67e22']));
            B(M1, .34, .28, .3, gx + px, sy + .05, gz + .28, pick(['#9b59b6', '#1abc9c', '#f39c12', '#d35400', '#2980b9']));
          }
        }
      }
    }
    /* Illuminated dairy/drink chillers along back wall + 3 Checkout Lanes */
    for (let cx = -42; cx <= -24; cx += 4.5) {
      B(M1, 3.9, 2.3, .75, cx, 0, -72.6, '#263238');
      B(M1, 3.6, 1.85, .08, cx, .25, -72.2, NEON_CYAN, false);
    }
    for (const kz of [-65, -61, -56.5]) {
      B(M1, 2.4, .88, .75, -20.5, 0, kz, '#2f3a37');
      B(M1, 2.4, .04, .75, -20.5, .88, kz, '#1f7a4c');
    }
    mallTag(M1, 1, -30, 2.9, -62, 'Supermarket', 'Nusantara Fresh Mart', '#1f7a4c');

    /* --- M1 EAST SOUTH: KOPI KENANGAN NUSANTARA CAFE (x: 16..44, z: -49..-29) --- */
    floorPatch(M1, 16.2, -49.5, 44.8, -29.2, 'wood');
    storeWall(M1, 16, -50, 45, -50, 3.4, false, '#efe6d8');
    storeWall(M1, 16, -50, 16, -43, 3.4, true);
    storeWall(M1, 16, -35.5, 16, -29, 3.4, true);
    plane(M1, 5.8, .95, basic(signTex('KOPI NUSANTARA CAFE', '#4a2e1b', '#ffd984', 640, 110)), 15.88, 3.15, -39.2, -HP);
    /* Espresso & Pastry Bar */
    RB(M1, 7.6, 1.05, 1.1, .08, 36.5, 0, -46.8, '#5a3a22');
    B(M1, 7.8, .06, 1.2, 36.5, 1.05, -46.8, CREAM_STONE);
    B(M1, 1.3, .62, .65, 34.5, 1.11, -46.8, GOLD_LUX); // Espresso machine
    add(M1, boxGeo(2.6, .65, .75), GLASS, 38.4, 1.44, -46.8, false); // Pastry case
    /* Cafe round tables & rattan chairs */
    for (const [tx, tz] of [[21, -34], [27, -34], [33, -34], [39, -34], [22, -41], [28.5, -41], [35, -41]]) {
      CY(M1, .58, .58, .05, tx, .72, tz, CREAM_STONE, 16);
      CY(M1, .07, .16, .72, tx, 0, tz, BRONZE_LUX, 10);
      for (const [ox, oz] of [[-.88, 0], [.88, 0], [0, -.88]]) {
        RB(M1, .46, .45, .46, .06, tx + ox, 0, tz + oz, '#b98252');
      }
    }
    mallTag(M1, 1, 30, 2.9, -39, 'Artisan Cafe', 'Kopi & Pastry Lounge', '#6e4223');

    /* --- M1 EAST NORTH: RESTORAN RASA NUSANTARA (x: 16..44, z: -72..-50.5) --- */
    floorPatch(M1, 16.2, -72.8, 44.8, -50.6, 'carpet', '#5a2e25');
    storeWall(M1, 16, -73, 16, -65, 3.4, true);
    storeWall(M1, 16, -58, 16, -50.2, 3.4, true);
    plane(M1, 6.2, .95, basic(signTex('RESTORAN RASA NUSANTARA', '#6b1d1d', '#f7cf72', 640, 110)), 15.88, 3.15, -61.5, -HP);
    /* Open Kitchen Pass + Fine Dining Booths & Round Tables */
    B(M1, 12.0, 1.1, 1.1, 34, 0, -71.5, '#3b2419');
    B(M1, 12.2, .06, 1.2, 34, 1.1, -71.5, GOLD_LUX);
    for (const [rx, rz] of [[22, -56], [29, -56], [36, -56], [22, -64], [29, -64], [36, -64]]) {
      B(M1, 1.9, .74, 1.1, rx, 0, rz, '#4a2c1d');
      B(M1, 1.9, .85, .48, rx, 0, rz - .92, '#a83e1d');
      B(M1, 1.9, .85, .48, rx, 0, rz + .92, '#a83e1d');
      SP(M1, .2, rx, 2.65, rz, WARM_GLOW, 10);
    }
    mallTag(M1, 1, 30, 2.9, -61, 'Fine Restaurant', 'Restoran Rasa Nusantara', '#8c2323');

    /* ---------------------------------------------------------------------- */
    /* 4. MALL FLOOR 2 & 3 SLABS AROUND CENTRAL ATRIUM VOID                   */
    /* Atrium Void: x in [-13.5, +13.5], z in [-58.5, -35.5]                  */
    /* ---------------------------------------------------------------------- */
    const mallUpperSlabs = [];
    function buildGallerySlab(MF, flrNum) {
      /* West wing (-46..-13.5), East wing (13.5..46), South bridge (-13.5..13.5, -35.5..-28), North bridge (-13.5..13.5, -74..-58.5) */
      const s1 = B(MF, 32.5, .32, 46.0, -29.75, -.32, -51.0, CREAM_STONE);
      const s2 = B(MF, 32.5, .32, 46.0, 29.75, -.32, -51.0, CREAM_STONE);
      const s3 = B(MF, 27.0, .32, 7.5, 0, -.32, -31.75, CREAM_STONE);
      const s4 = B(MF, 27.0, .32, 15.5, 0, -.32, -66.25, CREAM_STONE);
      mallUpperSlabs.push(s1, s2, s3, s4);
      floorPatch(MF, -45.2, -73.2, -13.8, -28.8, 'marble', '#f6f2ea', 3);
      floorPatch(MF, 13.8, -73.2, 45.2, -28.8, 'tile', '#f2ede3', 2.2);
      floorPatch(MF, -13.8, -35.4, 13.8, -28.8, 'marble', '#f6f2ea', 2.5);
      floorPatch(MF, -13.8, -73.2, 13.8, -58.6, 'marble', '#f6f2ea', 2.5);

      /* Glass safety railings + warm gold cove strip around Atrium void */
      for (const [x0, z0, x1, z1] of [
        [-13.5, -58.5, 13.5, -58.5],
        [-13.5, -35.5, 13.5, -35.5],
        [-13.5, -58.5, -13.5, -35.5],
        [13.5, -58.5, 13.5, -35.5]
      ]) {
        const len = Math.hypot(x1 - x0, z1 - z0);
        const rg = G(MF, (x0 + x1) / 2, 0, (z0 + z1) / 2, -Math.atan2(z1 - z0, x1 - x0));
        add(rg, boxGeo(len, .95, .04), GLASS, 0, .52, 0, false);
        B(rg, len, .06, .09, 0, 1.02, 0, GOLD_LUX);
        B(rg, len, .08, .12, 0, -.12, 0, WARM_GLOW, false);
      }
      if (flrNum === 2) {
        /* Luxury Atrium Chandelier Rings hanging in triple-height atrium */
        for (const [ry, rad] of [[2.8, 3.6], [4.1, 2.4]]) {
          const ring = add(MF, new THREE.TorusGeometry(rad, .09, 10, 36), WARM_GLOW, 0, ry, -47, false);
          ring.rotation.x = HP;
        }
      }
    }
    buildGallerySlab(M2, 2);
    buildGallerySlab(M3, 3);

    /* --- M2 EAST: SELERA NUSANTARA FOOD COURT (x: 16..44, z: -72..-30) --- */
    const stalls = [
      ['SATE SENAYAN', '#8c2f1b', -68],
      ['PADANG PRIMA', '#a83e1d', -61],
      ['BAKSO MALANG', '#1f663c', -54],
      ['MIE & DIMSUM', '#9c5f14', -47],
      ['ES TELER SEGAR', '#0f5c5a', -40]
    ];
    for (const [name, col, sz] of stalls) {
      B(M2, 3.2, 1.05, 5.4, 41.8, 0, sz, col);
      B(M2, 3.4, .06, 5.6, 41.8, 1.05, sz, CREAM_STONE);
      B(M2, 3.2, .65, 5.4, 41.8, 2.45, sz, col);
      plane(M2, 4.8, .55, basic(signTex(name, col, '#fff7df', 512, 96)), 40.15, 2.75, sz, -HP);
    }
    /* Food Court Dining Tables (12 colorful sets) */
    for (const tx of [20, 26.5, 33]) {
      for (const tz of [-66, -57, -48, -38]) {
        CY(M2, .68, .68, .05, tx, .72, tz, '#ffffff', 16);
        CY(M2, .08, .18, .72, tx, 0, tz, '#3b4240', 10);
        for (const [ox, oz] of [[-1.0, 0], [1.0, 0], [0, -1.0], [0, 1.0]]) {
          RB(M2, .44, .44, .44, .06, tx + ox, 0, tz + oz, pick(['#e0a52e', '#c4532d', '#0f5c5a', '#2f5bd3']));
        }
      }
    }
    mallTag(M2, 2, 28, 2.9, -52, 'Food Court (Lt. 2)', 'Selera Nusantara · 5 Gerai Kuliner', '#b84724');

    /* --- M2 WEST: DIGITAL LIFESTYLE & GRAMEDIA-STYLE BOOK LOUNGE (x: -44..-16) --- */
    storeWall(M2, -45, -51, -16, -51, 3.2, false, '#e8e2d6');
    plane(M2, 6.0, .9, basic(signTex('DIGITECH & LIFESTYLE', '#1a2533', '#7fe7ff', 640, 110)), -15.88, 3.05, -39.5, HP);
    for (const [dx, dz] of [[-37, -43], [-27, -43], [-37, -35], [-27, -35]]) {
      RB(M2, 4.4, .82, 1.5, .06, dx, 0, dz, '#e8d7bc');
      for (let ox = -1.5; ox <= 1.5; ox += 1.0) {
        B(M2, .38, .26, .04, dx + ox, .85, dz, '#1e272e');
        B(M2, .34, .22, .05, dx + ox, .87, dz, NEON_CYAN, false);
      }
    }
    plane(M2, 6.0, .9, basic(signTex('NUSANTARA BOOK & ART', '#2f3a37', '#f5c862', 640, 110)), -15.88, 3.05, -62.0, HP);
    for (const bz of [-69, -64, -59, -55]) {
      B(M2, 9.5, 1.95, .65, -34, 0, bz, '#7c5333');
      for (let bx = -4.2; bx <= 4.2; bx += .6) {
        B(M2, .42, .34, .45, -34 + bx, 1.15, bz, pick(['#c4532d', '#2b4aa0', '#e0a52e', '#1f663c', '#f3efe8']));
      }
    }
    mallTag(M2, 2, -30, 2.9, -40, 'Lifestyle & Gadget (Lt. 2)', 'Toko Elektronik & Buku', '#1e587a');

    /* ---------------------------------------------------------------------- */
    /* 5. MALL FLOOR 3: PREMIERE CINEMA (WEST) & ARCADE ENTERTAINMENT (EAST)  */
    /* ---------------------------------------------------------------------- */
    /* --- M3 WEST: NUSANTARA PREMIERE CINEMA (x: -44..-16, z: -72..-30) --- */
    floorPatch(M3, -44.8, -72.8, -15.5, -29.5, 'carpet', '#381924');
    storeWall(M3, -45, -48, -22, -48, 3.5, false, '#1f1621'); // Auditorium acoustic divider
    plane(M3, 7.2, 1.05, basic(signTex('NUSANTARA PREMIERE CINEMA', '#1a121b', '#ffd166', 768, 120)), -15.4, 3.1, -39, HP);
    /* Popcorn & Ticket Concession Bar in Cinema Lobby */
    RB(M3, 6.2, 1.05, 1.05, .08, -30, 0, -34.5, '#4c1d2e');
    B(M3, 6.4, .06, 1.15, -30, 1.05, -34.5, GOLD_LUX);
    B(M3, 1.1, .75, .75, -31.8, 1.11, -34.5, WARM_GLOW, false); // Popcorn warmer
    /* Giant Glowing Cinema Screen + Tiered Red Velvet Auditorium Seats */
    const cinemaScreenTex = canvasTex(512, 256, (g, w, h) => {
      const grd = g.createLinearGradient(0, 0, w, h);
      grd.addColorStop(0, '#0f3c5c'); grd.addColorStop(.55, '#d96b27'); grd.addColorStop(1, '#ffd166');
      g.fillStyle = grd; g.fillRect(0, 0, w, h);
      g.fillStyle = '#ffffff'; g.font = '800 34px "Plus Jakarta Sans", sans-serif';
      g.textAlign = 'center'; g.fillText('PESONA NUSANTARA: THE MOVIE', w / 2, h * .52);
    });
    B(M3, 16.5, 3.3, .22, -32, .2, -72.4, '#111');
    plane(M3, 15.6, 2.85, basic(cinemaScreenTex), -32, 1.85, -72.25, 0);
    for (let row = 0; row < 4; row++) {
      const rz = -65.5 + row * 3.6;
      const tierY = row * .22;
      B(M3, 16.8, tierY + .08, 2.8, -32, 0, rz, '#241822');
      for (let col = -6.4; col <= 6.4; col += 2.1) {
        RB(M3, 1.15, .82, .95, .08, -32 + col, tierY + .08, rz, '#9e1f32');
      }
    }
    mallTag(M3, 3, -31, 3.0, -56, 'Cinema XXI (Lt. 3)', 'Studio Premiere & Popcorn Bar', '#7a1c33');

    /* --- M3 EAST: FUNWORLD ARCADE & ENTERTAINMENT (x: 16..44, z: -72..-30) --- */
    floorPatch(M3, 15.5, -72.8, 44.8, -29.5, 'carpet', '#1d243b');
    plane(M3, 7.2, 1.05, basic(signTex('FUNWORLD ARCADE & VR ZONE', '#14192e', '#ff6bd6', 768, 120)), 15.4, 3.1, -46, -HP);
    /* Glowing Neon Arcade Cabinets */
    for (const az of [-68, -61, -54, -40, -34]) {
      for (let ax = 20; ax <= 40; ax += 4.0) {
        const cab = G(M3, ax, 0, az, az < -50 ? 0 : PI);
        RB(cab, 1.1, 1.95, .95, .06, 0, 0, 0, pick(['#293462', '#5b2a86', '#1b4965', '#7c1d4d']));
        B(cab, .92, .68, .06, 0, 1.05, .48, (ax + az) % 2 === 0 ? NEON_CYAN : NEON_PINK, false);
        B(cab, .98, .12, .38, 0, .82, .56, '#181c24');
      }
    }
    /* Air Hockey & Basketball Arcade Hoops in center */
    for (const hx of [24, 33]) {
      RB(M3, 2.6, .82, 1.45, .06, hx, 0, -47, '#1e3799');
      B(M3, 2.35, .04, 1.2, hx, .83, -47, NEON_CYAN, false);
    }
    mallTag(M3, 3, 30, 3.0, -50, 'Arcade & Hiburan (Lt. 3)', 'FunWorld VR & Game Zone', '#643896');

    /* ---------------------------------------------------------------------- */
    /* 6. MALL ROOFTOP GARDEN & CENTRAL GLASS SKYLIGHT DOME (y = 12.6)        */
    /* ---------------------------------------------------------------------- */
    const roofSlab1 = B(MRoof, 93.0, .38, 46.4, 0, -.38, -51.0, CREAM_STONE);
    mallUpperSlabs.push(roofSlab1);
    /* Lush Sky Garden Lawns flanking Central Skylight */
    B(MRoof, 26.0, .12, 38.0, -30.5, 0, -51.0, '#5a9e54', false);
    B(MRoof, 26.0, .12, 38.0, 30.5, 0, -51.0, '#5a9e54', false);
    /* Wooden rooftop promenade deck */
    floorPatch(MRoof, -16.5, -71.5, 16.5, -30.5, 'deck', '#ffffff', 2.5);
    /* Raised Faceted Glass Skylight Atrium Crown */
    const skylight = G(MRoof, 0, .1, -47.0);
    B(skylight, 28.4, .65, 24.4, 0, 0, 0, BRONZE_LUX);
    add(skylight, boxGeo(27.2, 2.4, 23.2), GLASS, 0, 1.65, 0, false);
    B(skylight, 27.6, .16, 23.6, 0, 2.86, 0, GOLD_LUX);
    for (let sx = -12; sx <= 12; sx += 4) {
      B(skylight, .12, 2.5, 23.4, sx, .55, 0, GOLD_LUX);
    }
    /* Perimeter glass & gold parapet around Rooftop Garden */
    for (const [x0, z0, x1, z1] of [[-46, -28, 46, -28], [-46, -74, 46, -74], [-46, -74, -46, -28], [46, -74, 46, -28]]) {
      const len = Math.hypot(x1 - x0, z1 - z0);
      const pg = G(MRoof, (x0 + x1) / 2, 0, (z0 + z1) / 2, -Math.atan2(z1 - z0, x1 - x0));
      add(pg, boxGeo(len, 1.05, .05), GLASS, 0, .55, 0, false);
      B(pg, len, .08, .12, 0, 1.1, 0, GOLD_LUX);
    }
    /* Rooftop Teak Pergolas, Palms & Lounge Seating */
    for (const [gx, gz] of [[-30, -39], [-30, -61], [30, -39], [30, -61]]) {
      const perg = G(MRoof, gx, .12, gz);
      for (const px of [-3.2, 3.2]) for (const pz of [-2.6, 2.6]) {
        B(perg, .18, 2.8, .18, px, 0, pz, '#7c5333');
      }
      for (let z = -2.6; z <= 2.6; z += .65) B(perg, 7.0, .1, .12, 0, 2.8, z, '#9b6b45');
      B(perg, 6.2, .05, .08, 0, 2.72, 0, WARM_GLOW, false);
      RB(perg, 2.8, .55, .9, .08, 0, 0, -1.2, '#f4efe6');
      RB(perg, 2.8, .55, .9, .08, 0, 0, 1.2, '#f4efe6');
      B(perg, 1.8, .42, .85, 0, 0, 0, '#c99a6b');
    }
    for (const [px, pz] of [[-40, -33], [-21, -33], [-40, -68], [-21, -68], [21, -33], [40, -33], [21, -68], [40, -68]]) {
      palmTree(MRoof, px, .12, pz, .95);
    }
    mallTag(MRoof, 4, 30, 2.6, -50, 'Sky Garden Rooftop', 'Taman Atap & Dek Panorama', '#2c6329');

    /* Interior warm point lights for night mode */
    for (const [lx, ly, lz] of [[0, 9.5, -47], [-30, 3.2, -40], [30, 3.2, -40], [-30, 7.4, -50], [30, 7.4, -50], [-30, 11.4, -50], [30, 11.4, -50]]) {
      const pl = new THREE.PointLight('#ffd9a0', 0, 28, 1.6);
      pl.position.set(lx, ly, lz);
      mallRoot.add(pl);
      mallNightLights.push(pl);
    }

    /* ---------------------------------------------------------------------- */
    /* 7. UNDERGROUND MALL TUNNEL & BASEMENT PARKING B1 (y = -4.60m)          */
    /*    + OPEN-CUT SLOPED RAMPS (WEST BESIDE PURI TOWNHOUSE & EAST PORTAL)  */
    /* ---------------------------------------------------------------------- */
    /* Sunken Epoxy Basement Floor spanning Mall + West & East Tunnel Ramps (x: -56..58, z: -74.5..-28) */
    B(MB1, 114.4, .25, 46.8, 1.0, B1_Y - .25, -51.2, '#282f33', false);
    /* Concrete Perimeter Excavation Retaining Walls (y: -4.60 .. -0.50) */
    B(MB1, 114.6, 4.15, .45, 1.0, B1_Y, -28.0, '#cfc9bc'); // South retaining wall
    B(MB1, 92.4, 4.15, .45, 0.0, B1_Y, -74.3, '#cfc9bc');  // North retaining wall under Mall
    B(MB1, .45, 4.75, 46.8, -56.0, B1_Y, -51.2, '#cfc9bc'); // West outer ramp retaining wall (beside Puri Townhouse)
    B(MB1, .45, 4.75, 46.8, 58.0, B1_Y, -51.2, '#cfc9bc');  // East outer ramp retaining wall
    /* Inner ramp retaining walls separating open-cut ramps from Mall foundation (z: -74.5..-53.5) */
    B(MB1, .42, 4.5, 21.2, -46.2, B1_Y, -64.0, '#dcd5c7');
    B(MB1, .42, 4.5, 21.2, 46.2, B1_Y, -64.0, '#dcd5c7');

    /* Surface-level landscaped plaza decks over the south ends of the side trenches (z: -42..-28) */
    const sideCovers = G(mallRoot, 0, 0, 0);
    /* West Pocket Plaza (between Puri Townhouse & Mall West Door, z: -42..-28, x: -56..-46) */
    B(sideCovers, 10.2, .35, 14.2, -51.0, -.85, -35.0, '#dcd5c7');
    B(sideCovers, 6.4, .16, 8.5, -51.0, -.50, -35.0, '#5a9e54');
    palmTree(sideCovers, -51.0, -.42, -35.0, .95);
    /* East Pocket Garden Plaza (replacing old messy surface parking, z: -42..-28, x: 46..58) */
    B(sideCovers, 12.2, .35, 14.2, 52.0, -.85, -35.0, '#dcd5c7');
    B(sideCovers, 7.6, .16, 9.2, 52.0, -.50, -35.0, '#5a9e54');
    palmTree(sideCovers, 52.0, -.42, -32.0, 1.0);
    palmTree(sideCovers, 52.0, -.42, -38.0, .95);

    /* Safety Glass & Gold Guardrails around Open-Cut Tunnel Ramps at Ground Level */
    for (const [rx, rw] of [[-51.1, 9.6], [52.1, 11.6]]) {
      add(MB1, boxGeo(.06, 1.0, 32.2), GLASS, rx - rw / 2, .0, -58.2, false);
      B(MB1, .12, .08, 32.4, rx - rw / 2, .52, -58.2, GOLD_LUX);
      add(MB1, boxGeo(.06, 1.0, 32.2), GLASS, rx + rw / 2, .0, -58.2, false);
      B(MB1, .12, .08, 32.4, rx + rw / 2, .52, -58.2, GOLD_LUX);
    }

    /* Sloped 3D Concrete & Asphalt Tunnel Ramps (z = -74.5 at y = -0.55 down to z = -48.5 at y = -4.60!) */
    function buildTunnelRamp(cx, width, portalTitle) {
      const zTop = -74.5, zBot = -48.5;
      const yTop = -0.55, yBot = B1_Y;
      const run = Math.abs(zBot - zTop); // 26.0m
      const drop = yTop - yBot;          // 4.05m
      const slopeLen = Math.hypot(run, drop);
      const pitch = Math.atan2(drop, run);

      const rg = G(MB1, cx, (yTop + yBot) / 2, (zTop + zBot) / 2);
      const deck = add(rg, boxGeo(width, .28, slopeLen), '#3a4044', 0, -.12, 0, false);
      deck.rotation.x = pitch;
      /* Center yellow double divider line & white lane arrows on sloped ramp */
      const divLine = add(rg, boxGeo(.16, .03, slopeLen - 1), '#f5c862', 0, .04, 0, false);
      divLine.rotation.x = pitch;
      /* Glowing amber tunnel wall guide strips */
      for (const sx of [-width / 2 + .18, width / 2 - .18]) {
        const led = add(rg, boxGeo(.08, .12, slopeLen - 2), WARM_GLOW, sx, .55, 0, false);
        led.rotation.x = pitch;
      }

      /* Surface Entry Gantry Sign at North Ring Road Mouth (z = -74.4) */
      const gantry = G(MB1, cx, -.55, -74.4);
      B(gantry, .28, 3.3, .28, -width / 2 + .2, 0, 0, BRONZE_LUX);
      B(gantry, .28, 3.3, .28, width / 2 - .2, 0, 0, BRONZE_LUX);
      B(gantry, width + .2, .92, .26, 0, 3.1, 0, BRONZE_LUX);
      B(gantry, width + .4, .1, .32, 0, 4.02, 0, GOLD_LUX);
      plane(
        gantry, width - .4, .74,
        basic(signTex(portalTitle, '#162422', '#f7cf72', 768, 110)),
        0, 3.56, -.15, PI
      );

      /* Underground Tunnel Portal Arch where ramp enters beneath Mall Building (z = -42.2) */
      const arch = G(MB1, cx, B1_Y, -42.2);
      B(arch, width + .6, 4.1, .65, 0, 3.3, 0, BRONZE_LUX);
      B(arch, width - .4, .14, .7, 0, 3.22, 0, WARM_GLOW, false);
      /* Yellow-black hazard stripes on portal pillars */
      B(arch, .45, 3.3, .65, -width / 2 + .2, 0, 0, '#e0a52e');
      B(arch, .45, 3.3, .65, width / 2 - .2, 0, 0, '#e0a52e');
    }
    buildTunnelRamp(-51.1, 9.4, 'TEROWONGAN PARKIR MALL BARAT (B1)');
    buildTunnelRamp(52.1, 11.2, 'TEROWONGAN PARKIR MALL TIMUR (B1)');

    /* Underground Main Two-Way Tunnel Lanes under Mall (z = -49.5 Eastbound, z = -44.8 Westbound) */
    B(MB1, 106.0, .03, 9.6, 1.0, B1_Y + .01, -47.2, '#343b3f', false);
    for (let x = -48; x <= 50; x += 5.5) {
      B(MB1, 2.2, .02, .14, x, B1_Y + .03, -47.2, '#f5c862', false); // Center tunnel divider
    }

    /* Basement Structural Pillars (Teal & Gold B1 Zone Bands), LED Ceiling Tubes & EV Chargers */
    for (const px of [-36, -22, -8, 8, 22, 36]) {
      for (const pz of [-62, -39]) {
        B(MB1, .68, 4.2, .68, px, B1_Y, pz, '#e8e4da');
        B(MB1, .72, .85, .72, px, B1_Y + 1.1, pz, pz < -50 ? '#0f5c5a' : '#b84724');
        B(MB1, 3.6, .06, .18, px, B1_Y + 4.05, pz, WARM_GLOW, false);
      }
    }

    /* Basement B1 Mall Elevator Drop-Off Lobby & Pedestrian Zebra Walkway (x: -6..6, z: -64..-55) */
    B(MB1, 14.5, .12, 9.2, 0, B1_Y, -59.8, CREAM_STONE);
    plane(MB1, 6.4, .85, basic(signTex('LOBI LIFT BASEMENT B1 -> MALL', '#0f5c5a', '#ffffff', 640, 100)), 0, B1_Y + 2.9, -63.8);
    for (let z = -54.5; z <= -43.5; z += 1.1) {
      B(MB1, 2.4, .025, .45, 0, B1_Y + .03, z, '#f7f7f4', false);
    }

    /* 28 Neatly Parked Cars & 8 Scooters inside Underground Basement B1 */
    const b1CarPalette = ['#f2efe8', '#1d2428', '#2b4c7e', '#b53a2a', '#6d757a', '#d8a63c', '#285e4c', '#4a3b6e'];
    for (let i = 0; i < 14; i++) {
      const sx = -41.0 + i * 6.2;
      if (Math.abs(sx) < 7.5) continue; // Keep Basement Elevator Lobby clear!
      /* North Basement Row (z = -68.5, facing South) */
      B(MB1, .12, .02, 4.8, sx - 1.5, B1_Y + .02, -68.5, '#f3efe8', false);
      B(MB1, .12, .02, 4.8, sx + 1.5, B1_Y + .02, -68.5, '#f3efe8', false);
      B(MB1, 1.6, .1, .16, sx, B1_Y + .02, -70.6, '#e0a52e');
      const cN = core.makeCar(pick(['sedan', 'suv', 'mpv']), pick(b1CarPalette));
      cN.position.set(sx, B1_Y + .03, -68.2);
      cN.rotation.y = -HP;
      MB1.add(cN);

      /* South Basement Row (z = -33.8, facing North) */
      B(MB1, .12, .02, 4.8, sx - 1.5, B1_Y + .02, -33.8, '#f3efe8', false);
      B(MB1, .12, .02, 4.8, sx + 1.5, B1_Y + .02, -33.8, '#f3efe8', false);
      B(MB1, 1.6, .1, .16, sx, B1_Y + .02, -31.6, '#e0a52e');
      if (i % 5 !== 2) {
        const cS = core.makeCar(pick(['suv', 'sedan', 'mpv']), pick(b1CarPalette));
        cS.position.set(sx, B1_Y + .03, -34.0);
        cS.rotation.y = HP;
        MB1.add(cS);
      }
      /* EV Charger Pillars on West stalls */
      if (sx < -25) {
        B(MB1, .38, 1.3, .26, sx, B1_Y + .02, -71.3, '#0f5c5a');
        B(MB1, .22, .28, .05, sx, B1_Y + .85, -71.15, NEON_CYAN, false);
      }
    }
    mallTag(MB1, 'b1', 0, B1_Y + 3.2, -55, 'Parkir Basement B1', 'Terowongan & Lobi Lift Bawah Tanah', '#0f5c5a');
    mallTag(MB1, 'b1', -51, -.2, -66, 'Terowongan Mall Barat', 'Tembus Jalan Puri Townhouse', '#a83e1d');
    mallTag(MB1, 'b1', 52, -.2, -66, 'Terowongan Mall Timur', 'Jalur Masuk & Keluar B1', '#1e587a');

    for (const [lx, lz] of [[-28, -50], [0, -52], [28, -50]]) {
      const bpl = new THREE.PointLight('#fff1d0', 3.4, 34, 1.4);
      bpl.position.set(lx, B1_Y + 3.8, lz);
      MB1.add(bpl);
    }

    /* North Campus Ring Road behind the Mall (z = -83, x: -220..220) */
    B(scene, 440, .06, 9.5, 0, -.58, -83.0, '#3f4447', false);
    B(scene, 440, .1, .6, 0, -.56, -78.0, '#c9c3b6', false);
    B(scene, 440, .1, .6, 0, -.56, -88.0, '#c9c3b6', false);
    for (let x = -110; x <= 110; x += 5) {
      B(scene, 2.1, .02, .14, x, -.53, -83.0, '#f3efe8', false);
    }

    /* Floor visibility / cutaway controller for Mall (supports 'b1' Underground Cutaway!) */
    let mallViewFloor = 'all'; // 'all' | 'b1' | '1' | '2' | '3' | '4'
    let mallRoofVisible = true;

    function setMallFloorView(view, roofOn = true) {
      mallViewFloor = view;
      mallRoofVisible = roofOn;
      MB1.visible = true;
      sideCovers.visible = view !== 'b1';
      M1.visible = view !== 'b1';
      M2.visible = view === 'all' || view === '2' || view === '3' || view === '4';
      M3.visible = view === 'all' || view === '3' || view === '4';
      MRoof.visible = (view === 'all' && roofOn) || view === '4';
    }

    function updateMall(simT, simDt, camDir, wallsFull, nightIntensity) {
      /* Animate escalator steps */
      for (const esc of escalatorTreads) {
        for (const st of esc.steps) {
          st.t = (st.t + simDt * 0.16 * (esc.dir > 0 ? 1 : -1) + 1) % 1;
          const k = st.t;
          st.mesh.position.set(esc.x, k * esc.hRise, esc.zStart + (esc.zEnd - esc.zStart) * k);
        }
      }
      /* Animate panoramic glass elevators smoothly across Basement B1..MRoof */
      for (const elv of elevatorCabs) {
        const s = (Math.sin(simT * 0.32 + elv.phase) + 1) * 0.5;
        elv.group.position.y = elv.minY + s * (elv.maxH - elv.minY);
      }
      /* Cutaway facing exterior curtain walls when Dinding Penuh is off */
      for (const sh of mallShells) {
        const goal = wallsFull ? 1 : (sh.nx * camDir.x + sh.nz * camDir.z > .25 ? .12 : 1);
        sh.cur += (goal - sh.cur) * Math.min(1, 0.15);
        sh.group.scale.y = sh.cur;
      }
      /* Night lighting intensity */
      WARM_GLOW.emissiveIntensity = 0.55 + nightIntensity * 1.45;
      NEON_CYAN.emissiveIntensity = 0.75 + nightIntensity * 1.35;
      NEON_PINK.emissiveIntensity = 0.75 + nightIntensity * 1.35;
      for (const pl of mallNightLights) pl.intensity = nightIntensity * 5.2;
    }

    return {
      mallRoot, MB1, M1, M2, M3, MRoof, H_MALL, B1_Y,
      mallLabels, mallUpperSlabs,
      setMallFloorView,
      getMallFloorView: () => ({ mallViewFloor, mallRoofVisible }),
      updateMall
    };
  }

  window.NCM_MallBuilder = { buildLuxuryMall };
})();
