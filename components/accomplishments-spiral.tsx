'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import InfiniteSpiral from '@/components/ui/InfiniteSpiral';
import { RUGVED_DATA } from '@/lib/rugved-data';

export function AccomplishmentsSpiral() {
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const [activeId, setActiveId] = useState<number>(RUGVED_DATA.milestones[0]?.id ?? 0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const nodes = Array.from(section.querySelectorAll<HTMLElement>('[data-ms]'));
    if (!nodes.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting);
        if (!hit.length) return;
        const id = Number((hit[0].target as HTMLElement).dataset.ms);
        if (Number.isFinite(id)) setActiveId(id);
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
    );
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);

  // One spiral card per year keeps the helix airy; entries still flow per milestone.
  const yearGroups = useMemo(() => {
    const groups: { year: string; ids: number[] }[] = [];
    for (const m of RUGVED_DATA.milestones) {
      const norm = m.year.match(/\d{4}/)?.[0] ?? m.year;
      const g = groups.find((x) => x.year === norm);
      if (g) g.ids.push(m.id);
      else groups.push({ year: norm, ids: [m.id] });
    }
    return groups;
  }, []);

  const items = yearGroups.map((g) => ({
    id: g.year,
    label: g.year,
    alt: `${g.ids.length} milestone${g.ids.length === 1 ? '' : 's'}`,
    href: `#ms-${g.ids[0]}`,
  }));

  const activeIndex = Math.max(
    0,
    yearGroups.findIndex((g) => g.ids.includes(activeId))
  );

  return (
    <section
      ref={sectionRef}
      aria-labelledby="accomplishments-heading"
    >
      <div className="ms-stage">
        <div aria-hidden="true" className="ms-readline" />
      {/* Sticky spiral sidebar — advances with page scroll. */}
      <div className="h-[62svh] lg:sticky lg:top-[76px] lg:h-[calc(100svh-76px)]">
        <InfiniteSpiral
          items={items}
          animationMode="scroll"
          speed={0.55}
          focusIndex={activeIndex}
          radius={175}
          cardWidth={120}
          cardHeight={150}
          verticalSpacing={95}
          perspective={900}
          cardsPerTurn={4}
          cardRadius={14}
          centerScale={1.3}
          edgeFade={0.45}
          edgeBlur={6}
          pauseOnHover={false}
        />
      </div>

      {/* Flowing milestone entries — seamless fade in/out, no boxes. */}
      <ol className="ms-flow grid content-start" aria-label="Achievement entries">
        {RUGVED_DATA.milestones.map((entry, index) => {
          const isActive = entry.id === activeId;
          return (
            <motion.li
              key={entry.id}
              className="ms-step"
              initial={reduceMotion ? false : { opacity: 0, y: 28, filter: 'blur(6px)' }}
              whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              viewport={{ once: false, amount: 0.35 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            >
              <article id={`ms-${entry.id}`} data-ms={entry.id} className={`ms-entry${isActive ? '' : ' is-dim'}`}>
                <span aria-hidden="true" className="ledger-card__ghost">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <p className="ledger-card__venue">{entry.year}</p>
                <h3 className="ledger-card__title">{entry.title}</h3>
                {(entry.badge || entry.tag) && (
                  <p className="ms-meta">
                    {entry.badge && <span className="ms-badge">{entry.badge}</span>}
                    {entry.tag && <span className="ms-tag">{entry.tag}</span>}
                  </p>
                )}
                <p className="ledger-card__detail">{entry.detail}</p>
              </article>
            </motion.li>
          );
        })}
      </ol>
      </div>
    </section>
  );
}
