import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import * as THREE from 'three';
import { ArrowRight, Download, Move, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  buildFallbackMonogramTextures,
  buildPortraitSignetRig,
  buildStudioEnv,
  FINISHES,
  loadAvatarReliefTextures,
  type AvatarReliefTextures,
  type FinishId,
  type PortraitSignetRig,
} from './metal-signet-scene';

const EASE = [0.22, 1, 0.36, 1] as const;

export interface MetalSignetAction {
  label: string;
  to?: string;
  href?: string;
  variant?: 'primary' | 'secondary' | 'outline';
  icon?: 'arrow' | 'sparkles' | 'download';
}

export interface MetalSignetCtaProps {
  eyebrow?: string;
  availabilityText?: string;
  showAvailability?: boolean;
  titlePrefix?: string;
  titleAccent: string;
  description: string;
  avatarUrl?: string | null;
  avatarAlt?: string;
  initials?: string;
  actions?: MetalSignetAction[];
  stats?: Array<{ label: string; value: string }>;
  clients?: string[];
  heroBackgroundUrl?: string | null;
  className?: string;
}

function SignetStage({
  finishId,
  avatarUrl,
  avatarAlt,
  initials,
}: Readonly<{
  finishId: FinishId;
  avatarUrl?: string | null;
  avatarAlt: string;
  initials: string;
}>) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<PortraitSignetRig | null>(null);
  const texturesRef = useRef<AvatarReliefTextures | null>(null);
  const finishRef = useRef<FinishId>(finishId);
  const [fallback, setFallback] = useState(false);
  const [interacted, setInteracted] = useState(false);

  // Sync finish transitions dynamically
  useEffect(() => {
    finishRef.current = finishId;
    const rig = rigRef.current;
    if (!rig) return;
    const spec = FINISHES.find((f) => f.id === finishId) ?? FINISHES[0];
    rig.rimMaterial.color.setHex(spec.color);
    rig.rimMaterial.metalness = spec.metalness;
    rig.rimMaterial.roughness = spec.roughness;
    rig.rimMaterial.envMapIntensity = spec.envIntensity;

    rig.faceMaterial.color.setHex(spec.faceTint);
    rig.faceMaterial.metalness = spec.faceMetalness;
    rig.faceMaterial.roughness = spec.faceRoughness;
    rig.faceMaterial.envMapIntensity = spec.envIntensity * 0.9;
    rig.rimMaterial.needsUpdate = true;
    rig.faceMaterial.needsUpdate = true;
  }, [finishId]);

  // Load real profile avatar into the 3D relief textures whenever avatarUrl changes
  useEffect(() => {
    if (!avatarUrl) return;
    let cancelled = false;

    void loadAvatarReliefTextures(avatarUrl)
      .then((loaded) => {
        if (cancelled) {
          loaded.colorMap.dispose();
          loaded.reliefMap.dispose();
          return;
        }
        const rig = rigRef.current;
        if (!rig) {
          loaded.colorMap.dispose();
          loaded.reliefMap.dispose();
          return;
        }
        const prev = texturesRef.current;
        texturesRef.current = loaded;
        rig.faceMaterial.map = loaded.colorMap;
        rig.faceMaterial.bumpMap = loaded.reliefMap;
        rig.faceMaterial.displacementMap = loaded.reliefMap;
        rig.faceMaterial.needsUpdate = true;
        if (prev) {
          prev.colorMap.dispose();
          prev.reliefMap.dispose();
        }
      })
      .catch(() => {
        // Keep graceful fallback monogram relief if avatar fails CORS/load
      });

    return () => {
      cancelled = true;
    };
  }, [avatarUrl]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallback(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envTex = buildStudioEnv(renderer);
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0, 5.15);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(4, 5, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x34d399, 0.85);
    rimLight.position.set(-5, -2, -4);
    scene.add(rimLight);

    const spec = FINISHES.find((f) => f.id === finishRef.current) ?? FINISHES[0];
    const fallbackTex = buildFallbackMonogramTextures(initials);
    texturesRef.current = fallbackTex;

    const rig = buildPortraitSignetRig(spec, fallbackTex);
    rigRef.current = rig;
    scene.add(rig.group);

    // If avatarUrl is already available on mount, load it immediately
    let mountCancelled = false;
    if (avatarUrl) {
      void loadAvatarReliefTextures(avatarUrl)
        .then((loaded) => {
          if (mountCancelled) {
            loaded.colorMap.dispose();
            loaded.reliefMap.dispose();
            return;
          }
          const prev = texturesRef.current;
          texturesRef.current = loaded;
          rig.faceMaterial.map = loaded.colorMap;
          rig.faceMaterial.bumpMap = loaded.reliefMap;
          rig.faceMaterial.displacementMap = loaded.reliefMap;
          rig.faceMaterial.needsUpdate = true;
          if (prev) {
            prev.colorMap.dispose();
            prev.reliefMap.dispose();
          }
        })
        .catch(() => {
          // Keep fallback monogram
        });
    }

    const resize = () => {
      const { width, height } = host.getBoundingClientRect();
      if (width === 0 || height === 0) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    let rotX = 0.08;
    let rotY = -0.22;
    let velX = 0;
    let velY = 0;
    let hoverX = 0;
    let hoverY = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let pointerDown = false;
    let activePointerId: number | null = null;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      pointerDown = true;
      activePointerId = e.pointerId;
      lastX = e.clientX;
      lastY = e.clientY;
      host.setPointerCapture(e.pointerId);
      setInteracted(true);
    };

    const onMove = (e: PointerEvent) => {
      if (dragging && e.pointerId === activePointerId) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        velY = dx * 0.011;
        velX = dy * 0.011;
        rotY += velY;
        rotX += velX;
      } else {
        const rect = host.getBoundingClientRect();
        hoverY = ((e.clientX - rect.left) / rect.width - 0.5) * 0.42;
        hoverX = ((e.clientY - rect.top) / rect.height - 0.5) * 0.28;
      }
    };

    const onUp = (e: PointerEvent) => {
      if (e.pointerId === activePointerId) {
        dragging = false;
        pointerDown = false;
        activePointerId = null;
        if (host.hasPointerCapture(e.pointerId)) {
          host.releasePointerCapture(e.pointerId);
        }
      }
    };

    const onLeave = () => {
      if (!dragging) {
        hoverX = 0;
        hoverY = 0;
      }
    };

    host.addEventListener('pointerdown', onDown);
    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerup', onUp);
    host.addEventListener('pointercancel', onUp);
    host.addEventListener('pointerleave', onLeave);

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let raf = 0;
    const clock = new THREE.Clock();

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const t = clock.getElapsedTime();

      if (!dragging) {
        rotY += velY;
        rotX += velX;
        velX *= 0.93;
        velY *= 0.93;
        if (!reduced) {
          // Gentle oscillatory showcase so the 3D portrait stays legible while turning in 3D space
          rotY += 0.0038;
        }
        rotX += (0.06 - rotX) * 0.016;
      }

      const targetX = rotX + (pointerDown ? 0 : hoverX);
      const targetY = rotY + (pointerDown ? 0 : hoverY);

      rig.group.rotation.x += (targetX - rig.group.rotation.x) * 0.14;
      rig.group.rotation.y += (targetY - rig.group.rotation.y) * 0.14;
      rig.group.position.y = reduced ? 0 : Math.sin(t * 1.15) * 0.07;

      if (!reduced) {
        rig.orbitalRing.rotation.z = t * 0.22;
      }

      renderer.render(scene, camera);
    };
    tick();

    return () => {
      mountCancelled = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      host.removeEventListener('pointerdown', onDown);
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerup', onUp);
      host.removeEventListener('pointercancel', onUp);
      host.removeEventListener('pointerleave', onLeave);
      rig.dispose();
      if (texturesRef.current) {
        texturesRef.current.colorMap.dispose();
        texturesRef.current.reliefMap.dispose();
        texturesRef.current = null;
      }
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
      rigRef.current = null;
    };
  }, [initials, avatarUrl]);

  const fallbackContent = avatarUrl ? (
    <img src={avatarUrl} alt={avatarAlt} className="h-full w-full object-cover" />
  ) : (
    <div className="grid h-full w-full place-items-center font-display text-4xl font-bold text-emerald-400 sm:text-5xl">
      {initials}
    </div>
  );

  return (
    <div className="relative h-[270px] w-full sm:h-[360px] md:h-[400px] lg:h-[460px]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: 'var(--hero-halo)',
        }}
      />

      {fallback ? (
        <div className="grid h-full w-full place-items-center">
          <div className="relative size-44 overflow-hidden rounded-full border-4 border-emerald-400/40 bg-zinc-900 shadow-[0_0_60px_rgba(34,197,94,0.28)] sm:size-56">
            {fallbackContent}
          </div>
        </div>
      ) : (
        <div
          ref={hostRef}
          role="group"
          aria-label={`${avatarAlt} — médaillon portrait 3D métallique interactif`}
          className="relative h-full w-full cursor-grab touch-none active:cursor-grabbing"
        />
      )}

      {!fallback && !interacted && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7, ease: EASE }}
          className="pointer-events-none absolute bottom-2 left-1/2 flex max-w-[92%] -translate-x-1/2 items-center gap-1.5 truncate rounded-full border border-white/12 bg-zinc-950/75 px-3 py-1 font-mono text-[10px] tracking-[0.12em] text-[#d4d4d8] uppercase backdrop-blur-md sm:bottom-3"
        >
          <Move className="size-3 shrink-0 text-emerald-400" />
          <span className="truncate">Glisser pour pivoter en 3D</span>
        </motion.div>
      )}
    </div>
  );
}

function getActionClasses(variant?: MetalSignetAction['variant']): string {
  if (variant === 'primary') {
    return 'group inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 text-sm font-semibold text-zinc-950 transition-all hover:bg-emerald-400 hover:shadow-[0_0_32px_rgba(34,197,94,0.38)] sm:h-12 sm:px-6';
  }
  if (variant === 'outline') {
    return 'inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 text-sm font-semibold text-emerald-300 transition-all hover:bg-emerald-500/20 sm:h-12 sm:px-5';
  }
  return 'inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 text-sm font-semibold text-white backdrop-blur-md transition-all hover:border-emerald-400/50 hover:bg-white/10 sm:h-12 sm:px-6';
}

function renderActionIcon(icon?: MetalSignetAction['icon']) {
  if (icon === 'sparkles') return <Sparkles className="size-4 text-emerald-400" />;
  if (icon === 'download') return <Download className="size-4" />;
  if (icon === 'arrow') {
    return (
      <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
    );
  }
  return null;
}

export function MetalSignetCta({
  eyebrow,
  availabilityText,
  showAvailability = true,
  titlePrefix = 'Bonjour, je suis',
  titleAccent,
  description,
  avatarUrl,
  avatarAlt = 'Portrait 3D',
  initials = 'RL',
  actions = [],
  stats = [],
  clients = [],
  heroBackgroundUrl,
  className = '',
}: Readonly<MetalSignetCtaProps>) {
  const [finishId] = useState<FinishId>('chrome');

  return (
    <section
      className={`relative flex min-h-[92vh] flex-col justify-end overflow-hidden pt-24 pb-12 sm:pt-28 sm:pb-16 md:pt-32 md:pb-24 ${className}`}
    >
      {/* Subtle architectural dark atmosphere */}
      <div className="pointer-events-none absolute inset-0">
        {heroBackgroundUrl && (
          <img
            src={heroBackgroundUrl}
            alt="Ambiance architecturale sombre"
            fetchPriority="high"
            className="h-full w-full object-cover opacity-20 grayscale"
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background: 'var(--hero-overlay)',
          }}
        />
        <div
          className="absolute top-[14%] left-[10%] h-[520px] w-[520px] rounded-full blur-[120px]"
          style={{
            background: 'radial-gradient(circle, rgba(34,197,94,0.16) 0%, transparent 70%)',
          }}
        />
        <div
          className="absolute right-[8%] bottom-[16%] h-[420px] w-[420px] rounded-full blur-[110px]"
          style={{
            background: 'radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 70%)',
          }}
        />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6">
        {/* Main Metal Signet Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="relative overflow-hidden rounded-[24px] border border-white/10 bg-[#0d1012]/90 shadow-[0_32px_90px_-42px_rgba(0,0,0,0.85)] backdrop-blur-xl sm:rounded-[32px]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent"
          />

          <div className="relative grid grid-cols-1 items-center gap-6 px-4 py-7 sm:gap-8 sm:px-10 sm:py-12 lg:grid-cols-12 lg:gap-10 lg:px-14 lg:py-16">
            {/* Left copy column */}
            <div className="order-2 flex flex-col items-start lg:order-1 lg:col-span-7">
              <div className="mb-5 flex flex-wrap items-center gap-2.5 sm:mb-6 sm:gap-3">
                {eyebrow && (
                  <div className="flex items-center gap-2.5">
                    <span className="h-px w-6 bg-emerald-400 sm:w-7" aria-hidden="true" />
                    <span className="font-mono text-[10px] font-semibold tracking-[0.18em] text-emerald-400 uppercase sm:text-[11px] sm:tracking-[0.2em]">
                      {eyebrow}
                    </span>
                  </div>
                )}

                {showAvailability && availabilityText && (
                  <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-300 sm:text-xs">
                    <span className="relative flex size-2 shrink-0">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
                    </span>
                    {availabilityText}
                  </span>
                )}
              </div>

              <h1 className="font-display text-2xl leading-[1.06] font-bold tracking-tight text-white sm:text-3xl md:text-4xl lg:text-[40px] xl:text-[44px]">
                <span className="whitespace-nowrap">{titlePrefix}</span>
                <br />
                <span className="whitespace-nowrap italic text-gradient-emerald">{titleAccent}.</span>
              </h1>

              {description && (
                <p className="mt-5 max-w-xl text-sm leading-relaxed text-zinc-400 sm:mt-6 sm:text-base md:text-lg">
                  {description}
                </p>
              )}

              {/* CTA Buttons */}
              {actions.length > 0 && (
                <div className="mt-7 flex w-full flex-wrap items-center gap-2.5 sm:mt-8 sm:w-auto sm:gap-3">
                  {actions.map((action) => {
                    const baseClasses = getActionClasses(action.variant);

                    if (action.href) {
                      return (
                        <a
                          key={action.label}
                          href={action.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={baseClasses}
                        >
                          {action.icon !== 'arrow' && renderActionIcon(action.icon)}
                          <span>{action.label}</span>
                          {action.icon === 'arrow' && renderActionIcon(action.icon)}
                        </a>
                      );
                    }

                    return (
                      <Link key={action.label} to={action.to ?? '/'} className={baseClasses}>
                        {action.icon !== 'arrow' && renderActionIcon(action.icon)}
                        <span>{action.label}</span>
                        {action.icon === 'arrow' && renderActionIcon(action.icon)}
                      </Link>
                    );
                  })}
                </div>
              )}

              {/* Metallic finish switcher */}
              {/* <div className="mt-7 flex w-full flex-wrap items-center gap-2.5 border-t border-white/8 pt-5 sm:mt-8 sm:gap-3 sm:pt-6">
                <span className="font-mono text-[10px] font-medium tracking-[0.18em] text-zinc-500 uppercase">
                  Finition 3D
                </span>
                <div
                  role="radiogroup"
                  aria-label="Finition du portrait métallique 3D"
                  className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1"
                >
                  {FINISHES.map((f) => {
                    const active = f.id === finishId;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setFinishId(f.id)}
                        className={`relative flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 ${
                          active ? 'text-zinc-950' : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="metal-signet-finish-pill"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-full bg-emerald-500"
                          />
                        )}
                        <span
                          aria-hidden="true"
                          className="relative z-10 size-2.5 rounded-full ring-1 ring-black/25"
                          style={{ background: f.swatch }}
                        />
                        <span className="relative z-10">{f.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div> */}
            </div>

            {/* Right 3D interactive portrait medallion (displayed on top on mobile so it shines immediately) */}
            <div className="relative order-1 lg:order-2 lg:col-span-5">
              <SignetStage
                finishId={finishId}
                avatarUrl={avatarUrl}
                avatarAlt={avatarAlt}
                initials={initials}
              />
            </div>
          </div>
        </motion.div>

        {/* Hero KPI Stats */}
        {stats.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.22 }}
            className="mt-10 grid grid-cols-2 gap-5 border-t border-white/10 pt-8 sm:mt-12 sm:gap-8 sm:pt-10 lg:grid-cols-4"
          >
            {stats.map((stat) => (
              <div key={stat.label}>
                <p className="font-display text-2xl font-bold text-white sm:text-3xl lg:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-1.5 font-mono text-[10px] font-medium tracking-[0.14em] text-zinc-400 uppercase sm:text-[11px] sm:tracking-[0.16em]">
                  {stat.label}
                </p>
              </div>
            ))}
          </motion.div>
        )}
      </div>

      {/* Clients marquee */}
      {clients.length > 0 && (
        <div className="relative mt-14 overflow-hidden border-y border-white/8 bg-white/[0.02] py-5">
          <div className="animate-marquee flex items-center gap-12">
            {[...clients, ...clients, ...clients].map((client, idx) => (
              <div key={`${client}-${idx}`} className="flex items-center gap-12">
                <span className="font-display text-lg font-medium tracking-wide text-zinc-400 transition-colors hover:text-emerald-400">
                  {client}
                </span>
                <span className="size-1.5 rounded-full bg-emerald-500/60" aria-hidden="true" />
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default MetalSignetCta;
