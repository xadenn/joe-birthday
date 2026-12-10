import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { fireConfetti, haptic } from '../utils/celebrate';

function playWishChime() {
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = new AudioCtx();
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const start = ctx.currentTime + i * 0.11;
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(0.12, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.7);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.75);
  });
}

export function BirthdayCake() {
  const [blown, setBlown] = useState(false);
  const [micActive, setMicActive] = useState(false);
  const mountRef = useRef<HTMLDivElement>(null);
  const blownRef = useRef(false);
  const streamRef = useRef<MediaStream | null>(null);
  const rafMicRef = useRef(0);

  blownRef.current = blown;

  const stopMic = () => {
    if (rafMicRef.current) cancelAnimationFrame(rafMicRef.current);
    rafMicRef.current = 0;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setMicActive(false);
  };

  useEffect(() => () => stopMic(), []);

  const blowOut = () => {
    if (blownRef.current) return;
    setBlown(true);
    stopMic();
    playWishChime();
    haptic('celebrate');
    fireConfetti('wish');
  };

  const listenForBlow = async () => {
    if (micActive || blown) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setMicActive(true);
      const ctx = new AudioContext();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      const check = () => {
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        if (avg > 42) {
          ctx.close().catch(() => {});
          blowOut();
          return;
        }
        rafMicRef.current = requestAnimationFrame(check);
      };
      rafMicRef.current = requestAnimationFrame(check);
    } catch {
      blowOut();
    }
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 380;
    const height = container.clientHeight || 360;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 2.35, 5.2);
    camera.lookAt(0, 0.55, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    // Lighting
    const ambient = new THREE.AmbientLight('#ffe8dc', 0.55);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#fff5ea', 1.35);
    keyLight.position.set(3.5, 5.5, 4);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#b53b4a', 0.85);
    rimLight.position.set(-4, 2.5, -3);
    scene.add(rimLight);

    const candleLight = new THREE.PointLight('#ffaa44', 3.2, 8, 1.8);
    candleLight.position.set(0, 2.05, 0);
    candleLight.castShadow = true;
    scene.add(candleLight);

    // Cake Group
    const cakeGroup = new THREE.Group();
    scene.add(cakeGroup);

    const standMat = new THREE.MeshStandardMaterial({
      color: '#e8e2d9',
      roughness: 0.22,
      metalness: 0.3,
    });
    const creamMat = new THREE.MeshStandardMaterial({
      color: '#f8f0e4',
      roughness: 0.72,
      metalness: 0.02,
    });
    const pipingMat = new THREE.MeshStandardMaterial({
      color: '#6e191e',
      roughness: 0.45,
      metalness: 0.05,
    });
    const cherryMat = new THREE.MeshStandardMaterial({
      color: '#8f0f1a',
      roughness: 0.16,
      metalness: 0.08,
    });

    // Pedestal stand
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.5, 0.12, 48), standMat);
    plate.position.y = -0.35;
    plate.receiveShadow = true;
    cakeGroup.add(plate);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 0.65, 32), standMat);
    stem.position.y = -0.72;
    cakeGroup.add(stem);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.88, 0.12, 40), standMat);
    base.position.y = -1.06;
    cakeGroup.add(base);

    // Main Cake Body
    const cakeBody = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.24, 1.15, 56), creamMat);
    cakeBody.position.y = 0.28;
    cakeBody.castShadow = true;
    cakeBody.receiveShadow = true;
    cakeGroup.add(cakeBody);

    // Burgundy Lambeth-style piped pearl borders (top & bottom)
    const pearlGeo = new THREE.SphereGeometry(0.085, 16, 16);
    const pearlCount = 26;
    for (let i = 0; i < pearlCount; i++) {
      const a = (i / pearlCount) * Math.PI * 2;
      const topPearl = new THREE.Mesh(pearlGeo, pipingMat);
      topPearl.position.set(Math.cos(a) * 1.18, 0.87, Math.sin(a) * 1.18);
      topPearl.scale.set(1.15, 0.85, 1.15);
      cakeGroup.add(topPearl);

      const botPearl = new THREE.Mesh(pearlGeo, pipingMat);
      botPearl.position.set(Math.cos(a) * 1.26, -0.24, Math.sin(a) * 1.26);
      botPearl.scale.set(1.2, 0.9, 1.2);
      cakeGroup.add(botPearl);
    }

    // Cherries around top
    const cherryGeo = new THREE.SphereGeometry(0.11, 20, 20);
    const stemGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.18, 8);
    const stemMat = new THREE.MeshStandardMaterial({ color: '#3b2416', roughness: 0.8 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const cherry = new THREE.Mesh(cherryGeo, cherryMat);
      cherry.position.set(Math.cos(a) * 0.78, 0.94, Math.sin(a) * 0.78);
      cherry.castShadow = true;
      cakeGroup.add(cherry);

      const cStem = new THREE.Mesh(stemGeo, stemMat);
      cStem.position.set(Math.cos(a) * 0.78, 1.07, Math.sin(a) * 0.78);
      cStem.rotation.z = 0.2;
      cakeGroup.add(cStem);
    }

    // Striped Birthday Candle
    const candleGroup = new THREE.Group();
    candleGroup.position.set(0, 0.86, 0);
    cakeGroup.add(candleGroup);

    const candleStick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.065, 0.78, 24),
      new THREE.MeshStandardMaterial({ color: '#fbf4ea', roughness: 0.4 }),
    );
    candleStick.position.y = 0.39;
    candleStick.castShadow = true;
    candleGroup.add(candleStick);

    // Burgundy rings on candle
    const ringMat = new THREE.MeshStandardMaterial({ color: '#8f1d24', roughness: 0.4 });
    [0.18, 0.36, 0.54, 0.7].forEach((ry) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.012, 8, 24), ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = ry;
      candleGroup.add(ring);
    });

    const wick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.08, 8),
      new THREE.MeshStandardMaterial({ color: '#1b1410' }),
    );
    wick.position.y = 0.81;
    candleGroup.add(wick);

    // 3D Flame
    const flameGroup = new THREE.Group();
    flameGroup.position.set(0, 0.94, 0);
    candleGroup.add(flameGroup);

    const outerFlameMat = new THREE.MeshBasicMaterial({
      color: '#ff7b1c',
      transparent: true,
      opacity: 0.88,
    });
    const outerFlame = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 16), outerFlameMat);
    outerFlame.scale.set(0.75, 1.65, 0.75);
    flameGroup.add(outerFlame);

    const innerFlameMat = new THREE.MeshBasicMaterial({ color: '#fff7c2' });
    const innerFlame = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 12), innerFlameMat);
    innerFlame.position.y = -0.02;
    innerFlame.scale.set(0.7, 1.4, 0.7);
    flameGroup.add(innerFlame);

    // Smoke puffs when blown out
    const smokeGroup = new THREE.Group();
    smokeGroup.position.set(0, 0.88, 0);
    candleGroup.add(smokeGroup);
    const smokeGeo = new THREE.SphereGeometry(0.055, 10, 10);
    const smokePuffs = Array.from({ length: 5 }, (_, i) => {
      const mat = new THREE.MeshBasicMaterial({
        color: '#d8d2cc',
        transparent: true,
        opacity: 0,
      });
      const mesh = new THREE.Mesh(smokeGeo, mat);
      mesh.userData = { offset: i * 0.2 };
      smokeGroup.add(mesh);
      return mesh;
    });

    // Drag to spin
    let dragging = false;
    let lastX = 0;
    let rotVel = 0;
    let smokeClock = 0;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      rotVel = 0;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      cakeGroup.rotation.y += dx * 0.01;
      rotVel = dx * 0.008;
    };
    const onUp = () => {
      dragging = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const onResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    let prev = performance.now();
    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;

      if (!dragging) {
        cakeGroup.rotation.y += dt * 0.35 + rotVel;
        rotVel *= 0.94;
      }

      if (!blownRef.current) {
        smokeClock = 0;
        flameGroup.visible = true;
        const flicker = Math.sin(now * 0.018) * 0.08 + Math.sin(now * 0.031) * 0.05;
        flameGroup.scale.set(1 + flicker * 0.4, 1 + flicker, 1 + flicker * 0.4);
        flameGroup.rotation.z = Math.sin(now * 0.012) * 0.08;
        candleLight.intensity = 3.1 + flicker * 2.5;
        smokePuffs.forEach((p) => {
          (p.material as THREE.MeshBasicMaterial).opacity = 0;
        });
      } else {
        flameGroup.visible = false;
        candleLight.intensity = Math.max(0, candleLight.intensity - dt * 10);
        smokeClock += dt;
        smokePuffs.forEach((p) => {
          const t = (smokeClock - p.userData.offset) * 0.7;
          const mat = p.material as THREE.MeshBasicMaterial;
          if (t > 0 && t < 1.8) {
            p.position.y = t * 0.85;
            p.position.x = Math.sin(t * 4 + p.userData.offset * 5) * 0.08;
            p.scale.setScalar(0.7 + t * 0.9);
            mat.opacity = Math.sin((t / 1.8) * Math.PI) * 0.38;
          } else {
            mat.opacity = 0;
          }
        });
      }

      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, []);

  return (
    <section id="wish" className="bg-[#050505] px-6 py-24 text-center text-[#f5efe6]">
      <div className="mx-auto flex max-w-xl flex-col items-center">
        <h2 className="font-serif-display text-4xl font-bold text-[#f9f3ea] sm:text-5xl">
          Blow Out the Candle
        </h2>

        {/* 3D Interactive Birthday Cake */}
        <div
          ref={mountRef}
          onClick={() => !blown && blowOut()}
          className="relative mt-6 h-[300px] w-full max-w-[380px] cursor-grab touch-pan-y active:cursor-grabbing sm:h-[360px] md:h-[380px]"
          title={blown ? 'Drag to rotate cake' : 'Drag to rotate or tap to blow out candle'}
        />

        {/* Wish Controls */}
        <div className="mt-4 flex flex-col items-center gap-4">
          {!blown ? (
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={blowOut}
                className="font-hand rounded-full bg-[#f7f4ee] px-7 py-2.5 text-lg text-[#240409] shadow-lg transition hover:scale-105 hover:bg-[#f6d9d5]"
              >
                Blow the Candle
              </button>
              <button
                type="button"
                onClick={listenForBlow}
                className="font-hand rounded-full border border-white/25 px-6 py-2.5 text-lg text-[#f5efe6] transition hover:bg-white/10"
              >
                {micActive ? 'Listening... blow now!' : 'Use Mic to Blow'}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="font-hand text-2xl text-[#ffd89b]">
                Make a wish, Sarah! Wishing you the happiest 20th year ahead
              </p>
              <button
                type="button"
                onClick={() => setBlown(false)}
                className="font-hand rounded-full border border-white/25 px-6 py-2 text-base text-[#f5efe6]/85 transition hover:bg-white/10"
              >
                Relight Candle
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
