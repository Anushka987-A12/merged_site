'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { motion, useReducedMotion } from 'motion/react';
import { RUGVED_DATA } from '@/lib/rugved-data';
import { makeMilestoneArt } from '@/lib/milestone-art';

export function AccomplishmentsList() {
  const reduceMotion = useReducedMotion();
  const listRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState<number>(RUGVED_DATA.milestones[0]?.id ?? 0);
  const [art, setArt] = useState<Record<number, string>>({});

  useEffect(() => {
    let alive = true;
    void Promise.resolve().then(() => {
      if (!alive) return;
      const map: Record<number, string> = {};
      for (const m of RUGVED_DATA.milestones) {
        map[m.id] = makeMilestoneArt({ year: m.year, badge: m.badge, seed: m.id });
      }
      setArt(map);
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const root = listRef.current;
    if (!root) return;
    const nodes = Array.from(root.querySelectorAll<HTMLElement>('[data-ms]'));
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

  const jumpTo = (id: number) => {
    document
      .getElementById(`ms-${id}`)
      ?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
  };

  return (
    <div className="ms-chapters">
      {/* Progress rail — desktop only. */}
      <div className="ms-rail">
        <div className="ms-rail__dots" role="group" aria-label="Jump to milestone">
          {RUGVED_DATA.milestones.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => jumpTo(m.id)}
              aria-label={`${m.year} — ${m.title}`}
              className={`ms-dot${m.id === activeId ? ' is-active' : ''}`}
            />
          ))}
        </div>
      </div>

      <div ref={listRef} className="ms-chapter-flow">
        {RUGVED_DATA.milestones.map((entry, index) => (
          <motion.section
            key={entry.id}
            id={`ms-${entry.id}`}
            data-ms={entry.id}
            aria-label={`${entry.year} — ${entry.title}`}
            className="ms-chapter"
            initial={reduceMotion ? false : { opacity: 0, y: 44, filter: 'blur(8px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: false, amount: 0.55 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          >
            <span aria-hidden="true" className="ms-chapter__ghost">
              {String(index + 1).padStart(2, '0')}
            </span>
            <p className="ms-chapter__eyebrow">{entry.year}</p>
            <h3 className="ms-chapter__title">{entry.title}</h3>
            <div className="ms-chapter__art">
              {art[entry.id] ? (
                <Image
                  src={art[entry.id]}
                  alt=""
                  width={640}
                  height={640}
                  sizes="320px"
                  className="block h-full w-full object-cover"
                />
              ) : (
                <span className="ms-art__fallback">{entry.year.slice(0, 4)}</span>
              )}
            </div>
            {(entry.badge || entry.tag) && (
              <p className="ms-meta ms-meta--center">
                {entry.badge && <span className="ms-badge">{entry.badge}</span>}
                {entry.tag && <span className="ms-tag">{entry.tag}</span>}
              </p>
            )}
            <p className="ms-chapter__detail">{entry.detail}</p>
          </motion.section>
        ))}
      </div>
    </div>
  );
}
