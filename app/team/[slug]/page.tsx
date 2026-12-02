import Link from "next/link";
import { notFound } from "next/navigation";
import { IconArrowLeft, IconPhoto } from "@tabler/icons-react";
import { SectionAtmosphere } from "@/components/section-atmosphere";
import { getTeamDivision, TEAM_DIVISIONS } from "@/lib/team-data";

export function generateStaticParams() {
  return TEAM_DIVISIONS.map(({ slug }) => ({ slug }));
}

export default async function TeamMembersPage({
  params,
}: PageProps<"/team/[slug]">) {
  const { slug } = await params;
  const division = getTeamDivision(slug);

  if (!division) notFound();

  return (
    <main data-background-slot="team" className="relative isolate mx-auto min-h-screen max-w-[1360px] space-y-10 px-5 pb-24 pt-10 md:space-y-14 md:px-10 md:pt-16">
      <SectionAtmosphere variant="team" />
      <header className="space-y-6 border-b border-[color-mix(in_srgb,var(--blue-accent)_24%,transparent)] pb-8 text-center md:pb-10">
        <Link href="/team" className="inline-flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.16em] text-[var(--muted-ink)] transition-colors hover:text-[var(--field-accent)]">
          <IconArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          ALL TEAMS
        </Link>
        <div>
          <h1 className="font-commissioner text-5xl font-bold tracking-tight text-[var(--ink)] md:text-7xl">
            {division.title}
          </h1>
          <p className="mx-auto mt-4 max-w-[60ch] text-sm leading-7 text-[var(--muted-ink)] md:text-base">
            {division.focus}
          </p>
        </div>
      </header>

      <section aria-label={`${division.title} team members`}>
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
                <h2 className="font-commissioner text-xl font-bold text-[var(--ink)]">Member name</h2>
                <p className="mt-1 text-sm text-[var(--muted-ink)]">Role</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
