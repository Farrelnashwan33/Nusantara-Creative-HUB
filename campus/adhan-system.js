/* ==========================================================================
 * NUSANTARA CREATIVE MEDIA URBAN CAMPUS
 * Module: Automatic Adhan, Prayer Timetable & Spatial Campus Audio System
 * ========================================================================== */
(function () {
  'use strict';

  const CITIES = {
    jakarta:    { name: 'Jakarta (WIB)',     lat: -6.2088, lon: 106.8456, tz: 7 },
    bandung:    { name: 'Bandung (WIB)',     lat: -6.9175, lon: 107.6191, tz: 7 },
    yogyakarta: { name: 'Yogyakarta (WIB)',  lat: -7.7956, lon: 110.3695, tz: 7 },
    surabaya:   { name: 'Surabaya (WIB)',    lat: -7.2575, lon: 112.7521, tz: 7 },
    makassar:   { name: 'Makassar (WITA)',   lat: -5.1477, lon: 119.4327, tz: 8 },
    denpasar:   { name: 'Denpasar (WITA)',   lat: -8.6705, lon: 115.2126, tz: 8 },
    jayapura:   { name: 'Jayapura (WIT)',    lat: -2.5337, lon: 140.7181, tz: 9 }
  };

  const PRAYERS = [
    { id: 'fajr',    label: 'Subuh (Fajr)' },
    { id: 'dhuhr',   label: 'Dzuhur (Dhuhr)' },
    { id: 'asr',     label: 'Ashar (Asr)' },
    { id: 'maghrib', label: 'Maghrib' },
    { id: 'isha',    label: 'Isya (Isha)' }
  ];

  const D2R = Math.PI / 180;
  const R2D = 180 / Math.PI;

  function pad2(n) { return String(Math.max(0, n | 0)).padStart(2, '0'); }
  function minToHHMM(m) {
    const wrapped = ((Math.round(m) % 1440) + 1440) % 1440;
    return `${pad2((wrapped / 60) | 0)}:${pad2(wrapped % 60)}`;
  }
  function hhmmToMin(str) {
    if (typeof str !== 'string') return null;
    const m = str.trim().match(/^(\d{1,2}):(\d{2})$/);
    if (!m) return null;
    const h = Number(m[1]), mn = Number(m[2]);
    if (h < 0 || h > 23 || mn < 0 || mn > 59) return null;
    return h * 60 + mn;
  }

  /* Solar calculation using Kemenag RI conventions (Fajr -20 deg, Isha -18 deg, Shafi'i Asr, +2m ihtiyat) */
  function computeSolarSchedule(lat, lon, tz, dayOfYear = 331) {
    const gamma = (2 * Math.PI / 365) * (dayOfYear - 1);
    const eqTime = 229.18 * (
      0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma)
      - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma)
    );
    const decl = 0.006918 - 0.399912 * Math.cos(gamma) + 0.070257 * Math.sin(gamma)
      - 0.006758 * Math.cos(2 * gamma) + 0.000907 * Math.sin(2 * gamma)
      - 0.002697 * Math.cos(3 * gamma) + 0.00148 * Math.sin(3 * gamma);

    const latR = lat * D2R;
    const noon = 720 - 4 * lon - eqTime + tz * 60;

    function hourAngle(altDeg) {
      const altR = altDeg * D2R;
      const cosH = (Math.sin(altR) - Math.sin(latR) * Math.sin(decl)) / (Math.cos(latR) * Math.cos(decl));
      const clamped = Math.max(-0.999, Math.min(0.999, cosH));
      return Math.acos(clamped) * R2D * 4; // minutes
    }

    const asrAlt = Math.atan(1 / (1 + Math.tan(Math.abs(latR - decl)))) * R2D;
    const ihtiyat = 2;

    return {
      fajr:    Math.round(noon - hourAngle(-20) + ihtiyat),
      dhuhr:   Math.round(noon + ihtiyat + 1),
      asr:     Math.round(noon + hourAngle(asrAlt) + ihtiyat),
      maghrib: Math.round(noon + hourAngle(-0.833) + ihtiyat),
      isha:    Math.round(noon + hourAngle(-18) + ihtiyat)
    };
  }

  function createAdhanSystem(opts) {
    const mosquePos = opts.mosquePos || { x: 84, z: -14 };
    const onEvent = opts.onEvent || (() => {});

    let enabled = true;
    let ambienceEnabled = true;
    let volume = 0.78;
    let soundRadius = 120; // meters around minaret
    let cityKey = 'jakarta';
    let customCoords = { lat: CITIES.jakarta.lat, lon: CITIES.jakarta.lon, tz: CITIES.jakarta.tz };
    let scheduleMin = computeSolarSchedule(customCoords.lat, customCoords.lon, customCoords.tz);

    /* Deduplication set: "${dayNumber}:${prayerId}" so the same prayer never triggers twice */
    const playedKeys = new Set();
    let activePrayerId = null;
    let adhanPlaying = false;
    let adhanEndAt = 0;
    let adhanTimers = [];

    /* Web Audio graph */
    let ctx = null;
    let masterGain = null;
    let adhanBus = null;
    let ambienceBus = null;
    let campusBus = null;
    let activeNodes = [];
    let ambienceStarted = false;

    function ensureAudio() {
      if (ctx) {
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        return ctx;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        ctx = new AC();
        masterGain = ctx.createGain();
        masterGain.gain.value = volume;
        masterGain.connect(ctx.destination);

        /* Mosque reverberant bus for Adhan */
        adhanBus = ctx.createGain();
        adhanBus.gain.value = 0.85;
        const delay1 = ctx.createDelay(1.0); delay1.delayTime.value = 0.23;
        const fb1 = ctx.createGain(); fb1.gain.value = 0.34;
        const damp = ctx.createBiquadFilter(); damp.type = 'lowpass'; damp.frequency.value = 2100;
        delay1.connect(damp); damp.connect(fb1); fb1.connect(delay1);
        adhanBus.connect(masterGain);
        adhanBus.connect(delay1);
        delay1.connect(masterGain);

        /* Peaceful Mosque Ambience outside prayer times + Campus soft breeze */
        ambienceBus = ctx.createGain();
        ambienceBus.gain.value = 0.0;
        ambienceBus.connect(masterGain);

        campusBus = ctx.createGain();
        campusBus.gain.value = 0.0;
        campusBus.connect(masterGain);

        startContinuousAmbience();
      } catch {
        ctx = null;
      }
      return ctx;
    }

    /* Unlock WebAudio on first user pointer/key interaction */
    const unlock = () => { ensureAudio(); };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });

    function startContinuousAmbience() {
      if (!ctx || ambienceStarted) return;
      ambienceStarted = true;

      /* Mosque peaceful courtyard drone (warm D3 + A3 + F#4 fifth/major shimmer + subtle water filter) */
      const freqs = [146.83, 220.0, 293.66];
      for (const f of freqs) {
        const osc = ctx.createOscillator();
        const flt = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = f;
        flt.type = 'lowpass';
        flt.frequency.value = 520;
        g.gain.value = 0.022;
        osc.connect(flt); flt.connect(g); g.connect(ambienceBus);
        osc.start();
      }

      /* Soft filtered noise for park fountain & courtyard breeze */
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.03 * white) / 1.03;
        data[i] = last * 1.8;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      noise.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 680;
      bp.Q.value = 0.9;
      const ng = ctx.createGain();
      ng.gain.value = 0.04;
      noise.connect(bp); bp.connect(ng);
      ng.connect(ambienceBus);
      ng.connect(campusBus);
      noise.start();
    }

    /* Synthesize a warm vocal-formant Maqam Hijaz Adhan phrase */
    const HIJAZ_MELODY = [
      /* Phrase 1: Allahu Akbar, Allahu Akbar */
      { f: 293.66, d: 0.95, g: 0.75 }, { f: 311.13, d: 0.55, g: 0.72 }, { f: 370.00, d: 1.35, g: 0.88 }, { f: 392.00, d: 0.65, g: 0.82 }, { f: 370.00, d: 1.55, g: 0.85, pause: 0.45 },
      /* Phrase 2: Ashhadu alla ilaha illallah */
      { f: 370.00, d: 0.70, g: 0.80 }, { f: 392.00, d: 0.85, g: 0.86 }, { f: 440.00, d: 1.25, g: 0.92 }, { f: 392.00, d: 0.75, g: 0.84 }, { f: 370.00, d: 0.85, g: 0.82 }, { f: 311.13, d: 0.65, g: 0.76 }, { f: 293.66, d: 1.65, g: 0.80, pause: 0.50 },
      /* Phrase 3: Hayya 'alas-salah */
      { f: 311.13, d: 0.75, g: 0.78 }, { f: 370.00, d: 1.15, g: 0.90 }, { f: 440.00, d: 1.40, g: 0.95 }, { f: 392.00, d: 0.85, g: 0.85 }, { f: 370.00, d: 1.60, g: 0.84, pause: 0.45 },
      /* Phrase 4: Hayya 'alal-falah & La ilaha illallah */
      { f: 392.00, d: 0.80, g: 0.84 }, { f: 370.00, d: 0.95, g: 0.82 }, { f: 311.13, d: 0.85, g: 0.78 }, { f: 329.63, d: 0.55, g: 0.74 }, { f: 293.66, d: 2.20, g: 0.86, pause: 0.2 }
    ];

    function stopAdhan(silent = false) {
      for (const t of adhanTimers) clearTimeout(t);
      adhanTimers = [];
      for (const n of activeNodes) {
        try { n.stop(); } catch {}
        try { n.disconnect(); } catch {}
      }
      activeNodes = [];
      const wasPlaying = adhanPlaying;
      adhanPlaying = false;
      activePrayerId = null;
      if (wasPlaying) onEvent('stop', null, silent);
    }

    function playAdhan(prayerId = 'dhuhr', isManualTest = false) {
      if (!enabled && !isManualTest) return false;
      stopAdhan(true);
      adhanPlaying = true;
      activePrayerId = prayerId;

      const totalSec = HIJAZ_MELODY.reduce((s, n) => s + n.d + (n.pause || 0.06), 0);
      adhanEndAt = performance.now() + totalSec * 1000;

      const audio = ensureAudio();
      if (audio && audio.state !== 'closed') {
        let cursor = audio.currentTime + 0.08;
        for (const note of HIJAZ_MELODY) {
          const osc = audio.createOscillator();
          const sub = audio.createOscillator();
          const vib = audio.createOscillator();
          const vibGain = audio.createGain();
          const f1 = audio.createBiquadFilter();
          const f2 = audio.createBiquadFilter();
          const env = audio.createGain();

          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(note.f * 0.992, cursor);
          osc.frequency.exponentialRampToValueAtTime(note.f, cursor + 0.09);

          sub.type = 'triangle';
          sub.frequency.setValueAtTime(note.f * 0.5, cursor);

          /* Natural vocal vibrato */
          vib.frequency.value = 5.3;
          vibGain.gain.value = note.f * 0.0085;
          vib.connect(vibGain);
          vibGain.connect(osc.frequency);

          /* Vocal tract formants (~720 Hz & ~1180 Hz "Aa / Oh" resonance) */
          f1.type = 'bandpass'; f1.frequency.value = 720; f1.Q.value = 3.2;
          f2.type = 'peaking'; f2.frequency.value = 1180; f2.gain.value = 7; f2.Q.value = 2.4;

          const peak = 0.22 * note.g;
          env.gain.setValueAtTime(0.0001, cursor);
          env.gain.linearRampToValueAtTime(peak, cursor + 0.12);
          env.gain.setValueAtTime(peak * 0.92, Math.max(cursor + 0.13, cursor + note.d - 0.18));
          env.gain.exponentialRampToValueAtTime(0.0001, cursor + note.d);

          const subGain = audio.createGain();
          subGain.gain.value = 0.28;
          osc.connect(f1);
          sub.connect(subGain); subGain.connect(f1);
          f1.connect(f2);
          f2.connect(env);
          env.connect(adhanBus);

          osc.start(cursor); sub.start(cursor); vib.start(cursor);
          osc.stop(cursor + note.d + 0.04);
          sub.stop(cursor + note.d + 0.04);
          vib.stop(cursor + note.d + 0.04);
          activeNodes.push(osc, sub, vib);

          cursor += note.d + (note.pause || 0.05);
        }
      }

      const endTimer = setTimeout(() => {
        adhanPlaying = false;
        activePrayerId = null;
        onEvent('end', prayerId);
      }, totalSec * 1000 + 150);
      adhanTimers.push(endTimer);

      onEvent('start', prayerId, isManualTest);
      return true;
    }

    function update(simTotalMinutes, listenerX, listenerZ, paused) {
      const dayIndex = Math.floor(simTotalMinutes / 1440);
      const minuteOfDay = ((Math.floor(simTotalMinutes) % 1440) + 1440) % 1440;

      /* Distance-based spatial attenuation from Mosque Minaret */
      const dist = Math.hypot(listenerX - mosquePos.x, listenerZ - mosquePos.z);
      const radiusFactor = dist >= soundRadius
        ? 0
        : Math.pow(1 - dist / soundRadius, 1.55);

      if (ctx && masterGain) {
        const now = ctx.currentTime;
        const muteFactor = paused ? 0 : 1;
        masterGain.gain.setTargetAtTime(volume * muteFactor, now, 0.08);
        if (adhanBus) {
          adhanBus.gain.setTargetAtTime(enabled || adhanPlaying ? Math.max(0.06, radiusFactor) * 0.95 : 0, now, 0.1);
        }
        if (ambienceBus) {
          /* Mosque peaceful ambience outside active Adhan */
          const ambTarget = (ambienceEnabled && !adhanPlaying) ? radiusFactor * 0.55 : 0.0;
          ambienceBus.gain.setTargetAtTime(ambTarget, now, 0.25);
        }
        if (campusBus) {
          campusBus.gain.setTargetAtTime(ambienceEnabled ? 0.16 : 0, now, 0.25);
        }
      }

      /* Automatic Adhan Schedule Check (strictly once per prayer per day) */
      if (enabled && !paused) {
        for (const p of PRAYERS) {
          const targetMin = scheduleMin[p.id];
          const diff = minuteOfDay - targetMin;
          /* Trigger within [0..2] minute window if not yet played today */
          if (diff >= 0 && diff <= 2) {
            const key = `${dayIndex}:${p.id}`;
            if (!playedKeys.has(key)) {
              playedKeys.add(key);
              playAdhan(p.id, false);
            }
          }
        }
      }

      /* Determine active prayer congregation window (from prayer time to +22 sim minutes) */
      let activeWindow = null;
      for (const p of PRAYERS) {
        const diff = minuteOfDay - scheduleMin[p.id];
        if (diff >= 0 && diff <= 24) { activeWindow = p.id; break; }
      }

      /* Next prayer lookup */
      let nextPrayer = PRAYERS[0];
      let nextDelta = (scheduleMin[PRAYERS[0].id] + 1440) - minuteOfDay;
      for (const p of PRAYERS) {
        const d = scheduleMin[p.id] - minuteOfDay;
        if (d >= 0 && d < nextDelta) { nextDelta = d; nextPrayer = p; }
      }

      return {
        enabled,
        adhanPlaying,
        activePrayerId,
        activeWindow,
        distToMosque: dist,
        audibility: radiusFactor,
        nextPrayer,
        nextTimeStr: minToHHMM(scheduleMin[nextPrayer.id]),
        minutesUntilNext: nextDelta
      };
    }

    function setCity(key) {
      if (!CITIES[key]) return;
      cityKey = key;
      const c = CITIES[key];
      customCoords = { lat: c.lat, lon: c.lon, tz: c.tz };
      scheduleMin = computeSolarSchedule(c.lat, c.lon, c.tz);
      playedKeys.clear();
      return getScheduleStrings();
    }

    function setCustomCoords(lat, lon, tz) {
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
      cityKey = 'custom';
      customCoords = { lat, lon, tz: Number.isFinite(tz) ? tz : 7 };
      scheduleMin = computeSolarSchedule(customCoords.lat, customCoords.lon, customCoords.tz);
      playedKeys.clear();
      return getScheduleStrings();
    }

    function updatePrayerTimes(timesObj) {
      for (const p of PRAYERS) {
        if (timesObj[p.id] != null) {
          const parsed = hhmmToMin(timesObj[p.id]);
          if (parsed != null) scheduleMin[p.id] = parsed;
        }
      }
      playedKeys.clear();
      return getScheduleStrings();
    }

    function getScheduleStrings() {
      const out = {};
      for (const p of PRAYERS) out[p.id] = minToHHMM(scheduleMin[p.id]);
      return out;
    }

    return {
      CITIES,
      PRAYERS,
      minToHHMM,
      hhmmToMin,
      update,
      playAdhan,
      stopAdhan,
      setCity,
      setCustomCoords,
      updatePrayerTimes,
      getScheduleStrings,
      getScheduleMinutes: () => ({ ...scheduleMin }),
      getConfig: () => ({
        enabled,
        ambienceEnabled,
        volume,
        soundRadius,
        cityKey,
        coords: { ...customCoords },
        adhanPlaying,
        activePrayerId
      }),
      setEnabled(v) { enabled = !!v; if (!enabled && adhanPlaying) stopAdhan(false); },
      setAmbience(v) { ambienceEnabled = !!v; ensureAudio(); },
      setVolume(v) { volume = Math.max(0, Math.min(1, Number(v) || 0)); ensureAudio(); },
      setSoundRadius(r) { soundRadius = Math.max(30, Math.min(260, Number(r) || 120)); }
    };
  }

  window.NCM_AdhanFactory = { createAdhanSystem, CITIES, PRAYERS };
})();
