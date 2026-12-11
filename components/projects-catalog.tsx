"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  IconArrowRight,
  IconArrowUpRight,
  IconFileText,
  IconShieldLock,
} from "@tabler/icons-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import BounceCards from "@/components/ui/BounceCards";
import { RUGVED_DATA } from "@/lib/rugved-data";

// Display order is intentional: WALRUS (UGV) first, UAV swarm second.
const PROJECTS = RUGVED_DATA.projects;

/** Fan imagery per project — one UGV shot, one drone shot. */
const FAN_SHOTS: Record<string, { src: string; alt: string }[]> = {
  walrus: [{ src: "/walrus-ugv.jpeg", alt: "WALRUS UGV in the field" }],
  drone: [{ src: "/aerial-wing.jpeg", alt: "RUGVED unmanned aerial vehicle" }],
};

const FAN_SPREAD = 210;
const FAN_CARD = 200;
const FAN_WIDTH = 235;

const FILTERS: string[] = [
  "All",
  ...Array.from(new Set(PROJECTS.map((project) => project.category))),
];

type LedgerRow = {
  id: string;
  venue: string;
  title: string;
  detail?: string;
  publisher?: string;
  type: "Paper" | "Patent";
  href?: string;
};

const LEDGER: LedgerRow[] = [
  ...RUGVED_DATA.research.map((paper) => ({
    id: paper.title,
    venue: paper.year,
    title: paper.title,
    detail: paper.authors,
    publisher: paper.publisher,
    type: "Paper" as const,
    href: paper.href,
  })),
  ...RUGVED_DATA.patents.map((patent) => ({
    id: patent.applicationNumber,
    venue: "Patent Filing",
    title: patent.title,
    detail: `Application ${patent.applicationNumber} · ${patent.status}`,
    type: "Patent" as const,
  })),
];

const PUB_FILTERS = ["All", "Paper", "Patent"] as const;
type PubFilter = (typeof PUB_FILTERS)[number];

/** React Bits–style spotlight: tracks the cursor for a radial glow. */
function handleSpotlight(event: React.MouseEvent<HTMLElement>) {
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
  el.style.setProperty("--my", `${event.clientY - rect.top}px`);
}

export function ProjectsCatalog() {
  const reduceMotion = useReducedMotion();
  const [filter, setFilter] = useState("All");
  const [activeSlug, setActiveSlug] = useState(PROJECTS[0].slug);
  const [pubFilter, setPubFilter] = useState<PubFilter>("All");

  const visible =
    filter === "All"
      ? PROJECTS
      : PROJECTS.filter((project) => project.category === filter);

  // Sticky selection: hover or click selects; if nothing matches (e.g. after
  // filtering), fall back to the first visible project — never empty.
  const preview =
    visible.find((project) => project.slug === activeSlug) ??
    visible[0] ??
    PROJECTS[0];

  const selectFilter = (nextFilter: string) => {
    setFilter(nextFilter);
    const nextVisible =
      nextFilter === "All"
        ? PROJECTS
        : PROJECTS.filter((project) => project.category === nextFilter);
    if (nextVisible[0]) setActiveSlug(nextVisible[0].slug);
  };

  const shownLedger =
    pubFilter === "All"
      ? LEDGER
      : LEDGER.filter((entry) => entry.type === pubFilter);

  // Vertical bounce fan: one image card per shot, UGV shots first.
  const fanFlat = visible.flatMap((project) =>
    (
      FAN_SHOTS[project.slug] ?? [{ src: project.image, alt: project.imageAlt }]
    ).map((shot) => ({ ...shot, slug: project.slug })),
  );
  const fanHeight = (fanFlat.length - 1) * FAN_SPREAD + FAN_CARD + 32;

  const selectFanIndex = (index: number) => {
    const slug = fanFlat[index]?.slug;
    if (slug) setActiveSlug(slug);
  };

  return (
    <div className="projects-catalog">
      <section
        aria-labelledby="platforms-heading"
        className="projects-catalog__systems"
      >
        <div className="projects-section-heading projects-section-heading--centered mb-5 border-b border-[color-mix(in_srgb,var(--blue-accent)_24%,transparent)] pb-4 text-center">
          <h2
            id="platforms-heading"
            className="font-commissioner text-2xl font-bold text-[var(--ink)] md:text-3xl"
          >
            Field Systems
          </h2>
        </div>

        <div
          role="group"
          aria-label="Filter projects by category"
          className="projects-catalog__filters mb-6 flex flex-wrap items-center gap-1.5"
        >
          {FILTERS.map((category) => {
            const isActive = category === filter;
            return (
              <button
                key={category}
                type="button"
                onClick={() => selectFilter(category)}
                aria-pressed={isActive}
                className={`relative rounded-full px-3.5 py-2 font-mono text-[9px] font-bold uppercase tracking-[0.16em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--signal-accent)] ${
                  isActive
                    ? "text-[var(--ink)]"
                    : "text-[var(--muted-ink)] hover:text-[var(--ink)]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="project-filter-pill"
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 420, damping: 36 }
                    }
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full border border-[color-mix(in_srgb,var(--field-accent)_45%,transparent)] bg-[color-mix(in_srgb,var(--field-accent)_12%,var(--surface))]"
                  />
                )}
                <span className="relative">{category}</span>
              </button>
            );
          })}
        </div>

        <div className="projects-catalog__layout grid grid-cols-1 gap-6 lg:grid-cols-[316px_minmax(0,1fr)] lg:gap-8">
          <div className="fan-wrap">
            <BounceCards
              key={filter}
              images={fanFlat}
              overlays={fanFlat.map((shot) => {
                const project =
                  PROJECTS.find((p) => p.slug === shot.slug) ?? PROJECTS[0];
                return (
                  <span key={shot.slug} className="fan-card-label">
                    <span className="fan-card-label__code">{project.code}</span>
                    <span className="fan-card-label__title">
                      {project.title}
                    </span>
                    <span className="fan-card-label__sub">
                      {project.subtitle}
                    </span>
                    <Link
                      href={`/projects/${project.slug}`}
                      className="fan-card-label__open"
                      aria-label={`Open the ${project.title} dossier`}
                    >
                      Open dossier
                      <IconArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </span>
                );
              })}
              orientation="vertical"
              className="bounce-fan"
              containerWidth={FAN_WIDTH}
              containerHeight={fanHeight}
              cardSize={FAN_CARD}
              spread={FAN_SPREAD}
              rotation={8}
              arc={0}
              pushDistance={14}
              hoverScale={1.04}
              bounciness={0.6}
              animationDelay={0.4}
              animationStagger={0.08}
              borderWidth={4}
              borderColor="#345663"
              radius={24}
              shadow
              enableHover
              onCardClick={selectFanIndex}
              onCardHover={selectFanIndex}
            />
          </div>

          {/* Live dossier panel: mirrors the selected card. */}
          <aside className="projects-catalog__preview">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={preview.slug}
                initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                onMouseMove={handleSpotlight}
                className="project-preview spotlight-card is-active"
              >
                <div className="project-preview__media">
                  <Image
                    src={preview.image}
                    alt={preview.imageAlt}
                    fill
                    sizes="(min-width: 1024px) 40vw, 100vw"
                    className="object-contain"
                  />
                </div>
                <div className="project-preview__body">
                  <p className="project-card__kicker">
                    {preview.code} · {preview.category}
                  </p>
                  <h3 className="project-preview__title">{preview.title}</h3>
                  <p className="project-card__subtitle">{preview.subtitle}</p>
                  <ul className="project-preview__points">
                    {preview.keyPoints.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                  <Link
                    href={`/projects/${preview.slug}`}
                    className="project-preview__cta"
                  >
                    Open {preview.title} dossier
                    <IconArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </aside>
        </div>
      </section>

      {/* Research & patents as an editorial card grid */}
      <section
        id="research"
        aria-labelledby="research-heading"
        className="research-ledger scroll-mt-24"
      >
        <div className="projects-section-heading projects-section-heading--centered mb-5 border-b border-[color-mix(in_srgb,var(--blue-accent)_24%,transparent)] pb-4 text-center">
          <h2
            id="research-heading"
            className="font-commissioner text-2xl font-bold text-[var(--ink)] md:text-3xl"
          >
            Research &amp; Patents
          </h2>
        </div>

        <div
          role="group"
          aria-label="Filter publications by type"
          className="projects-catalog__filters mb-6 flex flex-wrap items-center gap-1.5"
        >
          {PUB_FILTERS.map((kind) => {
            const isActive = kind === pubFilter;
            return (
              <button
                key={kind}
                type="button"
                onClick={() => setPubFilter(kind)}
                aria-pressed={isActive}
                className={`relative rounded-full px-3.5 py-2 font-mono text-[9px] font-bold uppercase tracking-[0.16em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--signal-accent)] ${
                  isActive
                    ? "text-[var(--ink)]"
                    : "text-[var(--muted-ink)] hover:text-[var(--ink)]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="pub-filter-pill"
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 420, damping: 36 }
                    }
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full border border-[color-mix(in_srgb,var(--field-accent)_45%,transparent)] bg-[color-mix(in_srgb,var(--field-accent)_12%,var(--surface))]"
                  />
                )}
                <span className="relative">
                  {kind === "All" ? "All" : `${kind}s`}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {shownLedger.map((entry, index) => (
            <motion.article
              key={entry.id}
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{
                duration: 0.35,
                delay: Math.min(index, 5) * 0.06,
                ease: "easeOut",
              }}
              onMouseMove={handleSpotlight}
              className="ledger-card spotlight-card"
            >
              <span aria-hidden="true" className="ledger-card__ghost">
                {String(index + 1).padStart(2, "0")}
              </span>
              <p className="ledger-card__venue">{entry.venue}</p>
              <h3 className="ledger-card__title">
                {entry.href ? (
                  <a href={entry.href} target="_blank" rel="noreferrer">
                    {entry.title}
                  </a>
                ) : (
                  entry.title
                )}
              </h3>
              {entry.detail && (
                <p className="ledger-card__detail">{entry.detail}</p>
              )}
              <p className="ledger-card__foot">
                <span
                  className={`ledger-card__badge${
                    entry.type === "Paper"
                      ? " ledger-card__badge--paper"
                      : " ledger-card__badge--patent"
                  }`}
                >
                  {entry.type === "Paper" ? (
                    <IconFileText className="h-3.5 w-3.5" stroke={1.6} />
                  ) : (
                    <IconShieldLock className="h-3.5 w-3.5" stroke={1.6} />
                  )}
                  {entry.type}
                </span>
                {entry.publisher && entry.href ? (
                  <a
                    href={entry.href}
                    target="_blank"
                    rel="noreferrer"
                    className="ledger-card__publisher"
                  >
                    {entry.publisher}
                    <IconArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  entry.publisher && (
                    <span className="ledger-card__publisher">
                      {entry.publisher}
                    </span>
                  )
                )}
              </p>
            </motion.article>
          ))}
        </div>

        <div className="research-ledger__disclosures mt-6 space-y-1.5 border-t border-[color-mix(in_srgb,var(--blue-accent)_18%,transparent)] pt-4 text-xs leading-6 text-[var(--muted-ink)]">
          <p>{RUGVED_DATA.disclosures.research}</p>
          <p>{RUGVED_DATA.disclosures.patents}</p>
        </div>
      </section>
    </div>
  );
}
