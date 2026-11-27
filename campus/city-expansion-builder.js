/* ==========================================================================
 * NUSANTARA CREATIVE MEDIA URBAN CITY EXPANSION
 * Module: City Avenues, 8 Futuristic Bus Stops, Modern Bus Terminal,
 *         KFC & McDonald's Drive-Thru Plaza, Universitas Terbuka Campus,
 *         SD Nusantara 1-3, and SMP & SMA Nusantara Islamic Boarding School
 * ========================================================================== */
(function () {
  'use strict';

  function buildCityExpansion(core) {
    const {
      THREE, CSS2DObject, scene, M, GLASS, add, B, RB, CY, SP, G,
      rnd, pick, canvasTex, basic, plane, signTex, floorPatch, lampBulbMat
    } = core;
    const PI = Math.PI, HP = PI / 2;
    const boxGeo = (w, h, d) => new THREE.BoxGeometry(w, h, d);
    const cylGeo = (a, b, h, s = 16) => new THREE.CylinderGeometry(a, b, h, s);

    const cityRoot = G(scene, 0, 0, 0);
    const cityLabels = [];
    const cityNightMats = [];
    const cityNightLights = [];

    const ASPHALT = '#3f4447';
    const CURB = '#c9c3b6';
    const SIDEWALK = '#dcd5c7';
    const DARK_MTL = M('#232a2c', { r: .42, m: .52 });
    const SILVER_MTL = M('#c6cdd1', { r: .32, m: .68 });
    const GOLD_TRIM = M('#d8a84c', { r: .26, m: .78 });
    const WHITE_WALL = M('#f4f1ea', { r: .65 });
    const VOLCANIC_STONE = M('#383d42', { r: .76 });

    const WIN_GLOW = new THREE.MeshStandardMaterial({
      color: '#fff4d4', emissive: new THREE.Color('#ffc966'), emissiveIntensity: .32, roughness: .22
    });
    const SHELTER_LED = new THREE.MeshStandardMaterial({
      color: '#fff6dc', emissive: new THREE.Color('#ffd372'), emissiveIntensity: .65, roughness: .2
    });
    const NEON_RED = new THREE.MeshStandardMaterial({
      color: '#ff6b6b', emissive: new THREE.Color('#e62424'), emissiveIntensity: .85, roughness: .2
    });
    const NEON_GOLD = new THREE.MeshStandardMaterial({
      color: '#ffe066', emissive: new THREE.Color('#f7b500'), emissiveIntensity: .9, roughness: .2
    });
    const NEON_BLUE = new THREE.MeshStandardMaterial({
      color: '#9cf6ff', emissive: new THREE.Color('#2bd9ff'), emissiveIntensity: .8, roughness: .2
    });
    const WATER_BLUE = new THREE.MeshStandardMaterial({
      color: '#1f98a6', roughness: .14, metalness: .22
    });
    cityNightMats.push(WIN_GLOW, SHELTER_LED, NEON_RED, NEON_GOLD, NEON_BLUE);

    function cityLabel(x, y, z, title, sub, color) {
      const el = document.createElement('div');
      el.className = 'room';
      el.style.setProperty('--c', color);
      el.innerHTML = `${title}${sub ? `<small>${sub}</small>` : ''}`;
      const o = new CSS2DObject(el);
      o.position.set(x, y, z);
      cityRoot.add(o);
      cityLabels.push(o);
      return o;
    }

    function tree(x, z, s = 1.0) {
      CY(cityRoot, .13 * s, .2 * s, 1.85 * s, x, -.55, z, '#6b4a2e', 8);
      for (let i = 0; i < 4; i++) {
        SP(
          cityRoot, (.92 + rnd() * .42) * s,
          x + (rnd() - .5) * .9 * s, -.5 + (2.2 + rnd() * .75) * s, z + (rnd() - .5) * .9 * s,
          pick(['#468e47', '#387a3b', '#5aa04e']), 9
        );
      }
    }

    function palm(x, z, s = 1.0) {
      const g = G(cityRoot, x, -.55, z);
      CY(g, .13 * s, .2 * s, 3.3 * s, 0, 0, 0, '#7a5739', 8);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * PI * 2;
        const fr = G(g, 0, 3.25 * s, 0, a);
        add(fr, boxGeo(.32 * s, .05 * s, 1.75 * s), '#3f8c46', 0, 0, .88 * s).rotation.x = .38;
      }
    }

    function streetLamp(x, z, dirX = 0, dirZ = 0) {
      const lp = G(cityRoot, x, -.55, z);
      CY(lp, .07, .1, 4.5, 0, 0, 0, '#2b3234', 8);
      B(lp, dirX ? 1.1 : .1, .09, dirZ ? 1.1 : .1, dirX * .48, 4.45, dirZ * .48, '#2b3234');
      B(lp, .34, .07, .34, dirX * .96, 4.42, dirZ * .96, lampBulbMat, false);
    }

    /* ---------------------------------------------------------------------- */
    /* 1. EXPANDED CITY ROAD NETWORK, SIDEWALKS & CROSSWALKS                  */
    /*    (Preserves every existing road & tunnel cutout 100%)                */
    /* ---------------------------------------------------------------------- */
    function buildRoadEW(x0, x1, zCenter, width = 9.2, withMedian = false) {
      const len = x1 - x0, cx = (x0 + x1) / 2;
      B(cityRoot, len, .06, width, cx, -.58, zCenter, ASPHALT, false);
      B(cityRoot, len, .1, .75, cx, -.56, zCenter - width / 2 - .25, CURB, false);
      B(cityRoot, len, .1, .75, cx, -.56, zCenter + width / 2 + .25, CURB, false);
      if (withMedian) {
        B(cityRoot, len, .12, .55, cx, -.55, zCenter, '#d8d2c5', false);
        for (let x = x0 + 3; x <= x1 - 3; x += 4.5) {
          B(cityRoot, 1.8, .02, .14, x, -.52, zCenter - 3.1, '#f3efe8', false);
          B(cityRoot, 1.8, .02, .14, x, -.52, zCenter + 3.1, '#f3efe8', false);
        }
      } else {
        for (let x = x0 + 3; x <= x1 - 3; x += 5) {
          B(cityRoot, 2.0, .02, .14, x, -.52, zCenter, '#f3efe8', false);
        }
      }
      for (let x = x0 + 14; x <= x1 - 14; x += 36) {
        streetLamp(x, zCenter - width / 2 - .6, 0, 1);
        streetLamp(x + 18, zCenter + width / 2 + .6, 0, -1);
      }
    }

    function buildRoadNS(z0, z1, xCenter, width = 8.4) {
      const len = z1 - z0, cz = (z0 + z1) / 2;
      B(cityRoot, width, .06, len, xCenter, -.58, cz, ASPHALT, false);
      B(cityRoot, .6, .1, len, xCenter - width / 2 - .2, -.56, cz, CURB, false);
      B(cityRoot, .6, .1, len, xCenter + width / 2 + .2, -.56, cz, CURB, false);
      for (let z = z0 + 3; z <= z1 - 3; z += 5.5) {
        B(cityRoot, .14, .02, 2.2, xCenter, -.52, z, '#f3efe8', false);
      }
      for (let z = z0 + 16; z <= z1 - 16; z += 36) {
        streetLamp(xCenter - width / 2 - .5, z, 1, 0);
        streetLamp(xCenter + width / 2 + .5, z + 18, -1, 0);
      }
    }

    function zebraEW(x, z0, z1) {
      for (let z = z0; z <= z1; z += 1.2) {
        if (Math.abs(z - (z0 + z1) / 2) > .65) B(cityRoot, 2.6, .025, .5, x, -.51, z, '#f7f7f4', false);
      }
    }
    function zebraNS(z, x0, x1) {
      for (let x = x0; x <= x1; x += 1.2) {
        B(cityRoot, .5, .025, 2.6, x, -.51, z, '#f7f7f4', false);
      }
    }

    /* Extend Main Central Boulevard (z = 30) beyond [-200, 200] to [-255, 255] */
    buildRoadEW(-255, -200, 30.0, 13.0, true);
    buildRoadEW(200, 255, 30.0, 13.0, true);
    /* Extend North Ring Road (z = -83) beyond [-220, 220] to [-255, 255] */
    buildRoadEW(-255, -220, -83.0, 9.5, false);
    buildRoadEW(220, 255, -83.0, 9.5, false);

    /* Extend West Avenue (Jalan Puri Raya, x = -97.5) North (-158..-84) & South (26..162) */
    buildRoadNS(-158, -84, -97.5, 8.8);
    buildRoadNS(36.5, 162, -97.5, 8.8);

    /* New East Arterial Avenue (Jalan Raya Emerald Timur, x = 107.0, East of Apartemen Emerald & Mosque Parking) */
    buildRoadNS(-158, 162, 107.0, 8.0);
    /* Outer West Boulevard (x = -182.0), Outer East Boulevard (x = 192.0) */
    buildRoadNS(-158, 162, -182.0, 8.4);
    buildRoadNS(-158, 162, 192.0, 8.4);
    /* Outer South Avenue (Jalan Pendidikan Selatan, z = 92.0) & Outer North Avenue (z = -155.0) */
    buildRoadEW(-240, 245, 92.0, 9.2, false);
    buildRoadEW(-240, 245, -155.0, 9.2, false);

    /* Crosswalks at major new city junctions */
    zebraEW(148.0, 24.4, 35.6);
    zebraEW(-138.0, 24.4, 35.6);
    zebraEW(8.0, 88.2, 95.8);
    zebraNS(-48.0, 103.8, 110.2);
    zebraNS(8.0, 103.8, 110.2);
    zebraNS(-10.0, -101.0, -94.0);
    zebraNS(58.0, -101.0, -94.0);

    /* ---------------------------------------------------------------------- */
    /* 2. 8 FUTURISTIC CURVED-CANOPY BUS STOPS (HALTE TRANS NUSANTARA)        */
    /*    Inspired by sleek curved glass + warm LED strip reference photo      */
    /* ---------------------------------------------------------------------- */
    const busStops = [];
    function buildBusStop(id, name, x, z, ry) {
      const g = G(cityRoot, x, -.52, z, ry);
      /* Raised marble platform */
      B(g, 6.2, .16, 2.5, 0, 0, 0, '#ece8df', false);
      B(g, 6.2, .18, .22, 0, 0, 1.25, '#e0a52e', false); // Safety tactile strip

      /* Sleek curved dark canopy shell with rear glass & glowing warm LED ceiling strip */
      B(g, 5.0, .24, 1.9, 0, 2.65, -.1, DARK_MTL);
      B(g, 4.8, .05, .14, 0, 2.63, .82, SHELTER_LED, false);
      B(g, 4.4, .05, .14, 0, 2.62, .1, SHELTER_LED, false);
      /* Left & Right architectural curved side pillars */
      for (const sx of [-2.4, 2.4]) {
        const leg = add(g, boxGeo(.26, 2.75, 1.75), DARK_MTL, sx, 1.42, -.12);
        leg.rotation.x = .08;
        B(g, .08, 1.8, .08, sx, .6, .75, SHELTER_LED, false);
      }
      /* Glass back windscreen */
      add(g, boxGeo(4.55, 2.25, .05), GLASS, 0, 1.4, -.85, false);
      /* Wooden slat bench */
      B(g, 3.0, .08, .55, -.4, .56, -.28, '#c98e4b');
      B(g, 2.8, .38, .08, -.4, .18, -.28, DARK_MTL);
      /* Digital Bus Timetable Totem */
      B(g, .95, 2.1, .16, 1.65, .16, -.6, DARK_MTL);
      plane(g, .82, 1.4, basic(signTex(`HALTE\n${name.toUpperCase()}`, '#10252b', '#7fe7ff', 256, 360)), 1.65, 1.35, -.50);

      cityLabel(x, 3.2, z, `Halte ${name}`, 'Bus Trans Nusantara', '#1b5f78');
      busStops.push({ id, name, x, z, ry });
      return g;
    }

    buildBusStop('emerald',  'Apartemen Emerald',  101.2, -48.0, HP);
    buildBusStop('mall',     'Grand Mall Utara',    18.0, -76.8, PI);
    buildBusStop('ncm',      'Kantor NCM & Masjid', 38.0,  22.2, 0);
    buildBusStop('taman',    'Taman & Harmoni',    -46.0,  37.8, PI);
    buildBusStop('ut',       'Universitas Terbuka',112.4,   8.0, -HP);
    buildBusStop('sd',       'Sekolah SD 1-3',    -102.6, -10.0, HP);
    buildBusStop('pesantren','Pesantren SMP-SMA',   24.0,  97.4, PI);
    buildBusStop('terminal', 'Terminal Terpadu',   138.0, -87.2, 0);

    /* ---------------------------------------------------------------------- */
    /* 3. LARGE MODERN BUS TERMINAL ("TERMINAL TERPADU NUSANTARA")            */
    /*    x in [114, 248], z in [-150, -88] (inspired by curved silver terminal)*/
    /* ---------------------------------------------------------------------- */
    const termRoot = G(cityRoot, 0, 0, 0);
    /* Terminal Asphalt Apron & Landscaped Border */
    B(termRoot, 134.0, .06, 62.0, 181.0, -.57, -119.0, '#44494c', false);
    B(termRoot, 134.0, .08, 1.0, 181.0, -.54, -88.2, CURB, false);
    /* Entrance Roundabout Garden with Fountain (x = 130, z = -104) */
    CY(termRoot, 6.2, 6.5, .28, 130.0, -.54, -104.0, CURB, 28);
    CY(termRoot, 5.2, 5.2, .34, 130.0, -.54, -104.0, '#4e914a', 28);
    CY(termRoot, 2.4, 2.6, .48, 130.0, -.25, -104.0, WATER_BLUE, 20);
    SP(termRoot, .55, 130.0, .55, -104.0, '#b8f4ff', 10);

    /* Main Barrel-Vaulted Terminal Concourse Hall (center x = 185, z = -138, 86m x 22m) */
    const termHall = G(termRoot, 185.0, -.52, -138.0);
    B(termHall, 86.0, .32, 22.0, 0, 0, 0, SIDEWALK);
    floorPatch(termHall, -42, -10, 42, 10, 'tile', '#f4efe6', 2.5);
    /* Glass facade walls */
    add(termHall, boxGeo(84.0, 4.6, .08), GLASS, 0, 2.6, 10.6, false);
    add(termHall, boxGeo(84.0, 4.6, .08), GLASS, 0, 2.6, -10.6, false);
    /* Ticket Counters (Loket Tiket AKAP & Transkota) along North Back Wall */
    B(termHall, 34.0, 1.15, 1.4, -16.0, .32, -8.2, '#0f5c5a');
    B(termHall, 34.4, .08, 1.6, -16.0, 1.47, -8.2, GOLD_TRIM);
    B(termHall, 34.0, 2.8, .3, -16.0, .32, -9.8, WHITE_WALL);
    plane(termHall, 14.0, .95, basic(signTex('LOKET TIKET & INFORMASI', '#142224', '#f7cf72', 768, 96)), -16.0, 3.2, -9.6);
    /* Digital Departure Board */
    B(termHall, 6.2, 2.1, .28, 10.0, 2.8, -8.5, DARK_MTL);
    plane(termHall, 5.8, 1.7, basic(signTex('KEBERANGKATAN BUS\nJAKARTA · BANDUNG · SURABAYA', '#0f1b24', '#7fe7ff', 640, 192)), 10.0, 3.85, -8.35);
    /* Terminal Convenience Store (Alfamart-style Minimarket) & Toilets on East Wing */
    B(termHall, 14.0, 3.4, 8.0, 29.0, .32, -6.0, WHITE_WALL);
    plane(termHall, 6.2, .8, basic(signTex('TERMINAL MART 24J', '#c4312b', '#ffd166', 512, 96)), 29.0, 3.3, -1.9);
    B(termHall, 8.0, 3.2, 6.0, 16.0, .32, -7.2, '#e8e2d5');
    plane(termHall, 3.0, .55, basic(signTex('TOILET & MUSHOLA', '#2f3a37', '#ffffff', 384, 80)), 16.0, 2.8, -4.1);
    /* Passenger Waiting Hall Benches */
    for (let bx = -32; bx <= 18; bx += 7.5) {
      for (const bz of [1.5, 5.5]) {
        RB(termHall, 4.4, .52, .9, .08, bx, .32, bz, '#1f5c8a');
      }
    }
    /* Curved Metallic Barrel-Vaulted Roof Canopy (inspired by ref photo 1!) */
    for (let i = -4; i <= 4; i++) {
      const rx = i * 9.5;
      const arch = add(termHall, new THREE.CylinderGeometry(13.2, 13.2, 9.2, 18, 1, true, -HP * .72, PI * .72), SILVER_MTL, rx, -1.6, 0);
      arch.rotation.z = HP;
      B(termHall, .28, 5.4, .28, rx, .32, 10.6, SILVER_MTL);
      B(termHall, .28, 5.4, .28, rx, .32, -10.6, SILVER_MTL);
      B(termHall, 8.8, .08, .22, rx, 7.6, 0, SHELTER_LED, false);
    }
    /* Curved Entrance Canopy Wing + Big Sign */
    B(termHall, 28.0, .35, 9.0, -24.0, 5.2, 14.5, SILVER_MTL);
    plane(termHall, 18.0, 1.5, basic(signTex('TERMINAL TERPADU NUSANTARA', '#13242b', '#f7cf72', 896, 128)), -24.0, 6.2, 19.1);

    /* 3 Curved Glass-Roofed Bus Boarding Island Platforms (Peron A, B, C) */
    for (const [pi, pz, pname] of [[0, -121.0, 'PERON A · ANTAR KOTA'], [1, -110.5, 'PERON B · TRANS KOTA'], [2, -100.0, 'PERON C · BANDARA']]) {
      const plat = G(termRoot, 186.0, -.52, pz);
      B(plat, 56.0, .24, 3.8, 0, 0, 0, '#dcd5c7');
      B(plat, 56.0, .26, .2, 0, 0, 1.85, '#e0a52e', false);
      B(plat, 56.0, .26, .2, 0, 0, -1.85, '#e0a52e', false);
      for (let px = -24; px <= 24; px += 8) CY(plat, .1, .12, 3.3, px, .24, 0, DARK_MTL, 8);
      add(plat, boxGeo(54.0, .14, 4.4), GLASS, 0, 3.55, 0, false);
      B(plat, 54.4, .12, .24, 0, 3.62, 2.2, SILVER_MTL);
      B(plat, 54.4, .12, .24, 0, 3.62, -2.2, SILVER_MTL);
      B(plat, 50.0, .06, .16, 0, 3.45, 0, SHELTER_LED, false);
      plane(plat, 6.4, .65, basic(signTex(pname, '#0f5c5a', '#ffffff', 512, 80)), -26.0, 2.9, 2.3, 0);
      /* Docked waiting buses at alternate bays */
      for (const bx of [-14, 14]) {
        if ((pi + (bx > 0 ? 1 : 0)) % 2 === 0) {
          const b = core.makeCar('bus', pick(['#1b4f8a', '#c4532d', '#0f5c5a', '#e0a52e']));
          b.position.set(bx, 0, 3.4);
          plat.add(b);
        }
      }
    }

    /* Terminal Public Parking Lot (x: 222..246, z: -146..-92) */
    B(termRoot, 24.0, .04, 54.0, 234.0, -.55, -119.0, '#363b3e', false);
    for (let i = 0; i < 8; i++) {
      const pz = -140 + i * 5.2;
      B(termRoot, 4.8, .02, .12, 241.0, -.51, pz, '#f3efe8', false);
      const pc = core.makeCar(i % 3 === 0 ? 'taxi' : pick(['sedan', 'mpv', 'suv']), i % 3 === 0 ? '#2d5fb8' : pick(['#f0ede6', '#2b4c7e', '#b53a2a', '#262d30']));
      pc.position.set(240.8, -.52, pz + 2.4); pc.rotation.y = PI;
      termRoot.add(pc);
    }
    palm(118, -94, 1.05); palm(144, -94, 1.05); palm(222, -94, 1.05);
    cityLabel(185, 8.8, -138, 'Terminal Terpadu Nusantara', '3 Peron Bus · Loket · Minimarket', '#134e6f');

    /* ---------------------------------------------------------------------- */
    /* 4. KFC & MCDONALD'S COMMERCIAL PLAZA (Across from Apartemen Emerald)   */
    /*    x in [114, 184], z in [-76, -24]                                    */
    /* ---------------------------------------------------------------------- */
    const fastFoodRoot = G(cityRoot, 0, 0, 0);
    /* Commercial Plaza Pavement & Landscape Strip */
    B(fastFoodRoot, 70.0, .06, 52.0, 149.0, -.57, -50.0, '#44494d', false);
    B(fastFoodRoot, 68.0, .08, 1.2, 149.0, -.54, -50.0, SIDEWALK, false); // Divider walkway between KFC & McD

    /* --- 4A. KFC RESTAURANT (North Half: center x = 146, z = -64) --- */
    const kfc = G(fastFoodRoot, 146.0, -.52, -64.0);
    B(kfc, 32.0, .14, 18.0, 0, 0, 0, SIDEWALK);
    /* Main Red & White KFC Box + Iconic Red Lattice Tower */
    B(kfc, 22.0, 4.6, 12.0, 2.0, .14, 0, WHITE_WALL);
    B(kfc, 22.4, 1.1, 12.4, 2.0, 3.8, 0, '#c8102e'); // Signature KFC red parapet
    B(kfc, 22.6, .18, 12.6, 2.0, 4.9, 0, DARK_MTL);
    /* Red Architectural Lattice Fin Tower on West Corner facing Emerald Road */
    B(kfc, 4.6, 7.2, 4.8, -8.5, .14, 4.2, '#c8102e');
    for (let ry = 1.0; ry <= 6.2; ry += 1.2) B(kfc, 4.8, .12, 5.0, -8.5, ry, 4.2, WHITE_WALL);
    /* Glass Dining Facade & Visible Interior Counter/Kitchen/Booths */
    add(kfc, boxGeo(16.0, 3.3, .08), GLASS, 3.0, 1.9, 6.02, false);
    add(kfc, boxGeo(.08, 3.3, 9.6), GLASS, -9.02, 1.9, -1.0, false);
    B(kfc, 10.5, 1.05, 1.2, 4.0, .14, -2.5, '#c8102e'); // Ordering Counter
    B(kfc, 9.0, 1.2, .12, 4.0, 2.4, -3.5, NEON_GOLD, false); // Illuminated Menu Board
    B(kfc, 12.0, 2.6, 3.2, 4.0, .14, -4.4, '#cfd5d8'); // Kitchen Stainless Area
    for (const [dx, dz] of [[-4, 2.8], [1, 2.8], [6, 2.8], [-4, .2], [1, .2]]) {
      B(kfc, 1.5, .74, .9, dx, .14, dz, '#f3efe8');
      B(kfc, 1.5, .8, .35, dx, .14, dz - .7, '#c8102e');
      B(kfc, 1.5, .8, .35, dx, .14, dz + .7, '#c8102e');
    }
    /* Signage ("KFC DRIVE-THRU") */
    plane(kfc, 3.8, 2.4, basic(signTex('KFC', '#c8102e', '#ffffff', 256, 160)), -8.5, 5.8, 6.65);
    plane(kfc, 3.8, 2.4, basic(signTex('KFC', '#c8102e', '#ffffff', 256, 160)), -10.85, 5.8, 4.2, -HP);
    plane(kfc, 7.6, 1.15, basic(signTex('KFC · FINGER LICKIN GOOD', '#c8102e', '#ffffff', 640, 110)), 2.5, 4.38, 6.24);
    /* Outdoor Patio Tables with Red Umbrellas */
    for (const px of [-14.0, -14.0]) {
      for (const pz of [-2.0, 3.0]) {
        CY(kfc, .6, .6, .06, px, .74, pz, '#ffffff', 12);
        CY(kfc, .05, .05, 2.2, px, .14, pz, DARK_MTL, 6);
        CY(kfc, .06, 1.35, .42, px, 2.15, pz, '#c8102e', 10);
      }
    }
    /* Drive-Thru Menu Speaker + Pickup Window Lane */
    B(kfc, .55, 1.85, .35, 14.5, .14, -5.2, '#c8102e');
    B(kfc, .45, .85, .06, 14.5, 1.35, -5.0, NEON_GOLD, false);
    /* KFC Customer Parking + Delivery Scooters */
    for (let i = 0; i < 4; i++) {
      B(kfc, .12, .02, 4.4, -14 + i * 3.4, .02, 10.5, '#f3efe8', false);
      if (i < 3) {
        const kc = core.makeCar(pick(['sedan', 'mpv']), pick(['#f2efe8', '#243447', '#c8102e']));
        kc.position.set(-12.3 + i * 3.4, .03, 10.5); kc.rotation.y = HP; kfc.add(kc);
      }
      const ksc = core.makeScooter('#c8102e', false);
      ksc.position.set(14.0 + i * 1.3, .03, 4.5); ksc.rotation.y = -HP; kfc.add(ksc);
    }
    cityLabel(146, 8.2, -64, 'KFC Drive-Thru', 'Restoran, Drive-Thru & Delivery', '#c8102e');

    /* --- 4B. MCDONALD'S RESTAURANT (South Half: center x = 146, z = -37) --- */
    const mcd = G(fastFoodRoot, 146.0, -.52, -37.0);
    B(mcd, 32.0, .14, 18.0, 0, 0, 0, SIDEWALK);
    /* Charcoal Stone & Warm Wood McCafe Architecture + Red/Yellow Fascia */
    B(mcd, 22.0, 4.6, 12.0, 2.0, .14, 0, VOLCANIC_STONE);
    B(mcd, 14.0, 3.8, 12.2, 5.5, .14, 0, '#7c5233'); // Warm wood cladding wing
    B(mcd, 22.4, .9, 12.4, 2.0, 4.6, 0, '#23282c');
    B(mcd, 22.6, .18, 12.6, 2.0, 5.5, 0, NEON_GOLD, false);
    B(mcd, 3.6, 4.8, 1.2, -7.2, .14, 5.6, '#c8102e'); // Signature red blade wall
    /* Glass Dining Front + Ordering Counter & Kitchen */
    add(mcd, boxGeo(16.0, 3.4, .08), GLASS, 3.0, 1.9, 6.02, false);
    add(mcd, boxGeo(.08, 3.4, 9.6), GLASS, -9.02, 1.9, -1.0, false);
    B(mcd, 10.5, 1.05, 1.2, 4.0, .14, -2.4, '#23282c');
    B(mcd, 9.0, 1.2, .12, 4.0, 2.5, -3.4, NEON_GOLD, false);
    B(mcd, 12.0, 2.6, 3.2, 4.0, .14, -4.4, '#cfd5d8');
    for (const [dx, dz] of [[-4, 2.8], [1, 2.8], [6, 2.8], [-4, .2], [1, .2]]) {
      B(mcd, 1.5, .74, .9, dx, .14, dz, '#e8d7bc');
      B(mcd, 1.5, .8, .35, dx, .14, dz - .7, '#e0a52e');
    }
    /* Signage ("M McDonald's") + Tall Highway Golden Arches Pylon (at corner facing Emerald Road) */
    plane(mcd, 8.2, 1.15, basic(signTex("M  McDonald's · McCafe", '#23282c', '#ffc72c', 640, 110)), 2.5, 5.05, 6.24);
    plane(mcd, 2.8, 2.4, basic(signTex('M', '#c8102e', '#ffc72c', 256, 256)), -7.2, 3.2, 6.26);
    const pylon = G(fastFoodRoot, 115.5, -.52, -31.5);
    CY(pylon, .26, .34, 11.5, 0, 0, 0, DARK_MTL, 12);
    B(pylon, 3.6, 2.8, .48, 0, 10.2, 0, '#c8102e');
    plane(pylon, 3.3, 2.5, basic(signTex("M\nDRIVE THRU", '#c8102e', '#ffc72c', 320, 256)), 0, 11.6, .26);
    plane(pylon, 3.3, 2.5, basic(signTex("M\nDRIVE THRU", '#c8102e', '#ffc72c', 320, 256)), 0, 11.6, -.26, PI);
    /* Family-Friendly PlayPlace Pavilion beside McDonald's */
    const play = G(mcd, -13.5, .14, 1.0);
    B(play, 6.4, .08, 6.4, 0, 0, 0, '#48a868');
    add(play, boxGeo(5.6, 3.0, 5.6), GLASS, 0, 1.5, 0, false);
    B(play, 6.0, .28, 6.0, 0, 3.0, 0, '#ffc72c');
    CY(play, .55, .55, 2.1, -1.0, 0, 0, '#e62424', 12);
    B(play, 2.2, 1.2, .75, .8, 0, .5, '#2b6cb0');
    /* Drive-Thru Post + Customer Parking + Delivery Scooters */
    B(mcd, .55, 1.85, .35, 14.5, .14, 4.8, '#23282c');
    B(mcd, .45, .85, .06, 14.5, 1.35, 5.0, NEON_GOLD, false);
    for (let i = 0; i < 4; i++) {
      B(mcd, .12, .02, 4.4, -14 + i * 3.4, .02, -10.5, '#f3efe8', false);
      if (i < 3) {
        const mc = core.makeCar(pick(['suv', 'sedan', 'mpv']), pick(['#f0ede6', '#1f262b', '#e0a52e']));
        mc.position.set(-12.3 + i * 3.4, .03, -10.5); mc.rotation.y = -HP; mcd.add(mc);
      }
      const msc = core.makeScooter('#ffc72c', false);
      msc.position.set(14.0 + i * 1.3, .03, -4.5); msc.rotation.y = HP; mcd.add(msc);
    }
    cityLabel(146, 8.2, -37, "McDonald's & PlayPlace", 'McCafe, Drive-Thru & Area Anak', '#b57b00');

    /* ---------------------------------------------------------------------- */
    /* 5. LUXURY UNIVERSITAS TERBUKA (UT) CAMPUS & UTCC CONVENTION CENTER     */
    /*    North Block (Main 5-Story Building): x in [113, 186], z in [-21, 22] */
    /*    South Block (Sports Field, Student Garden & Parking): z in [38, 86] */
    /* ---------------------------------------------------------------------- */
    const utRoot = G(cityRoot, 0, 0, 0);
    /* Campus North Plaza */
    B(utRoot, 72.0, .08, 43.0, 149.5, -.56, 0.5, SIDEWALK, false);
    floorPatch(utRoot, 118, -19, 182, 20, 'paving', '#ded8cb', 5);

    /* Main 5-Story Academic & UTCC Building (center x = 154, z = -1, width 46m, depth 26m, height 18m)
     * Styled after reference image 3: Dark volcanic stone base + vertical recessed glass bays + white upper facade! */
    const utMain = G(utRoot, 154.0, -.48, -1.0);
    B(utMain, 46.0, 8.8, 26.0, 0, 0, 0, VOLCANIC_STONE); // Lower 2 double-height levels (Lobby, UTCC Auditorium, Library)
    B(utMain, 46.6, 8.8, 26.6, 0, 8.8, 0, WHITE_WALL);     // Upper 3 levels (Computer Labs, Classrooms, Faculty & Admin)
    B(utMain, 47.2, .45, 27.2, 0, 17.6, 0, '#0f3c68');    // UT Royal Blue Roof Crown
    B(utMain, 47.4, .14, 27.4, 0, 18.05, 0, GOLD_TRIM);
    /* Grand Glass Corner Curtain-Wall Wing + Vertical Glass Window Slits on Dark Stone */
    add(utMain, boxGeo(10.0, 17.2, 10.0), GLASS, -19.0, 8.6, 9.2, false);
    for (let wx = -12; wx <= 16; wx += 3.5) {
      B(utMain, 1.35, 6.8, .16, wx, 1.2, 13.05, WIN_GLOW, false);
      B(utMain, 1.35, 6.8, .16, wx, 1.2, -13.05, WIN_GLOW, false);
      B(utMain, 2.1, 6.4, .16, wx, 10.0, 13.35, WIN_GLOW, false);
    }
    /* Grand Cantilevered UTCC Drop-off Canopy + Facade Sign facing Jalan Raya Emerald Timur */
    B(utMain, 6.2, .38, 12.0, -25.8, 4.8, 3.0, '#2c363e');
    B(utMain, 5.4, .06, 10.5, -25.8, 4.74, 3.0, SHELTER_LED, false);
    add(utMain, boxGeo(.12, 4.4, 7.6), GLASS, -23.02, 2.2, 3.0, false);
    plane(utMain, 14.0, 2.2, basic(signTex('UNIVERSITAS TERBUKA\nCONVENTION CENTER (UTCC)', '#2a3036', '#ffffff', 768, 160)), -23.1, 6.5, -4.5, -HP);
    plane(utMain, 20.0, 2.2, basic(signTex('UNIVERSITAS TERBUKA · KAMPUS UTAMA', '#0f3c68', '#ffd166', 896, 128)), 2.0, 15.8, 13.42);
    /* Rooftop Solar Panels & Garden Terrace atop UT Building */
    for (let sx = -14; sx <= 14; sx += 7) {
      B(utMain, 4.8, .15, 6.0, sx, 18.2, -5.0, '#1e3759');
    }
    B(utMain, 38.0, .14, 7.5, 0, 18.18, 6.0, '#4f964e');

    /* Student Outdoor Cafe Pavilion & Pergola beside UT Main Building (x = 152, z = 17) */
    B(utRoot, 22.0, .2, 7.5, 152.0, -.48, 17.5, '#c99a6b');
    B(utRoot, 6.4, 3.1, 4.4, 166.0, -.48, 17.5, '#0f3c68');
    plane(utRoot, 5.4, .65, basic(signTex('KANTIN MAHASISWA UT', '#0f3c68', '#ffd166', 512, 96)), 166.0, 2.5, 19.75);
    for (const cx of [144, 150, 156]) {
      CY(utRoot, .65, .65, .06, cx, .45, 17.5, WHITE_WALL, 12);
      CY(utRoot, .05, .05, 2.2, cx, -.3, 17.5, DARK_MTL, 6);
      CY(utRoot, .06, 1.35, .42, cx, 1.85, 17.5, '#0f5c5a', 10);
    }
    /* UT Security Post at West Gate (x = 114.5, z = -10) */
    B(utRoot, 2.6, 2.6, 2.6, 115.0, -.48, -10.5, WHITE_WALL);
    B(utRoot, 3.0, .24, 3.0, 115.0, 2.12, -10.5, '#0f3c68');

    /* UT South Block across Central Boulevard (z in [38, 86]): Sports Complex, Student Gardens & Parking! */
    B(utRoot, 72.0, .06, 48.0, 149.5, -.56, 62.0, '#62a354', false);
    /* Campus Multi-Sport Court (Basketball & Futsal Court at x = 158, z = 62) */
    B(utRoot, 28.0, .08, 18.0, 158.0, -.50, 62.0, '#22598a', false);
    B(utRoot, 25.0, .09, 15.0, 158.0, -.49, 62.0, '#c4532d', false);
    B(utRoot, .14, .1, 15.0, 158.0, -.48, 62.0, WHITE_WALL, false);
    for (const bx of [144.8, 171.2]) {
      B(utRoot, .14, 3.1, .14, bx, -.48, 62.0, WHITE_WALL);
      B(utRoot, .08, .9, 1.4, bx + (bx < 158 ? .4 : -.4), 2.45, 62.0, WHITE_WALL);
    }
    /* UT Campus Parking (x = 122, z = 60) */
    B(utRoot, 18.0, .05, 36.0, 122.0, -.54, 60.0, '#3a4044', false);
    for (let i = 0; i < 6; i++) {
      const pz = 46 + i * 4.5;
      B(utRoot, 4.6, .02, .12, 125.0, -.50, pz, '#f3efe8', false);
      const uc = core.makeCar(pick(['sedan', 'mpv', 'suv']), pick(['#f0ede6', '#1e3759', '#2b4c7e', '#b53a2a']));
      uc.position.set(124.8, -.51, pz + 2.1); uc.rotation.y = PI; utRoot.add(uc);
    }
    /* Pedestrian Overpass Bridge connecting UT North Building to UT South Sports Complex over Boulevard (z = 22..38, x = 152) */
    B(utRoot, 3.6, .28, 17.5, 152.0, 4.85, 30.0, '#22384d');
    add(utRoot, boxGeo(.06, 1.0, 17.5), GLASS, 150.25, 5.5, 30.0, false);
    add(utRoot, boxGeo(.06, 1.0, 17.5), GLASS, 153.75, 5.5, 30.0, false);
    B(utRoot, 3.8, .12, 17.8, 152.0, 7.6, 30.0, '#0f3c68');
    CY(utRoot, .3, .35, 5.4, 152.0, -.52, 22.0, '#e8e2d5', 10);
    CY(utRoot, .3, .35, 5.4, 152.0, -.52, 38.0, '#e8e2d5', 10);

    palm(118, 14, 1.1); palm(180, 14, 1.1); tree(140, 46, 1.1); tree(178, 46, 1.1); tree(178, 78, 1.1);
    cityLabel(154, 19.6, -1, 'Universitas Terbuka (UTCC)', '5 Lantai · Perpustakaan · Auditorium · Lab', '#0f3c68');
    cityLabel(158, 4.2, 62, 'Lapangan & Taman UT', 'Olahraga & Parkir Mahasiswa', '#1f663c');

    /* ---------------------------------------------------------------------- */
    /* 6. SD NUSANTARA 1, SD NUSANTARA 2 & SD NUSANTARA 3                     */
    /*    West of Jalan Puri Raya (x in [-176, -104]), inspired by ref photo 5*/
    /* ---------------------------------------------------------------------- */
    function buildElementarySchool(num, cx, cz, yardColor) {
      const sc = G(cityRoot, cx, -.52, cz);
      /* Green garden perimeter + central paving-block school courtyard */
      B(sc, 70.0, .05, 42.0, 0, 0, 0, '#6aa657', false);
      B(sc, 52.0, .07, 28.0, 0, .01, 2.0, '#d2cabd', false);
      /* Low green/orange perimeter fence + Front School Gate facing Jalan Puri Raya (+x = +34) */
      B(sc, .35, 1.2, 14.0, 34.0, .05, -13.0, '#2e9e44');
      B(sc, .35, 1.2, 14.0, 34.0, .05, 13.0, '#2e9e44');
      B(sc, .9, 3.8, .9, 34.0, .05, -4.2, '#f2b705');
      B(sc, .9, 3.8, .9, 34.0, .05, 4.2, '#f2b705');
      B(sc, 1.0, 1.1, 9.8, 34.0, 3.7, 0, '#1f7a38');
      plane(sc, 9.2, .95, basic(signTex(`SD NUSANTARA ${num}`, '#1f7a38', '#ffe14d', 640, 96)), 34.55, 4.25, 0, HP);
      /* Security Guard Booth + Parent Drop-Off Zone */
      B(sc, 2.4, 2.4, 2.4, 31.8, .05, -6.5, WHITE_WALL);
      B(sc, 2.7, .25, 2.7, 31.8, 2.45, -6.5, '#c4452b');
      B(sc, 4.2, .02, 12.0, 31.0, .04, 0, '#9aa1a4', false); // Drop-off bay

      /* 3-Story Indonesian Green & Yellow L-Shaped School Building (Classrooms, Teacher Room, Principal, Library, UKS, Toilets) */
      const BLD = G(sc, -10.0, .06, -9.0);
      B(BLD, 40.0, 9.4, 10.5, 0, 0, 0, '#e56c47');      // Warm coral/terracotta plaster walls
      B(BLD, 12.0, 9.4, 24.0, -14.0, 0, 11.0, '#e56c47'); // West L-wing
      /* Signature vibrant green & yellow open corridor balconies on each floor (ref photo 5!) */
      for (const fy of [.1, 3.2, 6.3]) {
        B(BLD, 40.4, .28, 2.4, 0, fy, 6.2, '#f5c400');
        B(BLD, 40.4, .92, .16, 0, fy + .28, 7.35, '#1ea844');
        B(BLD, 2.4, .28, 22.0, -7.2, fy, 12.0, '#f5c400');
        B(BLD, .16, .92, 22.0, -6.05, fy + .28, 12.0, '#1ea844');
      }
      /* Classic Terracotta Clay Tile Hip Roofs */
      const sdHipGeo = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4);
      sdHipGeo.rotateY(PI / 4);
      const rMain = new THREE.Mesh(sdHipGeo, M('#b84528', { r: .68 }));
      rMain.scale.set(41.8, 3.8, 12.2); rMain.position.set(0, 11.3, 0); BLD.add(rMain);
      const rWing = new THREE.Mesh(sdHipGeo, M('#b84528', { r: .68 }));
      rWing.scale.set(13.8, 3.6, 25.5); rWing.position.set(-14.0, 11.2, 11.0); BLD.add(rWing);
      plane(BLD, 11.0, 1.0, basic(signTex(`SD NUSANTARA ${num}`, '#1f7a38', '#ffffff', 640, 96)), 4.0, 6.0, 7.46);

      /* Central Flagpole with Red-White Indonesian Flag */
      CY(sc, .07, .1, 8.8, 6.0, .06, 2.0, '#e8ecee', 10);
      B(sc, .12, .75, 2.2, 6.0, 7.9, 3.1, '#e62424');
      B(sc, .12, .75, 2.2, 6.0, 7.15, 3.1, '#ffffff');
      /* Sports Field (Mini Soccer & Basketball) */
      B(sc, 16.5, .04, 11.0, 14.0, .06, 6.5, yardColor, false);
      B(sc, 14.0, .05, 9.0, 14.0, .07, 6.5, '#c4532d', false);
      B(sc, .12, .06, 9.0, 14.0, .08, 6.5, WHITE_WALL, false);
      /* Colorful Playground + School Canteen Pavilion */
      B(sc, 7.5, 2.8, 4.5, 16.0, .06, -13.5, '#f2b705'); // School Canteen
      plane(sc, 4.4, .55, basic(signTex(`KANTIN SD ${num}`, '#0f5c5a', '#ffffff', 384, 72)), 16.0, 2.2, -11.2);
      const pg = G(sc, -3.5, .06, 12.0);
      B(pg, 7.5, .04, 5.5, 0, 0, 0, '#5aa34e', false);
      B(pg, 1.4, 2.1, 1.4, -1.6, 0, 0, '#e62424'); // Play tower
      B(pg, 2.4, .22, .85, -.2, 1.0, 0, '#2b6cb0').rotation.z = -.45; // Slide
      B(pg, .12, 2.4, 2.8, 2.2, 0, 0, '#f2b705'); // Swing frame

      tree(cx - 28, cz + 16, .95);
      tree(cx + 26, cz - 17, .95);
      cityLabel(cx, 12.5, cz, `SD Nusantara ${num}`, '3 Lantai · Lapangan · Kantin & Taman Bermain', '#1f7a38');
    }

    buildElementarySchool(1, -139.0,   1.0, '#1f7a4c');
    buildElementarySchool(2, -139.0, -52.0, '#2c5e8a');
    buildElementarySchool(3, -139.0,  62.0, '#2f7f5f');

    /* ---------------------------------------------------------------------- */
    /* 7. SMP & SMA NUSANTARA ISLAMIC BOARDING SCHOOL COMPLEX                 */
    /*    South of Outer South Avenue: x in [-88, +98], z in [99, 168]        */
    /*    Inspired by reference photo 6: Kaaba-style mosque + twin minarets!  */
    /* ---------------------------------------------------------------------- */
    const pesRoot = G(cityRoot, 0, 0, 0);
    /* Campus Ground & Entrance Plaza */
    B(pesRoot, 186.0, .06, 70.0, 5.0, -.57, 134.0, '#629e54', false);
    B(pesRoot, 164.0, .08, 52.0, 5.0, -.55, 132.0, '#ded6c8', false);
    /* Main Entrance Gate & Security Checkpoint facing Outer South Avenue (z = 99) */
    const pGate = G(pesRoot, 8.0, -.52, 99.0);
    B(pGate, 1.4, 5.2, 1.4, -6.5, 0, 0, WHITE_WALL);
    B(pGate, 1.4, 5.2, 1.4, 6.5, 0, 0, WHITE_WALL);
    B(pGate, 15.6, 1.6, 1.8, 0, 4.8, 0, '#0f5c5a');
    B(pGate, 15.8, .16, 1.9, 0, 6.4, 0, GOLD_TRIM);
    plane(pGate, 14.0, 1.15, basic(signTex('PESANTREN SMP & SMA NUSANTARA', '#0f5c5a', '#ffd166', 896, 110)), 0, 5.6, -.92, PI);
    B(pesRoot, 3.2, 2.8, 3.2, 18.0, -.52, 102.0, WHITE_WALL); // Security post

    /* Kaaba-Inspired Cubic Sanctuary Mosque + Circular White Colonnade + Twin Lattice Minarets (center x = 28, z = 122) */
    const pMosque = G(pesRoot, 28.0, -.50, 122.0);
    CY(pMosque, 14.5, 15.0, .36, 0, 0, 0, WHITE_WALL, 32);
    /* Circular White Arched Colonnade Ring (inspired by ref photo 6) */
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * PI * 2;
      if (Math.abs(Math.sin(a) + 1) < .15) continue; // North entrance opening
      B(pMosque, .55, 5.8, .55, Math.cos(a) * 13.6, .36, Math.sin(a) * 13.6, WHITE_WALL);
    }
    const ringRoof = add(pMosque, new THREE.RingGeometry(10.8, 14.4, 32), WHITE_WALL, 0, 6.18, 0, false);
    ringRoof.rotation.x = -HP;
    /* Iconic Black & Gold Kiswah-Style Cubic Sanctuary at the Center */
    B(pMosque, 14.2, 9.2, 14.2, 0, .36, 0, '#14171a');
    B(pMosque, 14.35, 1.15, 14.35, 0, 6.6, 0, GOLD_TRIM); // Golden Kiswah calligraphy band
    B(pMosque, 14.3, .22, 14.3, 0, 9.56, 0, GOLD_TRIM);
    /* Entrance Glazed Canopy facing North Plaza */
    add(pMosque, boxGeo(8.2, .18, 5.2), GLASS, 0, 5.1, -15.5, false);
    CY(pMosque, .16, .2, 5.0, -3.5, .36, -17.5, SILVER_MTL, 10);
    CY(pMosque, .16, .2, 5.0, 3.5, .36, -17.5, SILVER_MTL, 10);
    /* Twin Tall Modern Geometric Minarets with Golden Spire Tips */
    for (const mx of [-14.8, 14.8]) {
      const m = G(pMosque, mx, .36, -10.5);
      B(m, 3.2, 20.0, 3.2, 0, 0, 0, WHITE_WALL);
      for (let my = 3; my <= 18; my += 3) B(m, 3.4, .45, 3.4, 0, my, 0, '#0f5c5a');
      const spire = new THREE.Mesh(new THREE.ConeGeometry(1.4, 6.5, 4), GOLD_TRIM);
      spire.rotation.y = PI / 4; spire.position.set(0, 23.2, 0); m.add(spire);
    }

    /* Helper for 4-Story SMP & SMA Academic Wings + Dormitories */
    function buildPesantrenWing(cx, cz, w, h, d, titleText, roofCol, signCol) {
      const wg = G(pesRoot, cx, -.50, cz);
      B(wg, w, h, d, 0, 0, 0, '#e8e3d9');
      /* Vertical classical-modern pilasters + illuminated classrooms windows */
      const cols = Math.max(4, Math.round(w / 5.5));
      for (let i = 0; i <= cols; i++) {
        const px = -w / 2 + (i * w) / cols;
        B(wg, .65, h + .4, d + .45, px, 0, 0, '#dcd5c7');
      }
      for (let fy = 1.1; fy < h - 1.5; fy += 3.2) {
        B(wg, w - 1.8, 1.5, d + .16, 0, fy, 0, WIN_GLOW, false);
      }
      B(wg, w + 1.2, 1.2, d + 1.2, 0, h, 0, roofCol);
      plane(wg, Math.min(w - 2, 18), 1.4, basic(signTex(titleText, signCol, '#ffffff', 768, 110)), 0, h + .6, -d / 2 - .64, PI);
      return wg;
    }

    /* SMP Nusantara Islamic Boarding School (West-Center, 4 stories) */
    buildPesantrenWing(-44.0, 134.0, 38.0, 12.8, 18.0, 'SMP NUSANTARA ISLAMIC BOARDING SCHOOL', '#1f5c4b', '#174f3f');
    /* SMA Nusantara Islamic Boarding School (Center-South, 4 stories) */
    buildPesantrenWing(-8.0, 148.0, 34.0, 13.6, 17.0, 'SMA NUSANTARA ISLAMIC BOARDING SCHOOL', '#163f5c', '#0f3654');
    /* Boys' Dormitory (Asrama Putra, Far West, 3 stories) */
    buildPesantrenWing(-76.0, 146.0, 18.0, 10.2, 24.0, 'ASRAMA PUTRA PESANTREN', '#3d4f49', '#2b3a35');
    /* Girls' Dormitory (Asrama Putri, East, 3 stories) */
    buildPesantrenWing(70.0, 146.0, 22.0, 10.2, 24.0, 'ASRAMA PUTRI PESANTREN', '#5c3b52', '#4c2c44');
    /* Pesantren Cafeteria & Dining Hall (East-North) */
    buildPesantrenWing(70.0, 116.0, 22.0, 4.6, 14.0, 'KANTIN & RUANG MAKAN SANTRI', '#8c5327', '#6e3d18');

    /* Pesantren Sports Court + Visitor Parking */
    B(pesRoot, 26.0, .06, 16.0, -44.0, -.50, 112.0, '#1e587a', false);
    B(pesRoot, 22.0, .06, 13.0, -44.0, -.49, 112.0, '#2a8059', false);
    for (let i = 0; i < 6; i++) {
      const pc = core.makeCar(pick(['sedan', 'mpv', 'suv']), pick(['#f2efe8', '#1d2428', '#285e4c', '#2b4c7e']));
      pc.position.set(16.0 + i * 3.8, -.51, 103.5); pc.rotation.y = PI; pesRoot.add(pc);
    }

    palm(16, 104, 1.0); palm(40, 104, 1.0); tree(-64, 108, 1.1); tree(88, 114, 1.1);
    cityLabel(-44, 15.2, 134, 'SMP Nusantara', 'Islamic Boarding School', '#174f3f');
    cityLabel(-8, 16.0, 148, 'SMA Nusantara', 'Islamic Boarding School', '#0f3654');
    cityLabel(28, 12.0, 122, 'Masjid Baitul Ilmi', 'Pesantren Sanctuary & Menara Kembar', '#1a2024');
    cityLabel(-76, 12.2, 146, 'Asrama Putra', 'Pondok Santri', '#2b3a35');
    cityLabel(70, 12.2, 146, 'Asrama Putri', 'Pondok Santriwati', '#4c2c44');

    /* Ambient City Lights for New Districts */
    for (const [lx, ly, lz] of [
      [185, 11, -135], [146, 8, -50], [154, 14, 0], [-139, 9, 1], [-139, 9, -52], [-139, 9, 62],
      [28, 12, 122], [-44, 11, 134], [-8, 11, 148]
    ]) {
      const pl = new THREE.PointLight('#ffe0a3', 0, 42, 1.4);
      pl.position.set(lx, ly, lz);
      cityRoot.add(pl);
      cityNightLights.push(pl);
    }

    /* Two clean, non-overlapping City Transit Bus Loops covering Terminal + all 8 Bus Stops */
    const busRoutes = [
      /* Koridor 1: Terminal -> Halte Terminal -> Emerald -> UT -> Boulevard West -> Harmoni -> SD 1-3 -> Mall -> Terminal */
      [
        { x: 186.0, z: -114.0, wait: 2.2, stopName: 'Terminal Terpadu (Peron B)' },
        { x: 148.0, z: -81.0,  wait: 2.0, stopName: 'Halte Terminal Terpadu' },
        { x: 105.0, z: -81.0 },
        { x: 105.0, z: -48.0,  wait: 1.8, stopName: 'Halte Apartemen Emerald' },
        { x: 105.0, z:   8.0,  wait: 1.8, stopName: 'Halte Universitas Terbuka' },
        { x: 105.0, z:  33.2 },
        { x: -46.0, z:  33.2,  wait: 1.8, stopName: 'Halte Taman & Harmoni' },
        { x: -99.5, z:  33.2 },
        { x: -99.5, z: -10.0,  wait: 1.8, stopName: 'Halte Sekolah SD Nusantara' },
        { x: -99.5, z: -81.2 },
        { x:  18.0, z: -81.2,  wait: 1.8, stopName: 'Halte Grand Mall Utara' },
        { x: 138.0, z: -81.2,  wait: 1.6, stopName: 'Halte Terminal Terpadu' },
        { x: 140.0, z: -114.0 }
      ],
      /* Koridor 2: Terminal -> East Outer -> Outer South -> Pesantren -> Jalan Puri Raya -> NCM & Masjid -> UT -> Emerald -> Terminal */
      [
        { x: 186.0, z: -103.5, wait: 2.2, stopName: 'Terminal Terpadu (Peron C)' },
        { x: 190.0, z: -103.5 },
        { x: 190.0, z:  90.0 },
        { x:  24.0, z:  90.0,  wait: 1.8, stopName: 'Halte Pesantren SMP-SMA' },
        { x: -95.5, z:  90.0 },
        { x: -95.5, z:  26.8 },
        { x:  38.0, z:  26.8,  wait: 1.8, stopName: 'Halte Kantor NCM & Masjid' },
        { x: 109.0, z:  26.8 },
        { x: 109.0, z:   8.0 },
        { x: 109.0, z: -48.0 },
        { x: 109.0, z: -84.8 },
        { x: 148.0, z: -84.8,  wait: 1.8, stopName: 'Halte Terminal Terpadu' },
        { x: 148.0, z: -103.5 }
      ]
    ];

    function updateCityExpansion(nightFactor, showLabels) {
      WIN_GLOW.emissiveIntensity = 0.24 + nightFactor * 1.55;
      SHELTER_LED.emissiveIntensity = 0.45 + nightFactor * 1.65;
      NEON_RED.emissiveIntensity = 0.65 + nightFactor * 1.45;
      NEON_GOLD.emissiveIntensity = 0.70 + nightFactor * 1.45;
      NEON_BLUE.emissiveIntensity = 0.65 + nightFactor * 1.35;
      for (const pl of cityNightLights) pl.intensity = nightFactor * 5.6;
      for (const o of cityLabels) o.visible = showLabels;
    }

    return {
      cityRoot,
      cityLabels,
      busStops,
      busRoutes,
      updateCityExpansion
    };
  }

  window.NCM_CityExpansion = { buildCityExpansion };
})();
