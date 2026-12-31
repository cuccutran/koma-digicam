(function () {
  'use strict';

  const Digicam = window.Digicam;
  if (!Digicam) return;

  const IS_MOBILE = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) ||
    (navigator.maxTouchPoints > 1 && window.innerWidth <= 1024);

  const ASPECTS = [
    { label: '3:2', ratio: 3 / 2 },
    { label: '2:3', ratio: 2 / 3 },
    { label: '4:3', ratio: 4 / 3 },
    { label: '3:4', ratio: 3 / 4 },
    { label: '1:1', ratio: 1 },
    { label: '16:9', ratio: 16 / 9 },
    { label: '65:24', ratio: 65 / 24 }
  ];

  const OVERLAYS = [
    { id: 'rf', label: 'RF' },
    { id: 'grid', label: 'GRID' },
    { id: 'off', label: 'OFF' }
  ];

  const TIMERS = [
    { label: 'OFF', seconds: 0 },
    { label: '3s', seconds: 3 },
    { label: '10s', seconds: 10 }
  ];

  const SLIDER_KEYS = [
    { key: 'contrast', el: 'slContrast', out: 'valContrast', digits: 2 },
    { key: 'shadows', el: 'slShadows', out: 'valShadows', digits: 2 },
    { key: 'highlights', el: 'slHighlights', out: 'valHighlights', digits: 2 },
    { key: 'fade', el: 'slFade', out: 'valFade', digits: 2 },
    { key: 'temp', el: 'slTemp', out: 'valTemp', digits: 2 },
    { key: 'saturation', el: 'slSaturation', out: 'valSaturation', digits: 2 },
    { key: 'clarity', el: 'slClarity', out: 'valClarity', digits: 2 },
    { key: 'vignette', el: 'slVignette', out: 'valVignette', digits: 2 },
    { key: 'grain', el: 'slGrain', out: 'valGrain', digits: 2 },
    { key: 'halation', el: 'slHalation', out: 'valHalation', digits: 2 }
  ];

  const state = {
    bodyId: 'ricoh',
    sourceMode: 'demo', // 'demo' | 'live' | 'upload'
    demoScene: 'tokyo',
    filter: 'all',
    recipeId: 'gr-positive',
    customRecipes: [],
    overrides: {},
    ev: 0,
    aspectIdx: 0,
    overlayIdx: 0,
    dateStamp: false,
    galleryFrame: true,
    timerIdx: 0,
    muted: false,
    mirror: !IS_MOBILE,
    facingMode: IS_MOBILE ? 'environment' : 'user',
    compareRaw: false,
    labOpen: false,
    showHist: true,
    timerActive: false,
    timerHandle: null,
    mediaStream: null,
    uploadedImage: null,
    shots: [],
    activeLightboxShotId: null
  };

  // Helper to grab elements cleanly
  function $(id) {
    return document.getElementById(id);
  }

  const els = {
    btnBodyRicoh: $('btnBodyRicoh'),
    btnBodyLeica: $('btnBodyLeica'),
    btnBodyFuji: $('btnBodyFuji'),
    btnSourceLive: $('btnSourceLive'),
    btnSourceDemo: $('btnSourceDemo'),
    btnSourceUpload: $('btnSourceUpload'),
    demoSceneBar: $('demoSceneBar'),
    liveCamBar: $('liveCamBar'),
    btnFlipCam: $('btnFlipCam'),
    btnMirrorCam: $('btnMirrorCam'),
    btnAspect: $('btnAspect'),
    aspectLabel: $('aspectLabel'),
    btnOverlay: $('btnOverlay'),
    overlayLabel: $('overlayLabel'),
    btnDateStamp: $('btnDateStamp'),
    btnGalleryFrame: $('btnGalleryFrame'),
    btnTimer: $('btnTimer'),
    timerLabel: $('timerLabel'),
    btnMute: $('btnMute'),
    btnOpenGallery: $('btnOpenGallery'),
    shotCountBadge: $('shotCountBadge'),
    statusBanner: $('statusBanner'),
    statusBannerText: $('statusBannerText'),
    btnDismissBanner: $('btnDismissBanner'),
    viewfinderStage: $('viewfinderStage'),
    vfFrame: $('vfFrame'),
    viewfinderCanvas: $('viewfinderCanvas'),
    vfOverlay: $('vfOverlay'),
    focusReticle: $('focusReticle'),
    histWidget: $('histWidget'),
    histogramCanvas: $('histogramCanvas'),
    vfRecipeBadge: $('vfRecipeBadge'),
    vfBadgeText: $('vfBadgeText'),
    vfDatePreview: $('vfDatePreview'),
    btnMobileCamCta: $('btnMobileCamCta'),
    timerOverlay: $('timerOverlay'),
    timerNumber: $('timerNumber'),
    shutterFlash: $('shutterFlash'),
    telLens: $('telLens'),
    telShutter: $('telShutter'),
    telIso: $('telIso'),
    telEv: $('telEv'),
    telRecipe: $('telRecipe'),
    enginePill: $('enginePill'),
    btnCompare: $('btnCompare'),
    dropOverlay: $('dropOverlay'),
    recipeStrip: $('recipeStrip'),
    recipeTagline: $('recipeTagline'),
    evValueLabel: $('evValueLabel'),
    btnEvMinus: $('btnEvMinus'),
    btnEvPlus: $('btnEvPlus'),
    evWheel: $('evWheel'),
    evTrack: $('evTrack'),
    btnShutter: $('btnShutter'),
    btnToggleLab: $('btnToggleLab'),
    lastShotBtn: $('btnLastShot'),
    lastShotThumb: $('lastShotThumb'),
    lastShotEmpty: $('lastShotEmpty'),
    recipeLabPanel: $('recipeLabPanel'),
    labBaseName: $('labBaseName'),
    customRecipeName: $('customRecipeName'),
    btnSaveRecipe: $('btnSaveRecipe'),
    btnResetLab: $('btnResetLab'),
    btnDeleteRecipe: $('btnDeleteRecipe'),
    webcamVideo: $('webcamVideo'),
    photoUploadInput: $('photoUploadInput'),
    galleryBackdrop: $('galleryBackdrop'),
    galleryCountText: $('galleryCountText'),
    btnCloseGallery: $('btnCloseGallery'),
    galleryGrid: $('galleryGrid'),
    lightboxModal: $('lightboxModal'),
    lightboxImage: $('lightboxImage'),
    lightboxMeta: $('lightboxMeta'),
    btnLightboxDownload: $('btnLightboxDownload'),
    btnLightboxDelete: $('btnLightboxDelete'),
    btnCloseLightbox: $('btnCloseLightbox')
  };

  let engine = null;
  let demoStudio = null;
  let rafId = null;

  function getAllRecipes() {
    return Digicam.RECIPES.concat(state.customRecipes);
  }

  function getCurrentRecipe() {
    const all = getAllRecipes();
    return all.find(function (r) { return r.id === state.recipeId; }) || Digicam.RECIPES[0];
  }

  function getCurrentBody() {
    return Digicam.BODIES[state.bodyId] || Digicam.BODIES.ricoh;
  }

  function getEffectiveParams() {
    const base = Digicam.cloneParams(getCurrentRecipe().params);
    Object.keys(state.overrides).forEach(function (k) {
      base[k] = state.overrides[k];
    });
    base.exposure = (base.exposure || 0) + state.ev;
    return base;
  }

  function showBanner(message) {
    els.statusBannerText.textContent = message;
    els.statusBanner.classList.remove('hidden');
  }

  function hideBanner() {
    els.statusBanner.classList.add('hidden');
  }

  function updateDatePreview() {
    const now = new Date();
    const yy = String(now.getFullYear()).slice(-2);
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    els.vfDatePreview.textContent = "'" + yy + ' ' + mm + ' ' + dd;
    els.vfDatePreview.classList.toggle('hidden', !state.dateStamp);
  }

  function getSimulatedExposure(params) {
    const isZeroGrain = (params.grain || 0) <= 0.01;
    const iso = isZeroGrain ? 250
      : params.grain > 0.36 ? 3200
      : params.grain > 0.24 ? 1600
      : params.grain > 0.16 ? 800
      : 400;
    const shutter = state.ev <= -1 ? '1/1000s'
      : state.ev < -0.2 ? '1/500s'
      : state.ev <= 0.4 ? (isZeroGrain ? '1/200s' : '1/250s')
      : state.ev <= 1.2 ? '1/125s'
      : '1/60s';
    return { iso: iso, shutter: shutter };
  }

  function updateTelemetry() {
    const body = getCurrentBody();
    const recipe = getCurrentRecipe();
    const params = getEffectiveParams();
    const exp = getSimulatedExposure(params);
    const evSign = state.ev >= 0 ? '+' : '';
    const evText = evSign + state.ev.toFixed(1);

    els.telLens.textContent = body.equiv + ' ' + body.aperture;
    els.telShutter.textContent = exp.shutter;
    els.telIso.textContent = 'ISO ' + exp.iso;
    els.telEv.textContent = 'EV ' + evText;
    els.telRecipe.textContent = recipe.name.toUpperCase();
    els.evValueLabel.textContent = evText + ' EV';

    // Shift tick-mark background to emulate tactile rotating EV wheel
    els.evTrack.style.backgroundPosition = Math.round(state.ev * -26) + 'px 0';
  }

  function syncSliders() {
    const recipe = getCurrentRecipe();
    const effective = getEffectiveParams();
    els.labBaseName.textContent = 'Tuning ' + recipe.name;
    els.btnDeleteRecipe.classList.toggle('hidden', !recipe.isCustom);

    SLIDER_KEYS.forEach(function (item) {
      const input = $(item.el);
      const out = $(item.out);
      const val = effective[item.key] !== undefined ? Number(effective[item.key]) : 0;
      input.value = String(val);
      out.textContent = val.toFixed(item.digits);
    });
  }

  function renderRecipeStrip() {
    const all = getAllRecipes();
    const filtered = all.filter(function (r) {
      if (state.filter === 'all') return true;
      if (state.filter === 'custom') return Boolean(r.isCustom);
      return r.body === state.filter;
    });

    els.recipeStrip.innerHTML = '';

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'color:#71717A;font-size:12px;padding:12px 6px;';
      empty.textContent = state.filter === 'custom'
        ? 'No custom recipes yet — open Recipe Lab to save your own look.'
        : 'No recipes in this filter.';
      els.recipeStrip.appendChild(empty);
      return;
    }

    filtered.forEach(function (recipe) {
      const builtInIdx = Digicam.RECIPES.findIndex(function (b) { return b.id === recipe.id; });
      const hotkey = recipe.id === 'fuji-classic-chrome'
        ? 'F'
        : (builtInIdx >= 0 && builtInIdx < 10 ? String((builtInIdx + 1) % 10) : '');

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'recipe-card' + (recipe.id === state.recipeId ? ' active' : '');
      card.setAttribute('role', 'listitem');
      card.dataset.recipeId = recipe.id;

      const top = document.createElement('div');
      top.className = 'rc-top';

      const swatches = document.createElement('span');
      swatches.className = 'rc-swatches';
      (recipe.swatch || ['#22C55E', '#334155', '#E2E8F0']).forEach(function (hex) {
        const dot = document.createElement('span');
        dot.className = 'rc-dot';
        dot.style.background = hex;
        swatches.appendChild(dot);
      });
      top.appendChild(swatches);

      if (hotkey) {
        const key = document.createElement('span');
        key.className = 'rc-key';
        key.textContent = hotkey;
        top.appendChild(key);
      }

      const name = document.createElement('div');
      name.className = 'rc-name';
      name.textContent = recipe.shortName || recipe.name;

      const sub = document.createElement('div');
      sub.className = 'rc-body';
      sub.textContent = recipe.isCustom ? 'CUSTOM' : recipe.body.toUpperCase();

      card.appendChild(top);
      card.appendChild(name);
      card.appendChild(sub);

      card.addEventListener('click', function () {
        Digicam.Audio.unlock();
        Digicam.Audio.playDialTick();
        selectRecipe(recipe.id);
      });

      els.recipeStrip.appendChild(card);
    });

    const cur = getCurrentRecipe();
    els.recipeTagline.textContent = cur.tagline || '';
  }

  function selectRecipe(id) {
    const all = getAllRecipes();
    const target = all.find(function (r) { return r.id === id; });
    if (!target) return;
    state.recipeId = target.id;
    state.overrides = {};
    if (target.body && target.body !== state.bodyId && !target.isCustom) {
      setBody(target.body, true);
    }
    renderRecipeStrip();
    syncSliders();
    updateTelemetry();
  }

  function setBody(bodyId, keepRecipe) {
    if (!Digicam.BODIES[bodyId]) return;
    state.bodyId = bodyId;
    document.body.setAttribute('data-body', bodyId);
    els.btnBodyRicoh.classList.toggle('active', bodyId === 'ricoh');
    els.btnBodyLeica.classList.toggle('active', bodyId === 'leica');
    els.btnBodyFuji.classList.toggle('active', bodyId === 'fuji');

    if (!keepRecipe) {
      const defId = Digicam.BODIES[bodyId].defaultRecipe;
      state.recipeId = defId;
      state.overrides = {};
      renderRecipeStrip();
      syncSliders();
    }
    updateTelemetry();
  }

  function setAspect(idx) {
    state.aspectIdx = (idx + ASPECTS.length) % ASPECTS.length;
    const aspect = ASPECTS[state.aspectIdx];
    els.aspectLabel.textContent = aspect.label;
    els.vfFrame.style.aspectRatio = String(aspect.ratio);
    if (engine) {
      engine.resizeToAspect(aspect.ratio, 1280);
    }
  }

  function setEv(nextVal) {
    const clamped = Math.max(-2, Math.min(2, Math.round(nextVal * 10) / 10));
    if (clamped !== state.ev) {
      state.ev = clamped;
      Digicam.Audio.playDialTick();
      updateTelemetry();
    }
  }

  function stopWebcam() {
    if (state.mediaStream) {
      state.mediaStream.getTracks().forEach(function (track) { track.stop(); });
      state.mediaStream = null;
    }
    els.webcamVideo.srcObject = null;
  }

  function syncMobileCta() {
    if (!els.btnMobileCamCta) return;
    els.btnMobileCamCta.classList.toggle('hidden', !(IS_MOBILE && state.sourceMode === 'demo'));
  }

  function setSourceMode(mode) {
    state.sourceMode = mode;
    els.btnSourceLive.classList.toggle('active', mode === 'live');
    els.btnSourceDemo.classList.toggle('active', mode === 'demo');
    els.btnSourceUpload.classList.toggle('active', mode === 'upload');
    els.demoSceneBar.classList.toggle('hidden', mode !== 'demo');
    els.liveCamBar.classList.toggle('hidden', mode !== 'live');
    syncMobileCta();

    if (mode !== 'live') {
      stopWebcam();
    }

    if (mode === 'demo') {
      hideBanner();
      const canvas = demoStudio.renderFrame(true);
      engine.setSource(canvas, canvas.width, canvas.height);
    } else if (mode === 'upload' && state.uploadedImage) {
      hideBanner();
      engine.setSource(state.uploadedImage, state.uploadedImage.naturalWidth, state.uploadedImage.naturalHeight);
    }
  }

  function attachVideoStream(stream) {
    state.mediaStream = stream;
    els.webcamVideo.setAttribute('playsinline', '');
    els.webcamVideo.muted = true;
    els.webcamVideo.srcObject = stream;
    els.webcamVideo.onloadedmetadata = function () {
      if (els.webcamVideo.videoWidth > 0) {
        engine.setSource(els.webcamVideo, els.webcamVideo.videoWidth, els.webcamVideo.videoHeight);
      }
      els.webcamVideo.play().catch(function () {});
    };
    els.webcamVideo.play().catch(function () {});
    hideBanner();
  }

  function startWebcam() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showBanner('Live camera requires Safari/Chrome over HTTPS (or localhost). Showing Demo Studio instead.');
      setSourceMode('demo');
      return;
    }

    stopWebcam();
    setSourceMode('live');

    const preferredConstraints = {
      video: {
        facingMode: { ideal: state.facingMode },
        width: { ideal: 1920 },
        height: { ideal: 1080 }
      },
      audio: false
    };

    const fallbackConstraints = {
      video: {
        facingMode: state.facingMode
      },
      audio: false
    };

    navigator.mediaDevices.getUserMedia(preferredConstraints)
      .then(attachVideoStream)
      .catch(function (err) {
        if (err && (err.name === 'OverconstrainedError' || err.name === 'ConstraintNotSatisfiedError')) {
          return navigator.mediaDevices.getUserMedia(fallbackConstraints)
            .then(attachVideoStream)
            .catch(function () {
              showBanner('Camera permission unavailable or no camera found — switched back to Demo Studio.');
              setSourceMode('demo');
            });
        }
        showBanner('Camera permission unavailable or no camera found — switched back to Demo Studio.');
        setSourceMode('demo');
      });
  }

  function loadImageFile(file) {
    if (!file || !file.type || !file.type.startsWith('image/')) {
      showBanner('Please upload a JPG, PNG, or WebP image file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = function (ev) {
      const img = new Image();
      img.onload = function () {
        state.uploadedImage = img;
        setSourceMode('upload');
        engine.setSource(img, img.naturalWidth, img.naturalHeight);
        hideBanner();
      };
      img.onerror = function () {
        showBanner('Could not read that image file. Try another JPG or PNG.');
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function setCompareRaw(active) {
    state.compareRaw = Boolean(active);
    els.btnCompare.classList.toggle('active', state.compareRaw);
    els.vfRecipeBadge.classList.toggle('visible', state.compareRaw);
    els.vfBadgeText.textContent = state.compareRaw ? 'RAW BYPASS' : '';
  }

  function triggerShutterFlash() {
    els.shutterFlash.classList.remove('fire');
    // Force reflow to restart animation
    void els.shutterFlash.offsetWidth;
    els.shutterFlash.classList.add('fire');
  }

  function performCapture() {
    if (!engine) return;
    const body = getCurrentBody();
    const recipe = getCurrentRecipe();
    const params = getEffectiveParams();
    const exp = getSimulatedExposure(params);
    const aspect = ASPECTS[state.aspectIdx].ratio;

    Digicam.Audio.unlock();
    Digicam.Audio.playShutter(body.shutterStyle);
    triggerShutterFlash();

    const shot = engine.capturePhoto(params, {
      aspect: aspect,
      mirror: state.sourceMode === 'live' && state.mirror,
      dateStamp: state.dateStamp,
      galleryFrame: state.galleryFrame,
      meta: {
        brand: body.brand,
        model: body.model,
        lens: body.lens,
        equiv: body.equiv,
        aperture: body.aperture,
        shutter: exp.shutter,
        iso: exp.iso,
        accent: body.accent,
        recipeName: recipe.name
      }
    });

    if (!shot) return;
    state.shots.unshift(shot);
    updateGalleryUi();
  }

  function requestCapture() {
    if (state.timerActive) return;
    Digicam.Audio.unlock();
    const seconds = TIMERS[state.timerIdx].seconds;
    if (seconds === 0) {
      performCapture();
      return;
    }

    state.timerActive = true;
    let remaining = seconds;
    els.timerOverlay.classList.remove('hidden');
    els.timerNumber.textContent = String(remaining);
    Digicam.Audio.playTimerBeep(false);

    state.timerHandle = window.setInterval(function () {
      remaining -= 1;
      if (remaining > 0) {
        els.timerNumber.textContent = String(remaining);
        Digicam.Audio.playTimerBeep(false);
      } else {
        window.clearInterval(state.timerHandle);
        state.timerHandle = null;
        state.timerActive = false;
        els.timerOverlay.classList.add('hidden');
        Digicam.Audio.playTimerBeep(true);
        performCapture();
      }
    }, 1000);
  }

  function updateGalleryUi() {
    const count = state.shots.length;
    els.shotCountBadge.textContent = String(count);
    els.galleryCountText.textContent = count + (count === 1 ? ' frame' : ' frames') + ' captured this session';

    if (count > 0) {
      els.lastShotThumb.src = state.shots[0].dataUrl;
      els.lastShotThumb.classList.remove('hidden');
      els.lastShotEmpty.classList.add('hidden');
    } else {
      els.lastShotThumb.classList.add('hidden');
      els.lastShotEmpty.classList.remove('hidden');
      els.lastShotEmpty.textContent = '0';
    }

    els.galleryGrid.innerHTML = '';
    if (count === 0) {
      const empty = document.createElement('div');
      empty.className = 'gallery-empty';
      empty.textContent = 'Press the shutter button (or Enter) to capture your first frame.';
      els.galleryGrid.appendChild(empty);
      return;
    }

    state.shots.forEach(function (shot) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'shot-card';

      const img = document.createElement('img');
      img.src = shot.dataUrl;
      img.alt = (shot.meta.brand || '') + ' ' + (shot.meta.recipeName || '');

      const meta = document.createElement('div');
      meta.className = 'shot-card-meta';
      const left = document.createElement('span');
      left.textContent = shot.meta.recipeName || 'Frame';
      const right = document.createElement('span');
      right.textContent = shot.meta.model || '';
      meta.appendChild(left);
      meta.appendChild(right);

      card.appendChild(img);
      card.appendChild(meta);
      card.addEventListener('click', function () {
        openLightbox(shot.id);
      });
      els.galleryGrid.appendChild(card);
    });
  }

  function openLightbox(shotId) {
    const shot = state.shots.find(function (s) { return s.id === shotId; });
    if (!shot) return;
    state.activeLightboxShotId = shot.id;
    els.lightboxImage.src = shot.dataUrl;
    els.lightboxMeta.textContent =
      (shot.meta.brand || '') + ' ' + (shot.meta.model || '') +
      ' · ' + (shot.meta.recipeName || '') +
      ' · ' + shot.width + '×' + shot.height;
    els.lightboxModal.classList.remove('hidden');
  }

  function closeLightbox() {
    els.lightboxModal.classList.add('hidden');
    state.activeLightboxShotId = null;
  }

  function dataUrlToBlob(dataUrl) {
    const parts = dataUrl.split(',');
    const mimeMatch = parts[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const bin = window.atob(parts[1]);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return new Blob([bytes], { type: mime });
  }

  function triggerAnchorDownload(dataUrl, filename) {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function downloadShot(shot) {
    if (!shot) return;
    const safeRecipe = String(shot.meta.recipeName || 'film').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const filename = 'koma-' + safeRecipe + '-' + Date.now() + '.jpg';

    if (IS_MOBILE && navigator.share && typeof File === 'function') {
      try {
        const blob = dataUrlToBlob(shot.dataUrl);
        const file = new File([blob], filename, { type: 'image/jpeg' });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], title: shot.meta.recipeName || 'KOMA Photo' })
            .catch(function (err) {
              if (err && err.name !== 'AbortError') {
                triggerAnchorDownload(shot.dataUrl, filename);
              }
            });
          return;
        }
      } catch (err) {
        // Fall through to anchor download
      }
    }

    triggerAnchorDownload(shot.dataUrl, filename);
  }

  function deleteShot(shotId) {
    state.shots = state.shots.filter(function (s) { return s.id !== shotId; });
    updateGalleryUi();
    closeLightbox();
  }

  function bindEvents() {
    // Camera body switch
    els.btnBodyRicoh.addEventListener('click', function () {
      Digicam.Audio.unlock();
      Digicam.Audio.playDialTick();
      setBody('ricoh', false);
    });
    els.btnBodyLeica.addEventListener('click', function () {
      Digicam.Audio.unlock();
      Digicam.Audio.playDialTick();
      setBody('leica', false);
    });
    els.btnBodyFuji.addEventListener('click', function () {
      Digicam.Audio.unlock();
      Digicam.Audio.playDialTick();
      setBody('fuji', false);
    });

    // Source mode switch
    els.btnSourceLive.addEventListener('click', function () {
      Digicam.Audio.unlock();
      startWebcam();
    });
    els.btnSourceDemo.addEventListener('click', function () {
      Digicam.Audio.unlock();
      setSourceMode('demo');
    });
    els.btnSourceUpload.addEventListener('click', function () {
      Digicam.Audio.unlock();
      els.photoUploadInput.click();
    });
    els.photoUploadInput.addEventListener('change', function (e) {
      if (e.target.files && e.target.files[0]) {
        loadImageFile(e.target.files[0]);
      }
      e.target.value = '';
    });

    // Demo scene selector pills
    els.demoSceneBar.querySelectorAll('.pill-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Digicam.Audio.unlock();
        Digicam.Audio.playDialTick();
        state.demoScene = btn.dataset.scene;
        els.demoSceneBar.querySelectorAll('.pill-btn').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        demoStudio.setScene(state.demoScene);
        const canvas = demoStudio.getCanvas();
        engine.setSource(canvas, canvas.width, canvas.height);
      });
    });

    // One-tap mobile camera CTA
    els.btnMobileCamCta.addEventListener('click', function () {
      Digicam.Audio.unlock();
      startWebcam();
    });

    // Live camera flip & mirror
    els.btnFlipCam.addEventListener('click', function () {
      state.facingMode = state.facingMode === 'user' ? 'environment' : 'user';
      state.mirror = state.facingMode === 'user';
      els.btnMirrorCam.classList.toggle('active', state.mirror);
      if (state.sourceMode === 'live') startWebcam();
    });
    els.btnMirrorCam.addEventListener('click', function () {
      state.mirror = !state.mirror;
      els.btnMirrorCam.classList.toggle('active', state.mirror);
    });

    // Topbar utility toggles
    els.btnAspect.addEventListener('click', function () {
      Digicam.Audio.unlock();
      Digicam.Audio.playDialTick();
      setAspect(state.aspectIdx + 1);
    });
    els.btnOverlay.addEventListener('click', function () {
      Digicam.Audio.unlock();
      Digicam.Audio.playDialTick();
      state.overlayIdx = (state.overlayIdx + 1) % OVERLAYS.length;
      const ov = OVERLAYS[state.overlayIdx];
      els.overlayLabel.textContent = ov.label;
      els.vfOverlay.setAttribute('data-mode', ov.id);
    });
    els.btnDateStamp.addEventListener('click', function () {
      state.dateStamp = !state.dateStamp;
      els.btnDateStamp.classList.toggle('active', state.dateStamp);
      updateDatePreview();
    });
    els.btnGalleryFrame.addEventListener('click', function () {
      state.galleryFrame = !state.galleryFrame;
      els.btnGalleryFrame.classList.toggle('active', state.galleryFrame);
    });
    els.btnTimer.addEventListener('click', function () {
      state.timerIdx = (state.timerIdx + 1) % TIMERS.length;
      els.timerLabel.textContent = TIMERS[state.timerIdx].label;
      els.btnTimer.classList.toggle('active', state.timerIdx !== 0);
    });
    els.btnMute.addEventListener('click', function () {
      state.muted = !state.muted;
      Digicam.Audio.setMuted(state.muted);
      els.btnMute.textContent = state.muted ? 'MUTE' : 'SFX';
      els.btnMute.classList.toggle('active', state.muted);
    });

    els.btnDismissBanner.addEventListener('click', hideBanner);

    // Tap-to-focus reticle inside viewfinder
    els.vfFrame.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.hist-widget')) return;
      const rect = els.vfFrame.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      els.focusReticle.style.left = x + 'px';
      els.focusReticle.style.top = y + 'px';
      els.focusReticle.classList.remove('hidden');
      // Restart pop animation
      els.focusReticle.style.animation = 'none';
      void els.focusReticle.offsetWidth;
      els.focusReticle.style.animation = '';
      Digicam.Audio.unlock();
      Digicam.Audio.playFocusLock();
      window.clearTimeout(els.focusReticle._hideTimer);
      els.focusReticle._hideTimer = window.setTimeout(function () {
        els.focusReticle.classList.add('hidden');
      }, 1100);
    });

    // Histogram toggle
    els.histWidget.addEventListener('click', function (e) {
      e.stopPropagation();
      state.showHist = !state.showHist;
      els.histWidget.classList.toggle('dimmed', !state.showHist);
    });

    // Hold to compare RAW
    els.btnCompare.addEventListener('pointerdown', function () { setCompareRaw(true); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (evName) {
      els.btnCompare.addEventListener(evName, function () { setCompareRaw(false); });
    });

    // Filter pills
    document.querySelectorAll('.filter-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.filter = btn.dataset.filter;
        document.querySelectorAll('.filter-btn').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        renderRecipeStrip();
      });
    });

    // EV wheel & buttons
    els.btnEvMinus.addEventListener('click', function () { setEv(state.ev - 0.3); });
    els.btnEvPlus.addEventListener('click', function () { setEv(state.ev + 0.3); });

    els.evWheel.addEventListener('wheel', function (e) {
      e.preventDefault();
      Digicam.Audio.unlock();
      setEv(state.ev + (e.deltaY < 0 ? 0.1 : -0.1));
    }, { passive: false });

    let dragStartX = null;
    let dragStartEv = 0;
    els.evWheel.addEventListener('pointerdown', function (e) {
      dragStartX = e.clientX;
      dragStartEv = state.ev;
      els.evWheel.setPointerCapture(e.pointerId);
    });
    els.evWheel.addEventListener('pointermove', function (e) {
      if (dragStartX === null) return;
      const dx = e.clientX - dragStartX;
      setEv(dragStartEv + dx * 0.02);
    });
    els.evWheel.addEventListener('pointerup', function () { dragStartX = null; });
    els.evWheel.addEventListener('pointercancel', function () { dragStartX = null; });

    // Shutter release
    els.btnShutter.addEventListener('click', requestCapture);

    // Recipe Lab toggle & sliders
    els.btnToggleLab.addEventListener('click', function () {
      state.labOpen = !state.labOpen;
      els.recipeLabPanel.classList.toggle('hidden', !state.labOpen);
      els.btnToggleLab.classList.toggle('active', state.labOpen);
    });

    SLIDER_KEYS.forEach(function (item) {
      const input = $(item.el);
      const out = $(item.out);
      input.addEventListener('input', function () {
        const val = parseFloat(input.value);
        state.overrides[item.key] = val;
        out.textContent = val.toFixed(item.digits);
        updateTelemetry();
      });
    });

    els.btnResetLab.addEventListener('click', function () {
      state.overrides = {};
      syncSliders();
      updateTelemetry();
    });

    els.btnSaveRecipe.addEventListener('click', function () {
      const nameVal = els.customRecipeName.value.trim();
      const base = getCurrentRecipe();
      const savedName = nameVal || (base.shortName + ' Edit');
      const params = getEffectiveParams();
      params.exposure = 0; // Keep saved look exposure-neutral

      const saved = Digicam.saveCustomRecipe({
        body: state.bodyId,
        name: savedName,
        tagline: 'Custom recipe based on ' + base.name,
        swatch: base.swatch,
        params: params
      });
      state.customRecipes = Digicam.loadCustomRecipes();
      state.recipeId = saved.id;
      state.overrides = {};
      els.customRecipeName.value = '';
      renderRecipeStrip();
      syncSliders();
      updateTelemetry();
      showBanner('Saved custom recipe "' + saved.name + '" to your browser.');
    });

    els.btnDeleteRecipe.addEventListener('click', function () {
      const cur = getCurrentRecipe();
      if (!cur.isCustom) return;
      Digicam.deleteCustomRecipe(cur.id);
      state.customRecipes = Digicam.loadCustomRecipes();
      state.recipeId = getCurrentBody().defaultRecipe;
      state.overrides = {};
      renderRecipeStrip();
      syncSliders();
      updateTelemetry();
    });

    // Gallery drawer & Lightbox
    function openGallery() {
      els.galleryBackdrop.classList.remove('hidden');
    }
    function closeGallery() {
      els.galleryBackdrop.classList.add('hidden');
    }
    els.btnOpenGallery.addEventListener('click', openGallery);
    els.lastShotBtn.addEventListener('click', openGallery);
    els.btnCloseGallery.addEventListener('click', closeGallery);
    els.galleryBackdrop.addEventListener('click', function (e) {
      if (e.target === els.galleryBackdrop) closeGallery();
    });

    els.btnCloseLightbox.addEventListener('click', closeLightbox);
    els.btnLightboxDownload.addEventListener('click', function () {
      const shot = state.shots.find(function (s) { return s.id === state.activeLightboxShotId; });
      downloadShot(shot);
    });
    els.btnLightboxDelete.addEventListener('click', function () {
      if (state.activeLightboxShotId) {
        deleteShot(state.activeLightboxShotId);
      }
    });

    // Window-wide drag & drop photo upload
    let dragDepth = 0;
    window.addEventListener('dragenter', function (e) {
      e.preventDefault();
      dragDepth++;
      els.dropOverlay.classList.remove('hidden');
    });
    window.addEventListener('dragover', function (e) {
      e.preventDefault();
    });
    window.addEventListener('dragleave', function (e) {
      e.preventDefault();
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) els.dropOverlay.classList.add('hidden');
    });
    window.addEventListener('drop', function (e) {
      e.preventDefault();
      dragDepth = 0;
      els.dropOverlay.classList.add('hidden');
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
        loadImageFile(e.dataTransfer.files[0]);
      }
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', function (e) {
      const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea') return;

      if (e.key === 'Escape') {
        if (!els.lightboxModal.classList.contains('hidden')) {
          closeLightbox();
        } else if (!els.galleryBackdrop.classList.contains('hidden')) {
          closeGallery();
        }
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        if (!e.repeat) setCompareRaw(true);
        return;
      }

      if (e.key === 'Enter' || e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        requestCapture();
        return;
      }

      if (e.key === 'b' || e.key === 'B') {
        Digicam.Audio.unlock();
        Digicam.Audio.playDialTick();
        const order = ['ricoh', 'leica', 'fuji'];
        const nextBody = order[(order.indexOf(state.bodyId) + 1) % order.length];
        setBody(nextBody, false);
        return;
      }

      if (e.key === 'f' || e.key === 'F') {
        Digicam.Audio.unlock();
        Digicam.Audio.playDialTick();
        selectRecipe('fuji-classic-chrome');
        return;
      }

      if (e.key === 'g' || e.key === 'G') {
        els.btnOverlay.click();
        return;
      }

      if (/^[0-9]$/.test(e.key)) {
        const idx = e.key === '0' ? 9 : parseInt(e.key, 10) - 1;
        if (Digicam.RECIPES[idx]) {
          Digicam.Audio.unlock();
          Digicam.Audio.playDialTick();
          selectRecipe(Digicam.RECIPES[idx].id);
        }
      }
    });

    window.addEventListener('keyup', function (e) {
      if (e.code === 'Space') {
        setCompareRaw(false);
      }
    });
  }

  function renderLoop(now) {
    if (engine) {
      if (state.sourceMode === 'demo') {
        const canvas = demoStudio.renderFrame(false);
        engine.setSource(canvas, canvas.width, canvas.height);
      } else if (state.sourceMode === 'live' && els.webcamVideo.readyState >= 2) {
        engine.setSource(els.webcamVideo, els.webcamVideo.videoWidth, els.webcamVideo.videoHeight);
      }

      const params = getEffectiveParams();
      engine.render(params, {
        mirror: state.sourceMode === 'live' && state.mirror,
        bypass: state.compareRaw,
        time: now * 0.001
      });

      if (state.showHist) {
        engine.sampleHistogram(els.histogramCanvas);
      }
    }

    rafId = window.requestAnimationFrame(renderLoop);
  }

  function init() {
    state.customRecipes = Digicam.loadCustomRecipes();
    demoStudio = new Digicam.DemoStudio();
    engine = new Digicam.Engine(els.viewfinderCanvas);

    els.enginePill.textContent = engine.mode === 'webgl2' ? 'WEBGL2' : 'CANVAS2D';
    els.btnMirrorCam.classList.toggle('active', state.mirror);
    const initialAspectIdx = window.innerHeight > window.innerWidth ? 3 : 0; // 3:4 portrait on phones, 3:2 on desktop
    setAspect(initialAspectIdx);
    syncMobileCta();
    updateDatePreview();
    renderRecipeStrip();
    syncSliders();
    updateTelemetry();

    const initialCanvas = demoStudio.renderFrame(true);
    engine.setSource(initialCanvas, initialCanvas.width, initialCanvas.height);

    bindEvents();
    rafId = window.requestAnimationFrame(renderLoop);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Cleanup camera stream on unload
  window.addEventListener('beforeunload', function () {
    if (rafId) window.cancelAnimationFrame(rafId);
    stopWebcam();
  });
})();
