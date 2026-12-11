export function SpecStrip({ points }: { points: string[] }) {
  return (
    <ul className="mt-8 grid grid-cols-1 list-none gap-px border-y border-[color-mix(in_srgb,var(--blue-accent)_22%,transparent)] bg-[color-mix(in_srgb,var(--blue-accent)_22%,transparent)] p-0 sm:grid-cols-2 lg:grid-cols-5">
      {points.map((point) => (
        <li
          key={point}
          className="bg-[color-mix(in_srgb,var(--surface)_72%,var(--page))] px-4 py-4"
        >
          <p className="mt-2 text-[12px] leading-6 text-[var(--ink)]">{point}</p>
        </li>
      ))}
    </ul>
  );
}
