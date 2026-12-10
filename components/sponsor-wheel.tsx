import Image from "next/image";
import type { CSSProperties } from "react";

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
  return (
    <div className="sponsor-wheel-wrap">
      <div
        className="sponsor-wheel"
        role="group"
        aria-label="Rotating cylinder of RUGVED sponsors and partners"
      >
        <ul className="sponsor-wheel__track" aria-label="Visit a sponsor's website">
          {SPONSORS.map((sponsor, index) => {
            const style = {
              "--sponsor-angle": `${(index * 360) / SPONSORS.length}deg`,
            } as CSSProperties;

            return (
              <li className="sponsor-wheel__item" key={sponsor.name} style={style}>
                <a
                  className="sponsor-wheel__link"
                  href={sponsor.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Visit ${sponsor.name} website (opens in a new tab)`}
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
      <p className="sponsor-wheel__hint">
        Hover or focus a logo to pause and highlight it · Select a logo to visit
      </p>
    </div>
  );
}
