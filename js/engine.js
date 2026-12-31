(function () {
  'use strict';

  const Digicam = (window.Digicam = window.Digicam || {});

  const VERT_SRC = `#version 300 es
  in vec2 a_pos;
  out vec2 v_uv;
  void main() {
    v_uv = vec2(a_pos.x * 0.5 + 0.5, 0.5 - a_pos.y * 0.5);
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }`;

  const FRAG_SRC = `#version 300 es
  precision highp float;

  in vec2 v_uv;
  out vec4 outColor;

  uniform sampler2D u_tex;
  uniform vec2 u_texelSize;
  uniform float u_srcAspect;
  uniform float u_dstAspect;
  uniform float u_mirror;
  uniform float u_bypass;
  uniform float u_time;

  uniform float u_exposure;
  uniform float u_contrast;
  uniform float u_shadows;
  uniform float u_highlights;
  uniform float u_fade;
  uniform float u_temp;
  uniform float u_tint;
  uniform float u_saturation;
  uniform float u_clarity;
  uniform float u_vignette;
  uniform float u_grain;
  uniform float u_halation;
  uniform float u_chromatic;
  uniform float u_mono;
  uniform vec3 u_monoWeights;
  uniform vec3 u_shadowTint;
  uniform vec3 u_highlightTint;
  uniform mat3 u_colorMatrix;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float luma(vec3 c) {
    return dot(c, vec3(0.2126, 0.7152, 0.0722));
  }

  vec2 coverUv(vec2 uv) {
    vec2 res = uv;
    if (u_mirror > 0.5) {
      res.x = 1.0 - res.x;
    }
    if (u_srcAspect > u_dstAspect) {
      float scale = u_dstAspect / u_srcAspect;
      res.x = (res.x - 0.5) * scale + 0.5;
    } else {
      float scale = u_srcAspect / u_dstAspect;
      res.y = (res.y - 0.5) * scale + 0.5;
    }
    return clamp(res, 0.0, 1.0);
  }

  vec3 sampleAberrated(vec2 uv, float amount) {
    if (amount <= 0.001) {
      return texture(u_tex, uv).rgb;
    }
    vec2 dir = uv - 0.5;
    float dist = length(dir);
    vec2 offset = dir * dist * amount * 0.012;
    float r = texture(u_tex, clamp(uv + offset, 0.0, 1.0)).r;
    float g = texture(u_tex, uv).g;
    float b = texture(u_tex, clamp(uv - offset, 0.0, 1.0)).b;
    return vec3(r, g, b);
  }

  void main() {
    vec2 uv = coverUv(v_uv);
    if (u_bypass > 0.5) {
      outColor = vec4(texture(u_tex, uv).rgb, 1.0);
      return;
    }

    vec3 col = sampleAberrated(uv, u_chromatic);

    // Local micro-contrast (Clarity / 3D pop) & Halation highlight bloom
    if (u_clarity > 0.001 || u_halation > 0.001) {
      vec2 stepC = u_texelSize * 2.5;
      vec3 c1 = texture(u_tex, clamp(uv + vec2( stepC.x,  0.0), 0.0, 1.0)).rgb;
      vec3 c2 = texture(u_tex, clamp(uv + vec2(-stepC.x,  0.0), 0.0, 1.0)).rgb;
      vec3 c3 = texture(u_tex, clamp(uv + vec2( 0.0,  stepC.y), 0.0, 1.0)).rgb;
      vec3 c4 = texture(u_tex, clamp(uv + vec2( 0.0, -stepC.y), 0.0, 1.0)).rgb;
      vec3 blurSmall = (c1 + c2 + c3 + c4) * 0.25;

      if (u_clarity > 0.001) {
        float midMask = 1.0 - abs(luma(col) * 2.0 - 1.0);
        col += (col - blurSmall) * u_clarity * (0.45 + 0.55 * midMask);
      }

      if (u_halation > 0.001) {
        vec2 stepH = u_texelSize * 10.0;
        vec2 stepH2 = u_texelSize * 18.0;
        vec3 hSum = vec3(0.0);
        vec3 s;
        s = texture(u_tex, clamp(uv + vec2( stepH.x,  stepH.y), 0.0, 1.0)).rgb; hSum += s * smoothstep(0.62, 1.0, luma(s));
        s = texture(u_tex, clamp(uv + vec2(-stepH.x,  stepH.y), 0.0, 1.0)).rgb; hSum += s * smoothstep(0.62, 1.0, luma(s));
        s = texture(u_tex, clamp(uv + vec2( stepH.x, -stepH.y), 0.0, 1.0)).rgb; hSum += s * smoothstep(0.62, 1.0, luma(s));
        s = texture(u_tex, clamp(uv + vec2(-stepH.x, -stepH.y), 0.0, 1.0)).rgb; hSum += s * smoothstep(0.62, 1.0, luma(s));
        s = texture(u_tex, clamp(uv + vec2( stepH2.x, 0.0), 0.0, 1.0)).rgb;     hSum += s * smoothstep(0.66, 1.0, luma(s));
        s = texture(u_tex, clamp(uv + vec2(-stepH2.x, 0.0), 0.0, 1.0)).rgb;     hSum += s * smoothstep(0.66, 1.0, luma(s));
        s = texture(u_tex, clamp(uv + vec2(0.0,  stepH2.y), 0.0, 1.0)).rgb;     hSum += s * smoothstep(0.66, 1.0, luma(s));
        s = texture(u_tex, clamp(uv + vec2(0.0, -stepH2.y), 0.0, 1.0)).rgb;     hSum += s * smoothstep(0.66, 1.0, luma(s));
        float bloomAmt = luma(hSum * 0.125);
        col += vec3(1.0, 0.38, 0.16) * bloomAmt * u_halation * 0.72;
        col += (hSum * 0.125) * u_halation * 0.24;
      }
    }

    // Exposure with soft filmic shoulder
    col = max(col, 0.0) * pow(2.0, u_exposure);
    col = mix(col, col / (1.0 + col * 0.38) * 1.38, clamp(smoothstep(0.68, 1.35, luma(col)), 0.0, 1.0));

    // White balance
    col.r *= (1.0 + u_temp * 0.22 + u_tint * 0.08);
    col.g *= (1.0 - u_tint * 0.12);
    col.b *= (1.0 - u_temp * 0.22 + u_tint * 0.08);

    // Sensor / film emulsion 3x3 color matrix
    col = clamp(u_colorMatrix * col, 0.0, 1.25);

    // Shadows & Highlights recovery/crush
    float y0 = clamp(luma(col), 0.0, 1.0);
    float shadowWeight = pow(1.0 - y0, 2.2);
    float highWeight = pow(y0, 2.2);
    col += u_shadows * shadowWeight * 0.52;
    col += u_highlights * highWeight * 0.45;
    col = clamp(col, 0.0, 1.0);

    // S-curve film contrast
    vec3 curved = col * col * (3.0 - 2.0 * col);
    vec3 linearC = (col - 0.5) * u_contrast + 0.5;
    float sMix = clamp((u_contrast - 1.0) * 0.75, 0.0, 0.65);
    col = mix(linearC, mix(linearC, curved, 0.42), sMix);

    // Matte film black lift / fade
    col = col * (1.0 - u_fade * 0.22) + u_fade * 0.16;
    col = clamp(col, 0.0, 1.0);

    // Split toning
    float y1 = luma(col);
    col += u_shadowTint * (1.0 - smoothstep(0.0, 0.62, y1));
    col += u_highlightTint * smoothstep(0.38, 1.0, y1);
    col = clamp(col, 0.0, 1.0);

    // Monochrome channel mixer & saturation
    float monoVal = dot(col, u_monoWeights);
    vec3 satCol = mix(vec3(luma(col)), col, u_saturation);
    col = mix(satCol, vec3(monoVal), u_mono);

    // Optical vignette
    vec2 centered = (v_uv - 0.5) * vec2(u_dstAspect > 1.0 ? 1.0 : u_dstAspect, u_dstAspect > 1.0 ? 1.0 / u_dstAspect : 1.0);
    float rDist = length(centered) * 1.48;
    float vig = 1.0 - u_vignette * smoothstep(0.45, 1.38, rDist);
    col *= clamp(vig, 0.15, 1.0);

    // Organic film grain (weighted stronger in midtones)
    if (u_grain > 0.001) {
      float n1 = hash12(gl_FragCoord.xy + vec2(u_time * 17.3, u_time * 31.7));
      float n2 = hash12(gl_FragCoord.xy * 0.5 + vec2(u_time * 5.9, u_time * 11.1));
      float grainNoise = (n1 * 0.68 + n2 * 0.32) - 0.5;
      float yl = luma(col);
      float grainWeight = 0.38 + 0.62 * (1.0 - abs(yl * 2.0 - 1.0));
      col += grainNoise * u_grain * 0.24 * grainWeight;
    }

    outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }`;

  function compileShader(gl, type, source) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, source);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(sh);
      gl.deleteShader(sh);
      throw new Error('Shader compile failed: ' + log);
    }
    return sh;
  }

  function createProgram(gl) {
    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(prog);
      gl.deleteProgram(prog);
      throw new Error('Program link failed: ' + log);
    }
    return prog;
  }

  function initWebGL2(canvas) {
    const gl = canvas.getContext('webgl2', {
      preserveDrawingBuffer: true,
      antialias: false,
      alpha: false,
      premultipliedAlpha: false
    });
    if (!gl) return null;

    let program;
    try {
      program = createProgram(gl);
    } catch (err) {
      return null;
    }

    const posBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const aPos = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const uniforms = {};
    [
      'u_tex', 'u_texelSize', 'u_srcAspect', 'u_dstAspect', 'u_mirror', 'u_bypass', 'u_time',
      'u_exposure', 'u_contrast', 'u_shadows', 'u_highlights', 'u_fade',
      'u_temp', 'u_tint', 'u_saturation', 'u_clarity', 'u_vignette',
      'u_grain', 'u_halation', 'u_chromatic', 'u_mono',
      'u_monoWeights', 'u_shadowTint', 'u_highlightTint', 'u_colorMatrix'
    ].forEach(function (name) {
      uniforms[name] = gl.getUniformLocation(program, name);
    });

    return { gl: gl, program: program, vao: vao, tex: tex, uniforms: uniforms };
  }

  function applyShaderPass(state, source, srcW, srcH, dstW, dstH, params, options) {
    const gl = state.gl;
    const u = state.uniforms;
    const opts = options || {};
    const p = params || Digicam.DEFAULT_PARAMS;

    gl.viewport(0, 0, dstW, dstH);
    gl.useProgram(state.program);
    gl.bindVertexArray(state.vao);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, state.tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);

    gl.uniform1i(u.u_tex, 0);
    gl.uniform2f(u.u_texelSize, 1 / Math.max(1, srcW), 1 / Math.max(1, srcH));
    gl.uniform1f(u.u_srcAspect, srcW / Math.max(1, srcH));
    gl.uniform1f(u.u_dstAspect, dstW / Math.max(1, dstH));
    gl.uniform1f(u.u_mirror, opts.mirror ? 1.0 : 0.0);
    gl.uniform1f(u.u_bypass, opts.bypass ? 1.0 : 0.0);
    gl.uniform1f(u.u_time, opts.time !== undefined ? opts.time : 0.0);

    gl.uniform1f(u.u_exposure, p.exposure || 0);
    gl.uniform1f(u.u_contrast, p.contrast !== undefined ? p.contrast : 1.0);
    gl.uniform1f(u.u_shadows, p.shadows || 0);
    gl.uniform1f(u.u_highlights, p.highlights || 0);
    gl.uniform1f(u.u_fade, p.fade || 0);
    gl.uniform1f(u.u_temp, p.temp || 0);
    gl.uniform1f(u.u_tint, p.tint || 0);
    gl.uniform1f(u.u_saturation, p.saturation !== undefined ? p.saturation : 1.0);
    gl.uniform1f(u.u_clarity, p.clarity || 0);
    gl.uniform1f(u.u_vignette, p.vignette || 0);
    gl.uniform1f(u.u_grain, p.grain || 0);
    gl.uniform1f(u.u_halation, p.halation || 0);
    gl.uniform1f(u.u_chromatic, p.chromatic || 0);
    gl.uniform1f(u.u_mono, p.mono || 0);

    const mw = p.monoWeights || [0.299, 0.587, 0.114];
    const st = p.shadowTint || [0, 0, 0];
    const ht = p.highlightTint || [0, 0, 0];
    gl.uniform3f(u.u_monoWeights, mw[0], mw[1], mw[2]);
    gl.uniform3f(u.u_shadowTint, st[0], st[1], st[2]);
    gl.uniform3f(u.u_highlightTint, ht[0], ht[1], ht[2]);

    // Convert row-major 3x3 matrix to WebGL column-major order
    const m = p.colorMatrix || [1, 0, 0, 0, 1, 0, 0, 0, 1];
    const colMajor = new Float32Array([
      m[0], m[3], m[6],
      m[1], m[4], m[7],
      m[2], m[5], m[8]
    ]);
    gl.uniformMatrix3fv(u.u_colorMatrix, false, colMajor);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  function formatQuartzDate(date) {
    const yy = String(date.getFullYear()).slice(-2);
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return "'" + yy + ' ' + mm + ' ' + dd;
  }

  function drawDateStamp(ctx, w, h, date) {
    const text = formatQuartzDate(date || new Date());
    const fontSize = Math.max(18, Math.round(Math.min(w, h) * 0.042));
    const marginX = Math.round(w * 0.048);
    const marginY = Math.round(h * 0.048);

    ctx.save();
    ctx.font = '700 ' + fontSize + 'px "Courier New", ui-monospace, monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';

    // Warm LED amber outer bloom
    ctx.shadowColor = 'rgba(255, 86, 20, 0.92)';
    ctx.shadowBlur = Math.round(fontSize * 0.48);
    ctx.fillStyle = 'rgba(255, 138, 42, 0.96)';
    ctx.fillText(text, w - marginX, h - marginY);

    ctx.shadowBlur = Math.round(fontSize * 0.16);
    ctx.fillStyle = '#FFE4B5';
    ctx.fillText(text, w - marginX, h - marginY);
    ctx.restore();
  }

  function drawGalleryBorder(imgCanvas, meta) {
    const iw = imgCanvas.width;
    const ih = imgCanvas.height;
    const pad = Math.round(Math.min(iw, ih) * 0.055);
    const footerH = Math.round(Math.min(iw, ih) * 0.135);

    const out = document.createElement('canvas');
    out.width = iw + pad * 2;
    out.height = ih + pad + footerH;
    const ctx = out.getContext('2d');

    // Warm archival matte white border
    ctx.fillStyle = '#FAF8F4';
    ctx.fillRect(0, 0, out.width, out.height);

    // Subtle inset hairline shadow
    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    ctx.fillRect(pad - 1, pad - 1, iw + 2, ih + 2);
    ctx.drawImage(imgCanvas, pad, pad);

    // Clean Leica / Ricoh editorial metadata footer
    const midY = pad + ih + footerH * 0.52;
    const titleSize = Math.max(18, Math.round(footerH * 0.24));
    const subSize = Math.max(12, Math.round(footerH * 0.15));

    // Accent dot (Leica Red Dot / Ricoh Emerald Dot)
    const accent = meta.accent || '#E1251B';
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(pad + Math.round(titleSize * 0.36), midY - Math.round(subSize * 0.48), Math.round(titleSize * 0.32), 0, Math.PI * 2);
    ctx.fill();

    // Brand + model
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#18181B';
    ctx.font = '700 ' + titleSize + 'px system-ui, -apple-system, sans-serif';
    ctx.fillText(meta.brand + ' ' + meta.model, pad + Math.round(titleSize * 0.96), midY - Math.round(subSize * 0.16));

    ctx.fillStyle = '#71717A';
    ctx.font = '500 ' + subSize + 'px system-ui, -apple-system, sans-serif';
    ctx.fillText(meta.lens + '  ·  ' + meta.recipeName, pad + Math.round(titleSize * 0.96), midY + Math.round(subSize * 1.25));

    // Right side exposure telemetry
    ctx.textAlign = 'right';
    ctx.fillStyle = '#18181B';
    ctx.font = '600 ' + Math.round(titleSize * 0.78) + 'px ui-monospace, "Cascadia Mono", monospace';
    ctx.fillText(meta.equiv + '  ' + meta.aperture + '  ' + meta.shutter + '  ISO ' + meta.iso, out.width - pad, midY - Math.round(subSize * 0.12));

    ctx.fillStyle = '#A1A1AA';
    ctx.font = '500 ' + subSize + 'px ui-monospace, monospace';
    ctx.fillText(meta.dateLabel, out.width - pad, midY + Math.round(subSize * 1.25));

    return out;
  }

  function Engine(canvas) {
    this.canvas = canvas;
    this.source = null;
    this.srcWidth = 1440;
    this.srcHeight = 960;
    this.glState = initWebGL2(canvas);
    this.mode = this.glState ? 'webgl2' : '2d';
    this.ctx2d = this.mode === '2d' ? canvas.getContext('2d') : null;

    // Dedicated histogram scratch canvas
    this.histCanvas = document.createElement('canvas');
    this.histCanvas.width = 96;
    this.histCanvas.height = 64;
    this.histCtx = this.histCanvas.getContext('2d', { willReadFrequently: true });
    this.lastHistTime = 0;

    // Offscreen export canvas (lazy)
    this.exportCanvas = document.createElement('canvas');
    this.exportGl = this.mode === 'webgl2' ? initWebGL2(this.exportCanvas) : null;
  }

  Engine.prototype.setSource = function (element, width, height) {
    this.source = element;
    this.srcWidth = width || element.videoWidth || element.naturalWidth || element.width || 1440;
    this.srcHeight = height || element.videoHeight || element.naturalHeight || element.height || 960;
  };

  Engine.prototype.resizeToAspect = function (aspectRatio, maxWidth) {
    const capW = maxWidth || 1280;
    let targetW = capW;
    let targetH = Math.round(capW / aspectRatio);
    if (targetH > 900) {
      targetH = 900;
      targetW = Math.round(targetH * aspectRatio);
    }
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }
  };

  Engine.prototype.render = function (params, options) {
    if (!this.source) return;
    const w = this.canvas.width;
    const h = this.canvas.height;
    if (w < 2 || h < 2) return;

    const opts = options || {};
    if (this.mode === 'webgl2' && this.glState) {
      try {
        applyShaderPass(this.glState, this.source, this.srcWidth, this.srcHeight, w, h, params, opts);
      } catch (err) {
        // Silently skip frame if video element isn't decoded yet
      }
    } else if (this.ctx2d) {
      this.renderFallback2D(this.ctx2d, w, h, params, opts);
    }
  };

  Engine.prototype.renderFallback2D = function (ctx, w, h, params, opts) {
    const p = params || Digicam.DEFAULT_PARAMS;
    const srcAspect = this.srcWidth / Math.max(1, this.srcHeight);
    const dstAspect = w / Math.max(1, h);
    let sx = 0, sy = 0, sw = this.srcWidth, sh = this.srcHeight;
    if (srcAspect > dstAspect) {
      sw = this.srcHeight * dstAspect;
      sx = (this.srcWidth - sw) * 0.5;
    } else {
      sh = this.srcWidth / dstAspect;
      sy = (this.srcHeight - sh) * 0.5;
    }

    ctx.save();
    if (opts.bypass) {
      ctx.filter = 'none';
    } else {
      const bright = Math.pow(2, p.exposure || 0);
      const contrast = p.contrast !== undefined ? p.contrast : 1;
      const sat = p.mono > 0.5 ? 0 : (p.saturation !== undefined ? p.saturation : 1);
      const sepia = Math.max(0, (p.temp || 0) * 0.45);
      ctx.filter =
        'brightness(' + bright.toFixed(2) + ') ' +
        'contrast(' + contrast.toFixed(2) + ') ' +
        'saturate(' + sat.toFixed(2) + ') ' +
        'sepia(' + sepia.toFixed(2) + ')';
    }

    if (opts.mirror) {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(this.source, sx, sy, sw, sh, 0, 0, w, h);
    ctx.restore();
  };

  Engine.prototype.sampleHistogram = function (outCanvas) {
    if (!outCanvas || !this.source) return;
    const now = performance.now();
    if (now - this.lastHistTime < 150) return;
    this.lastHistTime = now;

    const hw = this.histCanvas.width;
    const hh = this.histCanvas.height;
    this.histCtx.drawImage(this.canvas, 0, 0, hw, hh);
    let data;
    try {
      data = this.histCtx.getImageData(0, 0, hw, hh).data;
    } catch (err) {
      return;
    }

    const bins = 64;
    const histR = new Uint32Array(bins);
    const histG = new Uint32Array(bins);
    const histB = new Uint32Array(bins);
    const histL = new Uint32Array(bins);
    let maxVal = 1;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const lum = Math.min(255, Math.round(r * 0.2126 + g * 0.7152 + b * 0.0722));
      const br = r >> 2;
      const bg = g >> 2;
      const bb = b >> 2;
      const bl = lum >> 2;
      histR[br]++;
      histG[bg]++;
      histB[bb]++;
      histL[bl]++;
      if (histL[bl] > maxVal) maxVal = histL[bl];
    }

    const ctx = outCanvas.getContext('2d');
    const ow = outCanvas.width;
    const oh = outCanvas.height;
    ctx.clearRect(0, 0, ow, oh);

    // Subtle quarter-stop grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.10)';
    ctx.lineWidth = 1;
    for (let q = 1; q < 4; q++) {
      const x = Math.round((ow * q) / 4) + 0.5;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, oh);
      ctx.stroke();
    }

    const stepX = ow / (bins - 1);

    function drawChannel(arr, fillStyle) {
      ctx.beginPath();
      ctx.moveTo(0, oh);
      for (let i = 0; i < bins; i++) {
        const val = Math.min(1, arr[i] / maxVal);
        const y = oh - val * (oh - 4);
        ctx.lineTo(i * stepX, y);
      }
      ctx.lineTo(ow, oh);
      ctx.closePath();
      ctx.fillStyle = fillStyle;
      ctx.fill();
    }

    drawChannel(histR, 'rgba(239, 68, 68, 0.22)');
    drawChannel(histG, 'rgba(34, 197, 94, 0.20)');
    drawChannel(histB, 'rgba(59, 130, 246, 0.24)');
    drawChannel(histL, 'rgba(255, 255, 255, 0.42)');
  };

  Engine.prototype.capturePhoto = function (params, options) {
    if (!this.source) return null;
    const opts = options || {};
    const aspect = opts.aspect || (this.canvas.width / Math.max(1, this.canvas.height));
    const maxEdge = Math.min(2400, Math.max(1440, this.srcWidth, this.srcHeight));

    let outW, outH;
    if (aspect >= 1) {
      outW = maxEdge;
      outH = Math.round(maxEdge / aspect);
    } else {
      outH = maxEdge;
      outW = Math.round(maxEdge * aspect);
    }

    this.exportCanvas.width = outW;
    this.exportCanvas.height = outH;

    if (this.mode === 'webgl2' && this.exportGl) {
      applyShaderPass(
        this.exportGl,
        this.source,
        this.srcWidth,
        this.srcHeight,
        outW,
        outH,
        params,
        { mirror: opts.mirror, bypass: false, time: Math.random() * 100 }
      );
    } else {
      const ctx2 = this.exportCanvas.getContext('2d');
      this.renderFallback2D(ctx2, outW, outH, params, { mirror: opts.mirror, bypass: false });
    }

    // Copy to 2D canvas so we can composite quartz date stamp & gallery border cleanly
    const comp = document.createElement('canvas');
    comp.width = outW;
    comp.height = outH;
    const cctx = comp.getContext('2d');
    cctx.drawImage(this.exportCanvas, 0, 0);

    const now = new Date();
    if (opts.dateStamp) {
      drawDateStamp(cctx, outW, outH, now);
    }

    const finalCanvas = opts.galleryFrame
      ? drawGalleryBorder(comp, Object.assign({
          dateLabel: now.toISOString().slice(0, 10).replace(/-/g, '.')
        }, opts.meta || {}))
      : comp;

    return {
      id: 'shot-' + Date.now() + '-' + Math.floor(Math.random() * 999),
      dataUrl: finalCanvas.toDataURL('image/jpeg', 0.94),
      width: finalCanvas.width,
      height: finalCanvas.height,
      timestamp: now.toISOString(),
      meta: opts.meta || {}
    };
  };

  Digicam.Engine = Engine;
})();
