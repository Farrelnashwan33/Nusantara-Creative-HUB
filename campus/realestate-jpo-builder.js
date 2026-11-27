/* ==========================================================================
 * NUSANTARA CREATIVE MEDIA URBAN CAMPUS
 * Module: Real Estate Houses, Modern Apartment Towers, Walkable JPO Bridges,
 *         & Active Mall Car Drop-Off / Shopper Circulation
 * ========================================================================== */
(function () {
  'use strict';

  function buildRealEstateAndJPO(core) {
    const {
      THREE, CSS2DObject, scene, M, GLASS, add, B, RB, CY, SP, G,
      rnd, pick, canvasTex, basic, plane, signTex
    } = core;
    const PI = Math.PI, HP = PI / 2;
    const boxGeo = (w, h, d) => new THREE.BoxGeometry(w, h, d);
    const cylGeo = (a, b, h, s = 16) => new THREE.CylinderGeometry(a, b, h, s);

    const districtRoot = G(scene, 0, 0, 0);
    const districtLabels = [];
    const nightWinMats = [];
    const nightLights = [];

    const WIN_WARM = new THREE.MeshStandardMaterial({
      color: '#fff2cf', emissive: new THREE.Color('#ffbe5c'), emissiveIntensity: .35, roughness: .22
    });
    const JPO_LED = new THREE.MeshStandardMaterial({
      color: '#fff7e0', emissive: new THREE.Color('#ffd478'), emissiveIntensity: .65, roughness: .2
    });
    const POOL_WATER = new THREE.MeshStandardMaterial({
      color: '#1fb5c4', emissive: new THREE.Color('#0c6e7a'), emissiveIntensity: .25, roughness: .12, metalness: .22
    });
    const GOLD_TRIM = M('#d8a84c', { r: .28, m: .76 });
    const DARK_FRAME = M('#262e2d', { r: .45, m: .4 });
    nightWinMats.push(WIN_WARM, JPO_LED);

    function addDistrictLabel(x, y, z, title, sub, color) {
      const el = document.createElement('div');
      el.className = 'room';
      el.style.setProperty('--c', color);
      el.innerHTML = `${title}${sub ? `<small>${sub}</small>` : ''}`;
      const o = new CSS2DObject(el);
      o.position.set(x, y, z);
      districtRoot.add(o);
      districtLabels.push(o);
      return o;
    }

    function streetTree(x, z, s = 1.0) {
      CY(districtRoot, .13 * s, .2 * s, 1.85 * s, x, -.55, z, '#6b4a2e', 8);
      for (let i = 0; i < 4; i++) {
        SP(
          districtRoot, (.92 + rnd() * .42) * s,
          x + (rnd() - .5) * .9 * s, -.5 + (2.2 + rnd() * .75) * s, z + (rnd() - .5) * .9 * s,
          pick(['#468e47', '#387a3b', '#5aa04e']), 9
        );
      }
    }

    function palm(x, z, s = 1.0) {
      const g = G(districtRoot, x, -.55, z);
      CY(g, .13 * s, .2 * s, 3.3 * s, 0, 0, 0, '#7a5739', 8);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * PI * 2;
        const fr = G(g, 0, 3.25 * s, 0, a);
        add(fr, boxGeo(.32 * s, .05 * s, 1.75 * s), '#3f8c46', 0, 0, .88 * s).rotation.x = .38;
      }
    }

    /* ====================================================================== */
    /* 1. JEMBATAN PENYEBERANGAN ORANG (JPO SELATAN & JPO UTARA MALL)         */
    /* Modern Indonesian Phinisi / Sudirman Architectural Pedestrian Bridges  */
    /* ====================================================================== */
    function buildJPO(cx, zNorth, zSouth, deckY, titleText) {
      const jpo = G(districtRoot, cx, 0, 0);
      const zMid = (zNorth + zSouth) / 2;
      const span = Math.abs(zSouth - zNorth);
      const groundY = -0.52;
      const rise = deckY - groundY;

      /* Support Piers on North & South Sidewalks */
      for (const sz of [zNorth, zSouth]) {
        CY(jpo, .34, .42, rise + .1, -1.35, groundY, sz, '#e8e2d5', 14);
        CY(jpo, .34, .42, rise + .1, 1.35, groundY, sz, '#e8e2d5', 14);
        /* Landing platform */
        B(jpo, 4.2, .26, 3.2, 0, deckY - .26, sz, '#2f3a37');
        B(jpo, 3.9, .05, 2.9, 0, deckY, sz, '#cfc8b8', false);
      }

      /* Main Elevated Bridge Deck */
      B(jpo, 3.6, .28, span, 0, deckY - .28, zMid, '#2b3432');
      B(jpo, 3.2, .05, span + 1.2, 0, deckY, zMid, '#b85239', false); // Non-slip terracotta walkway
      B(jpo, .14, .055, span + 1.0, 0, deckY + .01, zMid, '#f4efe6', false); // Center divider line

      /* Glass Safety Railings + Architectural Curved/Angled Phinisi Ribs + Canopy Roof */
      for (const sx of [-1.68, 1.68]) {
        add(jpo, boxGeo(.05, 1.15, span + 2.4), GLASS, sx, deckY + .62, zMid, false);
        B(jpo, .1, .08, span + 2.6, sx, deckY + 1.22, zMid, GOLD_TRIM);
      }
      const nRibs = Math.max(5, Math.round(span / 2.4));
      for (let i = 0; i <= nRibs; i++) {
        const rz = Math.min(zNorth, zSouth) + (i / nRibs) * span;
        const archWave = Math.sin((i / nRibs) * PI) * 0.65;
        const hRib = 2.65 + archWave;
        const col = i % 2 === 0 ? '#a83e1d' : '#0f5c5a';
        B(jpo, .14, hRib, .18, -1.72, deckY, rz, col);
        B(jpo, .14, hRib, .18, 1.72, deckY, rz, col);
        B(jpo, 3.65, .14, .22, 0, deckY + hRib, rz, col);
      }
      /* Weather Canopy Roof + Night LED Strip */
      B(jpo, 3.95, .1, span + 2.6, 0, deckY + 3.05, zMid, '#f4efe6');
      B(jpo, 4.05, .06, span + 2.7, 0, deckY + 3.15, zMid, GOLD_TRIM);
      B(jpo, 1.8, .05, span + 1.8, 0, deckY + 2.98, zMid, JPO_LED, false);

      /* Illuminated Bridge Fascia Signboards facing oncoming road traffic */
      const sTex = basic(signTex(titleText, '#0f5c5a', '#f7cf72', 768, 110));
      plane(jpo, .1, 0.78, sTex, 1.82, deckY + .45, zMid, HP).scale.x = 7.5;
      plane(jpo, .1, 0.78, sTex, -1.82, deckY + .45, zMid, -HP).scale.x = 7.5;

      /* Multi-Step Walkable Staircases descending West (-x) on both ends:
       * Top at x = -1.8, bottom at x = -7.2 (run = 5.4m, 18 steps)
       */
      const stairRun = 5.4, nSteps = 18;
      const stepW = 1.9, stepRise = rise / nSteps, stepRun = stairRun / nSteps;
      const slopeLen = Math.hypot(stairRun, rise);
      const slopeAng = Math.atan2(rise, stairRun);

      for (const sz of [zNorth, zSouth]) {
        for (let s = 0; s < nSteps; s++) {
          const sx = -1.9 - (s + 0.5) * stepRun;
          const sy = deckY - (s + 1) * stepRise;
          B(jpo, stepRun + .06, .1, stepW, sx, sy, sz, '#dcd5c7');
        }
        /* Stair stringers & handrails */
        for (const oz of [-stepW / 2, stepW / 2]) {
          const str = add(jpo, boxGeo(slopeLen, .26, .12), '#2b3432', -1.9 - stairRun / 2, groundY + rise / 2 - .1, sz + oz);
          str.rotation.z = slopeAng;
          const rail = add(jpo, boxGeo(slopeLen, .07, .07), GOLD_TRIM, -1.9 - stairRun / 2, groundY + rise / 2 + .92, sz + oz);
          rail.rotation.z = slopeAng;
          const gl = add(jpo, boxGeo(slopeLen, .82, .03), GLASS, -1.9 - stairRun / 2, groundY + rise / 2 + .45, sz + oz, false);
          gl.rotation.z = slopeAng;
        }
        /* Bottom stair plaza pad */
        B(jpo, 2.8, .06, 3.0, -8.0, groundY, sz, '#dcd5c7', false);
      }
      return jpo;
    }

    /* JPO 1 (Flagship South Boulevard Overpass at x = 6.0, z: 22.0 <-> 38.0, y = 5.1) */
    buildJPO(6.0, 22.0, 38.0, 5.1, 'JPO NUSANTARA BOULEVARD');
    addDistrictLabel(6.0, 8.6, 30.0, 'JPO Nusantara', 'Jembatan Penyeberangan Orang', '#a83e1d');

    /* JPO 2 (North Mall Ring Road Overpass at x = -2.0, z: -77.0 <-> -89.2, y = 4.9) */
    buildJPO(-2.0, -77.0, -89.2, 4.9, 'JPO GRAND MALL UTARA');

    /* ====================================================================== */
    /* 2. JALAN RAPIH SEBELAH PURI TOWNHOUSE -> TEROWONGAN BAWAH TANAH MALL   */
    /*    (Zero cars on pedestrian promenade! All Mall cars use Tunnel B1!)   */
    /* ====================================================================== */
    /* 2-Lane Curbed Avenue right beside Puri Townhouse ("Jalan Puri Raya", x = -97.5):
     * Connects South Boulevard (z = 24.5) straight North beside Park & Puri Townhouse into North Ring Road (z = -83)!
     */
    B(districtRoot, 8.8, .06, 110.0, -97.5, -.57, -29.0, '#3f4447', false);
    B(districtRoot, .45, .1, 108.0, -102.0, -.55, -28.0, '#c9c3b6', false); // Outer curb
    B(districtRoot, .45, .1, 102.0, -93.0, -.55, -27.0, '#c9c3b6', false);  // Inner curb beside Park & Puri Townhouse
    for (let z = -76; z <= 20; z += 5.5) {
      B(districtRoot, .14, .025, 2.2, -97.5, -.52, z, '#f3efe8', false);
    }
    /* Connect Puri Townhouse internal street (x = -73) & Tunnel Mouths cleanly to North Ring Road (z = -83) */
    B(districtRoot, 6.4, .055, 8.5, -73.0, -.56, -76.5, '#464b4e', false);
    B(districtRoot, 9.6, .055, 5.2, -51.1, -.56, -76.5, '#3a4044', false); // West Tunnel Mouth Apron (beside Puri Townhouse!)
    B(districtRoot, 11.4, .055, 5.2, 52.1, -.56, -76.5, '#3a4044', false); // East Tunnel Mouth Apron
    /* Directional Road Sign beside Puri Townhouse pointing to Mall Underground Tunnel */
    const tunRoadSign = G(districtRoot, -92.2, -.52, -76.5, 0);
    B(tunRoadSign, .12, 2.4, .12, 0, 0, 0, DARK_FRAME);
    B(tunRoadSign, 3.6, .75, .14, 1.4, 2.0, 0, '#0f5c5a');
    plane(tunRoadSign, 3.4, .62, basic(signTex('PARKIR MALL (TEROWONGAN) ->', '#0f5c5a', '#f7cf72', 640, 110)), 1.4, 2.38, .08);

    /* ====================================================================== */
    /* 3. REAL ESTATE CLUSTER & APARTMENT TOWERS AROUND OFFICE & MALL         */
    /* ====================================================================== */
    const residenceMap = {}; // employeeName -> { floor: 0, x, z, ry, label, kind }
    const homeSlots = [];

    /* Modern Tropical Indonesian House Builder (1-story & 2-story variants) */
    function buildHouse(x, z, facingZ, twoStory, wallCol, accentCol, hasCar = true) {
      const h = G(districtRoot, x, -.52, z, facingZ > 0 ? 0 : PI);
      /* Yard lawn & front stone path + low garden fence */
      B(h, 13.4, .05, 14.2, 0, 0, 0, '#7ab066', false);
      B(h, 2.4, .07, 5.2, -1.8, .01, 4.4, '#dcd5c7', false);
      B(h, 4.2, .07, 6.0, 3.2, .01, 4.0, '#bfb8aa', false); // Carport pad
      B(h, 5.8, .65, .18, -3.5, .05, 6.9, '#e8e2d5');
      B(h, 2.2, .65, .18, 5.5, .05, 6.9, '#e8e2d5');

      const h1 = 3.1;
      /* Ground floor volume */
      B(h, 8.2, h1, 8.2, -1.4, .08, -.8, wallCol);
      /* Front porch & wooden door + glowing living room window */
      B(h, 3.4, .16, 2.2, -1.8, .08, 3.9, '#cfc8b8');
      B(h, 1.05, 2.2, .12, -1.8, .24, 3.32, '#6e472b');
      B(h, 2.4, 1.5, .12, -4.0, .95, 3.32, WIN_WARM, false);
      /* Carport Canopy */
      B(h, 4.4, .14, 5.2, 3.2, 2.75, 3.2, DARK_FRAME);
      CY(h, .09, .09, 2.75, 5.1, .08, 5.4, DARK_FRAME, 8);

      if (twoStory) {
        const h2 = 2.9;
        B(h, 7.8, h2, 7.4, -1.4, .08 + h1, -1.0, '#f7f4ec');
        /* Teak wood-slat accent panel + 2nd floor glass balcony */
        B(h, 2.8, h2 - .2, .16, -3.6, .18 + h1, 2.72, accentCol);
        B(h, 3.8, .16, 1.8, .2, .08 + h1, 3.4, '#e8e2d5');
        add(h, boxGeo(3.7, .92, .05), GLASS, .2, .62 + h1, 4.25, false);
        B(h, 2.6, 1.55, .12, .2, .65 + h1, 2.72, WIN_WARM, false);
        /* Pitched Tropical Hip Roof */
        const roof = new THREE.Mesh(new THREE.ConeGeometry(6.6, 2.2, 4), M('#4a352c', { r: .68 }));
        roof.rotation.y = PI / 4;
        roof.position.set(-1.4, .08 + h1 + h2 + 1.1, -1.0);
        roof.castShadow = true;
        h.add(roof);
      } else {
        const roof = new THREE.Mesh(new THREE.ConeGeometry(6.8, 2.1, 4), M('#7c3a27', { r: .65 }));
        roof.rotation.y = PI / 4;
        roof.position.set(-1.4, .08 + h1 + 1.05, -.8);
        roof.castShadow = true;
        h.add(roof);
      }

      if (hasCar) {
        const car = core.makeCar(pick(['sedan', 'mpv', 'suv']), pick(['#f2efe8', '#243447', '#a83e1d', '#2b5848', '#525b61']));
        car.position.set(3.2, .08, 3.6);
        car.rotation.y = HP;
        h.add(car);
      }
      /* Front garden bush */
      SP(h, .55, -4.4, .55, 5.4, '#3e8a45', 8);
      SP(h, .42, -3.5, .45, 5.6, '#d94f70', 8);

      /* World front-porch standing coordinate for the resident employee */
      const sign = facingZ > 0 ? 1 : -1;
      return {
        x: x - 1.8 * sign,
        z: z + 4.3 * sign,
        ry: facingZ > 0 ? 0 : PI
      };
    }

    /* --- DISTRICT A (SOUTH-WEST): CLUSTER NUSANTARA HARMONI RESIDENCE --- */
    /* South Boulevard Sidewalk (z = 38.4) + Residential Cluster Streets */
    B(districtRoot, 212.0, .07, 3.2, 4.0, -.54, 38.4, '#dcd5c7', false);
    B(districtRoot, 7.2, .05, 26.0, -18.0, -.56, 50.0, '#3e4346', false); // Entry avenue into cluster
    B(districtRoot, 122.0, .05, 7.2, -36.0, -.56, 62.5, '#3e4346', false); // Cluster main E-W street
    for (let x = -90; x <= 18; x += 6) B(districtRoot, 2.1, .02, .12, x, -.51, 62.5, '#f3efe8', false);

    /* Cluster Gatehouse Arch ("NUSANTARA HARMONI RESIDENCE") */
    const gate = G(districtRoot, -18.0, -.52, 40.8);
    B(gate, 1.1, 4.2, 1.1, -4.4, 0, 0, '#f4efe6');
    B(gate, 1.1, 4.2, 1.1, 4.4, 0, 0, '#f4efe6');
    B(gate, 10.6, .95, 1.4, 0, 4.2, 0, '#0f5c5a');
    B(gate, 10.8, .12, 1.5, 0, 5.15, 0, GOLD_TRIM);
    plane(gate, 8.8, .72, basic(signTex('NUSANTARA HARMONI RESIDENCE', '#0f5c5a', '#f7cf72', 768, 110)), 0, 4.68, -.72, PI);

    const houseWallColors = ['#f6f2ea', '#efe8da', '#e9efe9', '#f3ebe4'];
    const houseAccentColors = ['#8c5a36', '#a83e1d', '#0f5c5a', '#5b4634'];
    const rowXs = [-86, -70, -54, -38, -4, 12, 26];

    let houseIdx = 1;
    for (const hx of rowXs) {
      const pA = buildHouse(hx, 51.0, 1, houseIdx % 2 === 1, pick(houseWallColors), pick(houseAccentColors), houseIdx % 3 !== 0);
      homeSlots.push({ ...pA, label: `Rumah Blok A-${houseIdx} (Harmoni Residence)` });
      const pB = buildHouse(hx, 74.0, -1, houseIdx % 2 === 0, pick(houseWallColors), pick(houseAccentColors), true);
      homeSlots.push({ ...pB, label: `Rumah Blok B-${houseIdx} (Harmoni Residence)` });
      streetTree(hx + 7.4, 58.2, .95);
      streetTree(hx - 7.4, 66.8, .95);
      houseIdx++;
    }
    /* Two extra courtyard slots on executive villas so 16 employees fit with individual spots */
    homeSlots.push({ x: 24.5, z: 55.6, ry: 0, label: 'Villa Eksekutif A-8 (Harmoni Residence)' });
    homeSlots.push({ x: 10.5, z: 69.4, ry: PI, label: 'Villa Eksekutif B-8 (Harmoni Residence)' });
    addDistrictLabel(-38, 6.2, 62.5, 'Nusantara Harmoni Residence', 'Cluster Perumahan Real Estate', '#8c4a27');

    /* --- DISTRICT B (SOUTH-EAST): TWIN APARTMENT TOWERS "NUSANTARA SKY SUITES" --- */
    const aptBase = G(districtRoot, 72.0, -.52, 60.0);
    /* Podium plaza, driveway & resort pool deck (x: 42..102, z: 41..80) */
    B(aptBase, 58.0, .14, 38.0, 0, 0, 0, '#e5dfd3', false);
    /* 2-Story Glass Residential Lobby Podium connecting both towers */
    B(aptBase, 42.0, 6.2, 10.5, 0, .14, -10.5, '#f5f1e8');
    B(aptBase, 42.4, .22, 10.9, 0, 6.34, -10.5, GOLD_TRIM);
    add(aptBase, boxGeo(18.0, 5.2, .08), GLASS, 0, 2.8, -5.2, false);
    add(aptBase, boxGeo(18.0, 5.2, .08), GLASS, 0, 2.8, -15.8, false);
    plane(aptBase, 14.0, 1.35, basic(signTex('APARTEMEN NUSANTARA SKY SUITES', '#1a2625', '#f7cf72', 896, 128)), 0, 5.3, -15.85, PI);

    function buildAptTower(parent, lx, lz, floors, tint) {
      const t = G(parent, lx, .14, lz);
      const fh = 2.85;
      const totalH = floors * fh;
      B(t, 15.6, totalH, 13.6, 0, 0, 0, '#f4f0e6');
      /* Vertical architectural fins */
      for (const fx of [-6.8, -2.4, 2.4, 6.8]) {
        B(t, .32, totalH + .6, 14.0, fx, 0, 0, tint);
      }
      /* Floor slabs, recessed glass balconies, greenery & glowing residential windows */
      for (let f = 1; f < floors; f++) {
        const y = f * fh;
        B(t, 16.2, .22, 14.4, 0, y, 0, '#e2dbcd');
        for (const faceDir of [-1, 1]) {
          add(t, boxGeo(14.8, .92, .05), GLASS, 0, y + .55, faceDir * 7.12, false);
          for (const wx of [-4.6, 0, 4.6]) {
            const isLit = (f + Math.abs(wx | 0)) % 2 === 0;
            B(t, 2.8, 1.85, .1, wx, y + .32, faceDir * 6.82, isLit ? WIN_WARM : DARK_FRAME, false);
          }
          if (f % 2 === 0) {
            B(t, 2.6, .28, .42, (f % 4 === 0 ? -4.6 : 4.6), y + .22, faceDir * 7.0, '#3f8a45');
          }
        }
      }
      /* Rooftop Crown, Penthouse Pergola & Beacon */
      B(t, 16.6, .45, 14.8, 0, totalH, 0, tint);
      B(t, 16.9, .16, 15.1, 0, totalH + .45, 0, GOLD_TRIM);
      B(t, 10.5, 1.8, 8.5, 0, totalH + .6, 0, '#2b3432');
      B(t, 11.2, .12, 9.2, 0, totalH + 2.4, 0, JPO_LED, false);
    }
    buildAptTower(aptBase, -16.5, -2.0, 9, '#0f5c5a');  // Tower A Mahakam
    buildAptTower(aptBase, 16.5, -2.0, 10, '#2c3e50');  // Tower B Kalimaya

    /* Resort Swimming Pool Courtyard & Sun Loungers between Towers */
    B(aptBase, 16.5, .18, 9.5, 0, .14, 7.5, '#d5cec0');
    B(aptBase, 14.2, .12, 7.2, 0, .24, 7.5, POOL_WATER, false);
    for (const lx of [-5.2, -2.6, 2.6, 5.2]) {
      B(aptBase, 1.1, .28, 2.1, lx, .32, 13.5, '#f7f7f4');
    }
    palm(58, 72, 1.05); palm(86, 72, 1.05); palm(62, 42, 1.0); palm(82, 42, 1.0);
    addDistrictLabel(72, 16.5, 58, 'Apartemen Sky Suites', 'Tower Mahakam & Kalimaya', '#1e587a');

    /* 8 Apartment Resident Slots at Sky Suites Lobby & Poolside Terrace */
    for (const [ax, az, ary, unit] of [
      [66.0, 42.5, PI, 'Tower Mahakam Lt. 5'], [69.0, 42.5, PI, 'Tower Mahakam Lt. 7'],
      [72.0, 42.5, PI, 'Tower Mahakam Penthouse'], [75.0, 42.5, PI, 'Tower Kalimaya Lt. 4'],
      [78.0, 42.5, PI, 'Tower Kalimaya Lt. 8'], [66.5, 62.5, 0, 'Sky Suites Pool Terrace'],
      [72.0, 62.5, 0, 'Sky Suites Garden Lounge'], [77.5, 62.5, 0, 'Tower Kalimaya Lt. 9']
    ]) {
      homeSlots.push({ x: ax, z: az, ry: ary, label: `Apartemen Sky Suites (${unit})` });
    }

    /* --- DISTRICT C (WEST OF MALL): PURI NUSANTARA TOWNHOUSES (x: -94..-54, z: -72..-28) --- */
    B(districtRoot, 6.2, .05, 48.0, -73.0, -.56, -50.0, '#464b4e', false); // Townhouse lane
    B(districtRoot, 26.0, .06, 3.2, -60.0, -.54, -25.5, '#dcd5c7', false); // Footpath to Mall West
    let thIdx = 1;
    for (const tz of [-66, -54, -42, -31]) {
      /* Left & Right Townhouses facing central lane x = -73 */
      const tL = G(districtRoot, -83.5, -.52, tz, HP);
      B(tL, 8.6, 6.2, 7.6, 0, 0, 0, '#f5f0e6');
      B(tL, 8.9, .24, 7.9, 0, 6.2, 0, '#a83e1d');
      B(tL, 3.2, 1.6, .12, 0, 3.8, 3.82, WIN_WARM, false);
      B(tL, 1.2, 2.2, .12, -1.8, .1, 3.82, '#6e472b');

      const tR = G(districtRoot, -62.5, -.52, tz, -HP);
      B(tR, 8.6, 6.2, 7.6, 0, 0, 0, '#efe9dc');
      B(tR, 8.9, .24, 7.9, 0, 6.2, 0, '#0f5c5a');
      B(tR, 3.2, 1.6, .12, 0, 3.8, 3.82, WIN_WARM, false);
      B(tR, 1.2, 2.2, .12, 1.8, .1, 3.82, '#6e472b');

      if (thIdx <= 3) {
        homeSlots.push({ x: -76.8, z: tz, ry: -HP, label: `Townhouse Puri Nusantara T-${thIdx}` });
      }
      thIdx++;
    }
    addDistrictLabel(-73, 7.5, -48, 'Puri Townhouse', 'Hunian Modern Barat Mall', '#9c4a22');

    /* --- DISTRICT D (EAST OF MALL & NORTH OF RING ROAD): EMERALD APARTMENT & BUKIT VILLAS --- */
    const emApt = G(districtRoot, 86.0, -.52, -50.0);
    B(emApt, 24.0, .14, 38.0, 0, 0, 0, '#e3ddd0', false);
    buildAptTower(emApt, 0, 0, 8, '#1f6649');
    palm(77, -34, 1.0); palm(95, -34, 1.0); palm(77, -66, 1.0);
    addDistrictLabel(86, 14.5, -50, 'Apartemen Emerald', 'Hunian Timur Mall', '#1f6649');

    homeSlots.push({ x: 76.5, z: -42.0, ry: -HP, label: 'Apartemen Emerald Tower Lt. 3' });
    homeSlots.push({ x: 76.5, z: -48.0, ry: -HP, label: 'Apartemen Emerald Tower Lt. 6' });
    homeSlots.push({ x: 76.5, z: -54.0, ry: -HP, label: 'Apartemen Emerald Penthouse' });

    /* North Horizon Real Estate ("Bukit Nusantara Villas", z = -99, connected via JPO Utara) */
    B(districtRoot, 176.0, .06, 3.0, 0, -.54, -90.2, '#dcd5c7', false);
    for (let vx = -72; vx <= 72; vx += 18) {
      buildHouse(vx, -100.5, 1, Math.abs(vx) % 36 === 0, pick(houseWallColors), pick(houseAccentColors), true);
    }
    addDistrictLabel(24, 6.2, -100, 'Bukit Nusantara Residence', 'Kawasan Hunian Utara', '#446114');

    /* Assign every single one of the 30 NCM Employees a unique personal Residence! */
    core.employees.forEach((emp, idx) => {
      const slot = homeSlots[idx % homeSlots.length];
      residenceMap[emp.cfg.name] = slot;
      emp.residence = slot;
    });

    /* Ambient Night Lights for Residential & JPO Districts */
    for (const [lx, ly, lz] of [[6, 7.5, 30], [-36, 5.5, 62], [72, 8.5, 52], [-73, 5.5, -48], [86, 8.5, -50]]) {
      const pl = new THREE.PointLight('#ffd89b', 0, 34, 1.5);
      pl.position.set(lx, ly, lz);
      districtRoot.add(pl);
      nightLights.push(pl);
    }

    /* ====================================================================== */
    /* 4. ANIMATED MALL CARS USING PURI TOWNHOUSE ROAD & UNDERGROUND TUNNEL!  */
    /* ====================================================================== */
    /* Circuit A (Inbound via Puri Townhouse Road -> West Tunnel Ramp -> Basement B1 Drop-off -> East Tunnel Ramp Out) */
    const tunnelLoopA = [
      { x: -95.5, y: -.52, z: 24.5 },               // Turn North off South Boulevard onto Jalan Puri Raya
      { x: -95.5, y: -.52, z: -81.2 },              // Drive neatly beside Park & Puri Townhouse to Ring Road
      { x: -53.2, y: -.52, z: -81.2 },              // Turn into West Mall Tunnel Mouth beside Puri Townhouse
      { x: -53.2, y: -.52, z: -74.5 },              // Top of West Sloped Ramp
      { x: -53.2, y: -4.55, z: -49.5 },             // Descend 4m down Ramp into Underground Tunnel!
      { x: -2.0,  y: -4.55, z: -49.5, pause: 2.0 }, // Pause at Basement B1 Mall Lift Drop-off Lobby!
      { x: 54.4,  y: -4.55, z: -49.5 },             // Cruise East through Basement B1 Tunnel
      { x: 54.4,  y: -.52,  z: -74.5 },             // Ascend up East Sloped Tunnel Ramp to Ground!
      { x: 54.4,  y: -.52,  z: -84.8 },             // Merge onto Westbound North Ring Road
      { x: -99.5, y: -.52,  z: -84.8 },             // Cruise West past Puri Townhouse
      { x: -99.5, y: -.52,  z: 25.3 },              // Drive South down Jalan Puri Raya back to Boulevard
      { x: -95.5, y: -.52,  z: 24.5 }
    ];

    /* Circuit B (Inbound via East Tunnel -> Basement B1 -> Exit UP West Tunnel beside Puri Townhouse -> Jalan Puri Raya!) */
    const tunnelLoopB = [
      { x: 49.8,  y: -.52,  z: -81.2 },             // Enter East Tunnel Mouth from Ring Road
      { x: 49.8,  y: -.52,  z: -74.5 },             // Top of East Sloped Ramp
      { x: 49.8,  y: -4.55, z: -44.8 },             // Descend down into Basement B1 Westbound Lane
      { x: 2.5,   y: -4.55, z: -44.8, pause: 1.8 }, // Pause near Basement B1 Mall Lobby
      { x: -49.0, y: -4.55, z: -44.8 },             // Head to West Tunnel Exit Ramp
      { x: -49.0, y: -.52,  z: -74.5 },             // Ascend UP West Tunnel Ramp right beside Puri Townhouse!
      { x: -49.0, y: -.52,  z: -84.8 },             // Turn West onto North Ring Road beside Puri Townhouse
      { x: -99.5, y: -.52,  z: -84.8 },             // Turn South onto Jalan Puri Raya
      { x: -99.5, y: -.52,  z: -20.0 },
      { x: -95.5, y: -.52,  z: -20.0 },
      { x: -95.5, y: -.52,  z: -81.2 },
      { x: 49.8,  y: -.52,  z: -81.2 }
    ];

    const mallShopperCars = [];
    const shopperCarPalette = ['#f4f1ea', '#2b4c7e', '#b83c2b', '#2d5fb8', '#d8a63c', '#1f262b', '#285e4c', '#7b4bb0'];
    for (let i = 0; i < 14; i++) {
      const path = i % 2 === 0 ? tunnelLoopA : tunnelLoopB;
      const kind = i % 4 === 0 ? 'taxi' : pick(['sedan', 'suv', 'mpv']);
      const col = kind === 'taxi' ? '#2d5fb8' : shopperCarPalette[i % shopperCarPalette.length];
      const mesh = core.makeCar(kind, col);
      /* Use Euler YXZ so yaw (y) turns corners first, then local pitch (z in +x car space!) tilts nose on ramps */
      mesh.rotation.order = 'YXZ';
      scene.add(mesh);
      mallShopperCars.push({
        mesh,
        path,
        segIdx: Math.floor((i * 1.7) % (path.length - 1)),
        segT: (i * 0.23) % 1,
        wait: 0,
        speed: 8.2 + (i % 3) * 0.7
      });
    }

    function updateRealEstateAndJPO(simDt, nightFactor, showLabels) {
      WIN_WARM.emissiveIntensity = 0.22 + nightFactor * 1.65;
      JPO_LED.emissiveIntensity = 0.45 + nightFactor * 1.65;
      for (const pl of nightLights) pl.intensity = nightFactor * 5.0;
      for (const o of districtLabels) o.visible = showLabels;

      /* Move Mall Cars smoothly along Jalan Puri Townhouse, Down/Up Tunnel Ramps & Underground Basement B1 */
      if (simDt > 0) {
        for (const c of mallShopperCars) {
          if (c.wait > 0) {
            c.wait -= simDt;
            continue;
          }
          const P = c.path;
          const A = P[c.segIdx];
          const Bpt = P[c.segIdx + 1];
          const dist = Math.max(0.4, Math.hypot(Bpt.x - A.x, Bpt.y - A.y, Bpt.z - A.z));
          c.segT += (simDt * c.speed) / dist;
          if (c.segT >= 1) {
            c.segT = 0;
            if (Bpt.pause) c.wait = Bpt.pause;
            c.segIdx = (c.segIdx + 1) % (P.length - 1);
          }
          const A2 = P[c.segIdx];
          const B2 = P[c.segIdx + 1];
          const x = A2.x + (B2.x - A2.x) * c.segT;
          const y = A2.y + (B2.y - A2.y) * c.segT;
          const z = A2.z + (B2.z - A2.z) * c.segT;
          c.mesh.position.set(x, y, z);

          const dx = B2.x - A2.x, dy = B2.y - A2.y, dz = B2.z - A2.z;
          const horiz = Math.max(0.01, Math.hypot(dx, dz));
          /* Cars face +x locally: yaw around Y, and pitch nose up/down around local Z! */
          c.mesh.rotation.y = -Math.atan2(dz, dx);
          c.mesh.rotation.z = Math.atan2(dy, horiz);
          for (const w of c.mesh.userData.wheels || []) w.rotation.z -= simDt * c.speed * 2.6;
        }
      }
    }

    return {
      districtRoot,
      residenceMap,
      homeSlots,
      mallShopperCars,
      updateRealEstateAndJPO
    };
  }

  window.NCM_RealEstateJPO = { buildRealEstateAndJPO };
})();
