import Link from "next/link";
import { IconPhoto } from "@tabler/icons-react";
import { SectionAtmosphere } from "@/components/section-atmosphere";
import { StarfieldCanvas } from "@/components/starfield-canvas";
import { TEAM_DIVISIONS } from "@/lib/team-data";

export default function TeamPage() {
  return (
    <main data-background-slot="team" className="relative isolate mx-auto min-h-screen max-w-[1360px] space-y-10 px-5 pb-24 pt-10 md:space-y-14 md:px-10 md:pt-16">
      <SectionAtmosphere variant="team" />
      <header className="team-banner relative isolate left-1/2 -translate-x-1/2 overflow-hidden">
        <StarfieldCanvas className="team-banner__stars" />
        <div className="team-banner__content">
          <h1 className="team-banner__title">Our team</h1>
          <p className="mx-auto mt-5 max-w-[64ch] text-sm leading-7 text-[var(--muted-ink)] md:text-base">
            A multidisciplinary student team building autonomous defence systems at MIT Manipal.
          </p>
        </div>
      </header>

      <div className="team-division-list">
        {TEAM_DIVISIONS.map((division) => (
          <section className="team-division" id={division.slug} key={division.slug} aria-labelledby={`${division.slug}-title`}>
            <div className="team-division__copy">
              <h2 id={`${division.slug}-title`} className="font-commissioner text-3xl font-bold tracking-tight text-[var(--ink)] md:text-5xl">
                {division.title}
              </h2>
              <p className="mx-auto mt-4 max-w-[52ch] text-sm leading-7 text-[var(--muted-ink)] md:text-base">
                {division.focus}
              </p>
            </div>
            <div className="team-division__visual">
              <div className="team-photo-frame" role="img" aria-label={`${division.title} team photo placeholder`}>
                <IconPhoto className="team-photo-frame__icon" aria-hidden="true" />
              </div>
              <Link className="team-see-link" href={`/team/${division.slug}`}>
                <span>Meet the team</span>
              </Link>
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
