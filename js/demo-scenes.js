(function () {
  'use strict';

  const Digicam = (window.Digicam = window.Digicam || {});

  const WIDTH = 1440;
  const HEIGHT = 960;

  const SCENES = [
    { id: 'tokyo', label: 'Shinjuku' },
    { id: 'bauhaus', label: 'Bauhaus' },
    { id: 'studio', label: 'Studio' }
  ];

  // Deterministic pseudo-random helper for repeatable scene geometry
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function drawGlow(ctx, x, y, r, colorInner, colorOuter) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, colorInner);
    g.addColorStop(1, colorOuter || 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function renderTokyo(ctx, t) {
    const rand = mulberry32(4207);

    // Moody twilight indigo sky
    const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT * 0.68);
    sky.addColorStop(0, '#070D1F');
    sky.addColorStop(0.45, '#111E3A');
    sky.addColorStop(0.82, '#1F2F4F');
    sky.addColorStop(1, '#2D2940');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Atmospheric mist band behind alley
    drawGlow(ctx, WIDTH * 0.5, HEIGHT * 0.46, 520, 'rgba(255, 130, 82, 0.22)', 'rgba(17, 30, 58, 0)');
    drawGlow(ctx, WIDTH * 0.22, HEIGHT * 0.36, 360, 'rgba(34, 211, 238, 0.20)', 'rgba(0,0,0,0)');
    drawGlow(ctx, WIDTH * 0.80, HEIGHT * 0.32, 340, 'rgba(244, 63, 94, 0.20)', 'rgba(0,0,0,0)');

    // Far skyline silhouette
    ctx.fillStyle = '#091021';
    const towers = [
      [340, 120, 95, 520],
      [425, 180, 75, 460],
      [510, 140, 110, 500],
      [635, 210, 85, 430],
      [730, 155, 100, 485],
      [840, 195, 90, 445],
      [940, 130, 115, 510]
    ];
    towers.forEach(function (b) {
      ctx.fillRect(b[0], b[1], b[2], b[3]);
      // Lit office windows
      for (let wy = b[1] + 24; wy < 540; wy += 24) {
        for (let wx = b[0] + 12; wx < b[0] + b[2] - 12; wx += 18) {
          if (rand() > 0.52) {
            const warm = rand() > 0.38;
            ctx.fillStyle = warm
              ? 'rgba(255, 214, 150, ' + (0.25 + rand() * 0.45).toFixed(2) + ')'
              : 'rgba(148, 224, 255, ' + (0.2 + rand() * 0.4).toFixed(2) + ')';
            ctx.fillRect(wx, wy, 9, 10);
          }
        }
      }
      ctx.fillStyle = '#091021';
    });

    // Left & right foreground alley buildings
    const leftGrad = ctx.createLinearGradient(0, 0, 380, 0);
    leftGrad.addColorStop(0, '#07090F');
    leftGrad.addColorStop(1, '#141B29');
    ctx.fillStyle = leftGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(390, 60);
    ctx.lineTo(340, 660);
    ctx.lineTo(0, 740);
    ctx.closePath();
    ctx.fill();

    const rightGrad = ctx.createLinearGradient(WIDTH, 0, WIDTH - 410, 0);
    rightGrad.addColorStop(0, '#06080D');
    rightGrad.addColorStop(1, '#151B28');
    ctx.fillStyle = rightGrad;
    ctx.beginPath();
    ctx.moveTo(WIDTH, 0);
    ctx.lineTo(WIDTH - 410, 50);
    ctx.lineTo(WIDTH - 360, 660);
    ctx.lineTo(WIDTH, 740);
    ctx.closePath();
    ctx.fill();

    // Glowing overhead power cables
    ctx.strokeStyle = 'rgba(10, 14, 22, 0.85)';
    ctx.lineWidth = 2.5;
    for (let c = 0; c < 4; c++) {
      ctx.beginPath();
      ctx.moveTo(310, 90 + c * 38);
      ctx.quadraticCurveTo(WIDTH * 0.5, 195 + c * 42 + Math.sin(t * 0.9 + c) * 2, WIDTH - 320, 82 + c * 34);
      ctx.stroke();
    }

    // Wet asphalt street
    const road = ctx.createLinearGradient(0, 615, 0, HEIGHT);
    road.addColorStop(0, '#131722');
    road.addColorStop(0.25, '#0D111A');
    road.addColorStop(1, '#05070B');
    ctx.fillStyle = road;
    ctx.fillRect(0, 615, WIDTH, HEIGHT - 615);

    // Street reflections (vertical blurred color streaks)
    const reflections = [
      { x: 260, w: 120, color: '244, 63, 94', a: 0.34 },
      { x: 390, w: 90, color: '251, 146, 60', a: 0.42 },
      { x: 540, w: 130, color: '253, 224, 71', a: 0.24 },
      { x: 690, w: 140, color: '34, 211, 238', a: 0.30 },
      { x: 880, w: 120, color: '251, 113, 133', a: 0.32 },
      { x: 1030, w: 130, color: '56, 189, 248', a: 0.28 },
      { x: 1170, w: 110, color: '251, 146, 60', a: 0.36 }
    ];
    reflections.forEach(function (ref, idx) {
      const shimmer = 0.85 + 0.15 * Math.sin(t * 1.8 + idx * 1.3);
      const rg = ctx.createLinearGradient(ref.x, 625, ref.x, HEIGHT);
      rg.addColorStop(0, 'rgba(' + ref.color + ',' + (ref.a * shimmer).toFixed(3) + ')');
      rg.addColorStop(0.65, 'rgba(' + ref.color + ',' + (ref.a * 0.4 * shimmer).toFixed(3) + ')');
      rg.addColorStop(1, 'rgba(' + ref.color + ',0)');
      ctx.fillStyle = rg;
      for (let s = 0; s < 14; s++) {
        const y = 626 + s * 24 + (Math.sin(t * 2 + s + idx) * 2);
        const w = ref.w * (0.45 + (s / 14) * 0.95) * (0.6 + 0.4 * Math.sin(s * 3.1 + idx));
        ctx.fillRect(ref.x - w / 2, y, w, 10 + s * 0.6);
      }
    });

    // Crisp vertical neon signs
    function drawNeonSign(x, y, w, h, borderColor, coreColor, chars, pulsePhase) {
      const pulse = 0.92 + 0.08 * Math.sin(t * 2.2 + pulsePhase);
      ctx.save();
      drawGlow(ctx, x + w / 2, y + h / 2, Math.max(w, h) * 1.35, borderColor, 'rgba(0,0,0,0)');
      ctx.globalAlpha = pulse;
      ctx.fillStyle = 'rgba(10, 14, 24, 0.88)';
      drawRoundedRect(ctx, x, y, w, h, 8);
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = coreColor;
      ctx.stroke();

      ctx.fillStyle = coreColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 ' + Math.floor(w * 0.56) + 'px system-ui, sans-serif';
      const step = (h - 28) / chars.length;
      chars.forEach(function (ch, i) {
        ctx.fillText(ch, x + w / 2, y + 18 + step * (i + 0.5));
      });
      ctx.restore();
    }

    drawNeonSign(225, 130, 74, 285, 'rgba(244,63,94,0.45)', '#FF6B8A', ['新', '宿', '夜', '酒'], 0.2);
    drawNeonSign(308, 240, 56, 200, 'rgba(34,211,238,0.42)', '#67E8F9', ['写', '真', '館'], 1.4);
    drawNeonSign(1075, 145, 76, 300, 'rgba(56,189,248,0.45)', '#7DD3FC', ['G', 'R', '·', '2', '8'], 2.1);
    drawNeonSign(992, 265, 58, 210, 'rgba(251,146,60,0.45)', '#FDBA74', ['喫', '茶', '店'], 3.2);

    // Glowing izakaya paper lanterns (warm amber highlight test for halation)
    const lanterns = [
      [165, 505, 26], [238, 492, 22], [308, 512, 25],
      [1125, 498, 25], [1202, 508, 27], [1285, 488, 23]
    ];
    lanterns.forEach(function (ln, idx) {
      const sway = Math.sin(t * 1.1 + idx) * 2.5;
      const lx = ln[0] + sway;
      const ly = ln[1];
      const r = ln[2];
      drawGlow(ctx, lx, ly, r * 3.8, 'rgba(255, 156, 72, 0.38)', 'rgba(255, 100, 30, 0)');
      const lg = ctx.createRadialGradient(lx - r * 0.2, ly - r * 0.2, 2, lx, ly, r * 1.35);
      lg.addColorStop(0, '#FFF7ED');
      lg.addColorStop(0.35, '#FDBA74');
      lg.addColorStop(0.85, '#EA580C');
      lg.addColorStop(1, '#9A3412');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.ellipse(lx, ly, r * 0.9, r * 1.18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#18181B';
      ctx.fillRect(lx - r * 0.42, ly - r * 1.28, r * 0.84, 5);
      ctx.fillRect(lx - r * 0.36, ly + r * 1.12, r * 0.72, 4);
    });

    // Storefront warm window glow (deep shadows vs specular warmth)
    ctx.fillStyle = 'rgba(255, 198, 125, 0.86)';
    ctx.fillRect(52, 558, 168, 102);
    ctx.fillStyle = '#12151E';
    for (let x = 94; x < 220; x += 42) {
      ctx.fillRect(x, 558, 5, 102);
    }
    ctx.fillRect(52, 608, 168, 5);
    drawGlow(ctx, 136, 608, 190, 'rgba(255, 175, 92, 0.32)', 'rgba(0,0,0,0)');

    // Silhouette street walker with translucent umbrella
    const px = 672 + Math.sin(t * 0.35) * 8;
    const py = 548;
    ctx.save();
    // Wet ground silhouette shadow
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.beginPath();
    ctx.ellipse(px, 742, 48, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    // Coat & legs
    ctx.fillStyle = '#07090F';
    ctx.beginPath();
    ctx.moveTo(px - 22, py + 24);
    ctx.lineTo(px + 22, py + 24);
    ctx.lineTo(px + 34, py + 148);
    ctx.lineTo(px - 32, py + 148);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(px - 17, py + 146, 13, 48);
    ctx.fillRect(px + 5, py + 146, 13, 48);
    // Rim light on coat shoulder
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(px + 20, py + 28);
    ctx.lineTo(px + 33, py + 140);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(251, 146, 60, 0.5)';
    ctx.beginPath();
    ctx.moveTo(px - 20, py + 28);
    ctx.lineTo(px - 31, py + 135);
    ctx.stroke();
    // Head
    ctx.fillStyle = '#07090F';
    ctx.beginPath();
    ctx.arc(px, py + 6, 16, 0, Math.PI * 2);
    ctx.fill();
    // Umbrella dome catching neon light
    const umb = ctx.createRadialGradient(px - 18, py - 52, 8, px, py - 24, 92);
    umb.addColorStop(0, 'rgba(254, 243, 199, 0.85)');
    umb.addColorStop(0.5, 'rgba(125, 211, 252, 0.55)');
    umb.addColorStop(1, 'rgba(30, 41, 59, 0.72)');
    ctx.fillStyle = umb;
    ctx.beginPath();
    ctx.arc(px, py - 8, 76, Math.PI, 0, false);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Soft drifting bokeh orbs
    const bokeh = [
      [480, 420, 26, 'rgba(255, 224, 150, 0.28)'],
      [538, 398, 18, 'rgba(251, 113, 133, 0.30)'],
      [602, 435, 32, 'rgba(103, 232, 249, 0.24)'],
      [818, 415, 28, 'rgba(255, 195, 120, 0.28)'],
      [888, 392, 20, 'rgba(244, 63, 94, 0.28)'],
      [755, 452, 22, 'rgba(255, 255, 255, 0.30)']
    ];
    bokeh.forEach(function (bk, i) {
      const dx = Math.sin(t * 0.4 + i * 1.9) * 10;
      const dy = Math.cos(t * 0.32 + i * 1.3) * 6;
      drawGlow(ctx, bk[0] + dx, bk[1] + dy, bk[2], bk[3], 'rgba(0,0,0,0)');
    });

    // Subtle rain streaks
    ctx.strokeStyle = 'rgba(210, 230, 255, 0.16)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i < 85; i++) {
      const rx = ((i * 197.3) % WIDTH);
      const ry = ((i * 113.7 + t * 420) % (HEIGHT + 80)) - 40;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 7, ry + 34);
    }
    ctx.stroke();

    // Subtle car headlights far down the alley
    drawGlow(ctx, 640, 560, 120, 'rgba(255, 248, 220, 0.55)', 'rgba(255, 200, 120, 0)');
    drawGlow(ctx, 710, 560, 120, 'rgba(255, 248, 220, 0.55)', 'rgba(255, 200, 120, 0)');
    drawGlow(ctx, 790, 558, 95, 'rgba(244, 63, 94, 0.5)', 'rgba(244, 63, 94, 0)');
  }

  function renderBauhaus(ctx, t) {
    // Rich Mediterranean cobalt sky
    const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT * 0.72);
    sky.addColorStop(0, '#0F3C8A');
    sky.addColorStop(0.52, '#2B6CB0');
    sky.addColorStop(1, '#93C5FD');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Subtle high sun glow on upper right
    const sx = 1210 + Math.sin(t * 0.2) * 6;
    const sy = 155;
    drawGlow(ctx, sx, sy, 420, 'rgba(255, 247, 214, 0.65)', 'rgba(147, 197, 253, 0)');
    drawGlow(ctx, sx, sy, 140, 'rgba(255, 253, 242, 0.92)', 'rgba(255, 240, 190, 0)');

    // Crisp sun-drenched white concrete ground plane
    const ground = ctx.createLinearGradient(0, 700, 0, HEIGHT);
    ground.addColorStop(0, '#DDD2C2');
    ground.addColorStop(1, '#C3B5A1');
    ctx.fillStyle = ground;
    ctx.fillRect(0, 700, WIDTH, HEIGHT - 700);

    // Main sunlit cream concrete wall (left)
    const wall = ctx.createLinearGradient(0, 140, 860, 700);
    wall.addColorStop(0, '#F7EFE3');
    wall.addColorStop(0.6, '#EDE0CE');
    wall.addColorStop(1, '#D8C6B0');
    ctx.fillStyle = wall;
    ctx.fillRect(0, 165, 860, 560);

    // Terracotta architectural tower (right-center)
    const terra = ctx.createLinearGradient(760, 90, 1140, 700);
    terra.addColorStop(0, '#C85332');
    terra.addColorStop(0.55, '#B24326');
    terra.addColorStop(1, '#8C2D19');
    ctx.fillStyle = terra;
    ctx.fillRect(760, 95, 360, 630);

    // Deep shaded return face of terracotta tower (showcases shadow detail)
    const terraShade = ctx.createLinearGradient(1120, 95, 1340, 700);
    terraShade.addColorStop(0, '#5A1F18');
    terraShade.addColorStop(1, '#361312');
    ctx.fillStyle = terraShade;
    ctx.beginPath();
    ctx.moveTo(1120, 95);
    ctx.lineTo(1320, 200);
    ctx.lineTo(1320, 725);
    ctx.lineTo(1120, 725);
    ctx.closePath();
    ctx.fill();

    // Recessed concrete arches with crisp dark interior shadows
    [130, 390].forEach(function (ax) {
      ctx.fillStyle = '#B8A690';
      ctx.beginPath();
      ctx.arc(ax + 85, 455, 85, Math.PI, 0, false);
      ctx.lineTo(ax + 170, 725);
      ctx.lineTo(ax, 725);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#1E2430';
      ctx.beginPath();
      ctx.arc(ax + 98, 462, 74, Math.PI, 0, false);
      ctx.lineTo(ax + 172, 725);
      ctx.lineTo(ax + 24, 725);
      ctx.closePath();
      ctx.fill();
    });

    // Iconic Bauhaus cobalt balcony & brass handrail
    ctx.fillStyle = '#1D4ED8';
    ctx.fillRect(830, 365, 220, 44);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(855, 205, 170, 160);
    // Sun specular glass reflection
    const glass = ctx.createLinearGradient(855, 205, 1025, 365);
    glass.addColorStop(0, 'rgba(255, 248, 220, 0.35)');
    glass.addColorStop(0.5, 'rgba(96, 165, 250, 0.12)');
    glass.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = glass;
    ctx.fillRect(855, 205, 170, 160);
    // Diagonal glazing bar
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(940, 205);
    ctx.lineTo(940, 365);
    ctx.moveTo(855, 285);
    ctx.lineTo(1025, 285);
    ctx.stroke();

    // Ochre concrete staircase step
    ctx.fillStyle = '#D97706';
    ctx.fillRect(610, 610, 150, 115);
    ctx.fillStyle = '#92400E';
    ctx.fillRect(610, 650, 150, 12);
    ctx.fillRect(610, 686, 150, 12);

    // Dramatic diagonal architectural shadow across foreground plaza
    ctx.fillStyle = 'rgba(20, 28, 46, 0.56)';
    ctx.beginPath();
    ctx.moveTo(0, 725);
    ctx.lineTo(1120, 725);
    ctx.lineTo(1320, 960);
    ctx.lineTo(0, 960);
    ctx.closePath();
    ctx.fill();

    // Diagonal shadow cutting across the cream wall
    ctx.fillStyle = 'rgba(28, 38, 62, 0.38)';
    ctx.beginPath();
    ctx.moveTo(0, 165);
    ctx.lineTo(310, 165);
    ctx.lineTo(0, 495);
    ctx.closePath();
    ctx.fill();

    // Sunlit Mediterranean palm/olive foliage shadow & silhouette on right
    ctx.save();
    ctx.translate(1395, 760);
    const sway = Math.sin(t * 0.8) * 0.025;
    ctx.rotate(sway);
    ctx.fillStyle = '#1B3B2B';
    const leaves = [
      [-140, -290, 240, 28, -0.45],
      [-210, -210, 270, 24, -0.18],
      [-190, -110, 260, 22, 0.08],
      [-120, -340, 200, 24, -0.78]
    ];
    leaves.forEach(function (lf) {
      ctx.save();
      ctx.rotate(lf[4]);
      ctx.beginPath();
      ctx.ellipse(lf[0], lf[1], lf[2] * 0.5, lf[3] * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();

    // Subtle sunlit green accent leaf highlights
    ctx.fillStyle = '#3F6212';
    ctx.beginPath();
    ctx.ellipse(1290, 560, 55, 11, -0.35 + sway, 0, Math.PI * 2);
    ctx.fill();

    // Solitary human silhouette standing in the arch light (classic Leica street framing)
    const hx = 485 + Math.sin(t * 0.28) * 4;
    ctx.fillStyle = '#0E1117';
    ctx.beginPath();
    ctx.arc(hx, 562, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(hx - 14, 577, 28, 86);
    ctx.fillRect(hx - 12, 662, 10, 63);
    ctx.fillRect(hx + 3, 662, 10, 63);
    // Elongated shadow cast forward
    ctx.fillStyle = 'rgba(12, 16, 28, 0.62)';
    ctx.beginPath();
    ctx.moveTo(hx - 14, 725);
    ctx.lineTo(hx + 16, 725);
    ctx.lineTo(hx - 135, 865);
    ctx.lineTo(hx - 175, 865);
    ctx.closePath();
    ctx.fill();

    // Crisp wall plaster micro-texture specks
    const rand = mulberry32(9911);
    ctx.fillStyle = 'rgba(110, 92, 74, 0.08)';
    for (let i = 0; i < 380; i++) {
      ctx.fillRect(rand() * 860, 165 + rand() * 560, 2 + rand() * 3, 2);
    }
  }

  function renderStudio(ctx, t) {
    // Rich studio backdrop gradient
    const bg = ctx.createRadialGradient(WIDTH * 0.42, HEIGHT * 0.34, 80, WIDTH * 0.5, HEIGHT * 0.5, WIDTH * 0.76);
    bg.addColorStop(0, '#4A433D');
    bg.addColorStop(0.55, '#252324');
    bg.addColorStop(1, '#0E0E10');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Subtle tabletop plane
    const table = ctx.createLinearGradient(0, 665, 0, HEIGHT);
    table.addColorStop(0, '#2C2826');
    table.addColorStop(1, '#141313');
    ctx.fillStyle = table;
    ctx.fillRect(0, 665, WIDTH, HEIGHT - 665);
    ctx.strokeStyle = 'rgba(255, 232, 200, 0.09)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 665);
    ctx.lineTo(WIDTH, 665);
    ctx.stroke();

    // Warm key light halo
    drawGlow(ctx, 490 + Math.sin(t * 0.35) * 8, 300, 390, 'rgba(255, 208, 162, 0.28)', 'rgba(0,0,0,0)');
    // Cool rim light halo
    drawGlow(ctx, 900, 340, 300, 'rgba(125, 211, 252, 0.16)', 'rgba(0,0,0,0)');

    // Sculptural ceramic vase / portrait bust study (warm skin/terracotta tone gradient)
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(540, 690, 145, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pedestal base
    ctx.fillStyle = '#1E1D1C';
    ctx.fillRect(390, 615, 255, 65);
    ctx.fillStyle = '#3B3632';
    ctx.fillRect(390, 615, 255, 10);

    // Shoulders
    const skin = ctx.createRadialGradient(470, 300, 28, 535, 365, 215);
    skin.addColorStop(0, '#F5D0B5');
    skin.addColorStop(0.45, '#CFA080');
    skin.addColorStop(0.82, '#7D5845');
    skin.addColorStop(1, '#3A2821');
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.moveTo(395, 615);
    ctx.quadraticCurveTo(405, 455, 490, 435);
    ctx.lineTo(545, 435);
    ctx.quadraticCurveTo(630, 455, 642, 615);
    ctx.closePath();
    ctx.fill();

    // Neck
    ctx.fillStyle = skin;
    ctx.fillRect(492, 385, 52, 58);

    // Sculpted head
    ctx.beginPath();
    ctx.ellipse(518, 305, 76, 98, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle cool rim highlight on right edge of bust
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(518, 305, 74, -0.9, 0.8);
    ctx.stroke();

    // Specular glass sphere (tests halation & crisp highlight roll-off)
    const gx = 320;
    const gy = 602;
    const gr = 74;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(gx + 16, gy + 70, 68, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    const sphere = ctx.createRadialGradient(gx - 24, gy - 26, 6, gx, gy, gr);
    sphere.addColorStop(0, '#FFFFFF');
    sphere.addColorStop(0.18, '#DBEAFE');
    sphere.addColorStop(0.55, '#475569');
    sphere.addColorStop(0.88, '#1E293B');
    sphere.addColorStop(1, '#94A3B8');
    ctx.fillStyle = sphere;
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.fill();
    drawGlow(ctx, gx - 24, gy - 26, 36, 'rgba(255, 255, 255, 0.85)', 'rgba(255,255,255,0)');
    ctx.restore();

    // Macbeth-inspired Color Checker Card (ideal for inspecting film color matrix shifts)
    const cx = 755;
    const cy = 285;
    const cw = 485;
    const ch = 355;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    drawRoundedRect(ctx, cx + 10, cy + 14, cw, ch, 10);
    ctx.fill();

    ctx.fillStyle = '#18181B';
    drawRoundedRect(ctx, cx, cy, cw, ch, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 2;
    ctx.stroke();

    const patches = [
      // Row 1: natural tones
      ['#735244', '#C29682', '#627A9D', '#576C43', '#8580B1', '#67BDBA'],
      // Row 2: bold accents
      ['#D67E2C', '#505BA6', '#C15A63', '#5E3C6C', '#9DBC40', '#E0A32E'],
      // Row 3: primaries & Leica/Ricoh signature colors
      ['#383D96', '#469449', '#AF363C', '#E7C71F', '#BB5695', '#0885A1'],
      // Row 4: grayscale tonal wedge
      ['#F5F5F5', '#C8C8C8', '#969696', '#696969', '#3D3D3D', '#181818']
    ];
    const cols = 6;
    const rows = 4;
    const pad = 18;
    const gap = 12;
    const pw = (cw - pad * 2 - gap * (cols - 1)) / cols;
    const ph = (ch - pad * 2 - gap * (rows - 1) - 24) / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = patches[r][c];
        drawRoundedRect(ctx, cx + pad + c * (pw + gap), cy + pad + r * (ph + gap), pw, ph, 4);
        ctx.fill();
      }
    }
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.font = '600 12px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('KOMA COLOR REFERENCE · GR / M11', cx + pad, cy + ch - 12);
    ctx.textAlign = 'right';
    ctx.fillText('D65 · 24 PATCH', cx + cw - pad, cy + ch - 12);
    ctx.restore();
  }

  function DemoStudio() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = WIDTH;
    this.canvas.height = HEIGHT;
    this.ctx = this.canvas.getContext('2d');
    this.sceneId = 'tokyo';
    this.startTime = performance.now();
    this.lastRender = 0;
    this.renderFrame(true);
  }

  DemoStudio.SCENES = SCENES;

  DemoStudio.prototype.setScene = function (id) {
    if (SCENES.some(function (s) { return s.id === id; })) {
      this.sceneId = id;
      this.renderFrame(true);
    }
  };

  DemoStudio.prototype.renderFrame = function (force) {
    const now = performance.now();
    // Cap procedural redraw at ~24fps to save CPU while keeping ambient drift smooth
    if (!force && now - this.lastRender < 42) {
      return this.canvas;
    }
    this.lastRender = now;
    const t = (now - this.startTime) * 0.001;
    const ctx = this.ctx;
    ctx.save();
    if (this.sceneId === 'bauhaus') {
      renderBauhaus(ctx, t);
    } else if (this.sceneId === 'studio') {
      renderStudio(ctx, t);
    } else {
      renderTokyo(ctx, t);
    }
    ctx.restore();
    return this.canvas;
  };

  DemoStudio.prototype.getCanvas = function () {
    return this.canvas;
  };

  Digicam.DemoStudio = DemoStudio;
})();
