/* ==========================================================================
 * NUSANTARA CREATIVE MEDIA URBAN CITY EXPANSION
 * Module: 8 Animated City Transit Buses, Drive-Thru & City Avenue Traffic,
 *         180 Named Indonesian City NPCs (Students, Santri, Lecturers, Crew,
 *         Couriers, Passengers, Families), & CEO Command Destination Hooks
 * ========================================================================== */
(function () {
  'use strict';

  function initCityLifeSim(core, campusSim, cityExp) {
    const {
      THREE, CSS2DObject, scene, camera, controls,
      DEPT, ROOM_OF, DESTS, ALL_ALIASES, MODES, ALL_MODES, STATE_META,
      B, G, rnd, pick, makePerson, makeCar, makeScooter, animatePerson, walkPose, face
    } = core;
    const PI = Math.PI, HP = PI / 2;

    /* ---------------------------------------------------------------------- */
    /* 1. REGISTER NEW CITY LANDMARKS INTO CEO COMMAND SYSTEM & CAMERA MODES  */
    /* ---------------------------------------------------------------------- */
    Object.assign(DEPT, {
      terminal:    ['Terminal Terpadu', '#134e6f'],
      ut_campus:   ['Universitas Terbuka', '#0f3c68'],
      kfc:         ['Restoran KFC', '#c8102e'],
      mcd:         ["Restoran McDonald's", '#b57b00'],
      sd_school:   ['SD Nusantara 1-3', '#1f7a38'],
      pesantren:   ['Pesantren SMP & SMA', '#174f3f'],
      city_citizen:['Warga Kota Nusantara', '#3c5a75']
    });

    Object.assign(ROOM_OF, {
      terminal:    'Terminal Terpadu Nusantara',
      ut_campus:   'Kampus Universitas Terbuka (UTCC)',
      ut_sports:   'Lapangan Olahraga & Taman UT',
      kfc:         "KFC Drive-Thru Plaza",
      mcd:         "McDonald's & PlayPlace",
      sd1:         'SD Nusantara 1',
      sd2:         'SD Nusantara 2',
      sd3:         'SD Nusantara 3',
      pesantren:   'SMP & SMA Nusantara Islamic Boarding School'
    });

    const NEW_CITY_DESTS = {
      terminal: {
        label: 'Terminal Terpadu Nusantara', floor: 0, state: 'mall', defaultAct: 'talk',
        defaultTask: 'Menuju Terminal Terpadu Nusantara',
        aliases: ['terminal bus', 'terminal terpadu', 'ke terminal', 'bus terminal', 'terminal'],
        center: [165, -124], bounds: [148, -135, 220, -110],
        slots: [
          { x: 162, z: -126, ry: PI, act: 'tabletTalk' }, { x: 170, z: -126, ry: 0, act: 'talk' },
          { x: 184, z: -121, ry: 0, act: 'relax' }, { x: 196, z: -110.5, ry: PI, act: 'talk2' }
        ]
      },
      ut_campus: {
        label: 'Universitas Terbuka (Kampus UTCC)', floor: 0, state: 'task', defaultAct: 'tabletTalk',
        defaultTask: 'Menghadiri seminar / riset di Kampus Universitas Terbuka',
        aliases: ['universitas terbuka', 'kampus ut', 'utcc', 'universitas', 'campus'],
        center: [128, -1], bounds: [118, -16, 152, 20],
        slots: [
          { x: 125.0, z: 2.0, ry: -HP, act: 'talk' }, { x: 127.0, z: 4.0, ry: HP, act: 'tabletTalk' },
          { x: 146.0, z: 17.5, ry: 0, act: 'coffee' }, { x: 152.0, z: 17.5, ry: PI, act: 'read' }
        ]
      },
      kfc: {
        label: "KFC Drive-Thru Plaza", floor: 0, state: 'break', defaultAct: 'eat',
        defaultTask: 'Makan siang di KFC Plaza Emerald',
        aliases: ['kfc', 'restoran kfc', 'ke kfc', 'ayam kfc'],
        center: [146, -58], bounds: [130, -72, 162, -52],
        slots: [
          { x: 132, z: -61, ry: 0, act: 'eat' }, { x: 132, z: -66, ry: PI, act: 'eat' },
          { x: 144, z: -57.5, ry: 0, act: 'talk' }
        ]
      },
      mcd: {
        label: "McDonald's & McCafe Plaza", floor: 0, state: 'break', defaultAct: 'eat',
        defaultTask: "Makan & kopi di McDonald's McCafe",
        aliases: ['mcdonalds', "mcdonald's", 'mcd', 'mekdi', 'mccafe'],
        center: [146, -34], bounds: [130, -46, 162, -26],
        slots: [
          { x: 132, z: -34, ry: 0, act: 'eat' }, { x: 132, z: -39, ry: PI, act: 'coffee' },
          { x: 144, z: -30.5, ry: 0, act: 'talk' }
        ]
      },
      sd1: {
        label: 'SD Nusantara 1', floor: 0, state: 'park', defaultAct: 'talk',
        defaultTask: 'Liputan pendidikan di SD Nusantara 1',
        aliases: ['sd nusantara 1', 'sd 1', 'sdn 1'],
        center: [-110, 1], bounds: [-120, -10, -104, 12],
        slots: [{ x: -109, z: 1, ry: -HP, act: 'tabletTalk' }, { x: -113, z: 4, ry: HP, act: 'photo' }]
      },
      sd2: {
        label: 'SD Nusantara 2', floor: 0, state: 'park', defaultAct: 'talk',
        defaultTask: 'Kunjungan sosial di SD Nusantara 2',
        aliases: ['sd nusantara 2', 'sd 2', 'sdn 2'],
        center: [-110, -52], bounds: [-120, -64, -104, -40],
        slots: [{ x: -109, z: -52, ry: -HP, act: 'talk' }, { x: -113, z: -49, ry: HP, act: 'photo' }]
      },
      sd3: {
        label: 'SD Nusantara 3', floor: 0, state: 'park', defaultAct: 'talk',
        defaultTask: 'Workshop kreatif di SD Nusantara 3',
        aliases: ['sd nusantara 3', 'sd 3', 'sdn 3'],
        center: [-110, 62], bounds: [-120, 50, -104, 74],
        slots: [{ x: -109, z: 62, ry: -HP, act: 'tabletTalk' }, { x: -113, z: 65, ry: HP, act: 'talk2' }]
      },
      pesantren: {
        label: 'Pesantren SMP & SMA Nusantara', floor: 0, state: 'mosque', defaultAct: 'pray',
        defaultTask: 'Berkunjung ke Pesantren SMP & SMA Nusantara',
        aliases: ['pesantren', 'boarding school', 'smp nusantara', 'sma nusantara', 'islamic boarding school'],
        center: [28, 106], bounds: [-50, 100, 60, 130],
        slots: [
          { x: 26, z: 105, ry: 0, act: 'talk' }, { x: 30, z: 105, ry: PI, act: 'pray' },
          { x: 10, z: 102, ry: 0, act: 'tabletTalk' }
        ]
      }
    };

    Object.assign(DESTS, NEW_CITY_DESTS);
    ALL_ALIASES.length = 0;
    for (const [key, d] of Object.entries(DESTS)) {
      for (const a of d.aliases) ALL_ALIASES.push({ key, phrase: a });
    }
    ALL_ALIASES.sort((a, b) => b.phrase.length - a.phrase.length);

    /* Add new City Landmarks to Employee Card & Group Command selects */
    const grpDestEl = document.getElementById('grpDest');
    const empDestSelEl = document.getElementById('empDestSel');
    if (grpDestEl && empDestSelEl) {
      const grpCity = document.createElement('optgroup'); grpCity.label = 'Ekspansi Kota (Terminal, UT, KFC/McD, Sekolah)';
      const empCity = document.createElement('optgroup'); empCity.label = 'Ekspansi Kota (Terminal, UT, KFC/McD, Sekolah)';
      for (const [dk, d] of Object.entries(NEW_CITY_DESTS)) {
        const o1 = document.createElement('option'); o1.value = dk; o1.textContent = d.label; grpCity.append(o1);
        const o2 = document.createElement('option'); o2.value = dk; o2.textContent = d.label; empCity.append(o2);
      }
      grpDestEl.append(grpCity);
      empDestSelEl.append(empCity);
    }

    /* Register City Camera Presets */
    Object.assign(MODES, {
      city_all:  { f2: new THREE.Vector3(0, 3.6, 0), target: new THREE.Vector3(6, 2.0, 2), zoom: .19, name: 'Peta Kota Nusantara Utuh', roof: true, walls: true, mallFloor: 'all' },
      terminal:  { f2: new THREE.Vector3(0, 3.6, 0), target: new THREE.Vector3(178, 2.0, -116), zoom: .54, name: 'Terminal Terpadu & Halte Bus', roof: true, walls: true, mallFloor: 'all' },
      ut_campus: { f2: new THREE.Vector3(0, 3.6, 0), target: new THREE.Vector3(150, 4.0, 14), zoom: .54, name: 'Kampus Universitas Terbuka (UT)', roof: true, walls: true, mallFloor: 'all' },
      fastfood:  { f2: new THREE.Vector3(0, 3.6, 0), target: new THREE.Vector3(132, 2.0, -49), zoom: .68, name: "KFC & McDonald's Plaza Emerald", roof: true, walls: true, mallFloor: 'all' },
      schools:   { f2: new THREE.Vector3(0, 3.6, 0), target: new THREE.Vector3(-134, 2.0, 4), zoom: .38, name: 'Sekolah SD Nusantara 1, 2 & 3', roof: true, walls: true, mallFloor: 'all' },
      pesantren: { f2: new THREE.Vector3(0, 3.6, 0), target: new THREE.Vector3(-10, 3.5, 128), zoom: .39, name: 'Pesantren SMP & SMA Nusantara', roof: true, walls: true, mallFloor: 'all' }
    });
    for (const k of ['city_all', 'terminal', 'ut_campus', 'fastfood', 'schools', 'pesantren']) ALL_MODES.add(k);

    /* ---------------------------------------------------------------------- */
    /* 2. 8 CITY TRANSIT BUSES + OUTER AVENUE & DRIVE-THRU TRAFFIC            */
    /* ---------------------------------------------------------------------- */
    const cityBuses = [];
    const busPalette = ['#1b4f8a', '#0f5c5a', '#c4532d', '#2b5f8a', '#1d3b5c', '#285e4c', '#b84724', '#165b73'];
    for (let i = 0; i < 8; i++) {
      const routeIdx = i < 4 ? 0 : 1;
      const route = cityExp.busRoutes[routeIdx];
      const busMesh = makeCar('bus', busPalette[i]);
      busMesh.castShadow = false;
      scene.add(busMesh);
      cityBuses.push({
        mesh: busMesh,
        route,
        segIdx: Math.floor(((i % 4) / 4) * (route.length - 1)),
        segT: (i * 0.19) % 1,
        wait: 0,
        speed: 9.2 + (i % 2) * 0.6,
        currentStop: null
      });
    }

    /* Outer City Avenue & KFC / McDonald's Drive-Thru Vehicles (14 active cars) */
    const cityCars = [];
    const driveThruLoopKFC = [
      { x: 111.0, z: -50.0 }, { x: 132.0, z: -50.0 }, { x: 162.0, z: -54.0 },
      { x: 162.0, z: -72.0 }, { x: 148.0, z: -72.0, wait: 1.8 }, { x: 130.0, z: -72.0 },
      { x: 120.0, z: -50.0 }, { x: 111.0, z: -50.0 }
    ];
    const driveThruLoopMcD = [
      { x: 111.0, z: -48.0 }, { x: 132.0, z: -48.0 }, { x: 162.0, z: -44.0 },
      { x: 162.0, z: -28.0 }, { x: 148.0, z: -28.0, wait: 1.8 }, { x: 128.0, z: -28.0 },
      { x: 115.0, z: -48.0 }, { x: 111.0, z: -48.0 }
    ];
    const outerRingTrafficLoop = [
      { x: 109.0, z: -152.0 }, { x: 109.0, z: 88.0 }, { x: -178.0, z: 88.0 },
      { x: -178.0, z: -152.0 }, { x: 109.0, z: -152.0 }
    ];
    const carPalette = ['#f2efe8', '#1f262b', '#2b4c7e', '#b53a2a', '#285e4c', '#d8a63c', '#5e4b7a', '#8c9499'];

    for (let i = 0; i < 14; i++) {
      const path = i < 3 ? driveThruLoopKFC : (i < 6 ? driveThruLoopMcD : outerRingTrafficLoop);
      const kind = i % 5 === 0 ? 'taxi' : pick(['sedan', 'suv', 'mpv']);
      const mesh = makeCar(kind, kind === 'taxi' ? '#2d5fb8' : carPalette[i % carPalette.length]);
      mesh.castShadow = false;
      scene.add(mesh);
      cityCars.push({
        mesh,
        path,
        segIdx: Math.floor((i * 1.4) % (path.length - 1)),
        segT: (i * 0.31) % 1,
        wait: 0,
        speed: i < 6 ? 6.2 : 10.5 + (i % 3) * 0.8
      });
    }

    /* ---------------------------------------------------------------------- */
    /* 3. 180 NAMED INDONESIAN CITY NPCs (Students, Santri, Crew, Passengers) */
    /* ---------------------------------------------------------------------- */
    const MALE_NAMES = [
      'Agus', 'Bambang', 'Candra', 'Dedi', 'Eko', 'Fikri', 'Galih', 'Hendra', 'Irfan', 'Joko',
      'Kurnia', 'Lukman', 'Malik', 'Nanda', 'Oki', 'Panji', 'Qori', 'Rama', 'Satria', 'Taufik',
      'Umar', 'Vicky', 'Wahyu', 'Yusuf', 'Zaki', 'Aditya', 'Bayu', 'Dani', 'Fadil', 'Guntur',
      'Hafiz', 'Iqbal', 'Kiki', 'Lutfi', 'Maulana', 'Nizar', 'Pras', 'Rafi', 'Surya', 'Tegar',
      'Akbar', 'Bima', 'Dafa', 'Faisal', 'Gilbran', 'Haris', 'Ihsan', 'Jamal', 'Kamil', 'Ridwan'
    ];
    const FEM_NAMES = [
      'Amel', 'Bella', 'Cici', 'Desi', 'Elsa', 'Fitri', 'Gita', 'Hana', 'Indah', 'Julia',
      'Kartika', 'Lina', 'Mira', 'Novi', 'Olin', 'Pipit', 'Qonita', 'Ratna', 'Sari', 'Tiara',
      'Ulfa', 'Vera', 'Widya', 'Yani', 'Zahra', 'Alya', 'Bunga', 'Chika', 'Diana', 'Eka',
      'Farah', 'Gina', 'Hesti', 'Ika', 'Jasmine', 'Kirana', 'Laila', 'Melati', 'Nisa', 'Puspita',
      'Rahma', 'Salma', 'Tari', 'Umi', 'Vania', 'Windi', 'Yulia', 'Zalfa', 'Anisa', 'Safira'
    ];
    const SKINS = ['#7d4f33', '#9a6342', '#b57a52', '#c68a5e', '#d9a074', '#e2b48d'];
    const HIJABS = ['#0f5c5a', '#fbf7f0', '#2b4c7e', '#c4532d', '#7a4b5e', '#e0a52e', '#d98ba0'];

    const cityNPCs = [];
    const cityNPCLabels = [];
    const _cA = new THREE.Vector3(), _cB = new THREE.Vector3();
    let npcCounter = 0;

    function spawnCityNPC(role, deptKey, x, z, ry, act, opts = {}) {
      const idx = npcCounter++;
      const fem = opts.fem != null ? opts.fem : (idx % 2 === 1);
      const baseName = opts.name || (fem ? FEM_NAMES[idx % FEM_NAMES.length] : MALE_NAMES[idx % MALE_NAMES.length]);
      const fullName = opts.name || `${baseName}`;
      const hair = opts.hair || (fem ? (rnd() > .35 ? 'hijab' : pick(['long', 'bob', 'ponytail'])) : pick(['short', 'side', 'spiky', 'curly']));

      const cfg = {
        name: fullName,
        role,
        dept: deptKey,
        guest: 1,
        act,
        skin: pick(SKINS),
        hair,
        hijab: hair === 'hijab' ? (opts.hijab || pick(HIJABS)) : undefined,
        shirt: opts.shirt || pick(['#0f5c5a', '#2b4c7e', '#e8e1d4', '#c4532d', '#ffd166', '#3d63c9', '#f3efe8']),
        pants: opts.pants || pick(['#2d3440', '#1d3b5c', '#4a4238', '#dcd4c4']),
        jacket: opts.jacket,
        capColor: opts.capColor,
        longSleeve: (hair === 'hijab' || opts.longSleeve) ? 1 : 0,
        hold: opts.hold
      };

      const p = makePerson(cfg);
      /* Optimize performance: skip shadow caster pass for 180 outer crowd NPCs */
      p.root.traverse(o => { if (o.isMesh) o.castShadow = false; });
      if (opts.scale) p.root.scale.setScalar(opts.scale);

      /* Attach optional props (luggage suitcase or courier food delivery box) */
      if (opts.luggage) {
        const lug = G(p.arms[0].hand, 0, -.26, .04);
        B(lug, .16, .34, .26, 0, 0, 0, pick(['#2b4c7e', '#c4532d', '#1d2422', '#d8a63c']));
      }
      if (opts.courierBag) {
        const bag = G(p.spine, 0, .18, -.22);
        B(bag, .34, .34, .26, 0, 0, 0, opts.courierBag);
      }

      p.ph = rnd() * 12;
      p.act = act;
      p.homeY = opts.y != null ? opts.y : -0.50;
      p.root.position.set(x, p.homeY, z);
      p.root.rotation.y = ry;
      scene.add(p.root);

      /* Attach distance-culled CSS2DObject name tag ONLY to key/representative NPCs (~38) so HUD stays crisp & fast */
      let tagObj = null;
      if (opts.showTag) {
        const el = document.createElement('div');
        el.className = 'tag guest';
        el.style.setProperty('--c', (DEPT[deptKey] && DEPT[deptKey][1]) || '#3c5a75');
        const dot = document.createElement('i');
        el.append(dot, document.createTextNode(`${fullName} · ${opts.tagRole || role}`));
        tagObj = new CSS2DObject(el);
        tagObj.position.set(0, .62, 0);
        p.head.add(tagObj);
        cityNPCLabels.push({ obj: tagObj, root: p.root });
      }

      cityNPCs.push({
        p,
        kind: opts.kind || 'static',
        loop: opts.loop || null,
        loopIdx: opts.loopIdx || 0,
        segT: rnd(),
        speed: opts.speed || 1.45,
        homeY: p.homeY
      });
    }

    /* A. BUS TERMINAL & 8 BUS STOP PASSENGERS, STAFF & DRIVERS (~42 NPCs) */
    const termWalkLoop = [
      { x: 152, z: -132 }, { x: 215, z: -132 }, { x: 215, z: -120 }, { x: 158, z: -120 },
      { x: 158, z: -110.5 }, { x: 212, z: -110.5 }, { x: 212, z: -100 }, { x: 156, z: -100 }
    ];
    for (let i = 0; i < 16; i++) {
      const pt = termWalkLoop[i % termWalkLoop.length];
      spawnCityNPC('Penumpang Terminal', 'terminal', pt.x, pt.z, 0, 'walk', {
        kind: 'loop', loop: termWalkLoop, loopIdx: i % termWalkLoop.length, speed: 1.35 + (i % 3) * .15,
        luggage: true, y: -.20, showTag: i < 3, tagRole: 'Penumpang Bus'
      });
    }
    /* Waiting passengers seated & standing in Terminal Hall + Ticket Clerks + Security + Drivers */
    for (let i = 0; i < 8; i++) {
      spawnCityNPC('Penumpang Menunggu', 'terminal', 155 + i * 7.5, -135.5, 0, 'relax', {
        y: -.20, luggage: i % 2 === 0, hold: i % 2 ? 'phone' : undefined
      });
    }
    for (let i = 0; i < 4; i++) {
      spawnCityNPC('Petugas Loket Terminal', 'terminal', 160 + i * 7.0, -145.0, 0, 'type', {
        y: -.20, shirt: '#0f5c5a', jacket: '#1d2422', showTag: i === 0, tagRole: 'Petugas Terminal'
      });
    }
    spawnCityNPC('Kepala Terminal', 'terminal', 156, -129, 0, 'tabletTalk', {
      name: 'Pak Hendrawan', y: -.20, shirt: '#0f5c5a', jacket: '#14242b', showTag: true, tagRole: 'Kepala Terminal'
    });
    spawnCityNPC('Sopir Bus AKAP', 'terminal', 172, -118, HP, 'talk', {
      fem: false, name: 'Bang Ujang', y: -.28, shirt: '#1b4f8a', hair: 'cap', showTag: true, tagRole: 'Sopir Bus'
    });
    /* 2-3 Passengers waiting at each of the 8 Halte Bus Stops (18 NPCs) */
    cityExp.busStops.forEach((st, idx) => {
      for (let k = 0; k < 2; k++) {
        const ox = Math.cos(st.ry) * (k === 0 ? -.8 : .9);
        const oz = -Math.sin(st.ry) * (k === 0 ? -.8 : .9);
        spawnCityNPC(`Calon Penumpang (${st.name})`, 'terminal', st.x + ox, st.z + oz, st.ry, k === 0 ? 'relax' : 'socialPhone', {
          y: -.35, hold: k === 1 ? 'phone' : undefined, showTag: idx % 3 === 0 && k === 0, tagRole: 'Tunggu Bus'
        });
      }
    });

    /* B. UNIVERSITAS TERBUKA (UT) CAMPUS: STUDENTS, LECTURERS & SECURITY (~36 NPCs) */
    const utWalkLoop = [
      { x: 124, z: -12 }, { x: 124, z: 16 }, { x: 146, z: 16 }, { x: 170, z: 16 },
      { x: 178, z: -12 }, { x: 132, z: -14 }
    ];
    for (let i = 0; i < 18; i++) {
      const pt = utWalkLoop[i % utWalkLoop.length];
      spawnCityNPC('Mahasiswa UT', 'ut_campus', pt.x, pt.z, 0, 'walk', {
        kind: 'loop', loop: utWalkLoop, loopIdx: i % utWalkLoop.length, speed: 1.5 + (i % 3) * .15,
        jacket: '#0f3c68', shirt: '#f3efe8', hold: i % 2 === 0 ? 'book' : 'tablet',
        showTag: i < 4, tagRole: 'Mahasiswa UT'
      });
    }
    /* UT Lecturers, Cafe Students, Sports Field Players & Campus Security (18 NPCs) */
    for (let i = 0; i < 6; i++) {
      spawnCityNPC('Mahasiswa di Kantin UT', 'ut_campus', 143 + i * 3.8, 17.5, i % 2 ? 0 : PI, i % 2 ? 'coffee' : 'talk', {
        jacket: '#0f3c68', shirt: '#ffffff', y: -.30
      });
    }
    for (let i = 0; i < 6; i++) {
      spawnCityNPC('Pemain Futsal/Basket UT', 'ut_campus', 148 + (i % 3) * 8.0, 58 + (i < 3 ? 0 : 7), i < 3 ? 0 : PI, 'jog', {
        shirt: i < 3 ? '#0f3c68' : '#e0a52e', y: -.40
      });
    }
    spawnCityNPC('Rektor / Dosen UT', 'ut_campus', 127.0, 2.0, -HP, 'present', {
      fem: false, name: 'Prof. Gunawan', shirt: '#ffffff', jacket: '#1d2422', showTag: true, tagRole: 'Dosen UT'
    });
    spawnCityNPC('Dosen UTCC', 'ut_campus', 129.0, 3.0, HP, 'tabletTalk', {
      fem: true, name: 'Ibu Ratnasari', shirt: '#0f3c68', hair: 'hijab', hijab: '#ffd166', showTag: true, tagRole: 'Dosen UT'
    });
    spawnCityNPC('Satpam Kampus UT', 'ut_campus', 117.5, -10.5, -HP, 'greet', {
      fem: false, name: 'Pak Maman', shirt: '#1a2533', pants: '#1a2533', hair: 'cap', showTag: true, tagRole: 'Satpam UT'
    });

    /* C. KFC & MCDONALD'S STAFF, CASHIERS, CUSTOMERS & DELIVERY COURIERS (~28 NPCs) */
    /* KFC */
    for (let i = 0; i < 3; i++) {
      spawnCityNPC('Kasir / Kru KFC', 'kfc', 147.0 + i * 2.8, -66.5, 0, 'typeFast', {
        y: -.36, shirt: '#c8102e', pants: '#1d2422', hair: i === 0 ? 'cap' : 'hijab', capColor: '#c8102e',
        showTag: i === 0, tagRole: 'Kru KFC'
      });
    }
    for (let i = 0; i < 6; i++) {
      spawnCityNPC('Pelanggan KFC', 'kfc', 142.0 + (i % 3) * 4.8, i < 3 ? -61.2 : -63.8, 0, 'eat', {
        y: -.36, showTag: i === 0, tagRole: 'Pelanggan KFC'
      });
    }
    for (let i = 0; i < 3; i++) {
      spawnCityNPC('Kurir Ojol Delivery', 'kfc', 160.0 + i * 1.4, -58.0, -HP, 'socialPhone', {
        fem: false, y: -.45, shirt: '#1f7a4c', jacket: '#1f7a4c', hair: 'cap', capColor: '#1f7a4c',
        courierBag: '#1f7a4c', showTag: i === 0, tagRole: 'Kurir KFC'
      });
    }
    /* McDonald's */
    for (let i = 0; i < 3; i++) {
      spawnCityNPC("Kasir / Kru McDonald's", 'mcd', 147.0 + i * 2.8, -39.4, 0, 'typeFast', {
        y: -.36, shirt: '#23282c', jacket: '#c8102e', hair: 'cap', capColor: '#ffc72c',
        showTag: i === 0, tagRole: 'Kru McD'
      });
    }
    for (let i = 0; i < 6; i++) {
      spawnCityNPC("Pelanggan McDonald's", 'mcd', 142.0 + (i % 3) * 4.8, i < 3 ? -34.2 : -36.8, 0, i % 2 ? 'eat' : 'coffee', {
        y: -.36, showTag: i === 0, tagRole: 'Pelanggan McD'
      });
    }
    for (let i = 0; i < 3; i++) {
      spawnCityNPC("Kurir Delivery McD", 'mcd', 160.0 + i * 1.4, -40.0, HP, 'tabletTalk', {
        fem: false, y: -.45, shirt: '#1f7a4c', hair: 'cap', capColor: '#1f7a4c',
        courierBag: '#ffc72c', showTag: i === 0, tagRole: 'Kurir McD'
      });
    }
    for (let i = 0; i < 2; i++) {
      spawnCityNPC('Anak Bermain di PlayPlace', 'mcd', 132.0 + i * 2.2, -36.0, 0, 'pose', {
        y: -.36, scale: 0.74, shirt: '#ffc72c'
      });
    }

    /* D. SD NUSANTARA 1, 2 & 3 STUDENTS, TEACHERS, SECURITY & PARENTS (~42 NPCs) */
    [1.0, -52.0, 62.0].forEach((sz, idx) => {
      const sNum = idx + 1;
      const runLoop = [
        { x: -124, z: sz - 2 }, { x: -136, z: sz + 8 }, { x: -122, z: sz + 11 }, { x: -116, z: sz + 2 }
      ];
      /* 8 Child Students per School (0.74x height, White-Red & Orange PE uniforms, matching ref photo 5!) */
      for (let k = 0; k < 8; k++) {
        const isPE = k % 2 === 0;
        spawnCityNPC(`Siswa SD ${sNum}`, 'sd_school', -126 + (k % 4) * 3.5, sz + (k < 4 ? 1 : 7), 0, k < 4 ? 'walk' : 'pose', {
          scale: 0.74,
          shirt: isPE ? '#f26522' : '#ffffff',
          pants: isPE ? '#1d2422' : '#a81c24',
          y: -.44,
          kind: k < 4 ? 'loop' : 'static',
          loop: k < 4 ? runLoop : null,
          loopIdx: k % 4,
          speed: 1.7,
          showTag: k === 0,
          tagRole: `Murid SD ${sNum}`
        });
      }
      /* Teachers, Principal, Security Guard & Parents */
      spawnCityNPC(`Guru SD ${sNum}`, 'sd_school', -132, sz + 2.5, -HP, 'present', {
        shirt: '#d8b67b', y: -.44, showTag: true, tagRole: `Guru SD ${sNum}`
      });
      spawnCityNPC(`Satpam SD ${sNum}`, 'sd_school', -106.5, sz - 3.5, HP, 'greet', {
        fem: false, shirt: '#1a2533', hair: 'cap', y: -.44, showTag: idx === 0, tagRole: `Satpam SD ${sNum}`
      });
      spawnCityNPC(`Orang Tua Murid SD ${sNum}`, 'sd_school', -107.5, sz + 4.0, HP, 'talk', {
        fem: true, hair: 'hijab', y: -.44
      });
    });

    /* E. SMP & SMA NUSANTARA ISLAMIC BOARDING SCHOOL: SANTRI, USTADZ & STAFF (~34 NPCs) */
    const pesWalkLoop = [
      { x: -44, z: 120 }, { x: -8, z: 124 }, { x: 14, z: 112 }, { x: 46, z: 118 },
      { x: 64, z: 130 }, { x: -64, z: 130 }
    ];
    for (let i = 0; i < 16; i++) {
      const isPutra = i % 2 === 0;
      const pt = pesWalkLoop[i % pesWalkLoop.length];
      spawnCityNPC(i < 8 ? 'Santri SMP Nusantara' : 'Santri SMA Nusantara', 'pesantren', pt.x, pt.z, 0, 'walk', {
        fem: !isPutra,
        scale: i < 8 ? 0.88 : 1.0,
        shirt: isPutra ? '#f7f7f4' : '#fbf7f0',
        pants: isPutra ? '#1d2422' : '#2f5e4e',
        hair: isPutra ? 'cap' : 'hijab',
        capColor: '#1d2422',
        hijab: '#fbf7f0',
        hold: i % 2 === 0 ? 'book' : undefined,
        kind: 'loop', loop: pesWalkLoop, loopIdx: i % pesWalkLoop.length, speed: 1.4,
        y: -.44,
        showTag: i === 0 || i === 8,
        tagRole: i < 8 ? 'Santri SMP' : 'Santri SMA'
      });
    }
    /* Santri praying outside/inside Sanctuary Mosque, Ustadz, Ustadzah, Sports & Security */
    for (let i = 0; i < 8; i++) {
      spawnCityNPC('Santri Beribadah', 'pesantren', 22 + (i % 4) * 3.5, 108 + (i < 4 ? 0 : 2.5), 0, i < 4 ? 'pray' : 'read', {
        fem: i >= 4, shirt: '#f7f7f4', hair: i < 4 ? 'cap' : 'hijab', hijab: '#fbf7f0', capColor: '#1d2422', y: -.44
      });
    }
    spawnCityNPC('Ustadz Pembina', 'pesantren', 16, 110, HP, 'present', {
      fem: false, name: 'Ust. Rahman', shirt: '#fbf7f0', jacket: '#0f5c5a', hair: 'cap', capColor: '#fbf7f0',
      y: -.44, showTag: true, tagRole: 'Ustadz'
    });
    spawnCityNPC('Ustadzah Pengasuh', 'pesantren', 38, 128, -HP, 'tabletTalk', {
      fem: true, name: 'Ustzh. Khadijah', shirt: '#f2e6cf', hair: 'hijab', hijab: '#0f5c5a',
      y: -.44, showTag: true, tagRole: 'Ustadzah'
    });
    for (let i = 0; i < 4; i++) {
      spawnCityNPC('Santri Olahraga', 'pesantren', -50 + i * 4.5, 112, 0, 'jog', {
        fem: false, shirt: '#1f7a4c', y: -.44
      });
    }

    /* F. CITY SIDEWALK PEDESTRIANS, APARTMENT RESIDENTS & FAMILIES (~16 NPCs -> Total 184+ City NPCs!) */
    const eastAvenueWalkLoop = [
      { x: 102.0, z: -56.0 }, { x: 102.0, z: -48.0 }, { x: 112.0, z: -48.0 }, { x: 114.0, z: -60.0 },
      { x: 114.0, z: -36.0 }, { x: 112.0, z: 8.0 }, { x: 102.0, z: 8.0 }, { x: 102.0, z: -20.0 }
    ];
    for (let i = 0; i < 8; i++) {
      const pt = eastAvenueWalkLoop[i % eastAvenueWalkLoop.length];
      spawnCityNPC('Warga Emerald & Plaza', 'city_citizen', pt.x, pt.z, 0, 'walk', {
        kind: 'loop', loop: eastAvenueWalkLoop, loopIdx: i % eastAvenueWalkLoop.length, speed: 1.5,
        hold: i % 2 ? 'phone' : undefined, showTag: i < 2, tagRole: 'Warga Kota'
      });
    }
    const southBoulevardFamilies = [
      { x: -112.0, z: 21.5 }, { x: -46.0, z: 21.5 }, { x: 38.0, z: 21.5 }, { x: 114.0, z: 21.5 },
      { x: 114.0, z: 38.5 }, { x: 24.0, z: 38.5 }, { x: -46.0, z: 38.5 }, { x: -112.0, z: 38.5 }
    ];
    for (let i = 0; i < 8; i++) {
      const pt = southBoulevardFamilies[i % southBoulevardFamilies.length];
      spawnCityNPC('Keluarga & Pejalan Kaki', 'city_citizen', pt.x, pt.z, 0, 'walk', {
        kind: 'loop', loop: southBoulevardFamilies, loopIdx: i % southBoulevardFamilies.length,
        speed: 1.45, scale: i % 4 === 3 ? 0.78 : 1.0
      });
    }

    /* ---------------------------------------------------------------------- */
    /* 4. EXPANDED CITY UPDATE LOOP                                           */
    /* ---------------------------------------------------------------------- */
    const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3();

    function updateCityLife(delta, simDt, simT, nightFactor) {
      const hideRooms = document.body.classList.contains('hide-rooms');
      const curMode = core.getMode();
      const showCityLabels = !hideRooms && curMode !== '1' && curMode !== '2';
      cityExp.updateCityExpansion(nightFactor, showCityLabels);

      /* 1. Animate 8 City Transit Buses stopping at Terminal & all 8 Bus Stops */
      if (simDt > 0) {
        for (const bus of cityBuses) {
          if (bus.wait > 0) {
            bus.wait -= simDt;
            continue;
          }
          const R = bus.route;
          const A = R[bus.segIdx], Bp = R[(bus.segIdx + 1) % R.length];
          const dist = Math.max(0.5, Math.hypot(Bp.x - A.x, Bp.z - A.z));
          bus.segT += (simDt * bus.speed) / dist;
          if (bus.segT >= 1) {
            bus.segT = 0;
            bus.segIdx = (bus.segIdx + 1) % R.length;
            const reached = R[bus.segIdx];
            if (reached.wait) {
              bus.wait = reached.wait;
              bus.currentStop = reached.stopName || 'Halte';
            } else {
              bus.currentStop = null;
            }
          }
          const A2 = R[bus.segIdx], B2 = R[(bus.segIdx + 1) % R.length];
          const x = A2.x + (B2.x - A2.x) * bus.segT;
          const z = A2.z + (B2.z - A2.z) * bus.segT;
          bus.mesh.position.set(x, -.52, z);
          bus.mesh.rotation.y = -Math.atan2(B2.z - A2.z, B2.x - A2.x);
          for (const w of bus.mesh.userData.wheels || []) w.rotation.z -= simDt * bus.speed * 2.2;
        }

        /* 2. Animate Drive-Thru & Outer Ring City Vehicles */
        for (const c of cityCars) {
          if (c.wait > 0) { c.wait -= simDt; continue; }
          const P = c.path;
          const A = P[c.segIdx], Bp = P[(c.segIdx + 1) % P.length];
          const dist = Math.max(0.5, Math.hypot(Bp.x - A.x, Bp.z - A.z));
          c.segT += (simDt * c.speed) / dist;
          if (c.segT >= 1) {
            c.segT = 0;
            c.segIdx = (c.segIdx + 1) % P.length;
            if (P[c.segIdx].wait) c.wait = P[c.segIdx].wait;
          }
          const A2 = P[c.segIdx], B2 = P[(c.segIdx + 1) % P.length];
          const x = A2.x + (B2.x - A2.x) * c.segT;
          const z = A2.z + (B2.z - A2.z) * c.segT;
          c.mesh.position.set(x, -.52, z);
          c.mesh.rotation.y = -Math.atan2(B2.z - A2.z, B2.x - A2.x);
          for (const w of c.mesh.userData.wheels || []) w.rotation.z -= simDt * c.speed * 2.6;
        }
      }

      /* 3. Animate 180 City NPCs & Distance-Cull CSS2D Labels for High FPS */
      const showCity = curMode !== '1' && curMode !== '2';
      for (const npc of cityNPCs) {
        const p = npc.p;
        p.root.visible = showCity;
        if (!showCity) continue;

        if (npc.kind === 'loop' && npc.loop && npc.loop.length > 1) {
          const A = npc.loop[npc.loopIdx], Bp = npc.loop[(npc.loopIdx + 1) % npc.loop.length];
          const dist = Math.max(0.4, Math.hypot(Bp.x - A.x, Bp.z - A.z));
          npc.segT += (simDt * npc.speed) / dist;
          while (npc.segT >= 1) {
            npc.segT -= 1;
            npc.loopIdx = (npc.loopIdx + 1) % npc.loop.length;
          }
          const A2 = npc.loop[npc.loopIdx], B2 = npc.loop[(npc.loopIdx + 1) % npc.loop.length];
          _cA.set(A2.x, npc.homeY, A2.z);
          _cB.set(B2.x, npc.homeY, B2.z);
          p.root.position.lerpVectors(_cA, _cB, npc.segT);
          p.root.rotation.y = Math.atan2(_cB.x - _cA.x, _cB.z - _cA.z);
          walkPose(p, simT * 8.2 + p.ph, simDt > 0 ? 1 : 0);
        } else {
          animatePerson(p, simT);
        }
      }

      const tx = controls.target.x, tz = controls.target.z;
      const hideNames = document.body.classList.contains('hide-names');
      for (const item of cityNPCLabels) {
        if (!showCity || hideNames) {
          item.obj.visible = false;
          continue;
        }
        const d = Math.hypot(item.root.position.x - tx, item.root.position.z - tz);
        item.obj.visible = d < 92;
      }
    }

    return {
      cityBuses,
      cityCars,
      cityNPCs,
      cityNPCLabels,
      updateCityLife
    };
  }

  window.NCM_CityLifeSim = { initCityLifeSim };
})();
