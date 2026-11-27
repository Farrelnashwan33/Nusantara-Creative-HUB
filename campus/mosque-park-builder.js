/* ==========================================================================
 * NUSANTARA CREATIVE MEDIA URBAN CAMPUS
 * Module: Modern Indonesian Mosque (Right / +x) & Tropical Public Park (Left / -x)
 * ========================================================================== */
(function () {
  'use strict';

  function buildMosqueAndPark(core) {
    const {
      THREE, CSS2DObject, scene, M, GLASS, add, B, RB, CY, SP, G,
      rnd, pick, canvasTex, basic, plane, signTex, floorPatch
    } = core;
    const PI = Math.PI, HP = PI / 2;
    const boxGeo = (w, h, d) => new THREE.BoxGeometry(w, h, d);
    const cylGeo = (a, b, h, s = 18) => new THREE.CylinderGeometry(a, b, h, s);
    const sphGeo = (r, s = 20) => new THREE.SphereGeometry(r, s, Math.max(10, (s * .7) | 0));

    const campusLabels = [];
    const nightGlowMats = [];
    const nightPointLights = [];
    const fountainJets = [];
    const adhanWaveRings = [];

    const PEARL_WHITE = M('#f8f6f0', { r: .42, m: .06 });
    const MARBLE_CREAM = M('#efeae0', { r: .36, m: .05 });
    const GOLD_ISLAMIC = M('#dfb14b', { r: .24, m: .82 });
    const TEAL_GLASS = new THREE.MeshStandardMaterial({
      color: '#2fa89e', emissive: new THREE.Color('#19857c'), emissiveIntensity: .45, roughness: .18, metalness: .2
    });
    const MOSQUE_GLOW = new THREE.MeshStandardMaterial({
      color: '#fff6dc', emissive: new THREE.Color('#ffd37a'), emissiveIntensity: .6, roughness: .2
    });
    const PARK_LAMP_GLOW = new THREE.MeshStandardMaterial({
      color: '#fff3cf', emissive: new THREE.Color('#ffc966'), emissiveIntensity: .55, roughness: .2
    });
    nightGlowMats.push(TEAL_GLASS, MOSQUE_GLOW, PARK_LAMP_GLOW);

    function addZoneLabel(parent, x, y, z, title, sub, color) {
      const el = document.createElement('div');
      el.className = 'room';
      el.style.setProperty('--c', color);
      el.innerHTML = `${title}${sub ? `<small>${sub}</small>` : ''}`;
      const o = new CSS2DObject(el);
      o.position.set(x, y, z);
      parent.add(o);
      campusLabels.push(o);
      return o;
    }

    /* ====================================================================== */
    /* PART 1: MASJID AL-NUSANTARA (RIGHT OF OFFICE, x in [44, 92], z [-18,20])*/
    /* Inspired by sculptural white petal-dome Indonesian modern architecture */
    /* ====================================================================== */
    const mosqueRoot = G(scene, 0, 0, 0);

    /* Connecting East Promenade from Office/Mall to Mosque & Boulevard */
    B(scene, 24.0, .08, 12.0, 44.0, -.56, 2.0, '#dfd8ca', false);
    B(scene, 14.0, .08, 24.0, 44.5, -.56, -12.0, '#dfd8ca', false);
    /* Grand Marble Courtyard & Sahn (x: 47..86, z: -16..20.5) */
    B(mosqueRoot, 40.0, .14, 37.5, 67.0, -.54, 2.2, MARBLE_CREAM, false);
    /* Stepped Approach Plaza on South side + Circular Palm & Bougainvillea Planter (ref photo 4) */
    for (let s = 0; s < 3; s++) {
      B(mosqueRoot, 26.0 - s * 1.2, .12, 2.4, 67.0, -.42 + s * .08, 19.6 - s * 1.4, PEARL_WHITE);
    }
    const frontPlanter = G(mosqueRoot, 67.0, -.36, 19.2);
    CY(frontPlanter, 3.1, 3.3, .45, 0, 0, 0, '#d8d2c7', 24);
    CY(frontPlanter, 2.75, 2.75, .14, 0, .38, 0, '#3f8744', 24);
    /* Dwarf date palm & magenta bougainvillea ring */
    CY(frontPlanter, .16, .24, 2.1, 0, .45, 0, '#785538', 8);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * PI * 2;
      const fr = G(frontPlanter, 0, 2.45, 0, a);
      add(fr, boxGeo(.3, .05, 1.5), '#4a994c', 0, 0, .75).rotation.x = .36;
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * PI * 2;
      SP(frontPlanter, .32, Math.cos(a) * 1.85, .62, Math.sin(a) * 1.85, i % 2 ? '#d63384' : '#6ab04c', 8);
    }

    /* Outdoor Prayer Area Saf Lines on Courtyard (Sahn, z: 10.2..16.2) */
    for (let sz = 11.2; sz <= 15.8; sz += 1.45) {
      B(mosqueRoot, 18.0, .015, .08, 67.0, -.39, sz, GOLD_ISLAMIC, false);
    }
    /* Sculptural White Arch Pods flanking the Courtyard (ref photo 4) */
    for (const side of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        const px = 67.0 + side * (11.5 + k * 1.8);
        const pz = 11.5 + k * 2.1;
        const pod = G(mosqueRoot, px, -.4, pz, side * -.28);
        CY(pod, 1.35, 1.05, 3.2, 0, 0, 0, PEARL_WHITE, 18);
        const cap = add(pod, cylGeo(1.36, 1.36, .14, 18), TEAL_GLASS, 0, 3.15, 0, false);
        cap.rotation.x = .32;
      }
    }

    /* Main Prayer Hall Plinth & Saf Prayer Carpets (x: 54..80, z: -13..9) */
    B(mosqueRoot, 26.8, .58, 22.8, 67.0, -.38, -2.0, PEARL_WHITE);
    /* Plush Emerald & Gold Saf Carpets aligned to Qibla (-x West) */
    const safTex = canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#135e4b'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#dfb14b';
      for (let x = 0; x < w; x += 64) {
        g.fillRect(x, 0, 5, h);
        g.strokeStyle = '#e8c772'; g.lineWidth = 2;
        for (let y = 12; y < h; y += 42) {
          g.beginPath(); g.arc(x + 32, y + 16, 12, PI, 0); g.stroke();
        }
      }
    }, true);
    safTex.repeat.set(6, 5);
    add(mosqueRoot, boxGeo(24.2, .04, 20.2), new THREE.MeshStandardMaterial({ map: safTex, roughness: .88 }), 67.0, .21, -2.0, false);

    /* Qibla Wall (West x = 54.4): Golden Mihrab Arch, Calligraphy & Wooden Mimbar */
    const mihrab = G(mosqueRoot, 54.45, .22, -2.8);
    B(mihrab, .36, 4.2, 4.4, 0, 0, 0, PEARL_WHITE);
    B(mihrab, .42, 3.4, 2.5, .08, 0, 0, GOLD_ISLAMIC);
    B(mihrab, .46, 2.8, 1.8, .12, 0, 0, TEAL_GLASS, false);
    CY(mihrab, .9, .9, .48, .12, 2.8, 0, TEAL_GLASS, 18).rotation.z = HP;
    /* Mimbar pulpit beside Mihrab */
    const mimbar = G(mosqueRoot, 55.3, .22, -6.2);
    B(mimbar, 1.6, 1.45, 1.1, 0, 0, 0, '#6e472b');
    B(mimbar, .75, 2.35, 1.12, -.42, 0, 0, '#5a3820');
    B(mimbar, .82, .14, 1.18, -.42, 2.35, 0, GOLD_ISLAMIC);

    /* Carved Teak Mashrabiya Screen separating Men's Area (North) & Women's Area (South z > 2.3) */
    for (let mx = 56.5; mx <= 76.5; mx += 2.5) {
      const scr = G(mosqueRoot, mx, .22, 2.35);
      B(scr, 2.2, 1.55, .1, 0, 0, 0, '#8c5e38');
      B(scr, 2.3, .08, .14, 0, 1.55, 0, GOLD_ISLAMIC);
      B(scr, 1.8, 1.1, .12, 0, .22, 0, MARBLE_CREAM);
    }

    /* Perimeter Arched Colonnade Walls (low cutaway-friendly arches so interior is visible) */
    const mosqueShells = [];
    function archWall(x0, z0, x1, z1, nx, nz, gapCenter = null) {
      const len = Math.hypot(x1 - x0, z1 - z0);
      const g = G(mosqueRoot, (x0 + x1) / 2, .22, (z0 + z1) / 2, -Math.atan2(z1 - z0, x1 - x0));
      const bays = Math.max(3, Math.round(len / 3.6));
      const bw = len / bays;
      for (let i = 0; i < bays; i++) {
        const cx = -len / 2 + (i + .5) * bw;
        const isDoor = gapCenter != null && Math.abs(cx - gapCenter) < bw * 0.85;
        B(g, .42, 4.4, .42, -len / 2 + i * bw, 0, 0, PEARL_WHITE);
        B(g, bw, .85, .36, cx, 3.55, 0, PEARL_WHITE);
        B(g, bw * .88, .12, .4, cx, 4.38, 0, GOLD_ISLAMIC);
        if (!isDoor) {
          add(g, boxGeo(bw - .45, 3.1, .06), GLASS, cx, 1.85, 0, false);
          B(g, bw - .42, .35, .28, cx, 0, 0, MARBLE_CREAM);
        }
      }
      B(g, .42, 4.4, .42, len / 2, 0, 0, PEARL_WHITE);
      mosqueShells.push({ group: g, nx, nz, cur: 1 });
    }
    archWall(54, -13, 80, -13, 0, -1, null);
    archWall(54, 9, 80, 9, 0, 1, 0);        // Main South Entrance Doors
    archWall(54, -13, 54, 9, -1, 0, null);  // Qibla West Wall
    archWall(80, -13, 80, 9, 1, 0, 0);      // East Wudhu Door

    /* Shoe Storage Racks outside Prayer Hall Entrance (z = 9.7) */
    for (const sx of [58.5, 61.5, 72.5, 75.5]) {
      const rack = G(mosqueRoot, sx, -.36, 9.85);
      B(rack, 2.2, 1.15, .52, 0, 0, 0, '#7c5333');
      for (const ry of [.28, .58, .88]) B(rack, 2.1, .05, .48, 0, ry, 0, '#e8d7bc');
    }

    /* Wudhu / Ablution Pavilion on East Side (x: 80.8..86.8, z: -8.5..6.5) */
    const wudhu = G(mosqueRoot, 83.8, -.36, -1.0);
    B(wudhu, 5.8, .3, 14.6, 0, 0, 0, MARBLE_CREAM);
    B(wudhu, 6.0, .24, 14.8, 0, 3.25, 0, PEARL_WHITE);
    B(wudhu, 6.1, .08, 14.9, 0, 3.49, 0, GOLD_ISLAMIC);
    B(wudhu, 4.8, 2.2, .16, 0, .3, 0, '#d8d2c7'); // Privacy partition Pria / Wanita
    for (let wz = -5.6; wz <= 5.6; wz += 1.6) {
      if (Math.abs(wz) < .7) continue;
      B(wudhu, .55, .48, .55, .9, .3, wz, PEARL_WHITE); // Wudhu seat
      B(wudhu, .35, 1.15, .55, 2.25, .3, wz, '#cfd8d6'); // Faucet column
      B(wudhu, .28, .06, .06, 2.0, 1.05, wz, GOLD_ISLAMIC); // Brass tap
      B(wudhu, .65, .06, 1.3, 1.75, .28, wz, TEAL_GLASS, false); // Water drain trough
    }
    plane(mosqueRoot, 3.6, .65, basic(signTex('MASJID AL-NUSANTARA', '#0f5c5a', '#f7cf72', 512, 96)), 67.0, 4.95, 9.28);

    /* Sculptural Parametric Petal-Shell Mosque Roof & Dome (toggleable with Roof button!) */
    const mosqueRoof = G(mosqueRoot, 67.0, 4.62, -2.0);
    const mosqueRoofSlabs = [];
    mosqueRoofSlabs.push(B(mosqueRoof, 27.4, .34, 23.4, 0, 0, 0, PEARL_WHITE));
    B(mosqueRoof, 27.8, .12, 23.8, 0, .34, 0, GOLD_ISLAMIC);
    /* Layered Scalloped Parametric White Dome + Turquoise Glass Ribs (inspired by Al-Jabbar / ref 4) */
    const domeBase = CY(mosqueRoof, 9.8, 10.6, 1.2, 0, .34, 0, PEARL_WHITE, 28);
    mosqueRoofSlabs.push(domeBase);
    const mainDome = new THREE.Mesh(
      new THREE.SphereGeometry(9.4, 32, 20, 0, PI * 2, 0, PI * 0.52),
      PEARL_WHITE
    );
    mainDome.position.set(0, 1.35, 0);
    mainDome.scale.set(1, 0.92, 1);
    mainDome.castShadow = true;
    mosqueRoof.add(mainDome);
    mosqueRoofSlabs.push(mainDome);

    /* Parametric petal shells ringing the dome in 2 tiers */
    for (let tier = 0; tier < 2; tier++) {
      const count = tier === 0 ? 16 : 12;
      const rad = tier === 0 ? 8.85 : 6.1;
      const y0 = tier === 0 ? 2.2 : 5.2;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * PI * 2 + tier * 0.2;
        const petal = G(mosqueRoof, Math.cos(a) * rad, y0, Math.sin(a) * rad, -a + HP);
        const shell = add(petal, sphGeo(tier === 0 ? 1.85 : 1.45, 14), PEARL_WHITE, 0, 0, 0);
        shell.scale.set(0.72, 1.45, 0.35);
        const inlay = add(petal, sphGeo(tier === 0 ? 1.35 : 1.05, 12), TEAL_GLASS, 0, -.12, .18, false);
        inlay.scale.set(0.58, 1.15, 0.24);
      }
    }
    /* Golden Spire & Crescent Hilal Finial atop Dome */
    CY(mosqueRoof, .08, .38, 2.8, 0, 9.8, 0, GOLD_ISLAMIC, 12);
    SP(mosqueRoof, .32, 0, 11.2, 0, GOLD_ISLAMIC, 12);
    const hilal = add(mosqueRoof, new THREE.TorusGeometry(.58, .09, 10, 24, PI * 1.45), GOLD_ISLAMIC, 0, 12.95, 0, false);
    hilal.rotation.z = PI * 0.78;

    /* Tall Modern Fluted Minaret (x = 84.5, z = -14.2, height 26m) + Animated Adhan Sound Rings */
    const minaret = G(mosqueRoot, 84.5, -.5, -14.2);
    B(minaret, 3.4, 2.8, 3.4, 0, 0, 0, PEARL_WHITE);
    CY(minaret, 1.15, 1.45, 16.5, 0, 2.8, 0, PEARL_WHITE, 16);
    /* Balcony gallery + acoustic speaker array */
    CY(minaret, 1.75, 1.45, .65, 0, 18.8, 0, GOLD_ISLAMIC, 18);
    CY(minaret, 1.65, 1.65, .45, 0, 19.45, 0, MOSQUE_GLOW, 18);
    CY(minaret, .78, 1.05, 4.8, 0, 19.9, 0, PEARL_WHITE, 14);
    CY(minaret, .06, .45, 2.4, 0, 24.7, 0, GOLD_ISLAMIC, 12);
    const minHilal = add(minaret, new THREE.TorusGeometry(.42, .07, 8, 20, PI * 1.45), GOLD_ISLAMIC, 0, 27.4, 0, false);
    minHilal.rotation.z = PI * 0.78;
    /* 3 Expanding Golden Sound-Wave Rings shown when Adhan is playing */
    for (let i = 0; i < 3; i++) {
      const ringMat = new THREE.MeshBasicMaterial({ color: '#ffd166', transparent: true, opacity: 0, depthWrite: false });
      const rMesh = new THREE.Mesh(new THREE.RingGeometry(1.6, 2.05, 32), ringMat);
      rMesh.rotation.x = -HP;
      rMesh.position.set(0, 19.8, 0);
      rMesh.visible = false;
      minaret.add(rMesh);
      adhanWaveRings.push({ mesh: rMesh, mat: ringMat, offset: i / 3 });
    }

    /* Mosque Dedicated Parking Area (x: 88.5..102.5, z: -12..20) */
    B(scene, 14.5, .05, 33.0, 95.5, -.55, 4.5, '#3e4346', false);
    B(scene, .24, .08, 33.0, 102.8, -.54, 4.5, '#c9c3b6', false);
    const mqParkSign = G(scene, 90.5, -.55, 21.5);
    B(mqParkSign, 3.0, .72, .14, 0, 1.9, 0, '#0f5c5a');
    B(mqParkSign, .1, 1.95, .1, -1.2, 0, 0, GOLD_ISLAMIC);
    B(mqParkSign, .1, 1.95, .1, 1.2, 0, 0, GOLD_ISLAMIC);
    plane(mqParkSign, 2.8, .58, basic(signTex('PARKIR MASJID', '#0f5c5a', '#f7cf72', 512, 110)), 0, 2.26, .08);
    for (let i = 0; i < 7; i++) {
      const pz = -9.5 + i * 3.6;
      B(scene, 4.8, .02, .1, 98.8, -.51, pz, '#f3efe8', false);
      if (i < 6) {
        const c = core.makeCar(pick(['mpv', 'sedan', 'suv']), pick(['#f3efe8', '#1f262b', '#285e4c', '#6d757a', '#d8d2c7']));
        c.position.set(98.6, -.52, pz + 1.8);
        c.rotation.y = PI;
        scene.add(c);
      }
    }
    for (let i = 0; i < 6; i++) {
      const sc = core.makeScooter(pick(['#0f5c5a', '#e8e1d4', '#2f3a37', '#e0a52e']), false);
      sc.position.set(91.5, -.52, 13.0 + i * 1.15);
      sc.rotation.y = 0;
      scene.add(sc);
    }

    addZoneLabel(mosqueRoot, 67, 3.4, -3.5, 'Masjid Al-Nusantara', 'Jamaah Pria & Wanita', '#0f5c5a');
    addZoneLabel(mosqueRoot, 83.8, 2.8, -1.0, 'Area Wudhu', 'Pria & Wanita', '#197278');
    addZoneLabel(mosqueRoot, 67, 1.9, 13.5, 'Pelataran Masjid', 'Sahn & Area Shalat Luar', '#2a6f68');

    for (const [lx, ly, lz] of [[67, 4.2, -2], [67, 3.2, 13], [84.5, 20.5, -14.2]]) {
      const pl = new THREE.PointLight('#ffe2a8', 0, 26, 1.5);
      pl.position.set(lx, ly, lz);
      mosqueRoot.add(pl);
      nightPointLights.push(pl);
    }

    /* ====================================================================== */
    /* PART 2: TAMAN NUSANTARA HIJAU (LEFT OF OFFICE, x in [-92,-26], z[-21,21]) */
    /* ====================================================================== */
    const parkRoot = G(scene, 0, 0, 0);

    /* Lush green park lawn base + stone perimeter walkway connectors */
    B(parkRoot, 68.0, .06, 44.0, -59.0, -.57, 0, '#6ba85a', false);
    /* Stone Walking Paths: East-West Spine (z=1.5), North-South Spine (x=-58), Mall Connector (x=-34, z=-22..0) */
    B(parkRoot, 66.0, .05, 3.2, -55.0, -.53, 1.5, '#dcd4c4', false);
    B(parkRoot, 3.2, .05, 43.0, -58.0, -.53, .5, '#dcd4c4', false);
    B(parkRoot, 3.4, .05, 22.0, -34.0, -.53, -10.5, '#dcd4c4', false);
    /* Pedestrian Zebra Crossing across Front Boulevard to South Park Gate */
    for (let z = 24.4; z <= 35.6; z += 1.2) {
      if (Math.abs(z - 30) > .7) B(scene, 2.6, .02, .5, -58.0, -.53, z, '#f7f7f4', false);
    }

    /* Elliptical Terracotta Cushioned Jogging Track (center -59, 0, rx=26.5, rz=15.5) */
    const JOG_SEGMENTS = 48;
    const jogWaypoints = [];
    for (let i = 0; i < JOG_SEGMENTS; i++) {
      const a0 = (i / JOG_SEGMENTS) * PI * 2;
      const a1 = ((i + 1) / JOG_SEGMENTS) * PI * 2;
      const x0 = -59.0 + Math.cos(a0) * 26.5, z0 = Math.sin(a0) * 15.5;
      const x1 = -59.0 + Math.cos(a1) * 26.5, z1 = Math.sin(a1) * 15.5;
      jogWaypoints.push({ x: x0, z: z0 });
      const segLen = Math.hypot(x1 - x0, z1 - z0) + .22;
      const seg = G(parkRoot, (x0 + x1) / 2, -.51, (z0 + z1) / 2, -Math.atan2(z1 - z0, x1 - x0));
      B(seg, segLen, .04, 2.35, 0, 0, 0, '#b85239', false);
      B(seg, segLen, .045, .1, 0, .005, 0, '#f4efe6', false);
    }

    /* Central Emerald Pond & Animated Multi-Jet Fountain (center x = -58, z = 0) */
    const pond = G(parkRoot, -58.0, -.50, 0);
    CY(pond, 8.6, 8.9, .26, 0, 0, 0, '#beb6a6', 32);
    const pondWaterMat = new THREE.MeshStandardMaterial({ color: '#1b8a89', roughness: .12, metalness: .28 });
    CY(pond, 8.0, 8.0, .12, 0, .18, 0, pondWaterMat, 32);
    /* Arched Teak Footbridge / Viewing Deck on East edge of Pond */
    B(pond, 3.6, .16, 4.2, 7.6, .22, 1.5, '#9b6b45');
    B(pond, .12, .95, 4.2, 5.9, .3, 1.5, '#6b472b');
    /* Lily pads & lotus blooms */
    for (const [lx, lz] of [[-4.2, -3.5], [-5.1, 2.8], [3.2, -4.6], [2.8, 4.4], [-2.0, 5.2]]) {
      CY(pond, .48, .48, .03, lx, .25, lz, '#3d8b45', 12);
      SP(pond, .14, lx + .08, .31, lz, '#f78fb3', 8);
    }
    /* Central Stone Fountain Nozzle + 9 Animated Water Jets */
    CY(pond, 1.45, 1.65, .52, 0, .18, 0, '#dcd5c7', 20);
    CY(pond, .45, .65, .65, 0, .65, 0, GOLD_ISLAMIC, 14);
    const jetMat = new THREE.MeshStandardMaterial({
      color: '#d4fbff', emissive: new THREE.Color('#7ee8fa'), emissiveIntensity: .35, transparent: true, opacity: .82
    });
    const centerJet = CY(pond, .14, .28, 2.6, 0, 1.15, 0, jetMat, 10);
    fountainJets.push({ mesh: centerJet, baseScale: 1.0, phase: 0 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * PI * 2;
      const sj = CY(pond, .08, .16, 1.55, Math.cos(a) * .95, .7, Math.sin(a) * .95, jetMat, 8);
      sj.rotation.z = -Math.cos(a) * .22;
      sj.rotation.x = Math.sin(a) * .22;
      fountainJets.push({ mesh: sj, baseScale: .85, phase: i * .8 });
    }

    /* Traditional-Modern Teak Gazebo / Saung Taman (x = -74.5, z = -9.5) */
    const gazebo = G(parkRoot, -74.5, -.5, -9.5);
    B(gazebo, 5.4, .36, 5.4, 0, 0, 0, '#c8bfb0');
    B(gazebo, 4.9, .1, 4.9, 0, .36, 0, '#9b6b45');
    for (const gx of [-2.1, 2.1]) for (const gz of [-2.1, 2.1]) {
      CY(gazebo, .14, .16, 2.75, gx, .46, gz, '#6e472b', 10);
    }
    /* Two-tier hipped tropical gazebo roof */
    const gzRoof1 = new THREE.Mesh(new THREE.ConeGeometry(4.2, 1.35, 4), M('#5a3922', { r: .62 }));
    gzRoof1.rotation.y = PI / 4; gzRoof1.position.set(0, 3.75, 0); gazebo.add(gzRoof1);
    const gzRoof2 = new THREE.Mesh(new THREE.ConeGeometry(2.1, .95, 4), M('#472c1a', { r: .58 }));
    gzRoof2.rotation.y = PI / 4; gzRoof2.position.set(0, 4.65, 0); gazebo.add(gzRoof2);
    B(gazebo, .16, .45, .16, 0, 5.05, 0, GOLD_ISLAMIC);
    SP(gazebo, .22, 0, 3.05, 0, PARK_LAMP_GLOW, 10);
    /* Built-in wooden benches & low tea table inside Gazebo */
    B(gazebo, 3.6, .42, .55, 0, .46, -1.75, '#b98252');
    B(gazebo, 3.6, .42, .55, 0, .46, 1.75, '#b98252');
    B(gazebo, 1.6, .38, .95, 0, .46, 0, '#7c5333');

    /* Park Benches, Outdoor Picnic Lunch Tables & Recreation Zone */
    function parkBench(x, z, ry) {
      const b = G(parkRoot, x, -.5, z, ry);
      B(b, 1.85, .44, .56, 0, 0, 0, '#9b6b45');
      B(b, 1.85, .52, .1, 0, .44, -.24, '#7c5333');
      B(b, .12, .44, .54, -.78, 0, 0, '#2f3a37');
      B(b, .12, .44, .54, .78, 0, 0, '#2f3a37');
    }
    parkBench(-47.5, -4.5, -HP);
    parkBench(-47.5, 5.5, -HP);
    parkBench(-58.0, -10.8, 0);
    parkBench(-58.0, 10.8, PI);
    parkBench(-68.5, 2.5, HP);

    /* Outdoor Lunch & Picnic Area (x = -41, z = 10.5) */
    for (const [px, pz] of [[-42, 8.5], [-37, 8.5], [-42, 13.0], [-37, 13.0]]) {
      B(parkRoot, 1.9, .74, .95, px, -.5, pz, '#a67449');
      B(parkRoot, 1.9, .42, .38, px, -.5, pz - .82, '#8c5e38');
      B(parkRoot, 1.9, .42, .38, px, -.5, pz + .82, '#8c5e38');
      CY(parkRoot, .04, .04, 2.15, px, .24, pz, '#5a3d28', 6);
      CY(parkRoot, .05, 1.35, .42, px, 2.1, pz, pick(['#0f5c5a', '#e0a52e', '#c4532d']), 10);
    }

    /* Small Recreation Area (Outdoor Ping-Pong Table & Calisthenics Bars at x = -74.5, z = 9.8) */
    B(parkRoot, 8.4, .05, 7.4, -74.5, -.52, 9.8, '#cfd6cb', false);
    const ping = G(parkRoot, -73.0, -.5, 9.8);
    B(ping, 2.74, .08, 1.52, 0, .72, 0, '#1e587a');
    B(ping, .04, .18, 1.56, 0, .80, 0, '#ffffff');
    for (const lx of [-1.1, 1.1]) for (const lz of [-.6, .6]) B(ping, .1, .72, .1, lx, 0, lz, '#2f3a37');
    /* Pull-up & fitness bars */
    for (const bx of [-77.5, -76.0, -74.5]) CY(parkRoot, .06, .06, 2.25, bx, -.5, 12.6, '#c4532d', 8);
    B(parkRoot, 3.1, .06, .06, -76.0, 1.65, 12.6, '#e0a52e');

    /* Colorful Tropical Flower Beds & Lush Trees + Decorative Park Globe Lamps */
    for (const [fx, fz] of [[-42, -9.5], [-49, -12.5], [-67, -13.0], [-67, 13.5], [-49, 13.5]]) {
      B(parkRoot, 4.4, .2, 1.8, fx, -.52, fz, '#7c5a3a');
      B(parkRoot, 4.1, .08, 1.5, fx, -.32, fz, '#458742');
      for (let k = -1.6; k <= 1.6; k += .65) {
        SP(parkRoot, .26, fx + k, -.16, fz + (rnd() - .5) * .6, pick(['#ff5964', '#ffbe0b', '#fb5607', '#b5179e', '#ffffff']), 8);
      }
    }

    function tropicalTree(x, z, kind = 'canopy', s = 1.15) {
      if (kind === 'palm') {
        const g = G(parkRoot, x, -.55, z);
        CY(g, .14 * s, .22 * s, 3.6 * s, 0, 0, 0, '#785538', 8);
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * PI * 2;
          const fr = G(g, 0, 3.55 * s, 0, a);
          add(fr, boxGeo(.34 * s, .05 * s, 1.95 * s), '#3d8b45', 0, 0, .95 * s).rotation.x = .38;
        }
      } else {
        CY(parkRoot, .18 * s, .26 * s, 2.1 * s, x, -.55, z, '#6b4a2e', 8);
        for (let i = 0; i < 5; i++) {
          SP(
            parkRoot, (1.05 + rnd() * .55) * s,
            x + (rnd() - .5) * 1.2 * s, -.5 + (2.45 + rnd() * .9) * s, z + (rnd() - .5) * 1.2 * s,
            pick(['#3f8744', '#4e9a4b', '#2f7038', '#63aa54']), 10
          );
        }
      }
    }
    const parkTrees = [
      [-88, -16, 'canopy', 1.25], [-89, -4, 'palm', 1.15], [-88, 8, 'canopy', 1.3], [-86, 17, 'palm', 1.1],
      [-78, -18, 'palm', 1.15], [-66, -18.5, 'canopy', 1.2], [-50, -18.5, 'palm', 1.1], [-29, -15, 'canopy', 1.1],
      [-29, 14, 'palm', 1.1], [-46, 18.5, 'canopy', 1.2], [-66, 18.5, 'palm', 1.15], [-81, .5, 'canopy', 1.2]
    ];
    for (const [tx, tz, kind, sc] of parkTrees) tropicalTree(tx, tz, kind, sc);

    /* Decorative Warm Park Globe Lamps */
    for (const [lx, lz] of [[-34, 3.4], [-46, 3.4], [-46, -2.5], [-58, -12.2], [-58, 12.2], [-70, -4.5], [-70, 5.5], [-36, -14]]) {
      const lp = G(parkRoot, lx, -.52, lz);
      CY(lp, .06, .09, 3.1, 0, 0, 0, '#2b3432', 8);
      SP(lp, .24, 0, 3.22, 0, PARK_LAMP_GLOW, 12);
    }

    addZoneLabel(parkRoot, -58, 2.8, 0, 'Taman Nusantara Hijau', 'Danau & Air Mancur', '#2c6e3b');
    addZoneLabel(parkRoot, -74.5, 3.2, -9.5, 'Gazebo Taman', 'Area Santai & Teduh', '#6e472b');
    addZoneLabel(parkRoot, -40, 2.5, 11, 'Taman Piknik', 'Makan Siang & Jogging Track', '#3b7a45');

    for (const [lx, ly, lz] of [[-58, 3.5, 0], [-74.5, 3.2, -9.5], [-40, 3.2, 10.5]]) {
      const pl = new THREE.PointLight('#ffd89a', 0, 24, 1.5);
      pl.position.set(lx, ly, lz);
      parkRoot.add(pl);
      nightPointLights.push(pl);
    }

    function setMosqueRoofVisible(v) {
      mosqueRoof.visible = !!v;
    }

    function updateMosqueAndPark(simT, camDir, wallsFull, nightIntensity, adhanPlaying) {
      /* Animate Park Fountain Water Jets */
      for (const j of fountainJets) {
        const pulse = j.baseScale * (0.82 + 0.26 * Math.sin(simT * 4.2 + j.phase));
        j.mesh.scale.y = pulse;
      }
      /* Animate Minaret Sound-Wave Rings when Adhan is active */
      for (const r of adhanWaveRings) {
        if (!adhanPlaying) {
          r.mesh.visible = false;
          continue;
        }
        r.mesh.visible = true;
        const cycle = (simT * 0.55 + r.offset) % 1;
        const sc = 1 + cycle * 11.5;
        r.mesh.scale.set(sc, sc, 1);
        r.mat.opacity = (1 - cycle) * 0.68;
      }
      /* Mosque perimeter cutaway when Dinding Penuh is toggled off */
      for (const sh of mosqueShells) {
        const goal = wallsFull ? 1 : (sh.nx * camDir.x + sh.nz * camDir.z > .25 ? .18 : 1);
        sh.cur += (goal - sh.cur) * 0.15;
        sh.group.scale.y = sh.cur;
      }
      /* Night lighting */
      TEAL_GLASS.emissiveIntensity = 0.35 + nightIntensity * 1.25;
      MOSQUE_GLOW.emissiveIntensity = 0.45 + nightIntensity * 1.55;
      PARK_LAMP_GLOW.emissiveIntensity = 0.35 + nightIntensity * 1.65;
      for (const pl of nightPointLights) pl.intensity = nightIntensity * 4.8;
    }

    return {
      mosqueRoot,
      mosqueRoof,
      mosqueRoofSlabs,
      parkRoot,
      jogWaypoints,
      campusLabels,
      setMosqueRoofVisible,
      updateMosqueAndPark
    };
  }

  window.NCM_MosqueParkBuilder = { buildMosqueAndPark };
})();
