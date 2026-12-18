import { motion } from 'motion/react';
import { Reveal, SectionHeader } from '@/components/common/MotionPrimitives';
import { hasText } from '@/lib/content';
import type { Skill, Technology } from '@/types';

type TechnologyGroup = {
  id: string;
  label: string;
  dotClass: string;
  headingClass: string;
  badgeClass: string;
  technologies: Technology[];
};

const TECHNOLOGY_GROUPS: Omit<TechnologyGroup, 'technologies'>[] = [
  {
    id: 'web',
    label: 'Interfaces web',
    dotClass: 'bg-emerald-400',
    headingClass: 'text-emerald-300',
    badgeClass: 'hover:border-emerald-400/35 hover:bg-emerald-400/5',
  },
  {
    id: 'languages',
    label: 'Langages de programmation',
    dotClass: 'bg-sky-400',
    headingClass: 'text-sky-300',
    badgeClass: 'hover:border-sky-400/35 hover:bg-sky-400/5',
  },
  {
    id: 'backend',
    label: 'Backend & API',
    dotClass: 'bg-orange-400',
    headingClass: 'text-orange-300',
    badgeClass: 'hover:border-orange-400/35 hover:bg-orange-400/5',
  },
  {
    id: 'databases',
    label: 'Bases de données',
    dotClass: 'bg-violet-400',
    headingClass: 'text-violet-300',
    badgeClass: 'hover:border-violet-400/35 hover:bg-violet-400/5',
  },
  {
    id: 'orm',
    label: 'ORM & accès aux données',
    dotClass: 'bg-amber-400',
    headingClass: 'text-amber-300',
    badgeClass: 'hover:border-amber-400/35 hover:bg-amber-400/5',
  },
  {
    id: 'mobile',
    label: 'Développement mobile',
    dotClass: 'bg-indigo-400',
    headingClass: 'text-indigo-300',
    badgeClass: 'hover:border-indigo-400/35 hover:bg-indigo-400/5',
  },
  {
    id: 'tools',
    label: 'Outils de développement',
    dotClass: 'bg-cyan-400',
    headingClass: 'text-cyan-300',
    badgeClass: 'hover:border-cyan-400/35 hover:bg-cyan-400/5',
  },
];

const TECHNOLOGY_GROUP_BY_NAME: Record<string, string> = {
  react: 'web',
  'next.js': 'web',
  angular: 'web',
  'tailwind css': 'web',
  typescript: 'languages',
  php: 'languages',
  nestjs: 'backend',
  postgresql: 'databases',
  mariadb: 'databases',
  mysql: 'databases',
  typeorm: 'orm',
  flutter: 'mobile',
  'react native': 'mobile',
  vite: 'tools',
};

export function SkillsAndTechSection({
  skills,
  technologies,
}: Readonly<{
  skills: Skill[];
  technologies: Technology[];
}>) {
  const validSkills = skills.filter((skill) => hasText(skill.name));
  const validTechnologies = technologies.filter((tech) => hasText(tech.name));

  if (validSkills.length === 0 && validTechnologies.length === 0) return null;

  const groupedSkills = validSkills.reduce<Record<string, Skill[]>>((acc, skill) => {
    const key = skill.category?.trim() || 'Autres';
    if (!acc[key]) acc[key] = [];
    acc[key].push(skill);
    return acc;
  }, {});

  const groupedTechnologies = new Map<string, TechnologyGroup>(
    TECHNOLOGY_GROUPS.map((group) => [group.id, { ...group, technologies: [] }]),
  );
  validTechnologies.forEach((tech) => {
    const groupId = TECHNOLOGY_GROUP_BY_NAME[tech.name.trim().toLowerCase()];
    const group = groupId ? groupedTechnologies.get(groupId) : undefined;

    if (group) {
      group.technologies.push(tech);
      return;
    }

    const category = tech.category?.trim() || 'Autres';
    const fallbackId = `other:${category.toLowerCase()}`;
    let fallbackGroup = groupedTechnologies.get(fallbackId);
    if (!fallbackGroup) {
      fallbackGroup = {
        id: fallbackId,
        label: category,
        dotClass: 'bg-zinc-400',
        headingClass: 'text-zinc-400',
        badgeClass: 'hover:border-white/20 hover:bg-white/[0.06]',
        technologies: [],
      };
      groupedTechnologies.set(fallbackId, fallbackGroup);
    }
    fallbackGroup.technologies.push(tech);
  });
  const visibleTechnologyGroups = Array.from(groupedTechnologies.values()).filter(
    (group) => group.technologies.length > 0,
  );

  return (
    <section id="competences" className="border-t border-white/8 py-16 sm:py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader
          eyebrow="Expertise Technique"
          title="Compétences &"
          accent="Technologies."
          subtitle="Une maîtrise complète de la chaîne applicative : interfaces soignées, APIs robustes, bases de données relationnelles et applications mobiles."
        />

        {Object.keys(groupedSkills).length > 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {Object.entries(groupedSkills).map(([category, list], groupIdx) => (
              <Reveal key={category} delay={groupIdx * 0.08}>
                <div className="card-surface h-full rounded-2xl p-6 sm:p-7">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2 sm:mb-6">
                    <h3 className="font-display text-lg font-bold text-white sm:text-xl">
                      {category}
                    </h3>
                    <span className="shrink-0 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-0.5 font-mono text-[11px] font-semibold text-emerald-400">
                      {list.length} domaines
                    </span>
                  </div>

                  <div className="space-y-5">
                    {list.map((skill) => (
                      <div key={skill.id} className="space-y-2">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-sm font-semibold text-zinc-100">{skill.name}</span>
                          <span className="font-mono text-xs text-emerald-400">
                            {skill.level}% · {skill.yearsOfExperience} ans
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                          <motion.div
                            initial={{ width: 0 }}
                            whileInView={{ width: `${skill.level}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                            className="h-full rounded-full bg-gradient-to-r from-emerald-600 via-emerald-400 to-green-300"
                          />
                        </div>
                        {skill.description?.trim() && (
                          <p className="text-xs leading-relaxed text-zinc-400">
                            {skill.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        )}

        {validTechnologies.length > 0 && (
          <Reveal delay={0.15} className="mt-10 sm:mt-14">
            <div className="rounded-2xl border border-white/10 bg-[#0e1012] p-5 sm:p-7">
              <p className="mb-6 font-mono text-[11px] font-semibold tracking-[0.2em] text-emerald-400 uppercase">
                Stack & Outils au quotidien
              </p>
              <div className="grid grid-cols-1 gap-x-6 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
                {visibleTechnologyGroups.map((group) => (
                  <div key={group.id} className="min-w-0">
                    <h3
                      className={`mb-3 flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.12em] uppercase ${group.headingClass}`}
                    >
                      <span className={`size-1.5 shrink-0 rounded-full ${group.dotClass}`} aria-hidden="true" />
                      {group.label}
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {group.technologies.map((tech) => (
                        <div
                          key={tech.id}
                          className={`group inline-flex max-w-full items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm font-medium text-zinc-200 transition-colors duration-200 hover:text-white ${group.badgeClass}`}
                        >
                          <span
                            className={`size-2 shrink-0 rounded-full transition-transform duration-200 group-hover:scale-125 ${group.dotClass}`}
                            aria-hidden="true"
                          />
                          <span className="min-w-0 break-words">{tech.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
