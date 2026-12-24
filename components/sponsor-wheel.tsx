"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, MouseEvent, PointerEvent } from "react";
import { useReducedMotion } from "motion/react";

const SPONSORS = [
  { name: "SimScale", src: "/sponsors/simscale.png", width: 640, height: 184, url: "https://www.simscale.com/" },
  { name: "SOLIDWORKS", src: "/sponsors/solidworks.png", width: 720, height: 190, url: "https://www.solidworks.com/" },
  { name: "Protocase", src: "/sponsors/protocase.png", width: 178, height: 96, url: "https://www.protocase.com/" },
  { name: "Ansys", src: "/sponsors/ansys.png", width: 299, height: 96, url: "https://www.ansys.com/" },
  { name: "Luxonis", src: "/sponsors/luxonis.png", width: 654, height: 168, url: "https://www.luxonis.com/" },
  { name: "Altium Designer", src: "/sponsors/altium.png", width: 182, height: 96, url: "https://www.altium.com/" },
  { name: "RapidHarness", src: "/sponsors/rapidharness.png", width: 496, height: 96, url: "https://rapidharness.com/" },
  { name: "Espressif", src: "/sponsors/espressif.png", width: 684, height: 172, url: "https://www.espressif.com/en/" },
  { name: "Vicor", src: "/sponsors/vicor.png", width: 490, height: 158, url: "https://www.vicorpower.com/" },
  { name: "Vector Technics", src: "/sponsors/vector-technics.png", width: 600, height: 200, url: "https://www.vectortechnics.com/" },
  { name: "XLRS Extended", src: "/sponsors/xlrs-extended.png", width: 486, height: 190, url: "https://d3.xlrs.eu/" },
  { name: "OnlyScrews", src: "/sponsors/onlyscrews.png", width: 746, height: 137, url: "https://onlyscrews.in/" },
  { name: "Batemo", src: "/sponsors/batemo.png", width: 413, height: 96, url: "https://www.batemo.com/" },
  { name: "OpenMV", src: "/sponsors/openmv.png", width: 1076, height: 288, url: "https://openmv.io/" },
];

const AUTO_DEG_PER_SEC = 360 / 62;
const DRAG_DEG_PER_PX = 0.25;
const WHEEL_DEG_PER_PX = 0.12;
const STEP_DEG = 360 / SPONSORS.length;

export function SponsorWheel() {
  const reduceMotion = useReducedMotion();
  const [pausedIndex, setPausedIndex] = useState<number | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const angleRef = useRef(0);
  const stateRef = useRef({ vel: 0, dragging: false, lastX: 0, moved: 0, visible: true });
  // Hover/focus never pause the wheel. First click on a logo freezes the
  // rotation and highlights it; clicking the frozen logo follows its link.
  const paused = pausedIndex !== null && !reduceMotion;
  const pausedRef = useRef(paused);
  const reduceRef = useRef(reduceMotion);

  useEffect(() => {
    pausedRef.current = paused;
    reduceRef.current = reduceMotion;
  });

  useEffect(() => {
    const track = trackRef.current;
    const wrap = wrapRef.current;
    if (!track || !wrap) return;
    const st = stateRef.current;
    let raf = 0;
    let last = performance.now();
    let alive = true;

    const frame = (now: number) => {
      raf = 0;
      if (!alive) return;
      if (!st.visible) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      if (!reduceRef.current && !st.dragging) {
        if (!pausedRef.current) angleRef.current += AUTO_DEG_PER_SEC * dt;
        if (Math.abs(st.vel) > 0.5) {
          angleRef.current += st.vel * dt;
          st.vel *= Math.exp(-dt * 3);
        } else {
          st.vel = 0;
        }
        track.style.transform = `rotateY(${angleRef.current}deg)`;
      }
      raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (raf || !alive || !st.visible) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        st.visible = entry.isIntersecting;
        if (st.visible) wake();
      },
      { rootMargin: "120px" }
    );
    io.observe(wrap);

    // Horizontal scroll rotates; vertical scroll passes through to the page.
    const onWheel = (event: WheelEvent) => {
      if (reduceRef.current) return;
      const unit = event.deltaMode === 1 ? 16 : 1;
      const dx = (event.deltaX + (event.shiftKey ? event.deltaY : 0)) * unit;
      const dy = (event.shiftKey ? 0 : event.deltaY) * unit;
      if (Math.abs(dx) <= Math.abs(dy)) return;
      event.preventDefault();
      st.vel = 0;
      angleRef.current += dx * WHEEL_DEG_PER_PX;
      track.style.transform = `rotateY(${angleRef.current}deg)`;
    };
    wrap.addEventListener("wheel", onWheel, { passive: false });

    wake();
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      wrap.removeEventListener("wheel", onWheel);
    };
  }, []);

  const handleLogoClick = (index: number) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (reduceMotion) return;
    if (pausedIndex !== index) {
      event.preventDefault();
      setPausedIndex(index);
    }
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || (event.pointerType === "mouse" && event.button !== 0)) return;
    const st = stateRef.current;
    st.dragging = true;
    st.lastX = event.clientX;
    st.moved = 0;
    st.vel = 0;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    event.currentTarget.style.cursor = "grabbing";
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const st = stateRef.current;
    if (!st.dragging || reduceMotion) return;
    const dx = event.clientX - st.lastX;
    st.lastX = event.clientX;
    st.moved += Math.abs(dx);
    angleRef.current += dx * DRAG_DEG_PER_PX;
    st.vel = st.vel * 0.7 + ((dx * DRAG_DEG_PER_PX) / (1 / 60)) * 0.3;
    if (trackRef.current) {
      trackRef.current.style.transform = `rotateY(${angleRef.current}deg)`;
    }
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const st = stateRef.current;
    if (!st.dragging) return;
    st.dragging = false;
    event.currentTarget.style.cursor = "";
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (reduceMotion) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    angleRef.current += event.key === "ArrowLeft" ? -STEP_DEG : STEP_DEG;
    if (trackRef.current) {
      trackRef.current.style.transform = `rotateY(${angleRef.current}deg)`;
    }
  };

  return (
    <div className="sponsor-wheel-wrap" ref={wrapRef}>
      <div
        className="sponsor-wheel"
        role="group"
        tabIndex={0}
        aria-label="Sponsor cylinder. Drag, scroll horizontally, or use arrow keys to rotate."
        onMouseLeave={() => setPausedIndex(null)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
      >
        <ul
          className="sponsor-wheel__track"
          aria-label="Visit a sponsor's website"
          ref={trackRef}
          onClickCapture={(event) => {
            // A real drag must not trigger the logo click behavior.
            if (stateRef.current.moved > 6) {
              event.preventDefault();
              event.stopPropagation();
              stateRef.current.moved = 0;
            }
          }}
        >
          {SPONSORS.map((sponsor, index) => {
            const style = {
              "--sponsor-angle": `${(index * 360) / SPONSORS.length}deg`,
            } as CSSProperties;
            const selected = pausedIndex === index;

            return (
              <li
                className={`sponsor-wheel__item${selected && paused ? " is-selected" : ""}`}
                key={sponsor.name}
                style={style}
              >
                <a
                  className="sponsor-wheel__link"
                  href={sponsor.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Visit ${sponsor.name} website (opens in a new tab)`}
                  onClick={handleLogoClick(index)}
                  draggable={false}
                >
                  <span className="sponsor-wheel__logo-surface">
                    <Image
                      src={sponsor.src}
                      alt={`${sponsor.name} logo`}
                      width={sponsor.width}
                      height={sponsor.height}
                      sizes="(max-width: 640px) 96px, 122px"
                      className="sponsor-wheel__logo"
                      draggable={false}
                    />
                  </span>
                  <span className="sponsor-wheel__name">{sponsor.name}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
