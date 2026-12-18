"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, MouseEvent } from "react";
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

export function SponsorWheel() {
  const reduceMotion = useReducedMotion();
  const [pausedIndex, setPausedIndex] = useState<number | null>(null);
  const [offscreen, setOffscreen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  // Hover/focus never pause the wheel. First click on a logo freezes the
  // rotation and highlights it; clicking the frozen logo follows its link.
  const paused = pausedIndex !== null && !reduceMotion;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setOffscreen(!entry.isIntersecting),
      { rootMargin: "120px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const handleLogoClick = (index: number) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (reduceMotion) return;
    if (pausedIndex !== index) {
      event.preventDefault();
      setPausedIndex(index);
    }
  };

  return (
    <div className="sponsor-wheel-wrap" ref={wrapRef}>
      <div
        className={`sponsor-wheel${paused ? " is-paused" : ""}${offscreen ? " is-offscreen" : ""}`}
        role="group"
        aria-label="Rotating cylinder of RUGVED sponsors and partners"
        onMouseLeave={() => setPausedIndex(null)}
      >
        <ul className="sponsor-wheel__track" aria-label="Visit a sponsor's website">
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
                >
                  <span className="sponsor-wheel__logo-surface">
                    <Image
                      src={sponsor.src}
                      alt={`${sponsor.name} logo`}
                      width={sponsor.width}
                      height={sponsor.height}
                      sizes="(max-width: 640px) 96px, 122px"
                      className="sponsor-wheel__logo"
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
