/* ==========================================================================
   scene3d.js — Motor Three.js do portfólio
   • HeroScene           : Neural Data Mesh (icosaedro + partículas + conexões)
   • ConstellationScene  : Mapa 3D da stack (OrbitControls + Raycaster)
   • Scene3DManager      : API pública (toggleWireframeNeonMode, dispose, ...)

   Otimizações: IntersectionObserver + visibilitychange pausam o loop,
   pixel ratio limitado a 2, teto de FPS, rebaixa a qualidade se o
   dispositivo não acompanhar e dispose() completo (geometrias, materiais,
   texturas, listeners, observers e contexto WebGL).
   ========================================================================== */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const TAU = Math.PI * 2;

const PALETTE = {
  normal: { a: 0x06b6d4, b: 0x10b981, wire: 0.3, shell: 0.14, points: 0.95, lines: 0.6, ring: 0.55, link: 0.34 },
  neon: { a: 0x00f0ff, b: 0x39ff88, wire: 0.95, shell: 0.6, points: 1, lines: 1, ring: 1, link: 0.85 }
};
const NEON_NODE_COLORS = { python: 0x00f0ff, sql: 0x39ff88, bi: 0x00bfff, java: 0x7dffb0, linux: 0x00ffd5 };

/* ------------------------------ utilitários ------------------------------ */

function createGlowTexture(size = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d');
  const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.25, 'rgba(255,255,255,0.55)');
  grd.addColorStop(0.6, 'rgba(255,255,255,0.12)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function drawLabel(canvas, text, colorHex) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.font = '600 50px "JetBrains Mono", ui-monospace, Menlo, Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const textW = ctx.measureText(text).width;
  const pw = Math.min(w - 12, textW + 64);
  const ph = 84;
  const x = (w - pw) / 2;
  const y = (h - ph) / 2;
  const r = 24;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + pw, y, x + pw, y + ph, r);
  ctx.arcTo(x + pw, y + ph, x, y + ph, r);
  ctx.arcTo(x, y + ph, x, y, r);
  ctx.arcTo(x, y, x + pw, y, r);
  ctx.closePath();
  ctx.fillStyle = 'rgba(9,13,22,0.78)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#' + new THREE.Color(colorHex).getHexString();
  ctx.globalAlpha = 0.75;
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#e8ecf4';
  ctx.fillText(text, w / 2, h / 2 + 3);
}

/* ========================================================================
   BaseScene — ciclo de vida compartilhado
   ======================================================================== */
class BaseScene {
  constructor(container, { name = 'scene', fpsCap = 60 } = {}) {
    this.container = container;
    this.name = name;
    this.fpsCap = fpsCap;
    this.reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (this.reduced) this.fpsCap = Math.min(this.fpsCap, 30);
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    this.disposed = false;
    this.visible = false;
    this.docVisible = !document.hidden;
    this.contextLost = false;
    this.running = false;
    this.neon = false;
    this.fps = 0;
    this.rafId = 0;
    this._last = 0;
    this._frames = 0;
    this._acc = 0;
    this._slowWindows = 0;
    this._listeners = [];
    this._disposables = [];
    this._timers = new Set();
    this._tick = this._tick.bind(this);

    this.scene = new THREE.Scene();
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setClearColor(0x000000, 0);
    container.appendChild(this.renderer.domElement);
  }

  /* Registra recursos para dispose() */
  _track(resource) {
    this._disposables.push(resource);
    return resource;
  }

  _on(target, type, handler, options) {
    target.addEventListener(type, handler, options);
    this._listeners.push([target, type, handler, options]);
  }

  _timeout(fn, ms) {
    const id = setTimeout(() => {
      this._timers.delete(id);
      fn();
    }, ms);
    this._timers.add(id);
    return id;
  }

  /* Deve ser chamado ao fim do construtor da subclasse */
  _boot() {
    this._on(document, 'visibilitychange', () => {
      this.docVisible = !document.hidden;
      this._updateRunning();
    });
    const canvas = this.renderer.domElement;
    this._on(canvas, 'webglcontextlost', (e) => {
      e.preventDefault();
      this.contextLost = true;
      this._updateRunning();
    });
    this._on(canvas, 'webglcontextrestored', () => {
      this.contextLost = false;
      this._updateRunning();
    });

    this.io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) this.visible = entry.isIntersecting;
        this._updateRunning();
      },
      { threshold: 0.01 }
    );
    this.io.observe(this.container);

    if ('ResizeObserver' in window) {
      this.ro = new ResizeObserver(() => this.resize());
      this.ro.observe(this.container);
    } else {
      this._on(window, 'resize', () => this.resize());
    }
    this.resize();
  }

  _updateRunning() {
    const should = this.visible && this.docVisible && !this.disposed && !this.contextLost;
    if (should && !this.running) this._start();
    else if (!should && this.running) this._stop();
  }

  _start() {
    this.running = true;
    this._last = performance.now();
    this._frames = 0;
    this._acc = 0;
    this.rafId = requestAnimationFrame(this._tick);
  }

  _stop() {
    this.running = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = 0;
  }

  _tick(now) {
    if (!this.running) return;
    this.rafId = requestAnimationFrame(this._tick);
    const interval = 1000 / this.fpsCap;
    const delta = now - this._last;
    if (delta < interval - 1) return; // controle de FPS
    this._last = now - (delta % interval);
    this._monitor(delta);
    this.update(Math.min(delta / 1000, 0.1), now / 1000);
    this.render();
  }

  /* Mede o FPS real e reduz o pixel ratio se o dispositivo não acompanhar */
  _monitor(deltaMs) {
    this._frames += 1;
    this._acc += deltaMs;
    if (this._frames >= 90) {
      const avg = this._acc / this._frames;
      this.fps = Math.round(1000 / avg);
      this._slowWindows = avg > 34 ? this._slowWindows + 1 : 0;
      if (this._slowWindows >= 2 && this.pixelRatio > 1) {
        this.pixelRatio = 1;
        this._slowWindows = 0;
        this.resize();
      }
      this._frames = 0;
      this._acc = 0;
    }
  }

  resize() {
    if (this.disposed || !this.camera) return;
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (!w || !h) return;
    this.width = w;
    this.height = h;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(w, h, false);
    this.onResize(w, h);
    if (!this.running) this.render();
  }

  onResize() {}
  update() {}

  render() {
    if (this.disposed || this.contextLost) return;
    this.renderer.render(this.scene, this.camera);
  }

  setNeon(on) {
    this.neon = !!on;
    this.applyTheme();
    if (!this.running) this.render();
  }

  applyTheme() {}

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this._stop();
    this._timers.forEach((id) => clearTimeout(id));
    this._timers.clear();
    for (const [target, type, handler, options] of this._listeners) target.removeEventListener(type, handler, options);
    this._listeners.length = 0;
    if (this.io) this.io.disconnect();
    if (this.ro) this.ro.disconnect();
    if (this.controls) this.controls.dispose();

    this.scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
      for (const m of mats) {
        if (m.map) m.map.dispose();
        m.dispose();
      }
    });
    for (const res of this._disposables) if (res && typeof res.dispose === 'function') res.dispose();
    this._disposables.length = 0;
    this.scene.clear();

    const canvas = this.renderer.domElement;
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
  }
}

/* ========================================================================
   Cena 1 — Hero: Neural Data Mesh
   ======================================================================== */
class HeroScene extends BaseScene {
  constructor(container) {
    super(container, { name: 'hero', fpsCap: 60 });
    this.camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
    this.camera.position.set(0, 0, 9);

    this.root = new THREE.Group();
    this.scene.add(this.root);

    this.pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    this.energy = 0;
    this.targetEnergy = 0;
    this.spin = 0;
    this.colA = new THREE.Color();
    this.colB = new THREE.Color();
    this._tmp = new THREE.Color();
    this.palette = PALETTE.normal;

    this.glow = this._track(createGlowTexture());
    this._buildCore();
    this._buildParticles();
    this._buildLines();
    this._buildRing();

    this._on(
      window,
      'pointermove',
      (e) => {
        this.pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
        this.pointer.ty = -((e.clientY / window.innerHeight) * 2 - 1);
      },
      { passive: true }
    );

    this.applyTheme();
    this._boot();
  }

  _buildCore() {
    const icoGeo = this._track(new THREE.IcosahedronGeometry(2.1, 2));
    this.coreGroup = new THREE.Group();
    this.root.add(this.coreGroup);

    const wireGeo = this._track(new THREE.WireframeGeometry(icoGeo));
    this.coreMat = this._track(new THREE.LineBasicMaterial({ transparent: true, opacity: 0.3, depthWrite: false }));
    this.coreGroup.add(new THREE.LineSegments(wireGeo, this.coreMat));

    // vértices únicos do icosaedro viram "neurônios"
    const pos = icoGeo.attributes.position;
    const seen = new Set();
    const verts = [];
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const key = `${x.toFixed(3)}|${y.toFixed(3)}|${z.toFixed(3)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      verts.push(x, y, z);
    }
    const vGeo = this._track(new THREE.BufferGeometry());
    vGeo.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(verts), 3));
    this.vertMat = this._track(
      new THREE.PointsMaterial({
        size: 0.15,
        map: this.glow,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true
      })
    );
    this.coreGroup.add(new THREE.Points(vGeo, this.vertMat));

    // casca externa que gira no sentido oposto
    const shellGeo = this._track(new THREE.WireframeGeometry(this._track(new THREE.IcosahedronGeometry(3.05, 1))));
    this.shellMat = this._track(new THREE.LineBasicMaterial({ transparent: true, opacity: 0.14, depthWrite: false }));
    this.shell = new THREE.LineSegments(shellGeo, this.shellMat);
    this.root.add(this.shell);
  }

  _buildParticles() {
    const N = (this.count = this.container.clientWidth < 700 ? 56 : 96);
    this.pRadius = new Float32Array(N);
    this.pOmega = new Float32Array(N);
    this.pAngle = new Float32Array(N);
    this.pPhase = new Float32Array(N);
    this.pMix = new Float32Array(N);
    this.pCosX = new Float32Array(N);
    this.pSinX = new Float32Array(N);
    this.pCosZ = new Float32Array(N);
    this.pSinZ = new Float32Array(N);
    this.pPos = new Float32Array(N * 3);
    this.pCol = new Float32Array(N * 3);

    for (let i = 0; i < N; i++) {
      const tx = (Math.random() - 0.5) * Math.PI;
      const tz = (Math.random() - 0.5) * Math.PI;
      this.pRadius[i] = 2.7 + Math.random() * 2.6;
      this.pOmega[i] = (0.08 + Math.random() * 0.24) * (Math.random() < 0.7 ? 1 : -1);
      this.pAngle[i] = Math.random() * TAU;
      this.pPhase[i] = Math.random() * TAU;
      this.pMix[i] = Math.random();
      this.pCosX[i] = Math.cos(tx);
      this.pSinX[i] = Math.sin(tx);
      this.pCosZ[i] = Math.cos(tz);
      this.pSinZ[i] = Math.sin(tz);
    }

    this.pGeo = this._track(new THREE.BufferGeometry());
    this.pGeo.setAttribute('position', new THREE.BufferAttribute(this.pPos, 3).setUsage(THREE.DynamicDrawUsage));
    this.pGeo.setAttribute('color', new THREE.BufferAttribute(this.pCol, 3));
    this.pMat = this._track(
      new THREE.PointsMaterial({
        size: 0.17,
        map: this.glow,
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true
      })
    );
    this.points = new THREE.Points(this.pGeo, this.pMat);
    this.points.frustumCulled = false;
    this.root.add(this.points);
    this._placeParticles(0, 0, 1);
  }

  _buildLines() {
    this.maxSeg = 560;
    this.lPos = new Float32Array(this.maxSeg * 6);
    this.lCol = new Float32Array(this.maxSeg * 6);
    this.lGeo = this._track(new THREE.BufferGeometry());
    this.lGeo.setAttribute('position', new THREE.BufferAttribute(this.lPos, 3).setUsage(THREE.DynamicDrawUsage));
    this.lGeo.setAttribute('color', new THREE.BufferAttribute(this.lCol, 3).setUsage(THREE.DynamicDrawUsage));
    this.lGeo.setDrawRange(0, 0);
    this.lMat = this._track(
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    this.lines = new THREE.LineSegments(this.lGeo, this.lMat);
    this.lines.frustumCulled = false;
    this.root.add(this.lines);
  }

  _buildRing() {
    const geo = this._track(new THREE.RingGeometry(2.3, 2.34, 128));
    this.ringMat = this._track(
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    this.ring = new THREE.Mesh(geo, this.ringMat);
    this.ring.visible = false;
    this.root.add(this.ring);
  }

  applyTheme() {
    const p = this.neon ? PALETTE.neon : PALETTE.normal;
    this.palette = p;
    this.colA.setHex(p.a);
    this.colB.setHex(p.b);
    this.coreMat.color.copy(this.colA);
    this.coreMat.opacity = p.wire;
    this.shellMat.color.copy(this.colB);
    this.shellMat.opacity = p.shell;
    this.vertMat.color.copy(this.colB);
    this.vertMat.opacity = p.points;
    this.pMat.opacity = p.points;
    this.ringMat.color.copy(this.colA);
    for (let i = 0; i < this.count; i++) {
      this._tmp.copy(this.colA).lerp(this.colB, this.pMix[i]);
      this.pCol[i * 3] = this._tmp.r;
      this.pCol[i * 3 + 1] = this._tmp.g;
      this.pCol[i * 3 + 2] = this._tmp.b;
    }
    this.pGeo.attributes.color.needsUpdate = true;
    this.renderer.setClearColor(0x000000, this.neon ? 1 : 0);
  }

  /* Posiciona partículas em órbitas inclinadas (sem alocar objetos) */
  _placeParticles(t, advance, speed) {
    const P = this.pPos;
    for (let i = 0; i < this.count; i++) {
      this.pAngle[i] += this.pOmega[i] * advance * speed;
      const r = this.pRadius[i] * (1 + 0.035 * Math.sin(t * 0.9 + this.pPhase[i]));
      const lx = r * Math.cos(this.pAngle[i]);
      const lz = r * Math.sin(this.pAngle[i]);
      const y1 = -lz * this.pSinX[i];
      const z1 = lz * this.pCosX[i];
      P[i * 3] = lx * this.pCosZ[i] - y1 * this.pSinZ[i];
      P[i * 3 + 1] = lx * this.pSinZ[i] + y1 * this.pCosZ[i];
      P[i * 3 + 2] = z1;
    }
    this.pGeo.attributes.position.needsUpdate = true;
  }

  /* Conexões dinâmicas entre partículas próximas + "raios" até o núcleo */
  _updateLines(coreScale) {
    const N = this.count;
    const P = this.pPos;
    const C = this.pCol;
    const L = this.lPos;
    const LC = this.lCol;
    const maxD = 1.85 + this.energy * 0.55;
    const maxD2 = maxD * maxD;
    const boost = this.palette.lines * (0.75 + this.energy * 0.6);
    let n = 0;

    const spokes = Math.min(18, N);
    for (let i = 0; i < spokes && n < this.maxSeg; i++) {
      const x = P[i * 3];
      const y = P[i * 3 + 1];
      const z = P[i * 3 + 2];
      const d = Math.sqrt(x * x + y * y + z * z) || 1;
      const k = (2.1 * coreScale) / d;
      const fade = Math.max(0, 1 - (d - 2.1) / 3.4) * boost * 0.85;
      const o = n * 6;
      L[o] = x;
      L[o + 1] = y;
      L[o + 2] = z;
      L[o + 3] = x * k;
      L[o + 4] = y * k;
      L[o + 5] = z * k;
      LC[o] = C[i * 3] * fade * 0.25;
      LC[o + 1] = C[i * 3 + 1] * fade * 0.25;
      LC[o + 2] = C[i * 3 + 2] * fade * 0.25;
      LC[o + 3] = C[i * 3] * fade;
      LC[o + 4] = C[i * 3 + 1] * fade;
      LC[o + 5] = C[i * 3 + 2] * fade;
      n++;
    }

    for (let i = 0; i < N && n < this.maxSeg; i++) {
      const ix = P[i * 3];
      const iy = P[i * 3 + 1];
      const iz = P[i * 3 + 2];
      for (let j = i + 1; j < N; j++) {
        const dx = ix - P[j * 3];
        const dy = iy - P[j * 3 + 1];
        const dz = iz - P[j * 3 + 2];
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 >= maxD2) continue;
        const f = (1 - Math.sqrt(d2) / maxD) * boost;
        const o = n * 6;
        L[o] = ix;
        L[o + 1] = iy;
        L[o + 2] = iz;
        L[o + 3] = P[j * 3];
        L[o + 4] = P[j * 3 + 1];
        L[o + 5] = P[j * 3 + 2];
        LC[o] = C[i * 3] * f;
        LC[o + 1] = C[i * 3 + 1] * f;
        LC[o + 2] = C[i * 3 + 2] * f;
        LC[o + 3] = C[j * 3] * f;
        LC[o + 4] = C[j * 3 + 1] * f;
        LC[o + 5] = C[j * 3 + 2] * f;
        n++;
        if (n >= this.maxSeg) break;
      }
    }
    this.lGeo.setDrawRange(0, n * 2);
    this.lGeo.attributes.position.needsUpdate = true;
    this.lGeo.attributes.color.needsUpdate = true;
  }

  /* Chamado pelo manager: hover nos CTAs do Hero */
  setEnergy(active) {
    this.targetEnergy = active ? 1 : 0;
  }

  onResize(w, h) {
    const halfH = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * this.camera.position.z;
    const halfW = halfH * (w / h);
    if (w >= 900) {
      this.root.position.set(halfW * 0.44, -0.1, 0);
      this.root.scale.setScalar(1);
    } else {
      this.root.position.set(0, h > w ? halfH * 0.34 : 0, 0);
      this.root.scale.setScalar(Math.max(0.55, Math.min(1, w / 700)));
    }
  }

  update(dt, t) {
    const motion = this.reduced ? 0.25 : 1;
    const damp = THREE.MathUtils.damp;
    this.energy = damp(this.energy, this.targetEnergy, 4, dt);
    const speed = (1 + this.energy * 2.8) * motion;
    this.spin += dt * speed;

    this.coreGroup.rotation.y = this.spin * 0.2;
    this.coreGroup.rotation.x = this.spin * 0.08;
    this.shell.rotation.y = -this.spin * 0.12;
    this.shell.rotation.z = this.spin * 0.05;

    // pulso energético
    const beat = Math.sin(t * (2 + this.energy * 6)) * 0.5 + 0.5;
    const scale = 1 + 0.025 * Math.sin(t * 1.6) + this.energy * (0.04 + 0.055 * beat);
    this.coreGroup.scale.setScalar(scale);
    const p = this.palette;
    this.coreMat.opacity = Math.min(1, p.wire + this.energy * 0.32);
    this.vertMat.size = 0.15 + this.energy * 0.1 * (0.6 + beat * 0.4);
    this.pMat.size = 0.17 + this.energy * 0.07;

    // anel de choque enquanto há energia
    if (this.energy > 0.03) {
      const ph = (t * (0.7 + this.energy * 0.5)) % 1;
      this.ring.visible = true;
      this.ring.scale.setScalar(1 + ph * 1.9);
      this.ringMat.opacity = p.ring * this.energy * (1 - ph) * (1 - ph) * 0.8;
    } else {
      this.ring.visible = false;
    }

    this._placeParticles(t, dt, speed);
    this._updateLines(scale);

    // parallax suave
    const pt = this.pointer;
    pt.x = damp(pt.x, pt.tx, 3, dt);
    pt.y = damp(pt.y, pt.ty, 3, dt);
    this.camera.position.x = pt.x * 0.9 * motion;
    this.camera.position.y = pt.y * 0.55 * motion;
    this.camera.lookAt(0, 0, 0);
    this.root.rotation.y = pt.x * 0.25 * motion;
    this.root.rotation.x = -pt.y * 0.18 * motion;
  }
}

/* ========================================================================
   Cena 2 — Constelação da Stack
   ======================================================================== */
class ConstellationScene extends BaseScene {
  constructor(container, graph, nodes, { onNodeSelect } = {}) {
    super(container, { name: 'constellation', fpsCap: 60 });
    this.graph = graph;
    this.nodeData = nodes;
    this.onNodeSelect = onNodeSelect || (() => {});
    this.selectedId = null;
    this.hoverId = null;
    this.pointerInside = false;
    this.pointerClient = { x: 0, y: 0 };
    this.dragging = false;
    this.down = null;
    this.focus = { active: false, target: new THREE.Vector3(), camPos: new THREE.Vector3() };
    this.nodes = new Map();
    this.links = [];
    this.adjacency = new Map();
    this.hitMeshes = [];
    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2();
    this._tmpV = new THREE.Vector3();
    this._tmpC = new THREE.Color();

    this.camera = new THREE.PerspectiveCamera(48, 1, 0.1, 200);
    this.homePos = new THREE.Vector3(0, 1.6, 11.5);
    this.camera.position.copy(this.homePos);

    this.glow = this._track(createGlowTexture());

    this._buildControls();
    this._buildLights();
    this._buildStars();
    this._buildNodes();
    this._buildLinks();
    this._bindEvents();
    this.applyTheme();
    this._boot();
  }

  _buildControls() {
    const c = new OrbitControls(this.camera, this.renderer.domElement);
    c.enableDamping = true;
    c.dampingFactor = 0.06;
    c.enablePan = false;
    c.enableZoom = false; // ativado só após interação, para não "sequestrar" o scroll da página
    c.minDistance = 4.8;
    c.maxDistance = 16;
    c.zoomSpeed = 0.55;
    c.rotateSpeed = 0.7;
    c.autoRotate = !this.reduced;
    c.autoRotateSpeed = 0.55;
    c.addEventListener('start', () => {
      this.dragging = true;
      this.focus.active = false;
      c.autoRotate = false;
      if (this._resumeTimer) clearTimeout(this._resumeTimer);
    });
    c.addEventListener('end', () => {
      this.dragging = false;
      if (this._resumeTimer) clearTimeout(this._resumeTimer);
      this._resumeTimer = this._timeout(() => {
        if (!this.selectedId && !this.reduced) this.controls.autoRotate = true;
      }, 4000);
    });
    this.controls = c;
  }

  _buildLights() {
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    const dir = new THREE.DirectionalLight(0xffffff, 1.2);
    dir.position.set(4, 6, 5);
    this.scene.add(dir);
  }

  _buildStars() {
    const N = 520;
    const arr = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const r = 20 + Math.random() * 25;
      const th = Math.random() * TAU;
      const ph = Math.acos(2 * Math.random() - 1);
      arr[i * 3] = r * Math.sin(ph) * Math.cos(th);
      arr[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
      arr[i * 3 + 2] = r * Math.cos(ph);
    }
    const geo = this._track(new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    this.starMat = this._track(
      new THREE.PointsMaterial({
        size: 0.09,
        color: 0x8fb4d4,
        map: this.glow,
        transparent: true,
        opacity: 0.6,
        depthWrite: false,
        sizeAttenuation: true
      })
    );
    this.stars = new THREE.Points(geo, this.starMat);
    this.scene.add(this.stars);
  }

  _nodeColor(id) {
    return this.neon ? NEON_NODE_COLORS[id] ?? 0x00f0ff : new THREE.Color(this.graph.colors[id]).getHex();
  }

  _buildNodes() {
    const coreGeo = this._track(new THREE.IcosahedronGeometry(0.46, 1));
    const shellGeo = this._track(new THREE.IcosahedronGeometry(0.74, 1));
    const hitGeo = this._track(new THREE.SphereGeometry(0.85, 12, 12));
    const ids = Object.keys(this.graph.positions);

    ids.forEach((id, index) => {
      const data = this.nodeData.find((n) => n.id === id);
      const group = new THREE.Group();
      const base = new THREE.Vector3(...this.graph.positions[id]);
      group.position.copy(base);

      const coreMat = this._track(
        new THREE.MeshStandardMaterial({
          color: 0x0b1220,
          emissive: 0x06b6d4,
          emissiveIntensity: 0.7,
          roughness: 0.4,
          metalness: 0.3,
          flatShading: true
        })
      );
      const core = new THREE.Mesh(coreGeo, coreMat);
      group.add(core);

      const wireMat = this._track(new THREE.MeshBasicMaterial({ color: 0x06b6d4, wireframe: true, transparent: true, opacity: 0.3 }));
      const wire = new THREE.Mesh(shellGeo, wireMat);
      group.add(wire);

      const haloMat = this._track(
        new THREE.SpriteMaterial({
          map: this.glow,
          color: 0x06b6d4,
          transparent: true,
          opacity: 0.55,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        })
      );
      const halo = new THREE.Sprite(haloMat);
      halo.scale.setScalar(2.4);
      group.add(halo);

      const labelCanvas = document.createElement('canvas');
      labelCanvas.width = 512;
      labelCanvas.height = 128;
      const labelTex = this._track(new THREE.CanvasTexture(labelCanvas));
      labelTex.colorSpace = THREE.SRGBColorSpace;
      const labelMat = this._track(new THREE.SpriteMaterial({ map: labelTex, transparent: true, depthTest: false, depthWrite: false }));
      const label = new THREE.Sprite(labelMat);
      label.scale.set(3.1, 0.78, 1);
      label.position.set(0, 1.05, 0);
      label.renderOrder = 10;
      group.add(label);

      const hitMat = this._track(new THREE.MeshBasicMaterial({ visible: false }));
      const hit = new THREE.Mesh(hitGeo, hitMat);
      hit.userData.nodeId = id;
      group.add(hit);
      this.hitMeshes.push(hit);

      this.scene.add(group);
      this.nodes.set(id, {
        id,
        index,
        name: data ? data.name : id,
        group,
        base,
        core,
        coreMat,
        wire,
        wireMat,
        halo,
        haloMat,
        label,
        labelMat,
        labelCanvas,
        labelTex,
        scale: 1
      });
      this.adjacency.set(id, new Set());
    });

    this._drawLabels();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!this.disposed) this._drawLabels();
      });
    }
  }

  _drawLabels() {
    for (const n of this.nodes.values()) {
      drawLabel(n.labelCanvas, n.name, this._nodeColor(n.id));
      n.labelTex.needsUpdate = true;
    }
  }

  /* Atualiza nomes ao trocar de idioma */
  updateLabels(nodes) {
    this.nodeData = nodes;
    for (const n of this.nodes.values()) {
      const d = nodes.find((x) => x.id === n.id);
      if (d) n.name = d.name;
    }
    this._drawLabels();
    if (!this.running) this.render();
  }

  _buildLinks() {
    const K = 7;
    for (const [a, b] of this.graph.links) {
      const na = this.nodes.get(a);
      const nb = this.nodes.get(b);
      if (!na || !nb) continue;
      this.adjacency.get(a).add(b);
      this.adjacency.get(b).add(a);

      const mid = na.base.clone().add(nb.base).multiplyScalar(0.5);
      const dist = na.base.distanceTo(nb.base);
      const normal = na.base.clone().cross(nb.base);
      if (normal.lengthSq() < 1e-4) normal.set(0, 1, 0);
      normal.normalize();
      const ctrl = mid.add(normal.multiplyScalar(dist * 0.18));
      const curve = new THREE.QuadraticBezierCurve3(na.base.clone(), ctrl, nb.base.clone());

      const lineGeo = this._track(new THREE.BufferGeometry().setFromPoints(curve.getPoints(48)));
      const lineMat = this._track(new THREE.LineBasicMaterial({ transparent: true, opacity: 0.34, depthWrite: false }));
      const line = new THREE.Line(lineGeo, lineMat);
      this.scene.add(line);

      const tubeGeo = this._track(new THREE.TubeGeometry(curve, 48, 0.022, 6, false));
      const tubeMat = this._track(
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      const tube = new THREE.Mesh(tubeGeo, tubeMat);
      this.scene.add(tube);

      const pArr = new Float32Array(K * 3);
      const pGeo = this._track(new THREE.BufferGeometry());
      pGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3).setUsage(THREE.DynamicDrawUsage));
      const pMat = this._track(
        new THREE.PointsMaterial({
          size: 0.17,
          map: this.glow,
          transparent: true,
          opacity: 0.95,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          sizeAttenuation: true
        })
      );
      const pts = new THREE.Points(pGeo, pMat);
      pts.frustumCulled = false;
      this.scene.add(pts);

      const progress = new Float32Array(K);
      for (let i = 0; i < K; i++) progress[i] = i / K + Math.random() * 0.05;

      this.links.push({
        a,
        b,
        curve,
        line,
        lineMat,
        tube,
        tubeMat,
        pts,
        pMat,
        pArr,
        pGeo,
        progress,
        speed: 0.13 + Math.random() * 0.07,
        baseColor: new THREE.Color(),
        hiColor: new THREE.Color(),
        hl: 0,
        vis: 1
      });
    }
  }

  _bindEvents() {
    const el = this.renderer.domElement;
    this._on(el, 'pointermove', (e) => {
      this.pointerInside = true;
      this.pointerClient.x = e.clientX;
      this.pointerClient.y = e.clientY;
    });
    this._on(el, 'pointerleave', () => {
      this.pointerInside = false;
      this.hoverId = null;
      this.controls.enableZoom = false;
      this.container.style.cursor = '';
    });
    this._on(el, 'pointerdown', (e) => {
      this.down = { x: e.clientX, y: e.clientY, t: performance.now() };
      this.controls.enableZoom = true;
    });
    this._on(el, 'pointerup', (e) => {
      const d = this.down;
      this.down = null;
      if (!d) return;
      const moved = Math.hypot(e.clientX - d.x, e.clientY - d.y);
      if (moved > 6 || performance.now() - d.t > 600) return;
      const id = this._pick(e.clientX, e.clientY);
      if (id) this.focusNode(id);
      else if (this.selectedId) this.resetFocus();
    });
  }

  _pick(clientX, clientY) {
    const r = this.renderer.domElement.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    this.ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    this.raycaster.setFromCamera(this.ndc, this.camera);
    const hits = this.raycaster.intersectObjects(this.hitMeshes, false);
    return hits.length ? hits[0].object.userData.nodeId : null;
  }

  isConnected(a, b) {
    const set = this.adjacency.get(a);
    return !!set && set.has(b);
  }

  /* Foca a câmera suavemente em um nó e destaca suas conexões */
  focusNode(id, emit = true) {
    const n = this.nodes.get(id);
    if (!n) return;
    this.selectedId = id;
    const dir = this._tmpV.copy(this.camera.position).sub(this.controls.target);
    if (dir.lengthSq() < 1e-4) dir.set(0, 0.2, 1);
    dir.normalize().lerp(n.base.clone().normalize(), 0.55).normalize();
    this.focus.target.copy(n.base);
    this.focus.camPos.copy(n.base).addScaledVector(dir, 7.6);
    this.focus.active = true;
    this.controls.autoRotate = false;
    if (this._resumeTimer) clearTimeout(this._resumeTimer);
    if (emit) this.onNodeSelect(id);
  }

  resetFocus() {
    this.selectedId = null;
    this.focus.target.set(0, 0, 0);
    this.focus.camPos.copy(this.homePos);
    this.focus.active = true;
    if (this._resumeTimer) clearTimeout(this._resumeTimer);
    this._resumeTimer = this._timeout(() => {
      if (!this.selectedId && !this.reduced) this.controls.autoRotate = true;
    }, 3000);
  }

  applyTheme() {
    const p = this.neon ? PALETTE.neon : PALETTE.normal;
    this.renderer.setClearColor(0x000000, this.neon ? 1 : 0);
    this.starMat.opacity = this.neon ? 0.9 : 0.6;
    for (const n of this.nodes.values()) {
      const hex = this._nodeColor(n.id);
      n.coreMat.emissive.setHex(hex);
      n.coreMat.emissiveIntensity = this.neon ? 1.5 : 0.7;
      n.coreMat.wireframe = this.neon;
      n.wireMat.color.setHex(hex);
      n.wireMat.opacity = this.neon ? 0.9 : 0.3;
      n.haloMat.color.setHex(hex);
    }
    for (const l of this.links) {
      const ca = new THREE.Color(this._nodeColor(l.a));
      const cb = new THREE.Color(this._nodeColor(l.b));
      l.baseColor.copy(ca).lerp(cb, 0.5);
      l.hiColor.copy(l.baseColor).lerp(new THREE.Color(0xffffff), this.neon ? 0.35 : 0.5);
      l.pMat.color.copy(l.baseColor);
      l.baseOpacity = p.link;
    }
    this._drawLabels();
  }

  update(dt, t) {
    const motion = this.reduced ? 0.25 : 1;
    const damp = THREE.MathUtils.damp;

    // foco suave da câmera
    if (this.focus.active) {
      const k = 1 - Math.exp(-dt * 3.2);
      this.controls.target.lerp(this.focus.target, k);
      this.camera.position.lerp(this.focus.camPos, k);
      if (this.controls.target.distanceTo(this.focus.target) < 0.01 && this.camera.position.distanceTo(this.focus.camPos) < 0.03) {
        this.focus.active = false;
      }
    }
    this.controls.update();

    // hover via Raycaster
    let hover = null;
    if (this.pointerInside && !this.dragging) hover = this._pick(this.pointerClient.x, this.pointerClient.y);
    this.hoverId = hover;
    this.container.style.cursor = hover ? 'pointer' : '';

    const sel = this.selectedId;
    for (const n of this.nodes.values()) {
      const isSel = n.id === sel;
      const isHover = n.id === hover;
      const neighbor = !!sel && this.isConnected(sel, n.id);
      let target = 1;
      if (isSel) target = 1.35;
      else if (isHover) target = 1.22;
      else if (neighbor) target = 1.1;
      else if (sel) target = 0.85;
      n.scale = damp(n.scale, target, 8, dt);
      n.core.scale.setScalar(n.scale);
      n.wire.rotation.y += dt * 0.5 * motion;
      n.wire.rotation.x += dt * 0.2 * motion;
      n.wire.scale.setScalar(n.scale * (1 + 0.04 * Math.sin(t * 2 + n.index)));
      n.group.position.y = n.base.y + Math.sin(t * 0.8 + n.index * 1.7) * 0.08 * motion;

      const haloTarget = isSel ? 0.95 : isHover ? 0.8 : sel && !neighbor ? 0.25 : 0.55;
      n.haloMat.opacity = damp(n.haloMat.opacity, haloTarget, 6, dt);
      n.halo.scale.setScalar((2.3 + 0.2 * Math.sin(t * 1.6 + n.index)) * n.scale);
      n.labelMat.opacity = damp(n.labelMat.opacity, sel && !isSel && !neighbor ? 0.35 : 1, 6, dt);
    }

    // conexões + partículas de fluxo de dados
    for (const l of this.links) {
      const connectedToSel = !!sel && (l.a === sel || l.b === sel);
      const connectedToHover = !!hover && (l.a === hover || l.b === hover);
      const hlTarget = connectedToSel ? 1 : connectedToHover ? 0.55 : 0;
      const visTarget = sel && !connectedToSel ? 0.3 : 1;
      l.hl = damp(l.hl, hlTarget, 6, dt);
      l.vis = damp(l.vis, visTarget, 6, dt);

      this._tmpC.copy(l.baseColor).lerp(l.hiColor, l.hl);
      l.lineMat.color.copy(this._tmpC);
      l.lineMat.opacity = Math.min(1, l.baseOpacity * l.vis + l.hl * 0.5);
      l.tubeMat.color.copy(this._tmpC);
      l.tubeMat.opacity = l.hl * (this.neon ? 1 : 0.85);
      l.pMat.color.copy(this._tmpC);
      l.pMat.size = 0.17 + l.hl * 0.16;
      l.pMat.opacity = Math.min(1, 0.95 * (0.35 + 0.65 * l.vis));

      const speed = l.speed * (1 + l.hl * 1.4) * motion;
      for (let i = 0; i < l.progress.length; i++) {
        l.progress[i] = (l.progress[i] + dt * speed) % 1;
        l.curve.getPoint(l.progress[i], this._tmpV);
        l.pArr[i * 3] = this._tmpV.x;
        l.pArr[i * 3 + 1] = this._tmpV.y;
        l.pArr[i * 3 + 2] = this._tmpV.z;
      }
      l.pGeo.attributes.position.needsUpdate = true;
    }

    this.stars.rotation.y += dt * 0.012 * motion;
  }
}

/* ========================================================================
   Scene3DManager — API pública consumida por app.js
   ======================================================================== */
export class Scene3DManager {
  constructor({ heroContainer, stackContainer, graph, nodes, onNodeSelect } = {}) {
    this.neon = false;
    this.hero = null;
    this.stack = null;

    if (heroContainer) {
      try {
        this.hero = new HeroScene(heroContainer);
      } catch (err) {
        console.warn('[scene3d] Hero indisponível:', err);
        heroContainer.replaceChildren();
        this.hero = null;
      }
    }
    if (stackContainer) {
      try {
        this.stack = new ConstellationScene(stackContainer, graph, nodes, { onNodeSelect });
        this.stack.renderer.domElement.setAttribute('role', 'img');
        this.stack.renderer.domElement.setAttribute('aria-label', 'Mapa 3D interativo da stack / Interactive 3D stack map');
      } catch (err) {
        console.warn('[scene3d] Constelação indisponível:', err);
        stackContainer.replaceChildren();
        this.stack = null;
      }
    }
    this.available = !!(this.hero || this.stack);
    if (!this.available) document.documentElement.classList.add('no-webgl');
  }

  /** Acelera a rotação e dispara o pulso energético do Hero (hover nos CTAs). */
  setHeroEnergy(active) {
    if (this.hero) this.hero.setEnergy(active);
  }

  focusNode(id) {
    if (this.stack) this.stack.focusNode(id, false);
  }

  resetCamera() {
    if (this.stack) this.stack.resetFocus();
  }

  setNodeLabels(nodes) {
    if (this.stack) this.stack.updateLabels(nodes);
  }

  /** Alterna entre o visual padrão e o modo Wireframe / High-Contrast Neon. Retorna o novo estado. */
  toggleWireframeNeonMode() {
    this.neon = !this.neon;
    if (this.hero) this.hero.setNeon(this.neon);
    if (this.stack) this.stack.setNeon(this.neon);
    return this.neon;
  }

  isNeon() {
    return this.neon;
  }

  getStats() {
    return {
      hero: this.hero ? { fps: this.hero.fps, running: this.hero.running, pixelRatio: this.hero.pixelRatio } : null,
      stack: this.stack ? { fps: this.stack.fps, running: this.stack.running, pixelRatio: this.stack.pixelRatio } : null
    };
  }

  /** Libera geometrias, materiais, texturas, listeners, observers e contextos WebGL. */
  dispose() {
    if (this.hero) this.hero.dispose();
    if (this.stack) this.stack.dispose();
    this.hero = null;
    this.stack = null;
  }
}

export default Scene3DManager;
