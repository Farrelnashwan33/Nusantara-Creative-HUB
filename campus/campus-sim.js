/* ==========================================================================
 * NUSANTARA CREATIVE MEDIA URBAN CAMPUS
 * Module: Multi-Floor Campus Navigation, 42+ Campus NPCs, 24h Day/Night Cycle,
 *         Schedules, Automatic Adhan Integration & CEO Campus Dashboard
 * ========================================================================== */
(function () {
  'use strict';

  function initCampusSimulation(core, mall, mosquePark, adhan, district) {
    const {
      THREE, CSS2DObject, scene, camera, controls,
      hemi, sun, fill, nightLights, roofCoveMat, clerestoryMat,
      HEADLIGHT_M, TAILLIGHT_M, lampBulbMat,
      F1, F2, FLOOR_H, DEPT, ROOM_OF, DESTS, TEAM_GROUPS, STATE_META,
      ALL_ALIASES, GROUP_ALIASES, people, employees, rizky,
      M, B, RB, G, rnd, pick, makePerson, animatePerson, walkPose, resetPose, sitPose, armTo, face,
      findFloorPath, recordCommand, select, syncUI, syncPersonCard, setMode, setRoof, MODES, ALL_MODES
    } = core;
    const PI = Math.PI, HP = PI / 2;

    /* ---------------------------------------------------------------------- */
    /* 1. REGISTER CAMPUS DEPARTMENTS, STATUS BADGES & 13 NEW DESTINATIONS    */
    /* ---------------------------------------------------------------------- */
    Object.assign(DEPT, {
      mall_atrium:  ['Mall Atrium', '#9e6b18'],
      mall_fashion: ['Mall Fashion', '#a83e1d'],
      mall_mart:    ['Supermarket Mall', '#1f7a4c'],
      mall_cafe:    ['Cafe Nusantara', '#6e4223'],
      mall_resto:   ['Restoran Mall', '#8c2323'],
      mall_food:    ['Food Court Lt.2', '#b84724'],
      mall_cinema:  ['Cinema XXI Lt.3', '#7a1c33'],
      mall_arcade:  ['FunWorld Lt.3', '#643896'],
      mall_rooftop: ['Sky Garden Mall', '#2c6329'],
      mosque:       ['Masjid Al-Nusantara', '#0f5c5a'],
      mosque_wudhu: ['Wudhu & Pelataran', '#197278'],
      park:         ['Taman Nusantara', '#2c6e3b'],
      park_gazebo:  ['Gazebo Taman', '#6e472b'],
      park_jog:     ['Jogging Track', '#b85239'],
      home:         ['Rumah & Apartemen', '#8c4a27'],
      residence:    ['Harmoni Residence', '#8c4a27'],
      apartment:    ['Apartemen Sky Suites', '#1e587a'],
      jpo:          ['JPO Nusantara', '#a83e1d'],
      visitor:      ['Pengunjung Kampus', '#3c5a75']
    });

    Object.assign(ROOM_OF, {
      mall_atrium:  'Grand Atrium, Mall Lt. 1',
      mall_fashion: 'Nusantara Couture, Mall Lt. 1',
      mall_mart:    'Fresh Mart, Mall Lt. 1',
      mall_cafe:    'Kopi Nusantara Cafe, Mall Lt. 1',
      mall_resto:   'Restoran Rasa Nusantara, Mall Lt. 1',
      mall_food:    'Selera Food Court, Mall Lt. 2',
      mall_cinema:  'Premiere Cinema, Mall Lt. 3',
      mall_arcade:  'FunWorld Arcade, Mall Lt. 3',
      mall_rooftop: 'Sky Garden, Rooftop Mall',
      mosque:       'Ruang Shalat, Masjid Al-Nusantara',
      mosque_wudhu: 'Tempat Wudhu & Pelataran Masjid',
      park:         'Tepi Danau & Piknik, Taman Nusantara',
      park_gazebo:  'Saung Gazebo, Taman Nusantara',
      park_jog:     'Jogging Track, Taman Nusantara',
      home:         'Rumah / Apartemen Pribadi',
      residence:    'Cluster Nusantara Harmoni Residence',
      apartment:    'Apartemen Nusantara Sky Suites',
      jpo:          'Jembatan Penyeberangan Orang (JPO)',
      visitor:      'Kawasan Kampus NCM'
    });

    Object.assign(STATE_META, {
      mall:   ['Di Mall', 'badge-task'],
      mosque: ['Ibadah', 'badge-working'],
      park:   ['Di Taman', 'badge-break'],
      home:   ['Di Rumah', 'badge-break']
    });

    /* Floor Encoding for Unified Multi-Building Navigation:
     *  1 = Office Floor 1 (y = 0)
     *  2 = Office Floor 2 (y = 3.6)
     *  0 = Campus Ground / Mosque / Park / Mall Floor 1 (y = -0.5 .. +0.22)
     * 12 = Mall Floor 2 (y = 4.2)
     * 13 = Mall Floor 3 (y = 8.4)
     * 14 = Mall Sky Garden Rooftop (y = 12.6)
     */
    const CAMPUS_DESTS = {
      mall_atrium: {
        label: 'Mall: Grand Atrium (Lt. 1)', floor: 0, state: 'mall', defaultAct: 'talk',
        defaultTask: 'Berjalan-jalan & bertemu rekan di Grand Atrium Mall',
        aliases: ['mall atrium', 'atrium mall', 'lobi mall', 'grand nusantara mall', 'ke mall', 'shopping mall', 'mall'],
        center: [0, -41.5], bounds: [-12, -55, 12, -33],
        slots: [
          { x: -4.2, z: -41.5, ry: HP, act: 'talk' }, { x: -2.8, z: -41.5, ry: -HP, act: 'talk2' },
          { x: 3.6, z: -41.5, ry: -HP, act: 'tabletTalk' }, { x: -6.8, z: -39.6, ry: 0, act: 'relax' },
          { x: 6.8, z: -39.6, ry: 0, act: 'relax' }, { x: 0, z: -37.5, ry: PI, act: 'socialPhone' }
        ]
      },
      mall_fashion: {
        label: 'Mall: Fashion & Batik Store (Lt. 1)', floor: 0, state: 'mall', defaultAct: 'talk',
        defaultTask: 'Berbelanja busana di Nusantara Couture & Batik',
        aliases: ['fashion store', 'toko baju', 'butik', 'belanja baju', 'batik store', 'shopping'],
        center: [-29, -40], bounds: [-42, -49, -18, -31],
        slots: [
          { x: -24.5, z: -39.0, ry: -HP, act: 'talk' }, { x: -30.5, z: -39.0, ry: 0, act: 'socialPhone' },
          { x: -36.0, z: -39.0, ry: PI, act: 'talk2' }, { x: -24.5, z: -43.0, ry: 0, act: 'talk' },
          { x: -37.5, z: -33.8, ry: PI, act: 'tabletTalk' }
        ]
      },
      mall_mart: {
        label: 'Mall: Supermarket Fresh Mart (Lt. 1)', floor: 0, state: 'mall', defaultAct: 'talk',
        defaultTask: 'Berbelanja kebutuhan di Nusantara Fresh Mart',
        aliases: ['supermarket', 'minimarket', 'fresh mart', 'grocery', 'belanja bulanan', 'mart'],
        center: [-29, -62], bounds: [-42, -70, -18, -54],
        slots: [
          { x: -25.0, z: -61.8, ry: PI, act: 'talk' }, { x: -33.5, z: -61.8, ry: 0, act: 'socialPhone' },
          { x: -25.0, z: -66.2, ry: 0, act: 'talk2' }, { x: -33.5, z: -57.0, ry: PI, act: 'talk' },
          { x: -19.0, z: -61.0, ry: -HP, act: 'coffee' }
        ]
      },
      mall_cafe: {
        label: 'Mall: Kopi Nusantara Cafe (Lt. 1)', floor: 0, state: 'mall', defaultAct: 'coffee',
        defaultTask: 'Ngopi & diskusi santai di Kopi Nusantara Cafe',
        aliases: ['cafe mall', 'kopi nusantara', 'kedai kopi', 'coffee shop', 'cafe'],
        center: [28, -38], bounds: [18, -46, 42, -31],
        slots: [
          { x: 20.1, z: -34.0, ry: HP, act: 'relax' }, { x: 21.9, z: -34.0, ry: -HP, act: 'relax' },
          { x: 26.1, z: -34.0, ry: HP, act: 'meeting' }, { x: 27.9, z: -34.0, ry: -HP, act: 'meeting' },
          { x: 32.2, z: -45.2, ry: PI, act: 'coffee' }, { x: 28.5, z: -40.1, ry: PI, act: 'coffee' },
          { x: 19.5, z: -19.4, ry: PI, act: 'coffee' }, { x: 24.0, z: -19.4, ry: PI, act: 'talk' }
        ]
      },
      mall_resto: {
        label: 'Mall: Restoran Rasa Nusantara (Lt. 1)', floor: 0, state: 'mall', defaultAct: 'eat',
        defaultTask: 'Makan bersama di Restoran Rasa Nusantara',
        aliases: ['restoran mall', 'restoran', 'restaurant', 'rumah makan', 'rasa nusantara', 'fine dining'],
        center: [28, -60], bounds: [18, -69, 41, -53],
        slots: [
          { x: 22.0, z: -56.9, ry: 0, act: 'eat' }, { x: 22.0, z: -55.1, ry: PI, act: 'eat' },
          { x: 29.0, z: -56.9, ry: 0, act: 'eat' }, { x: 29.0, z: -55.1, ry: PI, act: 'eat' },
          { x: 36.0, z: -56.9, ry: 0, act: 'eat' }, { x: 29.0, z: -64.9, ry: 0, act: 'eat' }
        ]
      },
      mall_food: {
        label: 'Mall: Food Court Selera (Lt. 2)', floor: 12, state: 'mall', defaultAct: 'eat',
        defaultTask: 'Makan siang di Selera Nusantara Food Court Lt. 2',
        aliases: ['food court', 'foodcourt', 'pujasera', 'makan siang mall', 'kuliner mall'],
        center: [26, -52], bounds: [17, -69, 38, -35],
        slots: [
          { x: 19.0, z: -57.0, ry: HP, act: 'eat' }, { x: 21.0, z: -57.0, ry: -HP, act: 'eat' },
          { x: 25.5, z: -57.0, ry: HP, act: 'eat' }, { x: 27.5, z: -57.0, ry: -HP, act: 'eat' },
          { x: 25.5, z: -48.0, ry: HP, act: 'eat' }, { x: 27.5, z: -48.0, ry: -HP, act: 'eat' },
          { x: 32.0, z: -48.0, ry: HP, act: 'eat' }, { x: 38.5, z: -54.0, ry: HP, act: 'talk' }
        ]
      },
      mall_cinema: {
        label: 'Mall: Premiere Cinema XXI (Lt. 3)', floor: 13, state: 'mall', defaultAct: 'relax',
        defaultTask: 'Menonton film di Nusantara Premiere Cinema Lt. 3',
        aliases: ['cinema', 'bioskop', 'nonton film', 'xxi', 'movie theater', 'premiere'],
        center: [-30, -56], bounds: [-41, -67, -18, -33],
        slots: [
          { x: -32.0, z: -61.8, ry: PI, act: 'relax' }, { x: -29.9, z: -61.8, ry: PI, act: 'relax' },
          { x: -34.1, z: -61.8, ry: PI, act: 'relax' }, { x: -32.0, z: -58.2, ry: PI, act: 'relax' },
          { x: -29.9, z: -58.2, ry: PI, act: 'relax' }, { x: -28.0, z: -36.5, ry: PI, act: 'coffee' }
        ]
      },
      mall_arcade: {
        label: 'Mall: FunWorld Arcade (Lt. 3)', floor: 13, state: 'mall', defaultAct: 'arcade',
        defaultTask: 'Bermain game & hiburan di FunWorld Arcade Lt. 3',
        aliases: ['arcade', 'funworld', 'game center', 'timezone', 'tempat hiburan', 'entertainment'],
        center: [28, -50], bounds: [18, -68, 41, -33],
        slots: [
          { x: 20.0, z: -59.6, ry: PI, act: 'arcade' }, { x: 24.0, z: -59.6, ry: PI, act: 'arcade' },
          { x: 28.0, z: -59.6, ry: PI, act: 'arcade' }, { x: 32.0, z: -59.6, ry: PI, act: 'arcade' },
          { x: 24.0, z: -41.4, ry: 0, act: 'arcade' }, { x: 28.0, z: -41.4, ry: 0, act: 'arcade' }
        ]
      },
      mall_rooftop: {
        label: 'Mall: Sky Garden Rooftop (Lt. 4)', floor: 14, state: 'mall', defaultAct: 'relax',
        defaultTask: 'Menikmati panorama kampus di Sky Garden Rooftop Mall',
        aliases: ['rooftop garden', 'sky garden', 'atap mall', 'taman atap', 'rooftop mall'],
        center: [28, -50], bounds: [-38, -66, 38, -34],
        slots: [
          { x: 30.0, z: -40.2, ry: 0, act: 'relax' }, { x: 30.0, z: -37.8, ry: PI, act: 'relax' },
          { x: -30.0, z: -40.2, ry: 0, act: 'relax' }, { x: 15.0, z: -32.5, ry: 0, act: 'talk' },
          { x: -15.0, z: -32.5, ry: 0, act: 'coffee' }
        ]
      },
      mosque: {
        label: 'Masjid Al-Nusantara (Ruang Shalat)', floor: 0, state: 'mosque', defaultAct: 'pray',
        defaultTask: 'Melaksanakan ibadah shalat di Masjid Al-Nusantara',
        aliases: ['masjid al-nusantara', 'ruang shalat', 'shalat di masjid', 'sholat di masjid', 'ke masjid', 'ibadah', 'mushola', 'mosque', 'masjid'],
        center: [66, -2], bounds: [56, -11, 78, 8],
        slots: [
          /* Men's Prayer Saf (North/Front section z < 1.5, facing Qibla -x = -HP) */
          { x: 58.5, z: -6.5, ry: -HP, act: 'pray', gender: 'M' },
          { x: 58.5, z: -4.5, ry: -HP, act: 'pray', gender: 'M' },
          { x: 58.5, z: -2.5, ry: -HP, act: 'pray', gender: 'M' },
          { x: 58.5, z: -0.5, ry: -HP, act: 'pray', gender: 'M' },
          { x: 61.5, z: -6.5, ry: -HP, act: 'pray', gender: 'M' },
          { x: 61.5, z: -4.5, ry: -HP, act: 'pray', gender: 'M' },
          { x: 61.5, z: -2.5, ry: -HP, act: 'pray', gender: 'M' },
          { x: 61.5, z: -0.5, ry: -HP, act: 'pray', gender: 'M' },
          /* Women's Prayer Saf (South section z in [3.4..7.4], facing Qibla -x = -HP) */
          { x: 59.0, z: 4.2, ry: -HP, act: 'pray', gender: 'F' },
          { x: 59.0, z: 6.0, ry: -HP, act: 'pray', gender: 'F' },
          { x: 62.0, z: 4.2, ry: -HP, act: 'pray', gender: 'F' },
          { x: 62.0, z: 6.0, ry: -HP, act: 'pray', gender: 'F' },
          { x: 65.0, z: 4.2, ry: -HP, act: 'pray', gender: 'F' },
          { x: 65.0, z: 6.0, ry: -HP, act: 'pray', gender: 'F' }
        ]
      },
      mosque_wudhu: {
        label: 'Masjid: Area Wudhu & Pelataran', floor: 0, state: 'mosque', defaultAct: 'wudhu',
        defaultTask: 'Berwudhu & beristirahat tenang di Pelataran Masjid',
        aliases: ['tempat wudhu', 'area wudhu', 'wudhu', 'pelataran masjid', 'halaman masjid'],
        center: [82.5, -1], bounds: [60, 10.5, 85.5, 16],
        slots: [
          { x: 85.0, z: -4.0, ry: HP, act: 'wudhu' }, { x: 85.0, z: -2.4, ry: HP, act: 'wudhu' },
          { x: 85.0, z: 2.4, ry: HP, act: 'wudhu' }, { x: 85.0, z: 4.0, ry: HP, act: 'wudhu' },
          { x: 65.0, z: 12.6, ry: -HP, act: 'talk' }, { x: 69.0, z: 12.6, ry: -HP, act: 'talk2' }
        ]
      },
      park: {
        label: 'Taman Nusantara (Danau & Piknik)', floor: 0, state: 'park', defaultAct: 'relax',
        defaultTask: 'Bersantai & makan siang di Taman Nusantara Hijau',
        aliases: ['taman nusantara', 'ke taman', 'danau taman', 'kolam taman', 'taman kota', 'piknik taman', 'public park', 'park', 'taman'],
        center: [-46, 4], bounds: [-68, -12, -34, 15],
        slots: [
          { x: -42.0, z: 7.7, ry: 0, act: 'eat' }, { x: -42.0, z: 9.3, ry: PI, act: 'eat' },
          { x: -37.0, z: 7.7, ry: 0, act: 'coffee' }, { x: -37.0, z: 9.3, ry: PI, act: 'talk' },
          { x: -47.5, z: -4.5, ry: -HP, act: 'relax' }, { x: -47.5, z: 5.5, ry: -HP, act: 'relax' },
          { x: -50.2, z: 1.5, ry: -HP, act: 'talk2' }, { x: -58.0, z: -10.8, ry: 0, act: 'relax' }
        ]
      },
      park_gazebo: {
        label: 'Taman: Gazebo & Area Rekreasi', floor: 0, state: 'park', defaultAct: 'relax',
        defaultTask: 'Bersantai teduh di Saung Gazebo Taman',
        aliases: ['gazebo taman', 'saung taman', 'gazebo', 'saung', 'area rekreasi'],
        center: [-74.5, -9.5], bounds: [-78, -12, -71, 12],
        slots: [
          { x: -74.5, z: -11.1, ry: 0, act: 'relax' }, { x: -74.5, z: -7.9, ry: PI, act: 'relax' },
          { x: -73.2, z: -9.5, ry: -HP, act: 'coffee' }, { x: -73.0, z: 8.6, ry: 0, act: 'talk' },
          { x: -73.0, z: 11.0, ry: PI, act: 'talk2' }
        ]
      },
      park_jog: {
        label: 'Taman: Jogging Track', floor: 0, state: 'park', defaultAct: 'jog',
        defaultTask: 'Olahraga lari sore di Jogging Track Taman',
        aliases: ['jogging track', 'jogging', 'lari di taman', 'olahraga taman', 'running track'],
        center: [-46, -12], bounds: [-84, -16, -34, 16],
        slots: [
          { x: -34.0, z: -5.0, ry: 0, act: 'jog' }, { x: -46.0, z: -14.2, ry: -HP, act: 'jog' },
          { x: -72.0, z: -14.0, ry: PI, act: 'jog' }, { x: -72.0, z: 14.0, ry: HP, act: 'jog' }
        ]
      },
      home: {
        label: 'Pulang ke Rumah / Apartemen Pribadi', floor: 0, state: 'home', defaultAct: 'relax',
        defaultTask: 'Pulang beristirahat di rumah / apartemen masing-masing',
        aliases: ['pulang ke rumah', 'pulang kerja', 'pulang kantor', 'ke rumah masing-masing', 'ke rumah', 'go home', 'pulang'],
        center: [-18, 56], bounds: [-88, 42, 82, 74],
        slots: []
      },
      residence: {
        label: 'Perumahan Harmoni Residence', floor: 0, state: 'home', defaultAct: 'talk',
        defaultTask: 'Berkunjung ke Cluster Nusantara Harmoni Residence',
        aliases: ['harmoni residence', 'perumahan', 'real estate', 'komplek rumah', 'cluster rumah'],
        center: [-18, 58], bounds: [-86, 44, 24, 72],
        slots: [
          { x: -18.0, z: 56.0, ry: 0, act: 'talk' }, { x: -16.4, z: 56.0, ry: PI, act: 'talk2' },
          { x: -5.8, z: 55.3, ry: 0, act: 'relax' }, { x: 10.2, z: 55.3, ry: 0, act: 'relax' }
        ]
      },
      apartment: {
        label: 'Apartemen Nusantara Sky Suites', floor: 0, state: 'home', defaultAct: 'relax',
        defaultTask: 'Bersantai di Lobi & Kolam Apartemen Sky Suites',
        aliases: ['apartemen sky suites', 'sky suites', 'apartemen', 'apartment'],
        center: [72, 44], bounds: [62, 41, 82, 65],
        slots: [
          { x: 68.0, z: 42.5, ry: PI, act: 'talk' }, { x: 72.0, z: 42.5, ry: PI, act: 'socialPhone' },
          { x: 70.0, z: 62.5, ry: 0, act: 'relax' }, { x: 74.0, z: 62.5, ry: 0, act: 'coffee' }
        ]
      },
      jpo: {
        label: 'Jembatan Penyeberangan Orang (JPO)', floor: 21, state: 'park', defaultAct: 'talk',
        defaultTask: 'Menikmati pemandangan jalan raya dari atas JPO Nusantara',
        aliases: ['jembatan penyeberangan orang', 'jembatan penyebrangan orang', 'jembatan penyeberangan', 'jembatan penyebrangan', 'jpo'],
        center: [6.0, 30.0], bounds: [4.8, 24.0, 7.2, 36.0],
        slots: [
          { x: 6.8, z: 28.0, ry: HP, act: 'talk' }, { x: 6.8, z: 30.0, ry: HP, act: 'socialPhone' },
          { x: 5.2, z: 32.0, ry: -HP, act: 'talk2' }, { x: 6.0, z: 26.0, ry: 0, act: 'relax' }
        ]
      }
    };

    Object.assign(DESTS, CAMPUS_DESTS);
    /* Rebuild sorted ALL_ALIASES so CEO Command Chat recognizes all campus destinations */
    ALL_ALIASES.length = 0;
    for (const [key, d] of Object.entries(DESTS)) {
      for (const a of d.aliases) ALL_ALIASES.push({ key, phrase: a });
    }
    ALL_ALIASES.sort((a, b) => b.phrase.length - a.phrase.length);

    /* Female names set so Mosque slots automatically respect Men's vs Women's prayer sections! */
    const FEMALE_NAMES = new Set([
      'Jihan', 'Siti', 'Nadia', 'Putri', 'Dinda', 'Ayu', 'Maya', 'Intan',
      'Lestari', 'Citra', 'Rani', 'Tania', 'Dewi', 'Vina', 'Wulan'
    ]);

    /* ---------------------------------------------------------------------- */
    /* 2. CAMPUS GROUND & MULTI-FLOOR MALL A* NAVIGATION GRIDS                */
    /* ---------------------------------------------------------------------- */
    /* Ground grid covers expanded Indonesian mini-city: x in [-186, +252] (439 cols), z in [-156, +172] (329 rows) at 1.0m step */
    const CG_X0 = -186, CG_Z0 = -156, CG_NX = 439, CG_NZ = 329;
    const groundNav = new Uint8Array(CG_NX * CG_NZ);

    function blockRect(grid, x0, z0, x1, z1) {
      const ix0 = Math.max(0, Math.floor(x0 - CG_X0));
      const ix1 = Math.min(CG_NX - 1, Math.ceil(x1 - CG_X0));
      const iz0 = Math.max(0, Math.floor(z0 - CG_Z0));
      const iz1 = Math.min(CG_NZ - 1, Math.ceil(z1 - CG_Z0));
      for (let iz = iz0; iz <= iz1; iz++) {
        for (let ix = ix0; ix <= ix1; ix++) grid[iz * CG_NX + ix] = 1;
      }
    }
    function clearRect(grid, x0, z0, x1, z1) {
      const ix0 = Math.max(0, Math.floor(x0 - CG_X0));
      const ix1 = Math.min(CG_NX - 1, Math.ceil(x1 - CG_X0));
      const iz0 = Math.max(0, Math.floor(z0 - CG_Z0));
      const iz1 = Math.min(CG_NZ - 1, Math.ceil(z1 - CG_Z0));
      for (let iz = iz0; iz <= iz1; iz++) {
        for (let ix = ix0; ix <= ix1; ix++) grid[iz * CG_NX + ix] = 0;
      }
    }

    /* Block Office Footprint on Campus Ground except Lobby Entrance Porch (x: 9..12, z: 13.5..16) */
    blockRect(groundNav, -20.5, -14.5, 20.5, 14.3);
    clearRect(groundNav, 9.5, 13.5, 11.5, 16.5);
    /* Block Parked Vehicle Stalls so NPCs walk along real walkways */
    blockRect(groundNav, -22.5, 16.2, -1.5, 21.5); // Office West parked scooters/cars
    blockRect(groundNav, 29.0, -9.0, 34.5, 12.0);  // Office East parked cars
    /* Block Open-Cut Tunnel Ramp Trenches (West x: -56.5..-46, East x: 46..58.5, z: -75..-42) so pedestrians walk via South Pocket Plazas! */
    blockRect(groundNav, -56.5, -75.0, -45.8, -41.5);
    blockRect(groundNav, 45.8, -75.0, 58.5, -41.5);
    blockRect(groundNav, 95.5, -10.5, 102.0, 14.0); // Mosque parked cars

    /* Block Park Central Pond (-58, 0, radius 8.8) except viewing bridge */
    for (let iz = 0; iz < CG_NZ; iz++) {
      for (let ix = 0; ix < CG_NX; ix++) {
        const wx = CG_X0 + ix, wz = CG_Z0 + iz;
        if (Math.hypot(wx - (-58), wz - 0) < 8.8) groundNav[iz * CG_NX + ix] = 1;
      }
    }

    /* Block Mall Exterior Walls on Ground (z = -28, z = -74, x = -46, x = 46) and open real doorways */
    blockRect(groundNav, -46.5, -28.6, 46.5, -27.4);
    blockRect(groundNav, -46.5, -74.6, 46.5, -73.4);
    blockRect(groundNav, -46.6, -74.5, -45.4, -27.5);
    blockRect(groundNav, 45.4, -74.5, 46.6, -27.5);
    /* Mall Ground Interior walls + Central Fountain (-4.8..4.8, -51.8..-42.2) */
    blockRect(groundNav, -4.8, -51.8, 4.8, -42.2);
    blockRect(groundNav, -45.5, -51.5, -16.0, -50.5);
    blockRect(groundNav, 16.0, -50.5, 45.5, -49.5);
    /* Open Mall Main Entrances: South Center (-4..4, -28), South-West (-29..-26, -28), South-East (26..29, -28), East Parking (46, -52..-48) */
    clearRect(groundNav, -4.0, -29.5, 4.0, -26.5);
    clearRect(groundNav, -29.0, -29.5, -26.0, -26.5);
    clearRect(groundNav, 26.0, -29.5, 29.0, -26.5);
    clearRect(groundNav, 44.5, -52.0, 47.5, -48.0);

    /* Block Mosque Perimeter Walls and open South Congregation Doors (63..71, 9) & East Wudhu Door (80, -3..1) */
    blockRect(groundNav, 53.5, -13.5, 80.5, -12.5);
    blockRect(groundNav, 53.5, -13.5, 54.6, 9.5);
    blockRect(groundNav, 53.5, 8.5, 80.5, 9.5);
    blockRect(groundNav, 79.5, -13.5, 80.5, 9.5);
    blockRect(groundNav, 56.0, 1.9, 77.0, 2.8); // Mashrabiya divider
    clearRect(groundNav, 63.0, 7.8, 71.0, 10.4); // Main Mosque Entrance
    clearRect(groundNav, 77.5, -2.5, 82.0, 1.5); // Wudhu Entrance
    clearRect(groundNav, 54.8, -1.5, 56.2, 5.5); // Internal side passage around divider

    /* Block 4-Lane South Boulevard (z: 23.4..36.8) & North Ring Road (z: -88..-78) so pedestrians use JPO bridges! */
    blockRect(groundNav, -186, 23.4, 250, 36.8);
    blockRect(groundNav, -186, -88.0, 250, -78.0);
    /* Open City Outer Crosswalks across South Boulevard & North Ring Road for UT/SD/Terminal */
    clearRect(groundNav, 146.5, 23.0, 149.5, 37.2);
    clearRect(groundNav, -139.5, 23.0, -136.5, 37.2);
    clearRect(groundNav, 146.5, -88.5, 149.5, -77.5);
    /* Block major new City Buildings so NCM Employees steer cleanly around them */
    blockRect(groundNav, 131.0, -14.0, 177.0, 12.0); // UT Main 5-Story Building
    blockRect(groundNav, 137.0, -70.0, 159.0, -58.0); // KFC Building
    blockRect(groundNav, 137.0, -43.0, 159.0, -31.0); // McDonald's Building
    blockRect(groundNav, 142.0, -149.0, 228.0, -127.0); // Terminal Main Hall
    blockRect(groundNav, -63.0, 125.0, -25.0, 143.0); // SMP Pesantren Wing
    blockRect(groundNav, -25.0, 139.0, 9.0, 156.0);  // SMA Pesantren Wing
    blockRect(groundNav, 15.0, 109.0, 41.0, 135.0);  // Pesantren Mosque Sanctuary
    for (const sz of [1.0, -52.0, 62.0]) {
      blockRect(groundNav, -169.0, sz - 14.2, -129.0, sz - 3.8); // SD 1-3 Main Wing
    }
    /* Block House Volumes (Row A z: 46..54, Row B z: 71..79) & Apartment Tower Footprints while keeping doors/paths clear */
    for (const hx of [-86, -70, -54, -38, -4, 12, 26]) {
      blockRect(groundNav, hx - 5.5, 46.2, hx + 2.8, 53.6);
      blockRect(groundNav, hx - 2.8, 71.4, hx + 5.5, 78.8);
    }
    blockRect(groundNav, 47.0, 50.5, 64.0, 65.5); // Sky Suites Tower A
    blockRect(groundNav, 80.0, 50.5, 97.0, 65.5); // Sky Suites Tower B
    blockRect(groundNav, 64.5, 63.8, 79.5, 71.2); // Sky Suites Pool
    blockRect(groundNav, 78.0, -57.5, 94.5, -42.5); // Emerald Apartment Tower

    /* Mall Upper Floor Grids (12 = Mall L2, 13 = Mall L3, 14 = Mall Rooftop) */
    function buildMallUpperNav(isRooftop) {
      const g = new Uint8Array(CG_NX * CG_NZ);
      g.fill(1); // Outside Mall is blocked on upper floors
      clearRect(g, -44.5, -72.5, 44.5, -29.5);
      /* Block Atrium Void (-14..14, -59..-35) */
      blockRect(g, -14.2, -59.0, 14.2, -35.0);
      if (isRooftop) {
        blockRect(g, -14.8, -59.5, 14.8, -34.5); // Raised skylight dome
      }
      return g;
    }
    const mallNav2 = buildMallUpperNav(false);
    const mallNav3 = buildMallUpperNav(false);
    const mallNav4 = buildMallUpperNav(true);

    const CAMPUS_GRIDS = { 0: groundNav, 12: mallNav2, 13: mallNav3, 14: mallNav4 };
    const DIRS8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];

    function nearestCampusCell(grid, x, z) {
      const sx = Math.max(0, Math.min(CG_NX - 1, Math.round(x - CG_X0)));
      const sz = Math.max(0, Math.min(CG_NZ - 1, Math.round(z - CG_Z0)));
      if (!grid[sz * CG_NX + sx]) return [sx, sz];
      for (let r = 1; r <= 12; r++) {
        for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
          if (Math.abs(dx) !== r && Math.abs(dz) !== r) continue;
          const nx = sx + dx, nz = sz + dz;
          if (nx >= 0 && nx < CG_NX && nz >= 0 && nz < CG_NZ && !grid[nz * CG_NX + nx]) return [nx, nz];
        }
      }
      return [sx, sz];
    }

    function hasCampusLOS(grid, x0, z0, x1, z1) {
      const dist = Math.hypot(x1 - x0, z1 - z0);
      const steps = Math.max(2, Math.ceil(dist * 1.8));
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const cx = Math.round((x0 + (x1 - x0) * t) - CG_X0);
        const cz = Math.round((z0 + (z1 - z0) * t) - CG_Z0);
        if (cx < 0 || cx >= CG_NX || cz < 0 || cz >= CG_NZ || grid[cz * CG_NX + cx]) return false;
      }
      return true;
    }

    function findCampusGridPath(flrCode, sx, sz, ex, ez) {
      const grid = CAMPUS_GRIDS[flrCode] || groundNav;
      const [scx, scz] = nearestCampusCell(grid, sx, sz);
      const [ecx, ecz] = nearestCampusCell(grid, ex, ez);
      if (scx === ecx && scz === ecz) return [{ f: flrCode, x: ex, z: ez }];

      const N = CG_NX * CG_NZ;
      const start = scz * CG_NX + scx, goal = ecz * CG_NX + ecx;
      const gScore = new Float32Array(N).fill(1e9);
      const fScore = new Float32Array(N).fill(1e9);
      const parent = new Int32Array(N).fill(-1);
      const closed = new Uint8Array(N);
      gScore[start] = 0;
      fScore[start] = Math.hypot(scx - ecx, scz - ecz);
      /* Binary min-heap for <2ms A* across full 439x329 city grid */
      const heap = [start];
      function hPush(node) {
        heap.push(node);
        let i = heap.length - 1;
        while (i > 0) {
          const p = (i - 1) >> 1;
          if (fScore[heap[p]] <= fScore[heap[i]]) break;
          const tmp = heap[p]; heap[p] = heap[i]; heap[i] = tmp; i = p;
        }
      }
      function hPop() {
        const top = heap[0], last = heap.pop();
        if (heap.length) {
          heap[0] = last;
          let i = 0;
          const n = heap.length;
          while (true) {
            let best = i, l = i * 2 + 1, r = i * 2 + 2;
            if (l < n && fScore[heap[l]] < fScore[heap[best]]) best = l;
            if (r < n && fScore[heap[r]] < fScore[heap[best]]) best = r;
            if (best === i) break;
            const tmp = heap[i]; heap[i] = heap[best]; heap[best] = tmp; i = best;
          }
        }
        return top;
      }

      let steps = 0;
      while (heap.length && steps++ < 90000) {
        const bIdx = hPop();
        if (bIdx === goal) break;
        if (closed[bIdx]) continue;
        closed[bIdx] = 1;
        const cx = bIdx % CG_NX, cz = (bIdx / CG_NX) | 0;
        for (const [dx, dz, cost] of DIRS8) {
          const nx = cx + dx, nz = cz + dz;
          if (nx < 0 || nx >= CG_NX || nz < 0 || nz >= CG_NZ) continue;
          const nIdx = nz * CG_NX + nx;
          if (closed[nIdx] || grid[nIdx]) continue;
          if (dx && dz && (grid[cz * CG_NX + (cx + dx)] || grid[(cz + dz) * CG_NX + cx])) continue;
          const ng = gScore[bIdx] + cost;
          if (ng < gScore[nIdx]) {
            gScore[nIdx] = ng;
            fScore[nIdx] = ng + Math.hypot(nx - ecx, nz - ecz);
            parent[nIdx] = bIdx;
            hPush(nIdx);
          }
        }
      }

      const raw = [];
      if (parent[goal] !== -1) {
        for (let cur = goal; cur !== -1; cur = parent[cur]) {
          raw.push([CG_X0 + (cur % CG_NX), CG_Z0 + ((cur / CG_NX) | 0)]);
        }
        raw.reverse();
      } else {
        raw.push([CG_X0 + scx, CG_Z0 + scz], [CG_X0 + ecx, CG_Z0 + ecz]);
      }

      /* String-pull smoothing */
      const smooth = [raw[0]];
      let anchor = 0;
      while (anchor < raw.length - 1) {
        let next = anchor + 1;
        for (let probe = raw.length - 1; probe > anchor + 1; probe--) {
          if (hasCampusLOS(grid, raw[anchor][0], raw[anchor][1], raw[probe][0], raw[probe][1])) { next = probe; break; }
        }
        smooth.push(raw[next]);
        anchor = next;
      }
      const pts = smooth.map(([x, z]) => ({ f: flrCode, x, z }));
      pts.push({ f: flrCode, x: ex, z: ez });
      return pts;
    }

    /* Ground Y elevation helper (smoothly handles Office F1, Mosque raised plinth, Park Gazebo, Mall floors) */
    function floorWorldPos(w, out) {
      if (w.f === -1) return out.set(w.x, mall.B1_Y + 0.08, w.z); // Underground Mall Basement B1
      if (w.f === 1) return out.set(w.x + F1.position.x, F1.position.y, w.z + F1.position.z);
      if (w.f === 2) return out.set(w.x + F2.position.x, F2.position.y, w.z + F2.position.z);
      if (w.f === 12) return out.set(w.x, mall.H_MALL, w.z);
      if (w.f === 13) return out.set(w.x, mall.H_MALL * 2, w.z);
      if (w.f === 14) return out.set(w.x, mall.H_MALL * 3 + 0.12, w.z);
      if (w.f === 21) return out.set(w.x, 5.10, w.z); // JPO Selatan elevated deck
      if (w.f === 22) return out.set(w.x, 4.90, w.z); // JPO Utara elevated deck
      /* Floor 0: check building plinth height */
      let y = -0.50;
      if (w.z <= -28 && w.z >= -74 && w.x >= -46 && w.x <= 46) y = 0.0; // Inside Mall L1
      else if (w.x >= 54 && w.x <= 80 && w.z >= -13 && w.z <= 9) y = 0.22; // Mosque Prayer Hall
      else if (w.x >= 80.5 && w.x <= 86.8 && w.z >= -8.5 && w.z <= 6.5) y = -0.06; // Wudhu
      else if (w.x >= 47 && w.x <= 86 && w.z >= -16 && w.z <= 19.5) y = -0.38; // Mosque Courtyard
      else if (w.x >= -77.2 && w.x <= -71.8 && w.z >= -12.2 && w.z <= -6.8) y = -0.04; // Park Gazebo
      else if (w.x >= 43 && w.x <= 101 && w.z >= 41 && w.z <= 79) y = -0.36; // Sky Suites Podium
      return out.set(w.x, y, w.z);
    }

    const isOfficeFloor = f => f === 1 || f === 2;
    const isMallUpper = f => f === 12 || f === 13 || f === 14;
    const isJPOFloor = f => f === 21 || f === 22;

    /* Ground path router that automatically crosses roads via Walkable JPO Overpasses! */
    function routeGroundWithJPO(sx, sz, ex, ez) {
      const zoneOf = z => (z > 30 ? 'south' : (z < -83 ? 'north' : 'central'));
      const zA = zoneOf(sz), zB = zoneOf(ez);
      if (zA === zB) return findCampusGridPath(0, sx, sz, ex, ez);

      const out = [];
      let cx = sx, cz = sz, curZ = zA;

      if (curZ === 'north') {
        out.push(...findCampusGridPath(0, cx, cz, -9.3, -89.4));
        out.push(
          { f: 22, x: -3.9, z: -89.2, stair: 1 },
          { f: 22, x: -2.0, z: -89.0 },
          { f: 22, x: -2.0, z: -77.2 },
          { f: 22, x: -3.9, z: -77.0 },
          { f: 0,  x: -9.3, z: -76.8, stair: 1 }
        );
        cx = -9.3; cz = -76.8; curZ = 'central';
      } else if (curZ === 'south' && zB !== 'south') {
        out.push(...findCampusGridPath(0, cx, cz, -1.4, 38.2));
        out.push(
          { f: 21, x: 4.1, z: 38.0, stair: 1 },
          { f: 21, x: 6.0, z: 37.8 },
          { f: 21, x: 6.0, z: 22.2 },
          { f: 21, x: 4.1, z: 22.0 },
          { f: 0,  x: -1.4, z: 21.8, stair: 1 }
        );
        cx = -1.4; cz = 21.8; curZ = 'central';
      }

      if (curZ === 'central' && zB === 'south') {
        out.push(...findCampusGridPath(0, cx, cz, -1.4, 21.8));
        out.push(
          { f: 21, x: 4.1, z: 22.0, stair: 1 },
          { f: 21, x: 6.0, z: 22.2 },
          { f: 21, x: 6.0, z: 37.8 },
          { f: 21, x: 4.1, z: 38.0 },
          { f: 0,  x: -1.4, z: 38.2, stair: 1 }
        );
        cx = -1.4; cz = 38.2;
      } else if (curZ === 'central' && zB === 'north') {
        out.push(...findCampusGridPath(0, cx, cz, -9.3, -76.8));
        out.push(
          { f: 22, x: -3.9, z: -77.0, stair: 1 },
          { f: 22, x: -2.0, z: -77.2 },
          { f: 22, x: -2.0, z: -89.0 },
          { f: 22, x: -3.9, z: -89.2 },
          { f: 0,  x: -9.3, z: -89.4, stair: 1 }
        );
        cx = -9.3; cz = -89.4;
      }

      out.push(...findCampusGridPath(0, cx, cz, ex, ez));
      return out;
    }

    /* Route within Mall floors (0 <-> 12 <-> 13 <-> 14) via Real Escalators & Panoramic Glass Elevator */
    function routeMallVertical(fromF, sx, sz, toF, ex, ez) {
      if (fromF === toF) return findCampusGridPath(fromF, sx, sz, ex, ez);
      const pts = [];
      let curF = fromF, cx = sx, cz = sz;

      /* Rooftop (14) uses Glass Elevator at (0, -61.5) */
      if (toF === 14 || curF === 14) {
        pts.push(...findCampusGridPath(curF, cx, cz, 0, -60.2));
        pts.push({ f: curF, x: 0, z: -61.2 }, { f: toF, x: 0, z: -61.2, stair: 1 });
        pts.push(...findCampusGridPath(toF, 0, -60.2, ex, ez));
        return pts;
      }

      /* Step floor by floor using Escalators:
       * Up 0 -> 12: x = -10.8, z: -38.5 -> -54.5
       * Up 12 -> 13: x = -10.8, z: -54.5 -> -38.5
       * Down 13 -> 12: x = +10.8, z: -54.5 -> -38.5
       * Down 12 -> 0: x = +10.8, z: -38.5 -> -54.5 (or south landing)
       */
      const order = [0, 12, 13];
      while (curF !== toF) {
        const ci = order.indexOf(curF), ti = order.indexOf(toF);
        const nextF = order[ci + (ti > ci ? 1 : -1)];
        if (curF === 0 && nextF === 12) {
          pts.push(...findCampusGridPath(0, cx, cz, -10.8, -37.5));
          pts.push({ f: 0, x: -10.8, z: -39.5 }, { f: 12, x: -10.8, z: -53.5, stair: 1 });
          cx = -10.8; cz = -55.5;
        } else if (curF === 12 && nextF === 13) {
          pts.push(...findCampusGridPath(12, cx, cz, -10.8, -55.5));
          pts.push({ f: 12, x: -10.8, z: -53.5 }, { f: 13, x: -10.8, z: -39.5, stair: 1 });
          cx = -10.8; cz = -37.5;
        } else if (curF === 13 && nextF === 12) {
          pts.push(...findCampusGridPath(13, cx, cz, 10.8, -37.5));
          pts.push({ f: 13, x: 10.8, z: -39.5 }, { f: 12, x: 10.8, z: -53.5, stair: 1 });
          cx = 10.8; cz = -55.5;
        } else if (curF === 12 && nextF === 0) {
          pts.push(...findCampusGridPath(12, cx, cz, 10.8, -55.5));
          pts.push({ f: 12, x: 10.8, z: -53.5 }, { f: 0, x: 10.8, z: -39.5, stair: 1 });
          cx = 10.8; cz = -37.5;
        }
        curF = nextF;
      }
      pts.push(...findCampusGridPath(toF, cx, cz, ex, ez));
      return pts;
    }

    /* Master Campus-Wide Route Builder (Office L1/L2 <-> Campus Ground <-> Mall L1/L2/L3/Roof <-> Mosque <-> Park) */
    const origBuildFullRoute = core.buildFullRoute;
    function buildCampusRoute(sFloor, sx, sz, eFloor, ex, ez, endRy) {
      /* Case 1: Both inside Office (Floor 1 or 2) */
      if (isOfficeFloor(sFloor) && isOfficeFloor(eFloor)) {
        return origBuildFullRoute(sFloor, sx, sz, eFloor, ex, ez, endRy);
      }
      const pts = [];
      let curF = sFloor, cx = sx, cz = sz;

      /* Leaving JPO if starting mid-bridge */
      if (curF === 21) {
        pts.push({ f: 21, x: 4.1, z: 22.0 }, { f: 0, x: -1.4, z: 21.8, stair: 1 });
        curF = 0; cx = -1.4; cz = 21.8;
      } else if (curF === 22) {
        pts.push({ f: 22, x: -3.9, z: -77.0 }, { f: 0, x: -9.3, z: -76.8, stair: 1 });
        curF = 0; cx = -9.3; cz = -76.8;
      }

      /* Leaving Office -> walk through Reception Main Entrance (10.5, 13.4 -> 10.5, 15.6) */
      if (isOfficeFloor(curF)) {
        const toDoor = origBuildFullRoute(curF, cx, cz, 1, 10.5, 13.3);
        pts.push(...toDoor, { f: 1, x: 10.5, z: 14.2 }, { f: 0, x: 10.5, z: 15.6 });
        curF = 0; cx = 10.5; cz = 15.6;
      }

      /* Entering Office from Campus / Residences (automatically crosses JPO if starting South/North!) */
      if (isOfficeFloor(eFloor)) {
        if (isMallUpper(curF)) {
          pts.push(...routeMallVertical(curF, cx, cz, 0, 0, -26.5));
          curF = 0; cx = 0; cz = -26.5;
        }
        pts.push(...routeGroundWithJPO(cx, cz, 10.5, 15.6));
        pts.push({ f: 0, x: 10.5, z: 14.3 }, { f: 1, x: 10.5, z: 13.3 });
        pts.push(...origBuildFullRoute(1, 10.5, 13.3, eFloor, ex, ez, endRy));
        if (pts.length) pts[pts.length - 1].ry = endRy;
        return pts;
      }

      /* Destination is on JPO Selatan (21) */
      if (eFloor === 21) {
        if (isMallUpper(curF)) {
          pts.push(...routeMallVertical(curF, cx, cz, 0, 0, -26.5));
          curF = 0; cx = 0; cz = -26.5;
        }
        if (cz > 30) {
          pts.push(...findCampusGridPath(0, cx, cz, -1.4, 38.2));
          pts.push({ f: 21, x: 4.1, z: 38.0, stair: 1 }, { f: 21, x: ex, z: ez });
        } else {
          pts.push(...routeGroundWithJPO(cx, cz, -1.4, 21.8));
          pts.push({ f: 21, x: 4.1, z: 22.0, stair: 1 }, { f: 21, x: ex, z: ez });
        }
        if (pts.length) pts[pts.length - 1].ry = endRy;
        return pts;
      }

      /* Destination on Campus Ground or Mall Floors (0, 12, 13, 14) */
      if (isMallUpper(curF) && eFloor === 0 && (ez > 30 || ez < -83)) {
        pts.push(...routeMallVertical(curF, cx, cz, 0, 0, -26.5));
        pts.push(...routeGroundWithJPO(0, -26.5, ex, ez));
      } else if (curF === 0 && isMallUpper(eFloor) && (cz > 30 || cz < -83)) {
        pts.push(...routeGroundWithJPO(cx, cz, 0, -26.5));
        pts.push(...routeMallVertical(0, 0, -26.5, eFloor, ex, ez));
      } else if (curF === 0 && eFloor === 0) {
        pts.push(...routeGroundWithJPO(cx, cz, ex, ez));
      } else {
        pts.push(...routeMallVertical(curF, cx, cz, eFloor, ex, ez));
      }
      if (pts.length) pts[pts.length - 1].ry = endRy;
      return pts;
    }

    /* Install unified campus route & elevation hooks into index.html core */
    core.setRouteHooks({
      buildFullRoute: buildCampusRoute,
      routePoint: floorWorldPos,
      claimCustomSlot(destKey, p) {
        /* Personal Home / Apartment slot for each of the 30 employees! */
        if (destKey === 'home' && p.residence) {
          return { floor: 0, x: p.residence.x, z: p.residence.z, ry: p.residence.ry, act: 'relax' };
        }
        const d = CAMPUS_DESTS[destKey];
        if (!d) return null;
        const isFem = FEMALE_NAMES.has(p.cfg.name);
        for (const s of d.slots) {
          if (s.gender && ((s.gender === 'F') !== isFem)) continue;
          let taken = false;
          for (const q of employees) {
            if (q === p) continue;
            const tx = q.path.length ? q.path[q.path.length - 1].x : q.x;
            const tz = q.path.length ? q.path[q.path.length - 1].z : q.z;
            const tf = q.path.length ? q.path[q.path.length - 1].f : q.floor;
            if (tf === d.floor && Math.hypot(tx - s.x, tz - s.z) < 0.7) { taken = true; break; }
          }
          if (!taken) return { floor: d.floor, x: s.x, z: s.z, ry: s.ry, act: s.act || d.defaultAct };
        }
        /* Overflow spots inside destination bounds */
        const [bx0, bz0, bx1, bz1] = d.bounds;
        const grid = CAMPUS_GRIDS[d.floor] || groundNav;
        for (let z = bz0 + 1; z <= bz1 - 1; z += 1.4) {
          for (let x = bx0 + 1; x <= bx1 - 1; x += 1.4) {
            const ix = Math.round(x - CG_X0), iz = Math.round(z - CG_Z0);
            if (ix < 0 || ix >= CG_NX || iz < 0 || iz >= CG_NZ || grid[iz * CG_NX + ix]) continue;
            return { floor: d.floor, x, z, ry: d.Key === 'mosque' ? -HP : face(x, z, d.center[0], d.center[1]), act: d.defaultAct };
          }
        }
        return { floor: d.floor, x: d.center[0], z: d.center[1], ry: 0, act: d.defaultAct };
      }
    });

    /* Add Office Front Steps at (10.5, 14.2..15.5) so entry from ground (-0.5) to F1 (0.0) looks seamless */
    for (let s = 0; s < 3; s++) {
      B(scene, 4.2, .16, .55, 10.5, -.50 + s * .16, 15.35 - s * .45, '#dcd5c7');
    }

    /* ---------------------------------------------------------------------- */
    /* 3. NEW CHARACTER ANIMATIONS (pray, jog, eat, wudhu, arcade)            */
    /* ---------------------------------------------------------------------- */
    core.registerCustomAnimations((p, t) => {
      const T = t + p.ph, [L, R] = p.arms, sin = Math.sin;
      switch (p.act) {
        case 'pray': {
          /* Respectful standing Qiyam (hands folded over chest) -> Ruku bow -> Qiyam cycle */
          resetPose(p);
          const cyc = (T * 0.22) % 1;
          if (cyc < 0.65) {
            /* Qiyam standing facing Qibla */
            armTo(L, -.65, -1.55, .38);
            armTo(R, -.68, -1.62, .42);
            p.head.rotation.x = .22;
          } else if (cyc < 0.88) {
            /* Ruku (bowing smoothly with hands on knees) */
            const k = Math.min(1, (cyc - 0.65) / 0.08);
            p.spine.rotation.x = 1.15 * k;
            p.head.rotation.x = -.25 * k;
            armTo(L, -.85 * k, -.15, .08);
            armTo(R, -.85 * k, -.15, .08);
          } else {
            /* I'tidal rising back to standing */
            const k = Math.max(0, 1 - (cyc - 0.88) / 0.12);
            p.spine.rotation.x = 1.15 * k;
            armTo(L, -.65 * (1 - k), -1.4 * (1 - k), .3 * (1 - k));
            armTo(R, -.65 * (1 - k), -1.4 * (1 - k), .3 * (1 - k));
          }
          return true;
        }
        case 'wudhu': {
          resetPose(p);
          p.spine.rotation.x = .26;
          p.head.rotation.x = .28;
          const w = sin(T * 5.2) * .18;
          armTo(L, -.78 + w, -1.15 - w, .18);
          armTo(R, -.78 - w, -1.15 + w, .18);
          return true;
        }
        case 'eat': {
          resetPose(p);
          sitPose(p, .52);
          const bite = Math.max(0, sin(T * 1.15)) ** 3;
          armTo(L, -.55, -1.0, -.12);
          armTo(R, -.55 - .55 * bite, -1.05 - .95 * bite, -.15);
          p.head.rotation.x = .18 - .1 * bite;
          p.head.rotation.y = sin(T * .5) * .16;
          return true;
        }
        case 'arcade': {
          resetPose(p);
          p.spine.rotation.x = .14 + sin(T * 4) * .03;
          armTo(L, -.72 + sin(T * 14) * .08, -.95 + sin(T * 17) * .12, -.08);
          armTo(R, -.72 + sin(T * 16 + 1) * .08, -.95 + sin(T * 19) * .12, -.08);
          p.head.rotation.y = sin(T * 2.6) * .12;
          return true;
        }
        case 'jog': {
          resetPose(p);
          const s = sin(T * 11.5);
          p.legs[0].thigh.rotation.x = s * .82;
          p.legs[1].thigh.rotation.x = -s * .82;
          p.legs[0].knee.rotation.x = Math.max(.15, s * 1.25);
          p.legs[1].knee.rotation.x = Math.max(.15, -s * 1.25);
          p.hip.position.y = .85 + Math.abs(Math.cos(T * 11.5)) * .07;
          p.spine.rotation.x = .14;
          armTo(L, -s * .72 - .25, -1.25, .08);
          armTo(R, s * .72 - .25, -1.25, .08);
          return true;
        }
      }
      return false;
    });

    /* ---------------------------------------------------------------------- */
    /* 4. POPULATE CAMPUS WITH 42 LIVELY INDONESIAN VISITORS & PEDESTRIANS    */
    /* ---------------------------------------------------------------------- */
    const SK = ['#7d4f33', '#9a6342', '#b57a52', '#c68a5e', '#d9a074', '#e2b48d'];
    const SHIRTS = ['#0f5c5a', '#c4532d', '#e0a52e', '#2f5bd3', '#6b4e9b', '#1f7a4c', '#d6457a', '#f3efe8', '#2c3e50'];
    const HIJABS = ['#0f5c5a', '#d98ba0', '#e0a52e', '#7a4b5e', '#3d63c9', '#8a8f6a', '#f2e6cf'];
    const HAIRS = ['short', 'side', 'curly', 'spiky', 'bob', 'long', 'ponytail', 'hijab'];

    const campusVisitors = [];
    const _vA = new THREE.Vector3(), _vB = new THREE.Vector3();

    function spawnVisitor(label, flr, x, z, ry, act, opts = {}) {
      const hair = opts.hair || pick(HAIRS);
      const cfg = {
        name: label,
        role: opts.role || 'Pengunjung',
        dept: 'visitor',
        guest: 1,
        act,
        skin: pick(SK),
        hair,
        hijab: hair === 'hijab' ? (opts.hijab || pick(HIJABS)) : undefined,
        shirt: opts.shirt || pick(SHIRTS),
        pants: opts.pants || pick(['#2d3440', '#dcd4c4', '#1d3b5c', '#4a4238']),
        longSleeve: hair === 'hijab' ? 1 : (rnd() > .5 ? 1 : 0),
        hold: opts.hold
      };
      const p = makePerson(cfg);
      p.ph = rnd() * 12;
      p.act = act;
      p.floor = flr;
      /* Attach shopping bag if shopper */
      if (opts.bag) {
        const bag = G(p.arms[0].hand, 0, -.16, .02);
        B(bag, .08, .26, .22, 0, 0, 0, pick(['#c4532d', '#e0a52e', '#0f5c5a', '#d6457a']));
      }
      floorWorldPos({ f: flr, x, z }, _vA);
      p.root.position.copy(_vA);
      p.root.rotation.y = ry;
      scene.add(p.root);

      const v = {
        p,
        kind: opts.kind || 'static',
        loop: opts.loop || null,
        loopIdx: opts.loopIdx || 0,
        segT: rnd(),
        speed: opts.speed || 1.55
      };
      campusVisitors.push(v);
      return v;
    }

    /* A. Mall Visitors: Walkers, Shoppers, Escalator Riders, Diners, Cinema & Arcade */
    const mallPromenadeLoop = [
      { f: 0, x: -3.5, z: -26.0 }, { f: 0, x: -8.5, z: -38.0 }, { f: 0, x: -24.0, z: -38.0 },
      { f: 0, x: -24.0, z: -60.0 }, { f: 0, x: -8.5, z: -60.0 }, { f: 0, x: 8.5, z: -60.0 },
      { f: 0, x: 24.0, z: -58.0 }, { f: 0, x: 24.0, z: -38.0 }, { f: 0, x: 8.5, z: -38.0 },
      { f: 0, x: 3.5, z: -26.0 }
    ];
    for (let i = 0; i < 6; i++) {
      spawnVisitor(`Shopper ${i + 1}`, 0, 0, -35, 0, 'walk', {
        kind: 'loop', loop: mallPromenadeLoop, loopIdx: (i * 2) % mallPromenadeLoop.length, speed: 1.45 + (i % 3) * .18, bag: true
      });
    }
    /* Mall Floor 2 & 3 Escalator + Gallery Loopers */
    const mallUpperLoop = [
      { f: 0, x: -10.8, z: -38.5 }, { f: 12, x: -10.8, z: -53.5 }, { f: 12, x: -22.0, z: -55.0 },
      { f: 12, x: -22.0, z: -33.0 }, { f: 12, x: 22.0, z: -33.0 }, { f: 12, x: 22.0, z: -55.0 },
      { f: 12, x: 10.8, z: -53.5 }, { f: 0, x: 10.8, z: -38.5 }
    ];
    for (let i = 0; i < 4; i++) {
      spawnVisitor(`MallF2 ${i + 1}`, 12, 0, -33, 0, 'walk', {
        kind: 'loop', loop: mallUpperLoop, loopIdx: (i * 2) % mallUpperLoop.length, speed: 1.35, bag: i % 2 === 0
      });
    }
    /* Stationary Mall Shoppers, Cafe Customers, Restaurant & Food Court Diners, Cinema & Arcade Players */
    spawnVisitor('Fashion A', 0, -28.0, -43.2, 0, 'talk', { bag: true });
    spawnVisitor('Fashion B', 0, -29.2, -43.2, PI, 'talk2', { hair: 'hijab' });
    spawnVisitor('Mart A', 0, -34.0, -66.0, 0, 'tabletTalk');
    spawnVisitor('Cafe A', 0, 26.1, -41.0, HP, 'relax', { hold: 'cup' });
    spawnVisitor('Cafe B', 0, 29.9, -41.0, -HP, 'relax', { hair: 'hijab' });
    spawnVisitor('Resto A', 0, 36.0, -64.9, 0, 'eat');
    spawnVisitor('Resto B', 0, 36.0, -63.1, PI, 'eat', { hair: 'hijab' });
    spawnVisitor('Food A', 12, 19.0, -66.0, HP, 'eat');
    spawnVisitor('Food B', 12, 21.0, -66.0, -HP, 'eat', { hair: 'hijab' });
    spawnVisitor('Food C', 12, 32.0, -57.0, HP, 'eat');
    spawnVisitor('Cinema A', 13, -36.2, -65.4, PI, 'relax');
    spawnVisitor('Cinema B', 13, -34.1, -65.4, PI, 'relax', { hair: 'hijab' });
    spawnVisitor('Cinema C', 13, -27.8, -61.8, PI, 'relax');
    spawnVisitor('Arcade A', 13, 36.0, -59.6, PI, 'arcade');
    spawnVisitor('Arcade B', 13, 20.0, -41.4, 0, 'arcade');
    spawnVisitor('SkyGarden A', 14, -30.0, -37.8, PI, 'relax');

    /* B. Mosque Worshippers & Courtyard Visitors */
    spawnVisitor('Imam', 0, 56.2, -2.8, -HP, 'pray', { shirt: '#f7f7f4', pants: '#e8e1d4', hair: 'cap' });
    spawnVisitor('Jamaah 1', 0, 64.5, -5.5, -HP, 'pray', { shirt: '#f3efe8' });
    spawnVisitor('Jamaah 2', 0, 64.5, -3.5, -HP, 'pray', { shirt: '#0f5c5a' });
    spawnVisitor('Jamaah 3', 0, 64.5, -1.5, -HP, 'pray', { shirt: '#e9e2d0' });
    spawnVisitor('Jamaah W1', 0, 68.0, 4.5, -HP, 'pray', { hair: 'hijab', hijab: '#fbf7f0', shirt: '#fbf7f0' });
    spawnVisitor('Jamaah W2', 0, 68.0, 6.2, -HP, 'pray', { hair: 'hijab', hijab: '#f2e6cf', shirt: '#f2e6cf' });
    spawnVisitor('Wudhu 1', 0, 85.0, -5.6, HP, 'wudhu', { shirt: '#f3efe8' });

    /* C. Park Joggers, Bench Sitters, Gazebo Friends & Campus Promenade Pedestrians */
    const jogPts = mosquePark.jogWaypoints.map(w => ({ f: 0, x: w.x, z: w.z }));
    for (let i = 0; i < 4; i++) {
      spawnVisitor(`Jogger ${i + 1}`, 0, jogPts[0].x, jogPts[0].z, 0, 'jog', {
        kind: 'jog', loop: jogPts, loopIdx: (i * 12) % jogPts.length, speed: 3.6 + (i % 2) * .4,
        shirt: pick(['#ff5964', '#2f5bd3', '#ffd84d', '#1f8f83'])
      });
    }
    spawnVisitor('Park A', 0, -68.5, 2.5, HP, 'relax', { hold: 'book' });
    spawnVisitor('Park B', 0, -74.5, -11.1, 0, 'relax', { hair: 'hijab' });
    spawnVisitor('Park C', 0, -37.0, 12.2, 0, 'eat');

    /* Cross-Campus Promenade Pedestrians connecting Park <-> Office <-> Mall <-> Mosque */
    const campusPromLoop = [
      { f: 0, x: -50.0, z: 1.5 }, { f: 0, x: -24.0, z: 1.5 }, { f: 0, x: -24.0, z: -21.0 },
      { f: 0, x: 0.0, z: -21.0 }, { f: 0, x: 22.0, z: -21.0 }, { f: 0, x: 44.0, z: -12.0 },
      { f: 0, x: 44.0, z: 2.0 }, { f: 0, x: 64.0, z: 14.0 }, { f: 0, x: 44.0, z: 2.0 },
      { f: 0, x: 21.2, z: 16.0 }, { f: 0, x: 10.5, z: 16.5 }, { f: 0, x: -24.0, z: 15.0 }
    ];
    for (let i = 0; i < 4; i++) {
      spawnVisitor(`Pedestrian ${i + 1}`, 0, 0, -21, 0, 'walk', {
        kind: 'loop', loop: campusPromLoop, loopIdx: (i * 3) % campusPromLoop.length, speed: 1.65
      });
    }

    /* D. Bustling Shoppers Entering & Exiting Mall + Crossing JPO Bridges (24 Active Shoppers!) */
    /* 1. Residents from Harmoni Residence & Sky Suites crossing JPO Selatan to shop at Grand Mall */
    const jpoSouthMallLoop = [
      { f: 0, x: -18.0, z: 54.0 }, { f: 0, x: -18.0, z: 38.4 }, { f: 0, x: -1.4, z: 38.2 },
      { f: 21, x: 4.1, z: 38.0 }, { f: 21, x: 6.0, z: 37.8 }, { f: 21, x: 6.0, z: 22.2 },
      { f: 21, x: 4.1, z: 22.0 }, { f: 0, x: -1.4, z: 21.8 }, { f: 0, x: 21.2, z: 16.0 },
      { f: 0, x: 21.2, z: -21.0 }, { f: 0, x: 0.0, z: -26.0 }, { f: 0, x: -8.0, z: -38.0 },
      { f: 0, x: -26.0, z: -38.0 }, { f: 0, x: 0.0, z: -36.0 }, { f: 0, x: 0.0, z: -26.0 },
      { f: 0, x: -24.0, z: -21.0 }, { f: 0, x: -24.0, z: 15.2 }, { f: 0, x: -1.4, z: 21.8 },
      { f: 21, x: 4.1, z: 22.0 }, { f: 21, x: 6.0, z: 22.2 }, { f: 21, x: 6.0, z: 37.8 },
      { f: 21, x: 4.1, z: 38.0 }, { f: 0, x: -1.4, z: 38.2 }, { f: 0, x: 68.0, z: 38.4 },
      { f: 0, x: 68.0, z: 42.5 }, { f: 0, x: -1.4, z: 38.4 }
    ];
    for (let i = 0; i < 8; i++) {
      spawnVisitor(`JPOShopper ${i + 1}`, 0, 6, 30, 0, 'walk', {
        kind: 'loop', loop: jpoSouthMallLoop, loopIdx: (i * 3) % jpoSouthMallLoop.length,
        speed: 1.72 + (i % 3) * .16, bag: true
      });
    }

    /* 2. West Townhouse Residents walking in & out of Mall West Entrance & Supermarket */
    const westMallShopperLoop = [
      { f: 0, x: -73.0, z: -58.0 }, { f: 0, x: -73.0, z: -25.5 }, { f: 0, x: -27.5, z: -25.5 },
      { f: 0, x: -27.5, z: -35.0 }, { f: 0, x: -32.0, z: -43.0 }, { f: 0, x: -22.0, z: -58.0 },
      { f: 0, x: -32.0, z: -63.0 }, { f: 0, x: -12.0, z: -56.0 }, { f: 0, x: 0.0, z: -32.0 },
      { f: 0, x: 0.0, z: -22.0 }, { f: 0, x: -27.5, z: -25.5 }, { f: 0, x: -73.0, z: -25.5 }
    ];
    for (let i = 0; i < 6; i++) {
      spawnVisitor(`WestShopper ${i + 1}`, 0, -27.5, -28, 0, 'walk', {
        kind: 'loop', loop: westMallShopperLoop, loopIdx: (i * 2) % westMallShopperLoop.length,
        speed: 1.65 + (i % 2) * .2, bag: true
      });
    }

    /* 3. East Emerald Apartment Shoppers walking cleanly via Landscaped South-East Garden Plaza into Mall */
    const eastMallShopperLoop = [
      { f: 0, x: 76.5, z: -48.0 }, { f: 0, x: 60.0, z: -34.0 }, { f: 0, x: 52.0, z: -26.0 },
      { f: 0, x: 27.5, z: -26.0 }, { f: 0, x: 26.0, z: -38.0 }, { f: 0, x: 26.0, z: -56.0 },
      { f: 0, x: 0.0,  z: -36.0 }, { f: 0, x: 27.5, z: -26.0 }, { f: 0, x: 52.0, z: -26.0 },
      { f: 0, x: 60.0, z: -34.0 }
    ];
    for (let i = 0; i < 6; i++) {
      spawnVisitor(`EastShopper ${i + 1}`, 0, 45, -50, 0, 'walk', {
        kind: 'loop', loop: eastMallShopperLoop, loopIdx: (i * 2) % eastMallShopperLoop.length,
        speed: 1.68 + (i % 3) * .15, bag: true
      });
    }

    /* 4. North Bukit Villas Residents crossing JPO Utara & walking along Puri Townhouse sidewalk into Mall */
    const northJpoMallLoop = [
      { f: 0, x: 18.0, z: -90.2 }, { f: 0, x: -9.3, z: -89.4 }, { f: 22, x: -3.9, z: -89.2 },
      { f: 22, x: -2.0, z: -89.0 }, { f: 22, x: -2.0, z: -77.2 }, { f: 22, x: -3.9, z: -77.0 },
      { f: 0, x: -9.3, z: -76.8 }, { f: 0, x: -57.2, z: -76.5 }, { f: 0, x: -57.2, z: -25.5 },
      { f: 0, x: -27.5, z: -28.0 }, { f: 0, x: -8.0, z: -38.0 }, { f: 0, x: -27.5, z: -28.0 },
      { f: 0, x: -57.2, z: -25.5 }, { f: 0, x: -57.2, z: -76.5 }, { f: 0, x: -9.3, z: -76.8 },
      { f: 22, x: -3.9, z: -77.0 }, { f: 22, x: -2.0, z: -77.2 }, { f: 22, x: -2.0, z: -89.0 },
      { f: 22, x: -3.9, z: -89.2 }, { f: 0, x: -9.3, z: -89.4 }, { f: 0, x: -36.0, z: -90.2 }
    ];
    for (let i = 0; i < 4; i++) {
      spawnVisitor(`NorthShopper ${i + 1}`, 22, -2, -83, 0, 'walk', {
        kind: 'loop', loop: northJpoMallLoop, loopIdx: (i * 5) % northJpoMallLoop.length,
        speed: 1.75, bag: true
      });
    }

    /* 5. Basement B1 Parking Shoppers walking from Parked Cars into Underground Mall Lift Lobby */
    const b1LiftLoop = [
      { f: -1, x: -28.0, z: -64.0 }, { f: -1, x: 0.0, z: -60.0 }, { f: -1, x: 28.0, z: -64.0 }, { f: -1, x: 0.0, z: -56.0 }
    ];
    for (let i = 0; i < 4; i++) {
      spawnVisitor(`BasementShopper ${i + 1}`, -1, 0, -60, 0, 'walk', {
        kind: 'loop', loop: b1LiftLoop, loopIdx: i, speed: 1.35, bag: true
      });
    }

    /* North Ring Road Traffic behind Mall (z = -81.2 eastbound, z = -84.8 westbound) */
    const northTraffic = [];
    const N_SPAN = 220;
    for (const [lz, dir, spd] of [[-81.2, 1, 7.6], [-84.8, -1, 7.8]]) {
      for (let i = 0; i < 5; i++) {
        const tp = pick(['sedan', 'suv', 'mpv', 'taxi', 'van']);
        const mesh = core.makeCar(tp, tp === 'taxi' ? '#2d5fb8' : pick(['#f0ede6', '#2b4c7e', '#b83c2b', '#285e4c', '#1d2428']));
        const x = -N_SPAN / 2 + i * (N_SPAN / 5);
        mesh.position.set(x, -.52, lz);
        mesh.rotation.y = dir === 1 ? 0 : PI;
        scene.add(mesh);
        northTraffic.push({ mesh, x, dir, speed: spd });
      }
    }

    /* ---------------------------------------------------------------------- */
    /* 5. DAY/NIGHT CYCLE, CAMPUS SCHEDULES & CONFIGURABLE EMPLOYEE ROUTINES  */
    /* ---------------------------------------------------------------------- */
    /* Sim clock: starts at 09:00 (540 min). Time speed multiplier allows live 24h cycle */
    let simTotalMinutes = 9 * 60;
    let timeSpeedMinPerSec = 1.0; // Default: 1 sim minute per real second (adjustable 0.2x, 1x, 4x, 12x)
    let autoDayNight = true;
    let manualNightOverride = null; // null = follow auto cycle; boolean = manual override

    /* Configurable Employee Campus Routines (including 15:00 Commute Home!) */
    const routineCfg = {
      goHomeAt15: true,    // At 15:00 (until 08:00), all 30 employees commute home to Houses & Apartments!
      mosquePrayer: true,  // Selected subset visits Mosque at Dhuhr (during work hours)
      lunchCampus: true    // Selected subset visits Mall Food Court / Cafe / Park at 12:05-13:00
    };
    const PRAYER_GROUP_NAMES = new Set(['Andi', 'Rizky', 'Fajar', 'Arif', 'Naufal', 'Farhan', 'Siti', 'Nadia', 'Intan', 'Rani', 'Dewi']);
    const LUNCH_GROUP_MAP = {
      Bagas: 'mall_food', Dinda: 'mall_food', Dimas: 'mall_food', Gilang: 'mall_cafe',
      Tania: 'mall_cafe', Putri: 'park', Aldi: 'park', Yoga: 'mall_resto'
    };
    let lastRoutineBucket = '';

    function applyCampusRoutines(minuteOfDay, activePrayerWindow) {
      /* 15:00 (900 min) to 07:59 (479 min): Jam Pulang Kantor -> Karyawan pulang ke Rumah & Apartemen masing-masing */
      const isOffHoursHome = routineCfg.goHomeAt15 && (minuteOfDay >= 900 || minuteOfDay < 480);
      const isPrayerTime = !isOffHoursHome && routineCfg.mosquePrayer && (activePrayerWindow === 'dhuhr' || activePrayerWindow === 'asr' || activePrayerWindow === 'maghrib');
      const isLunchTime = !isOffHoursHome && routineCfg.lunchCampus && !isPrayerTime && minuteOfDay >= 725 && minuteOfDay <= 780;
      const bucket = isOffHoursHome ? 'go_home_15' : (isPrayerTime ? `pray:${activePrayerWindow}` : (isLunchTime ? 'lunch' : 'work'));
      if (bucket === lastRoutineBucket) return;
      const prevBucket = lastRoutineBucket;
      lastRoutineBucket = bucket;

      if (bucket === 'go_home_15' && prevBucket && prevBucket !== 'go_home_15') {
        recordCommand('Jadwal Kantor', 'Pukul 15:00: Jam kerja selesai, seluruh karyawan NCM pulang menuju rumah & apartemen masing-masing.');
      } else if (bucket === 'work' && prevBucket === 'go_home_15') {
        recordCommand('Jadwal Kantor', 'Pukul 08:00: Jam kerja dimulai, karyawan berangkat dari rumah & apartemen menuju kantor NCM.');
      }

      for (const p of employees) {
        /* Never override explicit manual CEO commands! */
        if (p.cmdActive) continue;

        if (isOffHoursHome && p.residence) {
          const r = p.residence;
          core.startAutoRoutineMove(p, 0, r.x, r.z, r.ry, 'home', 'relax', 'home', `Pulang kerja & beristirahat di ${r.label}`);
        } else if (isPrayerTime && PRAYER_GROUP_NAMES.has(p.cfg.name)) {
          const slot = core.claimSlotFor('mosque', p);
          core.startAutoRoutineMove(p, slot.floor, slot.x, slot.z, slot.ry, 'mosque', 'pray', 'mosque', `Ibadah shalat berjamaah di Masjid Al-Nusantara`);
        } else if (isLunchTime && LUNCH_GROUP_MAP[p.cfg.name]) {
          const dk = LUNCH_GROUP_MAP[p.cfg.name];
          const slot = core.claimSlotFor(dk, p);
          core.startAutoRoutineMove(p, slot.floor, slot.x, slot.z, slot.ry, DESTS[dk].state, slot.act, dk, `Istirahat siang di ${DESTS[dk].label}`);
        } else if (p.routineActive) {
          /* Routine / Off-hours ended -> commute back to Office desk naturally */
          p.routineActive = false;
          if (p === rizky) {
            core.startAutoRoutineMove(p, 1, -6.2, 6.3, 0, 'working', 'walk', 'pm', p.home.task);
            p.routineActive = false;
          } else {
            core.startAutoRoutineMove(p, p.home.floor, p.home.x, p.home.z, p.home.ry, 'working', p.home.act, p.home.locKey, p.home.task);
            p.routineActive = false;
          }
        }
      }
    }

    /* Smooth 24-Hour Sky, Sun & Lighting Evaluator */
    const cDaySky = new THREE.Color('#cfe0dc');
    const cSunsetSky = new THREE.Color('#d99b78');
    const cNightSky = new THREE.Color('#16212b');
    const tmpSky = new THREE.Color();

    function computeNightFactor(minuteOfDay) {
      if (manualNightOverride !== null) return manualNightOverride ? 1 : 0;
      if (!autoDayNight) return 0;
      const h = minuteOfDay / 60;
      if (h >= 6.5 && h <= 17.2) return 0;
      if (h > 17.2 && h < 18.8) return (h - 17.2) / 1.6;
      if (h >= 18.8 || h <= 5.0) return 1;
      return 1 - (h - 5.0) / 1.5; // 05:00..06:30 dawn
    }

    function updateDayNightLighting(minuteOfDay, nightFactor) {
      const h = minuteOfDay / 60;
      const isGolden = manualNightOverride === null && ((h > 16.8 && h < 18.5) || (h > 5.2 && h < 6.4));
      if (isGolden) {
        const gAmt = Math.sin(((h > 12 ? h - 16.8 : h - 5.2) / 1.6) * PI);
        tmpSky.copy(cDaySky).lerp(cNightSky, nightFactor).lerp(cSunsetSky, Math.max(0, gAmt * 0.55));
      } else {
        tmpSky.copy(cDaySky).lerp(cNightSky, nightFactor);
      }
      scene.background.copy(tmpSky);
      scene.fog.color.copy(tmpSky);

      /* Sync UI dark theme when nightFactor crosses 0.55 */
      const wantDark = nightFactor > 0.55;
      if ((document.documentElement.dataset.theme === 'dark') !== wantDark) {
        document.documentElement.dataset.theme = wantDark ? 'dark' : 'light';
        const tBtn = document.getElementById('tTheme');
        if (tBtn) tBtn.setAttribute('aria-pressed', String(wantDark));
      }

      /* Sun arc across the Indonesian sky (East +x morning -> Zenith -> West -x afternoon) */
      const dayProg = Math.max(0, Math.min(1, (h - 5.8) / 12.4));
      const sunAng = dayProg * PI;
      if (nightFactor < 0.95 && manualNightOverride === null) {
        sun.position.set(Math.cos(sunAng) * 62, Math.max(18, Math.sin(sunAng) * 68), 24);
      } else {
        sun.position.set(34, 60, 22);
      }
      sun.intensity = 2.1 * (1 - nightFactor) + 0.58 * nightFactor;
      sun.color.set(isGolden ? '#ffb978' : (nightFactor > 0.5 ? '#93b7e8' : '#ffe9c9'));
      hemi.intensity = 0.95 * (1 - nightFactor) + 0.52 * nightFactor;
      hemi.color.set(nightFactor > 0.5 ? '#7a95ba' : '#fff6e6');
      hemi.groundColor.set(nightFactor > 0.5 ? '#253038' : '#9db3a8');
      fill.intensity = 0.45 * (1 - nightFactor) + 0.25 * nightFactor;

      for (const pl of nightLights) pl.intensity = nightFactor * 6.2;
      roofCoveMat.emissiveIntensity = 0.65 + nightFactor * 1.15;
      clerestoryMat.emissiveIntensity = 0.55 + nightFactor * 0.95;
      HEADLIGHT_M.emissiveIntensity = 0.6 + nightFactor * 1.8;
      TAILLIGHT_M.emissiveIntensity = 0.5 + nightFactor * 1.5;
      lampBulbMat.emissiveIntensity = 0.35 + nightFactor * 1.85;
    }

    /* ---------------------------------------------------------------------- */
    /* 6. EXPAND CAMERA MODES, TOOLBAR, CEO DASHBOARD & ADHAN ADMIN UI        */
    /* ---------------------------------------------------------------------- */
    Object.assign(MODES, {
      campus:  { f2: new THREE.Vector3(0, FLOOR_H, 0), target: new THREE.Vector3(2, 2.5, -4), zoom: .33, name: 'Kawasan Kampus', roof: true, walls: true, mallFloor: 'all' },
      housing: { f2: new THREE.Vector3(0, FLOOR_H, 0), target: new THREE.Vector3(14, 2.2, 46), zoom: .54, name: 'Hunian & JPO', roof: true, walls: true, mallFloor: 'all' },
      mall:    { f2: new THREE.Vector3(0, FLOOR_H, 0), target: new THREE.Vector3(0, 5.2, -50), zoom: .68, name: 'Grand Nusantara Mall (3 Lt.)', roof: true, walls: true, mallFloor: 'all' },
      mallb1:  { f2: new THREE.Vector3(0, FLOOR_H, 0), target: new THREE.Vector3(-4, -3.5, -52), zoom: .64, name: 'Basement B1: Terowongan Parkir Mall', roof: false, walls: false, mallFloor: 'b1' },
      mall1:   { f2: new THREE.Vector3(0, FLOOR_H, 0), target: new THREE.Vector3(0, 1.0, -50), zoom: .78, name: 'Mall Lt. 1: Atrium, Butik & Mart', roof: false, walls: false, mallFloor: '1' },
      mall2:   { f2: new THREE.Vector3(0, FLOOR_H, 0), target: new THREE.Vector3(0, 4.5, -50), zoom: .78, name: 'Mall Lt. 2: Food Court & Lifestyle', roof: false, walls: false, mallFloor: '2' },
      mall3:   { f2: new THREE.Vector3(0, FLOOR_H, 0), target: new THREE.Vector3(0, 8.6, -50), zoom: .78, name: 'Mall Lt. 3: Cinema XXI & Arcade', roof: false, walls: false, mallFloor: '3' },
      mosque:  { f2: new THREE.Vector3(0, FLOOR_H, 0), target: new THREE.Vector3(69, 2.8, 0), zoom: .90, name: 'Masjid Al-Nusantara', roof: true, walls: true, mallFloor: 'all' },
      park:    { f2: new THREE.Vector3(0, FLOOR_H, 0), target: new THREE.Vector3(-58, 1.2, 0), zoom: .86, name: 'Taman Nusantara Hijau', roof: true, walls: true, mallFloor: 'all' }
    });
    for (const k of ['campus', 'housing', 'mall', 'mallb1', 'mall1', 'mall2', 'mall3', 'mosque', 'park']) ALL_MODES.add(k);

    /* Refresh <select> destination menus so CEO can send employees to any Mall, Mosque, or Park zone */
    const grpDestEl = document.getElementById('grpDest');
    const empDestSelEl = document.getElementById('empDestSel');
    if (grpDestEl && empDestSelEl) {
      const grpCampus = document.createElement('optgroup'); grpCampus.label = 'Kawasan Kampus (Mall, Masjid & Taman)';
      const empCampus = document.createElement('optgroup'); empCampus.label = 'Kawasan Kampus (Mall, Masjid & Taman)';
      for (const [dk, d] of Object.entries(CAMPUS_DESTS)) {
        const o1 = document.createElement('option'); o1.value = dk; o1.textContent = d.label; grpCampus.append(o1);
        const o2 = document.createElement('option'); o2.value = dk; o2.textContent = d.label; empCampus.append(o2);
      }
      grpDestEl.append(grpCampus);
      empDestSelEl.append(empCampus);
    }

    /* Wire up Campus UI Controls in index.html */
    const citySel = document.getElementById('adhanCity');
    const adhanEnableChk = document.getElementById('adhanEnabled');
    const ambEnableChk = document.getElementById('ambEnabled');
    const volRange = document.getElementById('adhanVol');
    const volVal = document.getElementById('adhanVolVal');
    const radRange = document.getElementById('adhanRad');
    const radVal = document.getElementById('adhanRadVal');
    const prayForm = document.getElementById('prayerTimeForm');
    const testAdhanBtn = document.getElementById('testAdhanBtn');
    const stopAdhanBtn = document.getElementById('stopAdhanBtn');
    const adhanStatusBadge = document.getElementById('adhanLiveStatus');
    const nextPrayerEl = document.getElementById('nextPrayerInfo');

    const timeSlider = document.getElementById('campusTimeRange');
    const speedSel = document.getElementById('campusSpeedSel');
    const mallStatusEl = document.getElementById('statMallOpen');
    const officeStatusEl = document.getElementById('statOfficeOpen');
    const campusPopEl = document.getElementById('statCampusPop');
    const mallFloorSel = document.getElementById('mallFloorInspect');

    const rtHomeChk = document.getElementById('rtHomeChk');
    const rtMosqueChk = document.getElementById('rtMosqueChk');
    const rtLunchChk = document.getElementById('rtLunchChk');

    function syncPrayerInputs() {
      const sched = adhan.getScheduleStrings();
      for (const p of adhan.PRAYERS) {
        const inp = document.getElementById(`pt_${p.id}`);
        if (inp) inp.value = sched[p.id];
      }
    }

    if (citySel) {
      for (const [k, c] of Object.entries(adhan.CITIES)) {
        const opt = document.createElement('option');
        opt.value = k; opt.textContent = c.name;
        citySel.append(opt);
      }
      citySel.value = 'jakarta';
      citySel.addEventListener('change', () => {
        adhan.setCity(citySel.value);
        syncPrayerInputs();
        recordCommand('Adzan Admin', `Jadwal waktu shalat diperbarui sesuai lokasi ${adhan.CITIES[citySel.value].name}.`);
      });
    }
    syncPrayerInputs();

    if (adhanEnableChk) {
      adhanEnableChk.addEventListener('change', () => {
        adhan.setEnabled(adhanEnableChk.checked);
        recordCommand('Adzan Admin', adhanEnableChk.checked ? 'Sistem Adzan Otomatis diaktifkan.' : 'Sistem Adzan Otomatis dinonaktifkan.');
      });
    }
    if (ambEnableChk) {
      ambEnableChk.addEventListener('change', () => adhan.setAmbience(ambEnableChk.checked));
    }
    if (volRange) {
      volRange.addEventListener('input', () => {
        const v = Number(volRange.value);
        adhan.setVolume(v / 100);
        if (volVal) volVal.textContent = `${v}%`;
      });
    }
    if (radRange) {
      radRange.addEventListener('input', () => {
        const r = Number(radRange.value);
        adhan.setSoundRadius(r);
        if (radVal) radVal.textContent = `${r}m`;
      });
    }
    if (prayForm) {
      prayForm.addEventListener('submit', e => {
        e.preventDefault();
        const updated = {};
        for (const p of adhan.PRAYERS) {
          const inp = document.getElementById(`pt_${p.id}`);
          if (inp && inp.value) updated[p.id] = inp.value;
        }
        adhan.updatePrayerTimes(updated);
        syncPrayerInputs();
        recordCommand('Adzan Admin', 'Jadwal 5 waktu shalat berhasil disimpan.');
      });
    }
    if (testAdhanBtn) {
      testAdhanBtn.addEventListener('click', () => {
        adhan.playAdhan('dhuhr', true);
      });
    }
    if (stopAdhanBtn) {
      stopAdhanBtn.addEventListener('click', () => {
        adhan.stopAdhan(false);
      });
    }
    if (timeSlider) {
      timeSlider.addEventListener('input', () => {
        const dayBase = Math.floor(simTotalMinutes / 1440) * 1440;
        simTotalMinutes = dayBase + Number(timeSlider.value);
        manualNightOverride = null;
        hudTimer = 1;
      });
    }
    document.querySelectorAll('[data-timejump]').forEach(btn => {
      btn.addEventListener('click', () => {
        const mins = Number(btn.dataset.timejump);
        const dayBase = Math.floor(simTotalMinutes / 1440) * 1440;
        simTotalMinutes = dayBase + mins;
        manualNightOverride = null;
        hudTimer = 1;
        if (timeSlider) timeSlider.value = String(mins);
        recordCommand('Kampus', `Waktu simulasi diatur ke ${adhan.minToHHMM(mins)}.`);
      });
    });
    if (speedSel) {
      speedSel.addEventListener('change', () => {
        timeSpeedMinPerSec = Number(speedSel.value);
      });
    }
    if (mallFloorSel) {
      mallFloorSel.addEventListener('change', () => {
        const v = mallFloorSel.value;
        if (v === 'all') setMode('mall');
        else if (v === 'b1') setMode('mallb1');
        else if (v === '4') { mall.setMallFloorView('4', true); setMode('mall', { keepRoof: true }); }
        else setMode(`mall${v}`);
      });
    }
    if (rtHomeChk)   rtHomeChk.addEventListener('change', () => { routineCfg.goHomeAt15 = rtHomeChk.checked; lastRoutineBucket = ''; });
    if (rtMosqueChk) rtMosqueChk.addEventListener('change', () => { routineCfg.mosquePrayer = rtMosqueChk.checked; lastRoutineBucket = ''; });
    if (rtLunchChk)  rtLunchChk.addEventListener('change', () => { routineCfg.lunchCampus = rtLunchChk.checked; lastRoutineBucket = ''; });

    document.getElementById('actHome')?.addEventListener('click', () => {
      const sel = core.getSelected();
      if (sel) core.sendEmployeesTo([sel], 'home', { source: 'Panel NPC' });
    });

    /* Quick Campus Action Buttons on Employee Card */
    document.getElementById('actMall')?.addEventListener('click', () => {
      const sel = core.getSelected();
      if (sel) core.sendEmployeesTo([sel], 'mall_atrium', { source: 'Panel NPC' });
    });
    document.getElementById('actMosque')?.addEventListener('click', () => {
      const sel = core.getSelected();
      if (sel) core.sendEmployeesTo([sel], 'mosque', { source: 'Panel NPC' });
    });
    document.getElementById('actPark')?.addEventListener('click', () => {
      const sel = core.getSelected();
      if (sel) core.sendEmployeesTo([sel], 'park', { source: 'Panel NPC' });
    });

    /* Extend Chat Parser with Adhan & Campus Camera Voice/Text Shortcuts */
    core.registerCustomChatHandler((low, raw, source) => {
      if (/\b(kumandangkan\s+adzan|putar\s+adzan|tes\s+adzan|bunyikan\s+adzan|play\s+adhan)\b/.test(low)) {
        adhan.playAdhan('dhuhr', true);
        return true;
      }
      if (/\b(hentikan\s+adzan|matikan\s+adzan|stop\s+adzan|stop\s+adhan)\b/.test(low)) {
        adhan.stopAdhan(false);
        recordCommand(source, 'Kumandang adzan dihentikan.');
        return true;
      }
      if (/^(jam\s+pulang|waktunya\s+pulang|pulang\s+kantor)$/.test(low)) {
        const dayBase = Math.floor(simTotalMinutes / 1440) * 1440;
        simTotalMinutes = dayBase + 900; // 15:00
        manualNightOverride = null;
        hudTimer = 1;
        return true;
      }
      if (/^(lihat\s+parkir\s+mall|lihat\s+terowongan|lihat\s+basement|parkir\s+bawah\s+tanah)$/.test(low)) {
        setMode('mallb1');
        recordCommand(source, 'Menampilkan Terowongan & Parkir Bawah Tanah Mall (Basement B1).');
        return true;
      }
      return false;
    });

    /* Hook into Manual Night Toggle button so clicking Malam toggles manual override cleanly */
    core.onManualThemeToggle(on => {
      manualNightOverride = on;
    });

    /* Hook into Mode / Roof changes so Mall & Mosque roofs respond harmoniously */
    core.onModeOrRoofChange((curMode, curRoofOn) => {
      const cfg = MODES[curMode];
      if (cfg && cfg.mallFloor) {
        mall.setMallFloorView(cfg.mallFloor, curRoofOn);
        if (mallFloorSel) mallFloorSel.value = cfg.mallFloor;
      } else {
        mall.setMallFloorView('all', curRoofOn);
      }
      mosquePark.setMosqueRoofVisible(curRoofOn);
    });

    /* ---------------------------------------------------------------------- */
    /* 7. MASTER PER-FRAME UPDATE FOR ENTIRE URBAN CAMPUS                     */
    /* ---------------------------------------------------------------------- */
    let hudTimer = 0;

    function updateCampus(delta, simDt, simT, camDir, wallsFull, roofOn, paused) {
      /* Advance 24h Campus Clock */
      if (!paused) {
        simTotalMinutes += simDt * timeSpeedMinPerSec;
      }
      const minuteOfDay = ((Math.floor(simTotalMinutes) % 1440) + 1440) % 1440;
      const nightFactor = computeNightFactor(minuteOfDay);

      updateDayNightLighting(minuteOfDay, nightFactor);

      /* Update Adhan System & Mosque Spatial Audio */
      const adhanState = adhan.update(simTotalMinutes, controls.target.x, controls.target.z, paused);

      /* Update Campus Routines based on Time of Day & Prayer Window */
      if (!paused) {
        applyCampusRoutines(minuteOfDay, adhanState.activeWindow);
      }

      /* Update Mall, Mosque, Park, Real Estate, Apartments, JPO & Mall Shopper Cars */
      const hideRoomsNow = document.body.classList.contains('hide-rooms');
      const curModeNow = core.getMode();
      mall.updateMall(simT, simDt, camDir, wallsFull, nightFactor);
      mosquePark.updateMosqueAndPark(simT, camDir, wallsFull, nightFactor, adhanState.adhanPlaying);
      if (district) {
        district.updateRealEstateAndJPO(simDt, nightFactor, !hideRoomsNow && curModeNow !== '1' && curModeNow !== '2');
      }

      /* Update North Ring Road Traffic */
      if (simDt > 0) {
        const half = N_SPAN / 2;
        for (const v of northTraffic) {
          v.x += v.dir * v.speed * simDt;
          if (v.x > half) v.x -= N_SPAN;
          if (v.x < -half) v.x += N_SPAN;
          v.mesh.position.x = v.x;
          for (const w of v.mesh.userData.wheels || []) w.rotation.z -= simDt * v.speed * 2.8;
        }
      }

      /* Update 42 Campus Visitors (Shoppers, Escalator Riders, Joggers, Worshippers) */
      const curMode = core.getMode();
      const mView = mall.getMallFloorView().mallViewFloor;
      for (const v of campusVisitors) {
        const p = v.p;
        /* Floor visibility check when inspecting specific Mall floors */
        let vis = curMode !== '1' && curMode !== '2';
        if (vis && mView !== 'all') {
          const mf = p.floor === -1 ? 'b1' : (p.floor === 0 ? '1' : (p.floor === 12 ? '2' : (p.floor === 13 ? '3' : '4')));
          if (p.root.position.z < -27 && mf !== mView) vis = false;
        } else if (vis && mView === 'all' && p.floor === -1) {
          vis = false; // Underground B1 shoppers hidden until Basement B1 cutaway is opened
        }
        p.root.visible = vis;
        if (!vis) continue;

        if ((v.kind === 'loop' || v.kind === 'jog') && v.loop && v.loop.length > 1) {
          const A = v.loop[v.loopIdx];
          const Bpt = v.loop[(v.loopIdx + 1) % v.loop.length];
          floorWorldPos(A, _vA);
          floorWorldPos(Bpt, _vB);
          const dist = Math.max(0.2, _vA.distanceTo(_vB));
          v.segT += (simDt * v.speed) / dist;
          while (v.segT >= 1) {
            v.segT -= 1;
            v.loopIdx = (v.loopIdx + 1) % v.loop.length;
          }
          const A2 = v.loop[v.loopIdx];
          const B2 = v.loop[(v.loopIdx + 1) % v.loop.length];
          floorWorldPos(A2, _vA);
          floorWorldPos(B2, _vB);
          p.root.position.lerpVectors(_vA, _vB, v.segT);
          p.floor = v.segT > 0.5 ? B2.f : A2.f;
          const ry = Math.atan2(_vB.x - _vA.x, _vB.z - _vA.z);
          p.root.rotation.y = ry;
          if (v.kind === 'jog') {
            p.act = 'jog';
            animatePerson(p, simT);
          } else {
            walkPose(p, simT * 8.5 + p.ph, simDt > 0 ? 1 : 0);
          }
        } else {
          animatePerson(p, simT);
        }
      }

      /* Label visibility for Mall & Campus zones */
      const hideRooms = document.body.classList.contains('hide-rooms');
      const showCampusLabels = !hideRooms && curMode !== '1' && curMode !== '2';
      for (const o of mosquePark.campusLabels) o.visible = showCampusLabels;
      for (const [flr, arr] of Object.entries(mall.mallLabels)) {
        const showThis = showCampusLabels && (
          (mView === 'all' && (flr === '1' || !mall.getMallFloorView().mallRoofVisible || flr === '4'))
          || mView === flr
        );
        for (const o of arr) o.visible = showThis;
      }

      /* Update Clock & Campus Status HUD periodically */
      const clockEl = document.getElementById('clock');
      const hhmm = adhan.minToHHMM(minuteOfDay);
      if (clockEl && clockEl.textContent !== hhmm) clockEl.textContent = hhmm;

      hudTimer += delta;
      if (hudTimer > 0.35) {
        hudTimer = 0;
        if (timeSlider && document.activeElement !== timeSlider) {
          timeSlider.value = String(minuteOfDay);
        }
        if (adhanStatusBadge) {
          if (adhanState.adhanPlaying) {
            const pLabel = adhan.PRAYERS.find(x => x.id === adhanState.activePrayerId)?.label || 'Shalat';
            adhanStatusBadge.textContent = `ADZAN BERKUMANDANG: ${pLabel}`;
            adhanStatusBadge.className = 'badge badge-ceo';
          } else if (!adhanState.enabled) {
            adhanStatusBadge.textContent = 'Nonaktif';
            adhanStatusBadge.className = 'badge badge-moving';
          } else {
            adhanStatusBadge.textContent = `Aktif · Audibilitas ${Math.round(adhanState.audibility * 100)}%`;
            adhanStatusBadge.className = 'badge badge-working';
          }
        }
        if (nextPrayerEl) {
          nextPrayerEl.textContent = `Berikutnya: ${adhanState.nextPrayer.label} pukul ${adhanState.nextTimeStr}`;
        }
        if (mallStatusEl) {
          const mallOpen = minuteOfDay >= 600 && minuteOfDay < 1320; // 10:00..22:00
          mallStatusEl.textContent = mallOpen ? 'BUKA (10:00-22:00)' : 'TUTUP (Buka 10:00)';
        }
        if (officeStatusEl) {
          const offOpen = minuteOfDay >= 480 && minuteOfDay < 900; // 08:00..15:00
          officeStatusEl.textContent = offOpen ? 'Jam Kerja (08:00-15:00)' : 'Jam Pulang (15:00+)';
        }
        if (campusPopEl) {
          const inHome = employees.filter(e => e.locKey === 'home' || e.goalLoc === 'home' || e.state === 'home').length;
          const inMall = employees.filter(e => String(e.locKey).startsWith('mall')).length;
          const inMosque = employees.filter(e => String(e.locKey).startsWith('mosque')).length;
          const inPark = employees.filter(e => String(e.locKey).startsWith('park')).length;
          const inOffice = Math.max(0, employees.length - inHome - inMall - inMosque - inPark);
          campusPopEl.textContent = `Kantor ${inOffice} · Rumah ${inHome} · Mall ${inMall} (+${campusVisitors.length} warga)`;
        }
      }
      return nightFactor;
    }

    return {
      campusVisitors,
      northTraffic,
      buildCampusRoute,
      updateCampus,
      setTimeMinutes(m) { simTotalMinutes = m; manualNightOverride = null; hudTimer = 1; },
      getSimMinutes: () => ((Math.floor(simTotalMinutes) % 1440) + 1440) % 1440
    };
  }

  window.NCM_CampusSim = { initCampusSimulation };
})();
