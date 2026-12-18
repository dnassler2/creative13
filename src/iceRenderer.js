// WebGL2 Optical Ice Crystal Shader
// Transforms the macro background + 2.5D crystal heightfield into
// photorealistic refractive, beveled, iridescent ice.

const VERT_SRC = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  // Flip Y so Canvas2D top-left aligns with WebGL texture
  v_uv.y = 1.0 - v_uv.y;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform sampler2D u_bgTex;
uniform sampler2D u_crystalTex;
uniform vec2 u_texel;
uniform float u_lightAngle;
uniform float u_transparency;
uniform float u_refraction;
uniform float u_specular;
uniform float u_iridescence;
uniform float u_frostRime;
uniform int u_mode;
uniform float u_rotation;
uniform float u_folds;
uniform float u_paperTone;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float getHeight(vec2 uv) {
  return texture(u_crystalTex, uv).r;
}

float getMask(vec2 uv) {
  return texture(u_crystalTex, uv).b;
}

void main() {
  vec4 bg = texture(u_bgTex, v_uv);
  vec4 crys = texture(u_crystalTex, v_uv);

  vec2 light2D = vec2(cos(u_lightAngle), sin(u_lightAngle));
  vec3 L = normalize(vec3(light2D.x * 0.85, light2D.y * 0.85, 0.72));
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 H = normalize(L + V);

  // Paper Cutout Mode (u_mode == 1)
  if (u_mode == 1) {
    // Lifted directional drop shadow on the backdrop
    vec2 pShOff = -light2D * u_texel * 11.0;
    float pSh = 0.0;
    for (int i = -1; i <= 1; i++) {
      for (int j = -1; j <= 1; j++) {
        pSh += getMask(v_uv + pShOff + vec2(float(i), float(j)) * u_texel * 3.5);
      }
    }
    pSh /= 9.0;
    vec3 paperBg = bg.rgb * (1.0 - pSh * 0.68 * (1.0 - crys.b * 0.7));

    float pMask = smoothstep(0.08, 0.55, crys.b);
    if (pMask <= 0.001) {
      outColor = vec4(paperBg, 1.0);
      return;
    }

    // Radial paper creases matching the exact folded wedge count
    vec2 centered = v_uv - vec2(0.5, 0.5);
    float ang = atan(centered.y, centered.x) - u_rotation;
    float foldFreq = max(4.0, u_folds);
    // Triangle wave for flat folded facets + sharp crease line
    float foldWave = abs(fract(ang * foldFreq / 6.2831853) * 2.0 - 1.0); // 0..1..0
    float wedgeSlope = sign(sin(ang * foldFreq)); // +1 or -1 per folded facet
    vec2 tangent = vec2(-centered.y, centered.x);
    float tLen = max(length(tangent), 0.0001);
    tangent /= tLen;

    // Slight tilt normal for folded paper facets
    vec3 paperN = normalize(vec3(tangent * wedgeSlope * 0.14, 1.0));
    float foldShade = dot(paperN, L);

    // Subtle crisp crease line at fold ridges
    float creaseEdge = smoothstep(0.04, 0.0, min(foldWave, 1.0 - foldWave));

    // Fine matte cardstock fiber grain
    float grain = (hash12(v_uv * 950.0) - 0.5) * 0.028 + (hash12(v_uv * 320.0) - 0.5) * 0.018;

    // Crisp 1px cut-edge thickness highlight/shadow from mask gradient
    float mR = getMask(v_uv + vec2(u_texel.x * 1.4, 0.0));
    float mL = getMask(v_uv - vec2(u_texel.x * 1.4, 0.0));
    float mB = getMask(v_uv + vec2(0.0, u_texel.y * 1.4));
    float mT = getMask(v_uv - vec2(0.0, u_texel.y * 1.4));
    vec2 edgeGrad = vec2(mL - mR, mT - mB);
    float edgeLit = dot(edgeGrad, light2D);

    // Warm cream cardstock to crisp bright white paper
    vec3 warmCream = vec3(0.925, 0.902, 0.855);
    vec3 crispWhite = vec3(0.975, 0.978, 0.985);
    vec3 paperCol = mix(warmCream, crispWhite, u_paperTone);
    paperCol *= (0.91 + 0.11 * foldShade);
    paperCol -= creaseEdge * 0.045;
    paperCol += grain;
    paperCol += clamp(edgeLit, -0.18, 0.18) * 0.25;

    vec3 outPaper = mix(paperBg, clamp(paperCol, 0.0, 1.0), pMask);
    outColor = vec4(outPaper, 1.0);
    return;
  }

  // Soft contact shadow on the backdrop beneath the crystal
  vec2 shOffset = -light2D * u_texel * 6.5;
  float sh = 0.0;
  sh += getMask(v_uv + shOffset);
  sh += getMask(v_uv + shOffset + vec2(u_texel.x * 2.5, 0.0));
  sh += getMask(v_uv + shOffset - vec2(u_texel.x * 2.5, 0.0));
  sh += getMask(v_uv + shOffset + vec2(0.0, u_texel.y * 2.5));
  sh += getMask(v_uv + shOffset - vec2(0.0, u_texel.y * 2.5));
  sh /= 5.0;

  // Soft contact shadow on the backdrop beneath the crystal (lighter when ice is more transparent)
  float shadowStrength = 0.46 * (1.15 - u_transparency * 0.45);
  vec3 baseBg = bg.rgb * (1.0 - sh * shadowStrength * (1.0 - crys.b * 0.65));

  float mask = smoothstep(0.02, 0.38, crys.b);
  if (mask <= 0.001) {
    outColor = vec4(baseBg, 1.0);
    return;
  }

  // 3x3 Sobel normal extraction from crystal elevation (R channel)
  float tl = getHeight(v_uv + vec2(-u_texel.x, -u_texel.y));
  float t  = getHeight(v_uv + vec2(0.0,        -u_texel.y));
  float tr = getHeight(v_uv + vec2( u_texel.x, -u_texel.y));
  float l  = getHeight(v_uv + vec2(-u_texel.x,  0.0));
  float r  = getHeight(v_uv + vec2( u_texel.x,  0.0));
  float bl = getHeight(v_uv + vec2(-u_texel.x,  u_texel.y));
  float b  = getHeight(v_uv + vec2(0.0,         u_texel.y));
  float br = getHeight(v_uv + vec2( u_texel.x,  u_texel.y));

  float dx = (tr + 2.0 * r + br) - (tl + 2.0 * l + bl);
  float dy = (bl + 2.0 * b + br) - (tl + 2.0 * t + tr);

  float bevelGain = 3.2;
  vec3 N = normalize(vec3(-dx * bevelGain, -dy * bevelGain, 1.0));
  float slope = clamp(length(vec2(dx, dy)) * 1.6, 0.0, 1.0);

  // Optical refraction + chromatic dispersion through ice facets
  vec2 refrBase = v_uv - N.xy * (0.020 * u_refraction);
  vec2 disp = N.xy * (0.005 * u_iridescence * (0.25 + slope));

  float rChan = texture(u_bgTex, clamp(refrBase + disp, 0.002, 0.998)).r;
  float gChan = texture(u_bgTex, clamp(refrBase,        0.002, 0.998)).g;
  float bChan = texture(u_bgTex, clamp(refrBase - disp, 0.002, 0.998)).b;
  vec3 refracted = vec3(rChan, gChan, bChan);

  // Subtle brightening + cool crystalline tint inside clear ice
  refracted = refracted * (1.12 + 0.08 * crys.r) + vec3(0.02, 0.032, 0.048);

  // Gentle internal reflection edge (kept subtle so ice stays glassy, not metallic)
  float ndotl = dot(N, L);
  float edgeSlope = smoothstep(0.16, 0.85, slope);
  float darkRim = smoothstep(0.05, -0.6, ndotl) * edgeSlope;
  refracted *= (1.0 - darkRim * 0.22);

  // Transparency controls clear refracted glass vs milky icy body
  vec3 milkyIce = vec3(0.76, 0.84, 0.92) * (0.78 + 0.22 * max(ndotl, 0.0));
  vec3 bodyColor = mix(milkyIce, refracted, u_transparency);

  // Crisp glassy rim highlights + tight specular glints (no broad metallic sheen)
  float specSharp = pow(max(dot(N, H), 0.0), 76.0);
  float specBroad = pow(max(dot(N, H), 0.0), 16.0);
  float fresnel = pow(1.0 - max(N.z, 0.0), 2.8);

  float litEdge = max(ndotl, 0.0) * edgeSlope;
  vec3 iceHighlight = vec3(0.94, 0.97, 1.0) * (
    specSharp * (1.15 * u_specular) +
    specBroad * (0.10 * u_specular) +
    litEdge * (0.28 * u_specular) +
    fresnel * 0.22
  );

  // Subtle prism iridescence on sharp bevel edges
  vec3 prismTint = vec3(
    0.5 + 0.5 * sin(N.x * 9.0 + 0.0),
    0.5 + 0.5 * sin(N.x * 9.0 + 2.1),
    0.5 + 0.5 * sin(N.x * 9.0 + 4.2)
  );
  iceHighlight += prismTint * edgeSlope * (0.14 * u_iridescence) * (0.25 + specSharp);

  // Internal frost & rime scattering
  float frostMask = clamp(crys.g * (0.35 + u_frostRime * 0.85), 0.0, 0.85);
  vec3 frostCol = vec3(0.90, 0.94, 0.98) * (0.78 + 0.22 * max(ndotl, 0.0));

  vec3 iceColor = mix(bodyColor + iceHighlight, frostCol + iceHighlight * 0.35, frostMask * 0.58);

  vec3 finalCol = mix(baseBg, iceColor, mask);
  outColor = vec4(clamp(finalCol, 0.0, 1.0), 1.0);
}
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error('Shader compile error: ' + info);
  }
  return shader;
}

export class IceRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl2', {
      antialias: false,
      preserveDrawingBuffer: true,
    });
    if (!gl) {
      throw new Error('WebGL2 is required for the optical ice shader.');
    }
    this.gl = gl;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error('Program link error: ' + gl.getProgramInfoLog(prog));
    }
    this.program = prog;

    // Fullscreen quad
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );
    const posLoc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    this.bgTex = this._createTexture();
    this.crystalTex = this._createTexture();

    this.locs = {
      bgTex: gl.getUniformLocation(prog, 'u_bgTex'),
      crystalTex: gl.getUniformLocation(prog, 'u_crystalTex'),
      texel: gl.getUniformLocation(prog, 'u_texel'),
      lightAngle: gl.getUniformLocation(prog, 'u_lightAngle'),
      transparency: gl.getUniformLocation(prog, 'u_transparency'),
      refraction: gl.getUniformLocation(prog, 'u_refraction'),
      specular: gl.getUniformLocation(prog, 'u_specular'),
      iridescence: gl.getUniformLocation(prog, 'u_iridescence'),
      frostRime: gl.getUniformLocation(prog, 'u_frostRime'),
      mode: gl.getUniformLocation(prog, 'u_mode'),
      rotation: gl.getUniformLocation(prog, 'u_rotation'),
      folds: gl.getUniformLocation(prog, 'u_folds'),
      paperTone: gl.getUniformLocation(prog, 'u_paperTone'),
    };
  }

  _createTexture() {
    const gl = this.gl;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return tex;
  }

  uploadBackground(bgCanvas) {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.bgTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bgCanvas);
  }

  uploadCrystal(crystalCanvas) {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.crystalTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, crystalCanvas);
  }

  render(params) {
    const gl = this.gl;
    const w = this.canvas.width;
    const h = this.canvas.height;
    gl.viewport(0, 0, w, h);
    gl.useProgram(this.program);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.bgTex);
    gl.uniform1i(this.locs.bgTex, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.crystalTex);
    gl.uniform1i(this.locs.crystalTex, 1);

    gl.uniform2f(this.locs.texel, 1.0 / w, 1.0 / h);
    gl.uniform1f(this.locs.lightAngle, (params.lightAngle * Math.PI) / 180);
    gl.uniform1f(this.locs.transparency, params.transparency);
    gl.uniform1f(this.locs.refraction, params.refraction);
    gl.uniform1f(this.locs.specular, params.specular);
    gl.uniform1f(this.locs.iridescence, params.iridescence);
    gl.uniform1f(this.locs.frostRime, params.frostRime);
    gl.uniform1i(this.locs.mode, params.mode === 'paper' ? 1 : 0);
    gl.uniform1f(this.locs.rotation, (params.rotation * Math.PI) / 180);
    gl.uniform1f(this.locs.folds, params.paperFolds || 6);
    gl.uniform1f(this.locs.paperTone, params.paperTone ?? 0.6);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}
