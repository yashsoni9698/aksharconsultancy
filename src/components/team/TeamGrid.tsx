import { Reveal } from "@/components/animations/Reveal";
import { Photo } from "@/components/media/Photo";
import type { Member } from "@/lib/content";

const initials = (name: string) =>
  name
    .replace(/^(mr|mrs|ms|dr)\.?\s+/i, "")
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("");

export function TeamGrid({ members }: { members: Member[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-4">
      {members.map((member, i) => (
        <li key={member.id}>
          <Reveal delay={i * 0.08} className="group">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[18px] bg-brand-100">
              {member.photoUrl ? (
                <Photo src={member.photoUrl} alt={member.name} sizes="(min-width: 1024px) 25vw, 50vw" position="50% 25%" className="transition-transform duration-[1200ms] ease-soft group-hover:scale-[1.04]" />
              ) : (
                // Until a portrait is uploaded, the initials stand in as type.
                <span aria-hidden className="absolute inset-0 flex items-end bg-linear-to-br from-brand-600 to-brand-800 px-5 pb-1 font-display text-[5.5rem] sm:text-[8.5rem] leading-none font-light tracking-[-0.08em] text-white/90 transition-transform duration-700 ease-soft group-hover:-translate-y-2">
                  {initials(member.name)}
                </span>
              )}
            </div>
            <h3 className="mt-4 text-lg leading-snug tracking-[-0.02em] sm:mt-5 sm:text-xl">{member.name}</h3>
            <p className="mt-1 text-[0.9375rem] font-medium text-brand-700">{member.designation}</p>
            {member.description && <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-muted">{member.description}</p>}
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
