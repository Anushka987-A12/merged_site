"use client";
import React, { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  IconShieldCheck,
  IconSettings,
  IconCircuitCapacitor,
  IconSearch,
  IconRobot,
  IconCpu,
  IconArrowUpRight,
  IconPhoto,
} from "@tabler/icons-react";
import { motion, AnimatePresence } from "motion/react";
import { SectionAtmosphere } from "@/components/section-atmosphere";

/* ─────────────────────────────────────────────────────────────────────────────
   DATA
───────────────────────────────────────────────────────────────────────────── */
interface Division {
  code: string;
  slug: string;
  detail?: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  summary: string;
  workAreas: string[];
}

const DIVISIONS: Division[] = [
  {
    code: "S-01",
    slug: "board",
    title: "The Board",
    icon: IconShieldCheck,
    summary:
      "Coordinates team strategy, technical roadmaps, competitions and faculty collaboration.",
    workAreas: ["Technical strategy", "System architecture", "Competition and faculty coordination"],
  },
  {
    code: "S-04",
    slug: "research",
    detail: "ai-research",
    title: "Research",
    icon: IconSearch,
    summary:
      "Studies robotic perception, terrain mapping and sensor fusion, turning results into papers and patents.",
    workAreas: ["Robotic perception", "Terrain mapping", "Sensor fusion and research"],
  },
  {
    code: "S-05",
    slug: "ai-robotics",
    detail: "ai-robotics",
    title: "AI and Robotics",
    icon: IconRobot,
    summary:
      "Builds vehicle autonomy with 3D SLAM, edge AI, obstacle detection and adaptive path planning.",
    workAreas: ["Autonomous navigation", "3D SLAM and mapping", "Computer vision and obstacle avoidance"],
  },
  {
    code: "S-02",
    slug: "management",
    detail: "management",
    title: "Management",
    icon: IconSettings,
    summary:
      "Plans schedules, budgets, procurement, sponsorships and outreach for the engineering team.",
    workAreas: ["Planning and scheduling", "Procurement and budgeting", "Sponsorships and outreach"],
  },
  {
    code: "S-03",
    slug: "electronics",
    detail: "electronics",
    title: "Electronics",
    icon: IconCircuitCapacitor,
    summary:
      "Designs circuit boards, power systems, telemetry and embedded firmware for our platforms.",
    workAreas: ["Circuit and power design", "Telemetry and embedded firmware", "Motor and battery control"],
  },
  {
    code: "S-06",
    slug: "mechanical",
    detail: "mechanical",
    title: "Mechanical",
    icon: IconCpu,
    summary:
      "Designs tracked chassis, modular payload mounts and sealed hardware for demanding terrain.",
    workAreas: ["Tracked chassis and mobility", "Modular payload integration", "Field-ready structures"],
  },
];

/* ─────────────────────────────────────────────────────────────────────────────
   COMPONENTS
───────────────────────────────────────────────────────────────────────────── */

export default function SubsystemsPage() {
  return (
    <Suspense fallback={null}>
      <SubsystemsContent />
    </Suspense>
  );
}

function SubsystemsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeDiv = DIVISIONS.find((d) => d.slug === searchParams.get("d")) ?? DIVISIONS[0];
  const activeCode = activeDiv.code;
  const selectDivision = (slug: string) => router.replace(`/subsystems?d=${slug}`, { scroll: false });
  const onTabKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const index = DIVISIONS.findIndex((d) => d.slug === activeDiv.slug);
    const step = event.key === "ArrowRight" ? 1 : -1;
    selectDivision(DIVISIONS[(index + step + DIVISIONS.length) % DIVISIONS.length].slug);
  };
  const ActiveIcon = activeDiv.icon;

  const colors = {
    textPrimary: "text-[var(--ink)]",
    textSecondary: "text-[var(--muted-ink)]",
  };

  return (
    <>
      <main data-background-slot="subsystems" className="relative isolate mx-auto min-h-screen max-w-[1360px] space-y-8 px-5 pb-24 pt-10 md:space-y-12 md:px-10 md:pt-16">
        <SectionAtmosphere variant="subsystems" />

        <header className="flex justify-center pt-2">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className={`font-commissioner text-5xl font-bold leading-none tracking-tight md:text-7xl ${colors.textPrimary}`}>
              Subsystems &amp; Team
            </h1>
          </motion.div>
        </header>

        <div className="relative">
          <div className="theme-rule flex gap-2 overflow-x-auto border-b pb-3 hide-scrollbar md:justify-center" role="group" aria-label="Subsystem divisions" onKeyDown={onTabKeyDown}>
            {DIVISIONS.map((d) => {
              const isSelected = d.code === activeCode;
              return (
                <button
                  key={d.code}
                  onClick={() => selectDivision(d.slug)}
                  aria-pressed={isSelected}
                  aria-controls="active-division-panel"
                  className={`section-tab flex shrink-0 items-center gap-2.5 px-5 py-4 transition-all duration-300 ${
                    isSelected
                      ? "is-active"
                      : ""
                  }`}
                >
                  <span className="font-commissioner text-lg font-bold tracking-tight md:text-xl">
                    {d.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeDiv.code}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            id="active-division-panel"
            className="theme-rule py-5 md:py-8"
          >
            <div className="flex flex-col">
              <div className="flex flex-col gap-4 pb-6 md:flex-row md:items-center md:gap-6 md:pb-8">
                <div className="flex items-center gap-5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center text-[var(--blue-accent)] md:h-16 md:w-16">
                    <ActiveIcon className="h-10 w-10 opacity-90 md:h-12 md:w-12" />
                  </div>
                  <div>
                    <h2 className={`font-commissioner text-4xl font-bold leading-tight tracking-tight md:text-6xl ${colors.textPrimary}`}>
                      {activeDiv.title}
                    </h2>
                  </div>
                </div>
              </div>

              <div className="grid items-center gap-8 pt-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:pt-8">
                <div
                  aria-hidden="true"
                  className="relative flex min-h-[220px] w-full items-center justify-center overflow-hidden border border-[color-mix(in_srgb,var(--blue-accent)_20%,transparent)] bg-[radial-gradient(ellipse_at_center,color-mix(in_srgb,var(--blue-accent)_12%,transparent),transparent_68%)] lg:min-h-[360px]"
                >
                  <div className="absolute h-48 w-48 rounded-full border border-[color-mix(in_srgb,var(--blue-accent)_18%,transparent)] lg:h-64 lg:w-64" />
                  <div className="absolute h-32 w-32 rounded-full border border-[color-mix(in_srgb,var(--field-accent)_18%,transparent)] lg:h-44 lg:w-44" />
                  <ActiveIcon className="relative h-16 w-16 text-[var(--blue-accent)] opacity-80 lg:h-20 lg:w-20" />
                </div>

                <div className="py-4 flex flex-col justify-center space-y-8">
                  <p className={`max-w-[60ch] line-clamp-3 text-[15px] leading-relaxed md:text-base ${colors.textPrimary}`}>
                    {activeDiv.summary}
                  </p>

                  {activeDiv.detail && (
                    <Link
                      href={`/subsystems/${activeDiv.detail}`}
                      className="inline-flex w-fit items-center gap-2 font-mono text-[10px] font-bold tracking-[0.17em] text-[var(--field-accent)] transition-colors hover:text-[var(--signal-accent)]"
                    >
                      FULL {activeDiv.title.toUpperCase()} PAGE <IconArrowUpRight className="h-4 w-4" />
                    </Link>
                  )}

                  <div className="theme-rule space-y-4 border-t pt-5">
                    <h3 id="active-work-areas-heading" className={`text-[11px] uppercase tracking-[0.2em] font-bold ${colors.textSecondary}`}>
                      Key Work Areas
                    </h3>
                    <ul aria-labelledby="active-work-areas-heading" className="flex flex-col items-start gap-3">
                      {activeDiv.workAreas.map((area) => (
                        <li
                          key={area}
                          className={`inline-flex items-center gap-2 text-sm font-medium md:text-base ${colors.textPrimary}`}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-[var(--field-accent)]" />
                          {area}
                        </li>
                      ))}
                    </ul>
                  </div>

                </div>
              </div>

              <section aria-labelledby="active-team-heading" className="theme-rule mt-10 space-y-6 border-t pt-8 md:mt-14 md:pt-10">
                <h3 id="active-team-heading" className="font-commissioner text-2xl font-bold tracking-tight text-[var(--ink)] md:text-4xl">
                  Meet the {activeDiv.title} team
                </h3>
                <div className="team-member-grid">
                  {Array.from({ length: 4 }, (_, index) => (
                    <article className="team-member-card" key={index}>
                      <div className="team-member-photo" role="img" aria-label={`Team member ${index + 1} photo placeholder`}>
                        <div className="team-member-photo__placeholder">
                          <IconPhoto className="team-photo-frame__icon" aria-hidden="true" />
                          <span>Member photo</span>
                        </div>
                      </div>
                      <div className="team-member-card__copy">
                        <h4 className="font-commissioner text-xl font-bold text-[var(--ink)]">Member name</h4>
                        <p className="mt-1 text-sm text-[var(--muted-ink)]">Role</p>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            </div>
          </motion.div>
        </AnimatePresence>

      </main>
    </>
  );
}
