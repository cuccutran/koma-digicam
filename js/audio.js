(function () {
  'use strict';

  const Digicam = (window.Digicam = window.Digicam || {});

  let ctx = null;
  let noiseBuffer = null;

  function ensureContext() {
    if (Audio.muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function getNoiseBuffer(audioCtx) {
    if (noiseBuffer && noiseBuffer.sampleRate === audioCtx.sampleRate) {
      return noiseBuffer;
    }
    const len = Math.floor(audioCtx.sampleRate * 0.16);
    const buffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBuffer = buffer;
    return buffer;
  }

  function triggerNoiseBurst(audioCtx, startTime, duration, freq, q, gainPeak, type) {
    const src = audioCtx.createBufferSource();
    src.buffer = getNoiseBuffer(audioCtx);

    const filter = audioCtx.createBiquadFilter();
    filter.type = type || 'bandpass';
    filter.frequency.setValueAtTime(freq, startTime);
    filter.Q.setValueAtTime(q, startTime);

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    src.start(startTime);
    src.stop(startTime + duration + 0.01);
  }

  const Audio = {
    muted: false,

    unlock: function () {
      ensureContext();
    },

    setMuted: function (isMuted) {
      Audio.muted = Boolean(isMuted);
    },

    playShutter: function (style) {
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      const now = audioCtx.currentTime;

      if (style === 'focal') {
        // Leica M damped mechanical cloth focal-plane shutter: ka-thuck
        const osc = audioCtx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.exponentialRampToValueAtTime(55, now + 0.07);
        const oscGain = audioCtx.createGain();
        oscGain.gain.setValueAtTime(0.0001, now);
        oscGain.gain.linearRampToValueAtTime(0.28, now + 0.004);
        oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
        osc.connect(oscGain);
        oscGain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.095);

        // First curtain transient
        triggerNoiseBurst(audioCtx, now, 0.026, 1750, 1.4, 0.24, 'bandpass');
        triggerNoiseBurst(audioCtx, now, 0.016, 4200, 1.8, 0.14, 'highpass');

        // Second curtain damped return ~38ms later
        triggerNoiseBurst(audioCtx, now + 0.038, 0.030, 1250, 1.2, 0.18, 'bandpass');
        const osc2 = audioCtx.createOscillator();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(135, now + 0.038);
        osc2.frequency.exponentialRampToValueAtTime(48, now + 0.088);
        const osc2Gain = audioCtx.createGain();
        osc2Gain.gain.setValueAtTime(0.0001, now + 0.038);
        osc2Gain.gain.linearRampToValueAtTime(0.16, now + 0.042);
        osc2Gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.092);
        osc2.connect(osc2Gain);
        osc2Gain.connect(audioCtx.destination);
        osc2.start(now + 0.038);
        osc2.stop(now + 0.1);
      } else {
        // Ricoh GR crisp, quiet metallic leaf shutter: snick
        triggerNoiseBurst(audioCtx, now, 0.022, 3400, 2.2, 0.18, 'bandpass');
        triggerNoiseBurst(audioCtx, now + 0.006, 0.012, 6200, 2.6, 0.09, 'highpass');

        const ping = audioCtx.createOscillator();
        ping.type = 'triangle';
        ping.frequency.setValueAtTime(420, now);
        ping.frequency.exponentialRampToValueAtTime(150, now + 0.022);
        const pingGain = audioCtx.createGain();
        pingGain.gain.setValueAtTime(0.0001, now);
        pingGain.gain.linearRampToValueAtTime(0.09, now + 0.002);
        pingGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);
        ping.connect(pingGain);
        pingGain.connect(audioCtx.destination);
        ping.start(now);
        ping.stop(now + 0.028);
      }
    },

    playDialTick: function () {
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      const now = audioCtx.currentTime;
      triggerNoiseBurst(audioCtx, now, 0.006, 4600, 4.0, 0.075, 'bandpass');
    },

    playFocusLock: function () {
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      const now = audioCtx.currentTime;

      [
        { t: 0, freq: 1850 },
        { t: 0.055, freq: 2200 }
      ].forEach(function (step) {
        const osc = audioCtx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(step.freq, now + step.t);
        const gain = audioCtx.createGain();
        gain.gain.setValueAtTime(0.0001, now + step.t);
        gain.gain.linearRampToValueAtTime(0.032, now + step.t + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + step.t + 0.042);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + step.t);
        osc.stop(now + step.t + 0.048);
      });
    },

    playTimerBeep: function (isFinal) {
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(isFinal ? 1560 : 980, now);
      const gain = audioCtx.createGain();
      const dur = isFinal ? 0.14 : 0.075;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.01);
    }
  };

  Digicam.Audio = Audio;
})();
