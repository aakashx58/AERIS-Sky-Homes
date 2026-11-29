import {
  PICTURES,
  TOTAL_PICTURES,
  PictureSize,
  getPictureUrl,
  ringOffset,
  wrapIndex,
} from './pictures';

const VERTEX_SHADER_SRC = `#version 300 es
precision highp float;

const vec2 POSITIONS[3] = vec2[3](
  vec2(-1.0, -1.0),
  vec2( 3.0, -1.0),
  vec2(-1.0,  3.0)
);

out vec2 vUv;

void main() {
  vec2 pos = POSITIONS[gl_VertexID];
  vUv = pos * 0.5 + 0.5;
  gl_Position = vec4(pos, 0.0, 1.0);
}
`;

const DOWNSAMPLE_FRAGMENT_SRC = `#version 300 es
precision highp float;

uniform sampler2D uSrcTex;
uniform vec2 uTexelSize;

in vec2 vUv;
out vec4 fragColor;

void main() {
  vec2 o = 0.5 * uTexelSize;
  vec4 c0 = textureLod(uSrcTex, vUv + vec2(-o.x, -o.y), 0.0);
  vec4 c1 = textureLod(uSrcTex, vUv + vec2( o.x, -o.y), 0.0);
  vec4 c2 = textureLod(uSrcTex, vUv + vec2(-o.x,  o.y), 0.0);
  vec4 c3 = textureLod(uSrcTex, vUv + vec2( o.x,  o.y), 0.0);
  fragColor = 0.25 * (c0 + c1 + c2 + c3);
}
`;

const ZOOM_FRAGMENT_SRC = `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform float uS;
uniform float uF;
uniform float uTime;
uniform float uMotionEnabled;

uniform sampler2D uL0TexA;
uniform sampler2D uL0TexB;
uniform float uL0SizeA;
uniform float uL0SizeB;
uniform float uL0Fade;
uniform vec4 uL0Water;

uniform sampler2D uL1TexA;
uniform sampler2D uL1TexB;
uniform float uL1SizeA;
uniform float uL1SizeB;
uniform float uL1Fade;
uniform vec4 uL1Water;

uniform sampler2D uL2TexA;
uniform sampler2D uL2TexB;
uniform float uL2SizeA;
uniform float uL2SizeB;
uniform float uL2Fade;
uniform vec4 uL2Water;

out vec4 fragColor;

vec3 sampleSingleTex(
  sampler2D tex,
  float texSize,
  vec2 uv,
  float sidePx,
  vec4 waterParams
) {
  vec2 uvSample = uv;
  float glint = 0.0;

  if (waterParams.x > 0.5 && uMotionEnabled > 0.5) {
    float dOuter = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));
    float dInner = max(abs(uv.x - 0.5), abs(uv.y - 0.5)) - 0.25;
    float ringFade = smoothstep(0.0, 0.055, dOuter) * smoothstep(0.0, 0.055, dInner);

    float wy = clamp((uv.y - waterParams.y) / max(1.0 - waterParams.y, 0.001), 0.0, 1.0);
    float allowedHalfW = waterParams.z + waterParams.w * wy;
    float vMask = smoothstep(waterParams.y, waterParams.y + 0.035, uv.y);
    float hMask = 1.0 - smoothstep(allowedHalfW - 0.06, allowedHalfW, abs(uv.x - 0.5));
    float waterMask = ringFade * vMask * hMask;

    if (waterMask > 0.001) {
      float w1 = sin(uv.y * 190.0 + uTime * 0.85 + sin(uv.x * 16.0 + uTime * 0.25) * 1.4);
      float w2 = sin(uv.y * 340.0 - uTime * 0.55 + cos(uv.x * 29.0 - uTime * 0.18) * 1.1);
      float ripple = 0.6 * w1 + 0.4 * w2;
      float pxUV = 1.0 / max(sidePx, 1.0);
      uvSample.x += ripple * 0.55 * pxUV * waterMask;
      uvSample.y += w2 * 0.22 * pxUV * waterMask;
      glint = pow(max(0.0, ripple), 5.0) * waterMask;
    }
  }

  float texelsPerPx = texSize / max(sidePx, 1.0);
  float lod = log2(texelsPerPx) - 0.5;
  vec3 c = textureLod(tex, uvSample, lod).rgb;

  // Firming when a picture is drawn larger than its file
  float pxPerTexel = sidePx / max(texSize, 1.0);
  float strength = clamp((pxPerTexel - 0.7) / 0.8, 0.0, 1.0) * 1.4;
  if (strength > 0.001) {
    float dt = 1.0 / texSize;
    vec3 n = textureLod(tex, uvSample + vec2(0.0, -dt), lod).rgb;
    vec3 s = textureLod(tex, uvSample + vec2(0.0,  dt), lod).rgb;
    vec3 e = textureLod(tex, uvSample + vec2( dt, 0.0), lod).rgb;
    vec3 w = textureLod(tex, uvSample + vec2(-dt, 0.0), lod).rgb;
    vec3 avg = 0.25 * (n + s + e + w);
    vec3 lo = min(c, min(min(n, s), min(e, w)));
    vec3 hi = max(c, max(max(n, s), max(e, w)));
    c = clamp(c + (c - avg) * strength, lo, hi);
  }

  if (glint > 0.0001) {
    c += vec3(1.0, 0.90, 0.72) * (glint * 0.032);
  }

  return c;
}

vec3 sampleLayer0(vec2 uv, float sidePx) {
  vec3 a = sampleSingleTex(uL0TexA, uL0SizeA, uv, sidePx, uL0Water);
  if (uL0Fade <= 0.001) return a;
  vec3 b = sampleSingleTex(uL0TexB, uL0SizeB, uv, sidePx, uL0Water);
  return mix(a, b, uL0Fade);
}

vec3 sampleLayer1(vec2 uv, float sidePx) {
  vec3 a = sampleSingleTex(uL1TexA, uL1SizeA, uv, sidePx, uL1Water);
  if (uL1Fade <= 0.001) return a;
  vec3 b = sampleSingleTex(uL1TexB, uL1SizeB, uv, sidePx, uL1Water);
  return mix(a, b, uL1Fade);
}

vec3 sampleLayer2(vec2 uv, float sidePx) {
  vec3 a = sampleSingleTex(uL2TexA, uL2SizeA, uv, sidePx, uL2Water);
  if (uL2Fade <= 0.001) return a;
  vec3 b = sampleSingleTex(uL2TexB, uL2SizeB, uv, sidePx, uL2Water);
  return mix(a, b, uL2Fade);
}

void main() {
  vec2 p = vec2(
    gl_FragCoord.x - 0.5 * uResolution.x,
    0.5 * uResolution.y - gl_FragCoord.y
  ) / uS;

  float scale0 = pow(2.0, uF);
  float scale1 = scale0 * 0.5;
  float scale2 = scale0 * 0.25;

  vec2 uv0 = p / scale0 + 0.5;
  vec2 uv1 = p / scale1 + 0.5;
  vec2 uv2 = p / scale2 + 0.5;

  float d2 = min(min(uv2.x, 1.0 - uv2.x), min(uv2.y, 1.0 - uv2.y));
  float a2 = d2 <= 0.0 ? 0.0 : (d2 >= 0.03 ? 1.0 : smoothstep(0.0, 0.03, d2));

  if (a2 >= 0.9999) {
    fragColor = vec4(sampleLayer2(uv2, uS * scale2), 1.0);
    return;
  }

  if (a2 > 0.0001) {
    vec3 c1 = sampleLayer1(uv1, uS * scale1);
    vec3 c2 = sampleLayer2(uv2, uS * scale2);
    fragColor = vec4(mix(c1, c2, a2), 1.0);
    return;
  }

  float edge1 = 0.03 * (1.0 - smoothstep(0.72, 1.0, uF));
  float d1 = min(min(uv1.x, 1.0 - uv1.x), min(uv1.y, 1.0 - uv1.y));
  float a1 = 0.0;
  if (d1 > 0.0) {
    a1 = (edge1 <= 0.0001 || d1 >= edge1) ? 1.0 : smoothstep(0.0, edge1, d1);
  }

  if (a1 >= 0.9999) {
    fragColor = vec4(sampleLayer1(uv1, uS * scale1), 1.0);
    return;
  }

  if (a1 > 0.0001) {
    vec3 c0 = sampleLayer0(uv0, uS * scale0);
    vec3 c1 = sampleLayer1(uv1, uS * scale1);
    fragColor = vec4(mix(c0, c1, a1), 1.0);
    return;
  }

  fragColor = vec4(sampleLayer0(uv0, uS * scale0), 1.0);
}
`;

interface TexEntry {
  texture: WebGLTexture;
  size: PictureSize;
}

interface UploadJob {
  pictureIndex: number;
  size: PictureSize;
  bitmap: ImageBitmap;
  texture: WebGLTexture;
  rowsPerStrip: number;
  uploadedRows: number;
  mipBand: number; // 0..3 for level 1, 4 for remaining levels, 5 = done
  levels: number;
}

interface PictureSlotState {
  tex512: TexEntry | null;
  tex1024: TexEntry | null;
  texSharp: TexEntry | null; // 2048 or 4096

  // Currently displayed & crossfade state
  activeA: TexEntry | null;
  activeB: TexEntry | null;
  fadeStart: number; // performance.now() ms
  fadeProgress: number;
}

interface ActiveDownload {
  pictureIndex: number;
  size: PictureSize;
  controller: AbortController;
}

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Failed to create shader');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader compile error: ${info}`);
  }
  return shader;
}

function createProgram(
  gl: WebGL2RenderingContext,
  vsSrc: string,
  fsSrc: string
): WebGLProgram {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  const prog = gl.createProgram();
  if (!prog) throw new Error('Failed to create program');
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(prog);
    gl.deleteProgram(prog);
    throw new Error(`Program link error: ${info}`);
  }
  return prog;
}

function mipLevelsForSize(size: number): number {
  return Math.floor(Math.log2(size)) + 1;
}

export class AerisZoomEngine {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private zoomProgram: WebGLProgram;
  private downsampleProgram: WebGLProgram;
  private vao: WebGLVertexArrayObject;
  private fbo: WebGLFramebuffer;
  private fallbackTex: WebGLTexture;

  private slots: PictureSlotState[] = [];
  private pool4096: WebGLTexture[] = [];
  private activeDownloads: Map<string, ActiveDownload> = new Map();
  private uploadQueue: UploadJob[] = [];

  private stripCanvas4096: HTMLCanvasElement;
  private stripCtx4096: CanvasRenderingContext2D;
  private stripCanvas2048: HTMLCanvasElement;
  private stripCtx2048: CanvasRenderingContext2D;

  private canvasWidth = 1;
  private canvasHeight = 1;
  private avgDt = 1 / 60;
  private lastT = 4.1;
  private lastVelocity = 0.085;
  private isPreloaded = false;
  private destroyed = false;

  // Uniform locations
  private uResolution: WebGLUniformLocation | null;
  private uS: WebGLUniformLocation | null;
  private uF: WebGLUniformLocation | null;
  private uTime: WebGLUniformLocation | null;
  private uMotionEnabled: WebGLUniformLocation | null;

  private layerUniforms: Array<{
    texA: WebGLUniformLocation | null;
    texB: WebGLUniformLocation | null;
    sizeA: WebGLUniformLocation | null;
    sizeB: WebGLUniformLocation | null;
    fade: WebGLUniformLocation | null;
    water: WebGLUniformLocation | null;
  }>;

  private dsSrcTex: WebGLUniformLocation | null;
  private dsTexelSize: WebGLUniformLocation | null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
      powerPreference: 'high-performance',
    });

    if (!gl) {
      throw new Error('WebGL 2 is not available in this browser.');
    }
    this.gl = gl;

    this.zoomProgram = createProgram(gl, VERTEX_SHADER_SRC, ZOOM_FRAGMENT_SRC);
    this.downsampleProgram = createProgram(
      gl,
      VERTEX_SHADER_SRC,
      DOWNSAMPLE_FRAGMENT_SRC
    );

    const vao = gl.createVertexArray();
    const fbo = gl.createFramebuffer();
    const fallbackTex = gl.createTexture();
    if (!vao || !fbo || !fallbackTex) throw new Error('Failed to create GL objects');
    this.vao = vao;
    this.fbo = fbo;
    this.fallbackTex = fallbackTex;

    gl.bindTexture(gl.TEXTURE_2D, fallbackTex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, 1, 1);
    gl.texSubImage2D(
      gl.TEXTURE_2D,
      0,
      0,
      0,
      1,
      1,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([13, 20, 32, 255])
    );
    gl.bindTexture(gl.TEXTURE_2D, null);

    this.uResolution = gl.getUniformLocation(this.zoomProgram, 'uResolution');
    this.uS = gl.getUniformLocation(this.zoomProgram, 'uS');
    this.uF = gl.getUniformLocation(this.zoomProgram, 'uF');
    this.uTime = gl.getUniformLocation(this.zoomProgram, 'uTime');
    this.uMotionEnabled = gl.getUniformLocation(
      this.zoomProgram,
      'uMotionEnabled'
    );

    this.layerUniforms = [0, 1, 2].map((i) => ({
      texA: gl.getUniformLocation(this.zoomProgram, `uL${i}TexA`),
      texB: gl.getUniformLocation(this.zoomProgram, `uL${i}TexB`),
      sizeA: gl.getUniformLocation(this.zoomProgram, `uL${i}SizeA`),
      sizeB: gl.getUniformLocation(this.zoomProgram, `uL${i}SizeB`),
      fade: gl.getUniformLocation(this.zoomProgram, `uL${i}Fade`),
      water: gl.getUniformLocation(this.zoomProgram, `uL${i}Water`),
    }));

    this.dsSrcTex = gl.getUniformLocation(this.downsampleProgram, 'uSrcTex');
    this.dsTexelSize = gl.getUniformLocation(
      this.downsampleProgram,
      'uTexelSize'
    );

    this.stripCanvas4096 = document.createElement('canvas');
    this.stripCanvas4096.width = 4096;
    this.stripCanvas4096.height = 128;
    const ctx4096 = this.stripCanvas4096.getContext('2d');
    if (!ctx4096) throw new Error('2D context unavailable');
    this.stripCtx4096 = ctx4096;

    this.stripCanvas2048 = document.createElement('canvas');
    this.stripCanvas2048.width = 2048;
    this.stripCanvas2048.height = 256;
    const ctx2048 = this.stripCanvas2048.getContext('2d');
    if (!ctx2048) throw new Error('2D context unavailable');
    this.stripCtx2048 = ctx2048;

    for (let i = 0; i < TOTAL_PICTURES; i++) {
      this.slots.push({
        tex512: null,
        tex1024: null,
        texSharp: null,
        activeA: null,
        activeB: null,
        fadeStart: 0,
        fadeProgress: 0,
      });
    }

    this.resize();
  }

  public resize(): void {
    const cssW = window.innerWidth;
    const cssH = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    while (dpr > 0.5 && cssW * dpr * (cssH * dpr) > 9_500_000) {
      dpr -= 0.25;
    }
    const w = Math.max(1, Math.round(cssW * dpr));
    const h = Math.max(1, Math.round(cssH * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.canvasWidth = w;
    this.canvasHeight = h;
  }

  private getTargetSharpSize(): PictureSize {
    const isPhone =
      typeof window !== 'undefined' &&
      window.matchMedia('(pointer: coarse)').matches &&
      Math.min(window.screen.width, window.screen.height) < 600;

    if (!isPhone && this.canvasWidth > 1100) return 4096;
    if (this.canvasWidth > 560) return 2048;
    return 1024;
  }

  private createAllocatedTexture(size: PictureSize): WebGLTexture {
    const gl = this.gl;
    const tex = gl.createTexture();
    if (!tex) throw new Error('Failed to create texture');
    const levels = mipLevelsForSize(size);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, levels, gl.RGBA8, size, size);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      gl.LINEAR_MIPMAP_LINEAR
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.bindTexture(gl.TEXTURE_2D, null);
    return tex;
  }

  private acquire4096Texture(): WebGLTexture {
    const pooled = this.pool4096.pop();
    if (pooled) return pooled;
    return this.createAllocatedTexture(4096);
  }

  private release4096Texture(tex: WebGLTexture): void {
    this.pool4096.push(tex);
  }

  private async fetchBitmap(
    pictureIndex: number,
    size: PictureSize,
    signal?: AbortSignal
  ): Promise<ImageBitmap> {
    const url = getPictureUrl(PICTURES[pictureIndex], size);
    const res = await fetch(url, { mode: 'cors', signal });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} loading ${url}`);
    }
    const blob = await res.blob();
    return createImageBitmap(blob);
  }

  /**
   * Preloads all 33 pictures at 512 px and pre-allocates five 4096 px textures
   * while the loader curtain is visible.
   */
  public async preload(onProgress: (fraction: number) => void): Promise<void> {
    const gl = this.gl;

    // Pre-create five 4096 px textures while the loader is still up
    if (this.getTargetSharpSize() === 4096) {
      for (let i = 0; i < 5; i++) {
        this.pool4096.push(this.createAllocatedTexture(4096));
      }
    }

    let completed = 0;
    const total = TOTAL_PICTURES;
    // Order starting around T=4.1 so initial frame is ready fastest
    const order: number[] = [];
    for (let offset = 0; offset < TOTAL_PICTURES; offset++) {
      order.push(wrapIndex(4 + offset));
    }

    let cursor = 0;
    const concurrency = 6;

    const worker = async () => {
      while (cursor < order.length && !this.destroyed) {
        const picIdx = order[cursor++];
        try {
          const bitmap = await this.fetchBitmap(picIdx, 512);
          if (this.destroyed) {
            bitmap.close();
            return;
          }
          const tex = this.createAllocatedTexture(512);
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texSubImage2D(
            gl.TEXTURE_2D,
            0,
            0,
            0,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            bitmap
          );
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.bindTexture(gl.TEXTURE_2D, null);
          bitmap.close();

          const entry: TexEntry = { texture: tex, size: 512 };
          const slot = this.slots[picIdx];
          slot.tex512 = entry;
          slot.activeA = entry;
        } catch {
          // Retry once silently
          try {
            const bitmap = await this.fetchBitmap(picIdx, 512);
            if (!this.destroyed) {
              const tex = this.createAllocatedTexture(512);
              gl.bindTexture(gl.TEXTURE_2D, tex);
              gl.texSubImage2D(
                gl.TEXTURE_2D,
                0,
                0,
                0,
                gl.RGBA,
                gl.UNSIGNED_BYTE,
                bitmap
              );
              gl.generateMipmap(gl.TEXTURE_2D);
              gl.bindTexture(gl.TEXTURE_2D, null);
              bitmap.close();

              const entry: TexEntry = { texture: tex, size: 512 };
              const slot = this.slots[picIdx];
              slot.tex512 = entry;
              slot.activeA = entry;
            }
          } catch {
            // Keep resilient
          }
        }
        completed++;
        onProgress(completed / total);
      }
    };

    await Promise.all(Array.from({ length: concurrency }, () => worker()));
    this.isPreloaded = true;
  }

  private getBestAvailableForSlot(slot: PictureSlotState): TexEntry | null {
    return slot.texSharp ?? slot.tex1024 ?? slot.tex512;
  }

  private promoteSlotTexture(
    picIdx: number,
    entry: TexEntry,
    nowMs: number
  ): void {
    const slot = this.slots[picIdx];
    const currentShown =
      slot.activeB && slot.fadeProgress < 1
        ? slot.activeB
        : slot.activeA;

    if (!currentShown) {
      slot.activeA = entry;
      slot.activeB = null;
      slot.fadeProgress = 0;
      return;
    }

    if (entry.size > currentShown.size) {
      // Snap any in-progress fade before starting new 0.45s fade-in
      if (slot.activeB) {
        slot.activeA = slot.activeB;
      }
      slot.activeB = entry;
      slot.fadeStart = nowMs;
      slot.fadeProgress = 0;
    }
  }

  private updateFades(nowMs: number): void {
    for (let i = 0; i < TOTAL_PICTURES; i++) {
      const slot = this.slots[i];
      if (slot.activeB) {
        const elapsed = (nowMs - slot.fadeStart) / 450;
        if (elapsed >= 1) {
          slot.activeA = slot.activeB;
          slot.activeB = null;
          slot.fadeProgress = 0;
        } else {
          slot.fadeProgress = Math.max(0, elapsed);
        }
      }
    }
  }

  private scheduleStreaming(T: number, velocity: number): void {
    if (!this.isPreloaded || this.destroyed) return;

    const k = wrapIndex(Math.floor(T));
    const dir = velocity >= 0 ? 1 : -1;
    const targetSharp = this.getTargetSharpSize();

    // 1. Release 1024 textures beyond 13 away; release sharp beyond 3 (or 6 for 2048)
    for (let i = 0; i < TOTAL_PICTURES; i++) {
      const dist = Math.abs(ringOffset(k, i));
      const slot = this.slots[i];

      if (slot.tex1024 && dist > 13) {
        if (slot.activeA === slot.tex1024) {
          slot.activeA = slot.tex512;
        }
        if (slot.activeB === slot.tex1024) {
          slot.activeB = null;
          slot.fadeProgress = 0;
        }
        this.gl.deleteTexture(slot.tex1024.texture);
        slot.tex1024 = null;
      }

      if (slot.texSharp) {
        const maxSharpDist = slot.texSharp.size === 2048 ? 6 : 3;
        if (dist > maxSharpDist) {
          const fallback = slot.tex1024 ?? slot.tex512;
          if (slot.activeA === slot.texSharp) {
            slot.activeA = fallback;
          }
          if (slot.activeB === slot.texSharp) {
            slot.activeB = null;
            slot.fadeProgress = 0;
          }
          if (slot.texSharp.size === 4096) {
            this.release4096Texture(slot.texSharp.texture);
          } else {
            this.gl.deleteTexture(slot.texSharp.texture);
          }
          slot.texSharp = null;
        }
      }
    }

    // 2. Abort sharp downloads that are already more than 4 pictures behind/away
    for (const [key, dl] of this.activeDownloads.entries()) {
      if (dl.size >= 2048) {
        const signed = ringOffset(k, dl.pictureIndex) * dir;
        if (signed < -4 || Math.abs(signed) > 5) {
          dl.controller.abort();
          this.activeDownloads.delete(key);
        }
      }
    }

    // Also drop queued 2048/4096 upload jobs if already > 4 behind
    this.uploadQueue = this.uploadQueue.filter((job) => {
      if (job.size >= 2048) {
        const signed = ringOffset(k, job.pictureIndex) * dir;
        if (signed < -4 || Math.abs(signed) > 5) {
          job.bitmap.close();
          if (job.size === 4096) {
            this.release4096Texture(job.texture);
          } else {
            this.gl.deleteTexture(job.texture);
          }
          return false;
        }
      }
      return true;
    });

    // 3. 1024 px: up to 9 ahead and 5 behind, loaded one at a time, nearest first
    let active1024Count = 0;
    for (const dl of this.activeDownloads.values()) {
      if (dl.size === 1024) active1024Count++;
    }
    if (active1024Count === 0) {
      const candidates1024: Array<{ idx: number; dist: number }> = [];
      for (let step = 0; step <= 9; step++) {
        candidates1024.push({ idx: wrapIndex(k + step * dir), dist: step });
      }
      for (let step = 1; step <= 5; step++) {
        candidates1024.push({ idx: wrapIndex(k - step * dir), dist: step + 0.1 });
      }
      candidates1024.sort((a, b) => a.dist - b.dist);

      for (const c of candidates1024) {
        const slot = this.slots[c.idx];
        const key = `${c.idx}-1024`;
        if (!slot.tex1024 && !this.activeDownloads.has(key)) {
          this.startDownload(c.idx, 1024);
          break;
        }
      }
    }

    // 4. Sharp downloads: current (0), next 3 in travel dir (+1,+2,+3), 1 behind (-1)
    // Pause starting new sharp downloads if |velocity| > 1.4 pictures/sec
    if (targetSharp >= 2048 && Math.abs(velocity) <= 1.4) {
      let activeSharpCount = 0;
      for (const dl of this.activeDownloads.values()) {
        if (dl.size >= 2048) activeSharpCount++;
      }

      if (activeSharpCount < 3) {
        const sharpOffsets = [0, 1, 2, 3, -1];
        for (const off of sharpOffsets) {
          if (activeSharpCount >= 3) break;
          const idx = wrapIndex(k + off * dir);
          const slot = this.slots[idx];
          const key = `${idx}-${targetSharp}`;
          const alreadyQueued = this.uploadQueue.some(
            (j) => j.pictureIndex === idx && j.size === targetSharp
          );
          if (
            (!slot.texSharp || slot.texSharp.size < targetSharp) &&
            !this.activeDownloads.has(key) &&
            !alreadyQueued
          ) {
            this.startDownload(idx, targetSharp);
            activeSharpCount++;
          }
        }
      }
    }
  }

  private startDownload(pictureIndex: number, size: PictureSize): void {
    const key = `${pictureIndex}-${size}`;
    if (this.activeDownloads.has(key)) return;

    const controller = new AbortController();
    this.activeDownloads.set(key, { pictureIndex, size, controller });

    this.fetchBitmap(pictureIndex, size, controller.signal)
      .then((bitmap) => {
        this.activeDownloads.delete(key);
        if (this.destroyed) {
          bitmap.close();
          return;
        }

        if (size <= 1024) {
          const gl = this.gl;
          const tex = this.createAllocatedTexture(size);
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texSubImage2D(
            gl.TEXTURE_2D,
            0,
            0,
            0,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            bitmap
          );
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.bindTexture(gl.TEXTURE_2D, null);
          bitmap.close();

          const entry: TexEntry = { texture: tex, size };
          this.slots[pictureIndex].tex1024 = entry;
          this.promoteSlotTexture(pictureIndex, entry, performance.now());
        } else {
          // 2048 or 4096: queue for non-blocking strip upload + banded mipmap
          const tex =
            size === 4096
              ? this.acquire4096Texture()
              : this.createAllocatedTexture(2048);

          this.uploadQueue.push({
            pictureIndex,
            size,
            bitmap,
            texture: tex,
            rowsPerStrip: size === 4096 ? 128 : 256,
            uploadedRows: 0,
            mipBand: 0,
            levels: mipLevelsForSize(size),
          });
        }
      })
      .catch(() => {
        this.activeDownloads.delete(key);
      });
  }

  private processUploadQueue(nowMs: number): void {
    if (this.uploadQueue.length === 0) return;

    // Prioritize nearest to current k
    const k = wrapIndex(Math.floor(this.lastT));
    this.uploadQueue.sort(
      (a, b) =>
        Math.abs(ringOffset(k, a.pictureIndex)) -
        Math.abs(ringOffset(k, b.pictureIndex))
    );

    const job = this.uploadQueue[0];
    const gl = this.gl;

    if (job.uploadedRows < job.size) {
      const stripsThisFrame = this.avgDt > 0.012 ? 2 : 1; // 2 strips on 60Hz, 1 on 120Hz
      const stripCanvas =
        job.size === 4096 ? this.stripCanvas4096 : this.stripCanvas2048;
      const stripCtx =
        job.size === 4096 ? this.stripCtx4096 : this.stripCtx2048;

      gl.bindTexture(gl.TEXTURE_2D, job.texture);
      for (let s = 0; s < stripsThisFrame && job.uploadedRows < job.size; s++) {
        const y = job.uploadedRows;
        const h = Math.min(job.rowsPerStrip, job.size - y);
        stripCtx.clearRect(0, 0, job.size, h);
        stripCtx.drawImage(job.bitmap, 0, y, job.size, h, 0, 0, job.size, h);
        gl.texSubImage2D(
          gl.TEXTURE_2D,
          0,
          0,
          y,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          stripCanvas
        );
        job.uploadedRows += h;
      }
      gl.bindTexture(gl.TEXTURE_2D, null);
      return;
    }

    // Strips finished -> build half-size mip level (level 1) in 4 bands across 4 frames
    gl.useProgram(this.downsampleProgram);
    gl.bindVertexArray(this.vao);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);

    if (job.mipBand < 4) {
      const mip1Size = job.size >> 1;
      const bandHeight = mip1Size >> 2;
      const bandY = job.mipBand * bandHeight;

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, job.texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_BASE_LEVEL, 0);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, 0);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        job.texture,
        1
      );
      gl.viewport(0, bandY, mip1Size, bandHeight);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, bandY, mip1Size, bandHeight);

      gl.uniform1i(this.dsSrcTex, 0);
      gl.uniform2f(this.dsTexelSize, 1 / job.size, 1 / job.size);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.disable(gl.SCISSOR_TEST);
      job.mipBand++;
    } else {
      // Finalize remaining mip levels (2 .. levels-1) in one frame
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, job.texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

      for (let level = 2; level < job.levels; level++) {
        const srcSize = job.size >> (level - 1);
        const dstSize = Math.max(1, job.size >> level);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_BASE_LEVEL, level - 1);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, level - 1);

        gl.framebufferTexture2D(
          gl.FRAMEBUFFER,
          gl.COLOR_ATTACHMENT0,
          gl.TEXTURE_2D,
          job.texture,
          level
        );
        gl.viewport(0, 0, dstSize, dstSize);
        gl.uniform1i(this.dsSrcTex, 0);
        gl.uniform2f(this.dsTexelSize, 1 / srcSize, 1 / srcSize);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }

      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_BASE_LEVEL, 0);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, job.levels - 1);
      gl.texParameteri(
        gl.TEXTURE_2D,
        gl.TEXTURE_MIN_FILTER,
        gl.LINEAR_MIPMAP_LINEAR
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

      // Picture is now complete and ready to show
      job.bitmap.close();
      const slot = this.slots[job.pictureIndex];
      if (slot.texSharp) {
        const old = slot.texSharp;
        if (slot.activeA === old) slot.activeA = slot.tex1024 ?? slot.tex512;
        if (slot.activeB === old) {
          slot.activeB = null;
          slot.fadeProgress = 0;
        }
        if (old.size === 4096) {
          this.release4096Texture(old.texture);
        } else {
          gl.deleteTexture(old.texture);
        }
      }
      const entry: TexEntry = { texture: job.texture, size: job.size };
      slot.texSharp = entry;
      this.promoteSlotTexture(job.pictureIndex, entry, nowMs);
      this.uploadQueue.shift();
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindVertexArray(null);
  }

  public render(
    T: number,
    velocity: number,
    dt: number,
    timeSeconds: number,
    motionEnabled: boolean
  ): void {
    if (this.destroyed) return;

    this.lastT = T;
    this.lastVelocity = velocity;
    this.avgDt = this.avgDt * 0.9 + Math.min(dt, 0.05) * 0.1;

    const nowMs = performance.now();
    this.scheduleStreaming(T, velocity);
    this.processUploadQueue(nowMs);
    this.updateFades(nowMs);

    const gl = this.gl;
    const k = Math.floor(T);
    const f = T - k;
    const S = Math.max(this.canvasWidth, this.canvasHeight);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvasWidth, this.canvasHeight);
    gl.useProgram(this.zoomProgram);
    gl.bindVertexArray(this.vao);

    gl.uniform2f(this.uResolution, this.canvasWidth, this.canvasHeight);
    gl.uniform1f(this.uS, S);
    gl.uniform1f(this.uF, f);
    gl.uniform1f(this.uTime, timeSeconds);
    gl.uniform1f(this.uMotionEnabled, motionEnabled ? 1.0 : 0.0);

    let texUnit = 0;
    for (let i = 0; i < 3; i++) {
      const picIdx = wrapIndex(k + i);
      const pic = PICTURES[picIdx];
      const slot = this.slots[picIdx];
      const u = this.layerUniforms[i];

      const texA = slot.activeA ?? this.getBestAvailableForSlot(slot);
      const texB = slot.activeB ?? texA;

      const boundA = texA ? texA.texture : this.fallbackTex;
      const sizeA = texA ? texA.size : 1;
      const boundB = texB ? texB.texture : boundA;
      const sizeB = texB ? texB.size : sizeA;

      gl.activeTexture(gl.TEXTURE0 + texUnit);
      gl.bindTexture(gl.TEXTURE_2D, boundA);
      gl.uniform1i(u.texA, texUnit);
      gl.uniform1f(u.sizeA, sizeA);
      texUnit++;

      gl.activeTexture(gl.TEXTURE0 + texUnit);
      gl.bindTexture(gl.TEXTURE_2D, boundB);
      gl.uniform1i(u.texB, texUnit);
      gl.uniform1f(u.sizeB, sizeB);
      gl.uniform1f(u.fade, texA && slot.activeB ? slot.fadeProgress : 0.0);
      texUnit++;

      if (pic.water) {
        gl.uniform4f(
          u.water,
          1.0,
          pic.water.top,
          pic.water.halfWidth,
          pic.water.widen
        );
      } else {
        gl.uniform4f(u.water, 0.0, 0.0, 0.0, 0.0);
      }
    }

    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
  }

  public destroy(): void {
    this.destroyed = true;
    for (const dl of this.activeDownloads.values()) {
      dl.controller.abort();
    }
    this.activeDownloads.clear();

    for (const job of this.uploadQueue) {
      job.bitmap.close();
      this.gl.deleteTexture(job.texture);
    }
    this.uploadQueue = [];

    for (const tex of this.pool4096) {
      this.gl.deleteTexture(tex);
    }
    this.pool4096 = [];

    for (const slot of this.slots) {
      if (slot.tex512) this.gl.deleteTexture(slot.tex512.texture);
      if (slot.tex1024) this.gl.deleteTexture(slot.tex1024.texture);
      if (slot.texSharp) this.gl.deleteTexture(slot.texSharp.texture);
    }

    this.gl.deleteTexture(this.fallbackTex);
    this.gl.deleteFramebuffer(this.fbo);
    this.gl.deleteVertexArray(this.vao);
    this.gl.deleteProgram(this.zoomProgram);
    this.gl.deleteProgram(this.downsampleProgram);
  }
}
