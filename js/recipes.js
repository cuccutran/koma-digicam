(function () {
  'use strict';

  const Digicam = (window.Digicam = window.Digicam || {});

  const STORAGE_KEY = 'koma_custom_recipes_v1';

  Digicam.DEFAULT_PARAMS = Object.freeze({
    exposure: 0,
    contrast: 1.0,
    shadows: 0,
    highlights: 0,
    fade: 0,
    temp: 0,
    tint: 0,
    saturation: 1.0,
    clarity: 0,
    vignette: 0,
    grain: 0,
    halation: 0,
    chromatic: 0,
    mono: 0,
    monoWeights: [0.299, 0.587, 0.114],
    shadowTint: [0, 0, 0],
    highlightTint: [0, 0, 0],
    colorMatrix: [
      1, 0, 0,
      0, 1, 0,
      0, 0, 1
    ]
  });

  Digicam.BODIES = {
    ricoh: {
      id: 'ricoh',
      brand: 'RICOH',
      model: 'GR III',
      lens: 'GR LENS 18.3mm f/2.8',
      equiv: '28mm',
      aperture: 'f/2.8',
      accent: '#22C55E',
      accentSoft: 'rgba(34, 197, 94, 0.16)',
      shutterStyle: 'leaf',
      defaultRecipe: 'gr-positive',
      framelines: [28, 35, 50],
      badge: 'GR'
    },
    leica: {
      id: 'leica',
      brand: 'LEICA',
      model: 'M11',
      lens: 'SUMMILUX-M 35mm f/1.4 ASPH',
      equiv: '35mm',
      aperture: 'f/1.4',
      accent: '#E1251B',
      accentSoft: 'rgba(225, 37, 27, 0.18)',
      shutterStyle: 'focal',
      defaultRecipe: 'leica-classic',
      framelines: [28, 35, 50],
      badge: 'M11'
    },
    fuji: {
      id: 'fuji',
      brand: 'FUJIFILM',
      model: 'X100VI',
      lens: 'FUJINON 23mm f/2 ASPH',
      equiv: '35mm',
      aperture: 'f/2',
      accent: '#14B8A6',
      accentSoft: 'rgba(20, 184, 166, 0.18)',
      shutterStyle: 'leaf',
      defaultRecipe: 'fuji-classic-chrome',
      framelines: [28, 35, 50],
      badge: 'X100'
    }
  };

  function makeParams(overrides) {
    const base = Digicam.DEFAULT_PARAMS;
    return {
      exposure: overrides.exposure !== undefined ? overrides.exposure : base.exposure,
      contrast: overrides.contrast !== undefined ? overrides.contrast : base.contrast,
      shadows: overrides.shadows !== undefined ? overrides.shadows : base.shadows,
      highlights: overrides.highlights !== undefined ? overrides.highlights : base.highlights,
      fade: overrides.fade !== undefined ? overrides.fade : base.fade,
      temp: overrides.temp !== undefined ? overrides.temp : base.temp,
      tint: overrides.tint !== undefined ? overrides.tint : base.tint,
      saturation: overrides.saturation !== undefined ? overrides.saturation : base.saturation,
      clarity: overrides.clarity !== undefined ? overrides.clarity : base.clarity,
      vignette: overrides.vignette !== undefined ? overrides.vignette : base.vignette,
      grain: overrides.grain !== undefined ? overrides.grain : base.grain,
      halation: overrides.halation !== undefined ? overrides.halation : base.halation,
      chromatic: overrides.chromatic !== undefined ? overrides.chromatic : base.chromatic,
      mono: overrides.mono !== undefined ? overrides.mono : base.mono,
      monoWeights: (overrides.monoWeights || base.monoWeights).slice(0, 3),
      shadowTint: (overrides.shadowTint || base.shadowTint).slice(0, 3),
      highlightTint: (overrides.highlightTint || base.highlightTint).slice(0, 3),
      colorMatrix: (overrides.colorMatrix || base.colorMatrix).slice(0, 9)
    };
  }

  Digicam.cloneParams = function (params) {
    return makeParams(params || {});
  };

  Digicam.RECIPES = [
    {
      id: 'gr-positive',
      body: 'ricoh',
      name: 'GR Positive Film',
      shortName: 'Positive',
      tagline: 'Punchy slide contrast, rich cyan-blues & golden highlights',
      swatch: ['#1E3A5F', '#D97706', '#22C55E'],
      params: makeParams({
        contrast: 1.24,
        shadows: -0.08,
        highlights: -0.04,
        fade: 0.02,
        temp: 0.04,
        tint: -0.02,
        saturation: 1.18,
        clarity: 0.32,
        vignette: 0.34,
        grain: 0.14,
        halation: 0.08,
        chromatic: 0.08,
        shadowTint: [-0.04, 0.01, 0.05],
        highlightTint: [0.05, 0.025, -0.02],
        colorMatrix: [
          1.08, -0.04, -0.02,
          -0.02, 1.04, 0.01,
          -0.04, 0.04, 1.08
        ]
      })
    },
    {
      id: 'gr-negative',
      body: 'ricoh',
      name: 'GR Negative Film',
      shortName: 'Negative',
      tagline: 'Nostalgic Japanese street color, lifted shadows & soft bloom',
      swatch: ['#2F5D50', '#E5B299', '#94A3B8'],
      params: makeParams({
        contrast: 0.94,
        shadows: 0.12,
        highlights: -0.10,
        fade: 0.10,
        temp: 0.06,
        tint: 0.03,
        saturation: 0.90,
        clarity: 0.08,
        vignette: 0.24,
        grain: 0.22,
        halation: 0.22,
        chromatic: 0.06,
        shadowTint: [-0.03, 0.04, 0.025],
        highlightTint: [0.06, 0.025, -0.015],
        colorMatrix: [
          1.03, 0.04, -0.03,
          0.02, 0.98, 0.02,
          -0.03, 0.05, 0.97
        ]
      })
    },
    {
      id: 'gr-hi-bw',
      body: 'ricoh',
      name: 'GR Hi-Contrast B&W',
      shortName: 'Hi-B&W',
      tagline: 'Gritty Moriyama street monochrome with crushed blacks',
      swatch: ['#0B0B0C', '#6B7280', '#F3F4F6'],
      params: makeParams({
        contrast: 1.52,
        shadows: -0.28,
        highlights: 0.08,
        fade: 0.03,
        saturation: 0.0,
        clarity: 0.55,
        vignette: 0.46,
        grain: 0.48,
        halation: 0.08,
        mono: 1.0,
        monoWeights: [0.46, 0.40, 0.14],
        shadowTint: [0, 0, 0.01],
        highlightTint: [0.015, 0.012, 0.005]
      })
    },
    {
      id: 'gr-cross',
      body: 'ricoh',
      name: 'GR Cross Process',
      shortName: 'Cross',
      tagline: 'Retro digicam color shift with amber-green highs & cool shadows',
      swatch: ['#312E81', '#84CC16', '#F43F5E'],
      params: makeParams({
        contrast: 1.18,
        shadows: -0.04,
        highlights: -0.06,
        fade: 0.04,
        temp: 0.02,
        tint: -0.08,
        saturation: 1.22,
        clarity: 0.18,
        vignette: 0.38,
        grain: 0.24,
        halation: 0.18,
        chromatic: 0.30,
        shadowTint: [0.02, -0.04, 0.075],
        highlightTint: [0.04, 0.065, -0.055],
        colorMatrix: [
          1.06, 0.06, -0.08,
          -0.04, 1.08, -0.02,
          -0.05, -0.02, 1.12
        ]
      })
    },
    {
      id: 'gr-bleach',
      body: 'ricoh',
      name: 'GR Bleach Bypass',
      shortName: 'Bleach',
      tagline: 'Metallic silver-retention look, desaturated with hard punch',
      swatch: ['#374151', '#788276', '#D1D5DB'],
      params: makeParams({
        contrast: 1.34,
        shadows: -0.14,
        highlights: -0.06,
        fade: 0.03,
        temp: -0.04,
        tint: -0.02,
        saturation: 0.52,
        clarity: 0.42,
        vignette: 0.36,
        grain: 0.26,
        halation: 0.06,
        shadowTint: [-0.025, 0.015, 0.01],
        highlightTint: [0.02, 0.02, 0.012],
        colorMatrix: [
          0.96, 0.04, 0.02,
          0.01, 0.99, 0.02,
          0.01, 0.02, 0.95
        ]
      })
    },
    {
      id: 'leica-classic',
      body: 'leica',
      name: 'Leica Classic',
      shortName: 'Classic',
      tagline: 'Deep velvety shadows, creamy highlight roll-off & 3D micro-contrast',
      swatch: ['#7F1D1D', '#2D4A3E', '#D6C7B2'],
      params: makeParams({
        contrast: 1.16,
        shadows: -0.10,
        highlights: -0.12,
        fade: 0.01,
        temp: 0.03,
        tint: 0.01,
        saturation: 1.04,
        clarity: 0.36,
        vignette: 0.30,
        grain: 0.10,
        halation: 0.06,
        chromatic: 0.04,
        shadowTint: [-0.01, 0.005, 0.018],
        highlightTint: [0.03, 0.018, -0.005],
        colorMatrix: [
          1.09, -0.03, -0.02,
          -0.01, 1.02, -0.01,
          -0.02, -0.02, 1.01
        ]
      })
    },
    {
      id: 'leica-mono',
      body: 'leica',
      name: 'Leica Monochrome',
      shortName: 'Mono',
      tagline: 'Balanced M11M tonal gradation with glowing silver highlights',
      swatch: ['#171717', '#737373', '#FAFAFA'],
      params: makeParams({
        contrast: 1.28,
        shadows: -0.08,
        highlights: -0.08,
        fade: 0.015,
        saturation: 0.0,
        clarity: 0.38,
        vignette: 0.32,
        grain: 0.18,
        halation: 0.09,
        mono: 1.0,
        monoWeights: [0.32, 0.54, 0.14],
        shadowTint: [0.005, 0.005, 0.008],
        highlightTint: [0.012, 0.01, 0.004]
      })
    },
    {
      id: 'leica-eternal',
      body: 'leica',
      name: 'Leica Eternal',
      shortName: 'Eternal',
      tagline: 'Kodachrome-inspired golden warmth, crimson & emerald depth',
      swatch: ['#991B1B', '#065F46', '#F59E0B'],
      params: makeParams({
        contrast: 1.20,
        shadows: -0.08,
        highlights: -0.10,
        fade: 0.02,
        temp: 0.16,
        tint: 0.02,
        saturation: 1.12,
        clarity: 0.26,
        vignette: 0.28,
        grain: 0.16,
        halation: 0.14,
        chromatic: 0.05,
        shadowTint: [0.015, 0.005, -0.015],
        highlightTint: [0.06, 0.03, -0.025],
        colorMatrix: [
          1.11, -0.02, -0.04,
          -0.01, 1.05, -0.02,
          -0.04, -0.01, 0.96
        ]
      })
    },
    {
      id: 'leica-chrome',
      body: 'leica',
      name: 'Leica Contemporary',
      shortName: 'Contemp.',
      tagline: 'Cool editorial tones, clean skin rendition & crisp architecture',
      swatch: ['#1E293B', '#64748B', '#E2E8F0'],
      params: makeParams({
        contrast: 1.12,
        shadows: 0.02,
        highlights: -0.14,
        fade: 0.025,
        temp: -0.10,
        tint: -0.01,
        saturation: 0.88,
        clarity: 0.30,
        vignette: 0.22,
        grain: 0.12,
        halation: 0.04,
        shadowTint: [-0.02, -0.005, 0.025],
        highlightTint: [0.015, 0.012, 0.01],
        colorMatrix: [
          1.01, 0.01, 0.00,
          0.00, 0.99, 0.02,
          0.00, 0.02, 1.04
        ]
      })
    },
    {
      id: 'leica-m9-ccd',
      body: 'leica',
      name: 'Leica M9 CCD',
      shortName: 'M9 CCD',
      tagline: 'Kodak CCD sensor homage: bold reds, cobalt skies & crisp bite',
      swatch: ['#1D4ED8', '#DC2626', '#FBBF24'],
      params: makeParams({
        contrast: 1.22,
        shadows: -0.06,
        highlights: -0.06,
        fade: 0.0,
        temp: 0.08,
        tint: 0.015,
        saturation: 1.16,
        clarity: 0.34,
        vignette: 0.32,
        grain: 0.16,
        halation: 0.12,
        chromatic: 0.16,
        shadowTint: [-0.015, -0.01, 0.03],
        highlightTint: [0.045, 0.02, -0.015],
        colorMatrix: [
          1.14, -0.05, -0.03,
          -0.02, 1.00, 0.02,
          -0.03, 0.01, 1.12
        ]
      })
    },
    {
      id: 'fuji-classic-chrome',
      body: 'fuji',
      name: 'Fuji Classic Chrome',
      shortName: 'Classic Chr.',
      tagline: 'DR100 · H-2 S-1 · Color +1 · Sharp +2 · Grain Off',
      swatch: ['#475569', '#A87C63', '#B8C49E'],
      params: makeParams({
        exposure: -0.10,
        contrast: 1.06,
        shadows: 0.14,
        highlights: -0.26,
        fade: 0.035,
        temp: -0.05,
        tint: 0.035,
        saturation: 0.90,
        clarity: 0.28,
        vignette: 0.14,
        grain: 0.0,
        halation: 0.0,
        chromatic: 0.02,
        shadowTint: [-0.015, 0.005, 0.022],
        highlightTint: [0.012, 0.006, 0.008],
        colorMatrix: [
          1.03, -0.02, -0.01,
          0.01, 0.96, 0.03,
          -0.02, 0.04, 0.98
        ]
      })
    }
  ];

  Digicam.loadCustomRecipes = function () {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.map(function (r) {
        const cleanBody = r.body === 'leica' ? 'leica' : (r.body === 'fuji' ? 'fuji' : 'ricoh');
        const defaultSwatch = cleanBody === 'leica'
          ? ['#E1251B', '#404040', '#F5F5F4']
          : (cleanBody === 'fuji' ? ['#14B8A6', '#475569', '#E2E8F0'] : ['#22C55E', '#334155', '#E2E8F0']);
        return {
          id: String(r.id),
          body: cleanBody,
          name: String(r.name || 'Custom Recipe'),
          shortName: String(r.shortName || r.name || 'Custom').slice(0, 12),
          tagline: String(r.tagline || 'Custom saved look'),
          swatch: Array.isArray(r.swatch) && r.swatch.length === 3 ? r.swatch : defaultSwatch,
          isCustom: true,
          params: makeParams(r.params || {})
        };
      });
    } catch (err) {
      return [];
    }
  };

  Digicam.saveCustomRecipe = function (recipe) {
    const existing = Digicam.loadCustomRecipes();
    const id = recipe.id || 'custom-' + Date.now();
    const cleanName = String(recipe.name || 'Custom Look').trim().slice(0, 32);
    const cleanBody = recipe.body === 'leica' ? 'leica' : (recipe.body === 'fuji' ? 'fuji' : 'ricoh');
    const defaultSwatch = cleanBody === 'leica'
      ? ['#E1251B', '#52525B', '#F5F5F4']
      : (cleanBody === 'fuji' ? ['#14B8A6', '#475569', '#F1F5F9'] : ['#22C55E', '#334155', '#F1F5F9']);
    const entry = {
      id: id,
      body: cleanBody,
      name: cleanName,
      shortName: cleanName.slice(0, 11),
      tagline: recipe.tagline || 'Saved in Recipe Lab',
      swatch: Array.isArray(recipe.swatch) && recipe.swatch.length === 3 ? recipe.swatch : defaultSwatch,
      isCustom: true,
      params: makeParams(recipe.params || {})
    };
    const next = existing.filter(function (item) { return item.id !== id; });
    next.push(entry);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (err) {
      // Ignore storage quota errors
    }
    return entry;
  };

  Digicam.deleteCustomRecipe = function (id) {
    const next = Digicam.loadCustomRecipes().filter(function (item) {
      return item.id !== id;
    });
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (err) {
      // Ignore storage errors
    }
    return next;
  };
})();
