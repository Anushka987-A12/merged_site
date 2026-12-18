"use client";

import { useEffect, useState } from "react";
import ProfileCard from "@/components/ui/ProfileCard";
import {
  loadRugvedLogo,
  makeProfileMembers,
  placeholderProfileMembers,
  type ProfileMember,
} from "@/lib/member-art";

/** Seven member profile cards per division. Avatars generate once on mount. */
export function DivisionProfileGrid({
  code,
  title,
  leadRole,
}: {
  code: string;
  title: string;
  leadRole: string;
}) {
  const [members, setMembers] = useState<ProfileMember[]>(() =>
    placeholderProfileMembers({ code, title, leadRole })
  );

  useEffect(() => {
    let alive = true;
    loadRugvedLogo().then((logo) => {
      if (alive) setMembers(makeProfileMembers({ code, title, leadRole }, logo));
    });
    return () => {
      alive = false;
    };
  }, [code, title, leadRole]);

  const contact = () => {
    window.location.href = "mailto:rugved.mit@manipal.edu";
  };

  return (
    <div className="grid grid-cols-1 place-items-center gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {members.map((member) =>
        member.avatar ? (
          <ProfileCard
            key={member.key}
            avatarUrl={member.avatar}
            miniAvatarUrl={member.avatar}
            name={member.name}
            title={member.role}
            handle={member.handle}
            status="Active"
            statusColor="#77dda4"
            contactText="Contact"
            showUserInfo
            onContactClick={contact}
            theme="dark"
            backdropColor="#0d2029"
            radius={16}
            holo={0.6}
            glare={0.4}
            enableTilt
            tiltStrength={10}
            parallax={6}
            enableMobileTilt={false}
            intro
          />
        ) : (
          <div
            key={member.key}
            aria-label="Loading member card"
            className="grid h-[560px] w-[340px] max-w-full place-items-center rounded-[26px] border border-[color-mix(in_srgb,var(--blue-accent)_25%,transparent)] bg-[color-mix(in_srgb,var(--surface)_70%,transparent)]"
          >
            <span className="h-10 w-10 animate-spin rounded-full border-2 border-[color-mix(in_srgb,var(--field-accent)_30%,transparent)] border-t-[var(--field-accent)]" />
          </div>
        )
      )}
    </div>
  );
}
