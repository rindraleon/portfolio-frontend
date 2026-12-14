import { motion } from 'motion/react';
import { Reveal, SectionHeader } from '@/components/common/MotionPrimitives';
import { hasText } from '@/lib/content';
import type { Skill, Technology } from '@/types';

type GroupTheme = {
  dotClass: string;
  headingClass: string;
  badgeClass: string;
};

type TechnologyGroup = GroupTheme & {
  id: string;
  label: string;
  technologies: Technology[];
};

type SkillGroup = {
  id: string;
  label: string;
  skills: Skill[];
};

type CanonicalCategory = {
  key: string;
  label: string;
};

const GROUP_THEMES: GroupTheme[] = [
  {
    dotClass: 'bg-emerald-400',
    headingClass: 'text-emerald-300',
    badgeClass: 'hover:border-emerald-400/35 hover:bg-emerald-400/5',
  },
  {
    dotClass: 'bg-sky-400',
    headingClass: 'text-sky-300',
    badgeClass: 'hover:border-sky-400/35 hover:bg-sky-400/5',
  },
  {
    dotClass: 'bg-orange-400',
    headingClass: 'text-orange-300',
    badgeClass: 'hover:border-orange-400/35 hover:bg-orange-400/5',
  },
  {
    dotClass: 'bg-violet-400',
    headingClass: 'text-violet-300',
    badgeClass: 'hover:border-violet-400/35 hover:bg-violet-400/5',
  },
  {
    dotClass: 'bg-amber-400',
    headingClass: 'text-amber-300',
    badgeClass: 'hover:border-amber-400/35 hover:bg-amber-400/5',
  },
  {
    dotClass: 'bg-indigo-400',
    headingClass: 'text-indigo-300',
    badgeClass: 'hover:border-indigo-400/35 hover:bg-indigo-400/5',
  },
  {
    dotClass: 'bg-cyan-400',
    headingClass: 'text-cyan-300',
    badgeClass: 'hover:border-cyan-400/35 hover:bg-cyan-400/5',
  },
  {
    dotClass: 'bg-rose-400',
    headingClass: 'text-rose-300',
    badgeClass: 'hover:border-rose-400/35 hover:bg-rose-400/5',
  },
];

const OTHER_THEME: GroupTheme = {
  dotClass: 'bg-zinc-400',
  headingClass: 'text-zinc-400',
  badgeClass: 'hover:border-white/20 hover:bg-white/[0.06]',
};

const CATEGORY_ALIASES: Record<string, CanonicalCategory> = {
  frontend: { key: 'frontend', label: 'Frontend' },
  'front end': { key: 'frontend', label: 'Frontend' },
  'interface web': { key: 'frontend', label: 'Frontend' },
  'interfaces web': { key: 'frontend', label: 'Frontend' },
  'developpement frontend': { key: 'frontend', label: 'Frontend' },

  backend: { key: 'backend', label: 'Backend' },
  'back end': { key: 'backend', label: 'Backend' },
  api: { key: 'backend', label: 'Backend' },
  'backend api': { key: 'backend', label: 'Backend' },
  'backend et api': { key: 'backend', label: 'Backend' },
  'backend and api': { key: 'backend', label: 'Backend' },

  langage: { key: 'languages', label: 'Langages' },
  langages: { key: 'languages', label: 'Langages' },
  'langage de programmation': { key: 'languages', label: 'Langages' },
  'langages de programmation': { key: 'languages', label: 'Langages' },
  'programming language': { key: 'languages', label: 'Langages' },
  'programming languages': { key: 'languages', label: 'Langages' },

  'base de donnee': { key: 'databases', label: 'Bases de données' },
  'base de donnees': { key: 'databases', label: 'Bases de données' },
  'bases de donnee': { key: 'databases', label: 'Bases de données' },
  'bases de donnees': { key: 'databases', label: 'Bases de données' },
  bdd: { key: 'databases', label: 'Bases de données' },
  database: { key: 'databases', label: 'Bases de données' },
  databases: { key: 'databases', label: 'Bases de données' },

  orm: { key: 'orm', label: 'ORM' },
  'orm acces aux donnees': { key: 'orm', label: 'ORM' },
  'orm et acces aux donnees': { key: 'orm', label: 'ORM' },

  mobile: { key: 'mobile', label: 'Mobile' },
  'developpement mobile': { key: 'mobile', label: 'Mobile' },

  devops: { key: 'devops', label: 'DevOps' },

  infra: { key: 'infrastructure', label: 'Infrastructure' },
  infrastructure: { key: 'infrastructure', label: 'Infrastructure' },

  outil: { key: 'tools', label: 'Outils' },
  outils: { key: 'tools', label: 'Outils' },
  'outils de developpement': { key: 'tools', label: 'Outils' },
  tool: { key: 'tools', label: 'Outils' },
  tools: { key: 'tools', label: 'Outils' },

  'ui ux': { key: 'design', label: 'Design & UI/UX' },
  'design ui ux': { key: 'design', label: 'Design & UI/UX' },
  'design et ui ux': { key: 'design', label: 'Design & UI/UX' },
};

function normalizeCategoryKey(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function resolveCategory(rawCategory?: string | null): CanonicalCategory {
  const label = rawCategory?.trim().replace(/\s+/g, ' ');
  if (!label) return { key: 'autres', label: 'Autres' };

  const normalized = normalizeCategoryKey(label);
  return CATEGORY_ALIASES[normalized] ?? { key: normalized || 'autres', label };
}

function getTheme(key: string): GroupTheme {
  if (!key || key === 'autres') return OTHER_THEME;

  let hash = 0;
  for (let index = 0; index < key.length; index += 1) {
    hash = (hash * 31 + key.charCodeAt(index)) >>> 0;
  }
  return GROUP_THEMES[hash % GROUP_THEMES.length];
}

function groupSkills(skills: Skill[]): SkillGroup[] {
  const groups = new Map<string, SkillGroup>();

  skills.forEach((skill) => {
    const category = resolveCategory(skill.category);
    let group = groups.get(category.key);
    if (!group) {
      group = { id: category.key, label: category.label, skills: [] };
      groups.set(category.key, group);
    }
    group.skills.push(skill);
  });

  return Array.from(groups.values());
}

function groupTechnologies(technologies: Technology[]): TechnologyGroup[] {
  const groups = new Map<string, TechnologyGroup>();

  technologies.forEach((tech) => {
    const category = resolveCategory(tech.category);
    let group = groups.get(category.key);
    if (!group) {
      group = {
        id: category.key,
        label: category.label,
        ...getTheme(category.key),
        technologies: [],
      };
      groups.set(category.key, group);
    }
    group.technologies.push(tech);
  });

  return Array.from(groups.values());
}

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

  const skillGroups = groupSkills(validSkills);
  const technologyGroups = groupTechnologies(validTechnologies);

  return (
    <section id="competences" className="border-t border-white/8 py-16 sm:py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeader
          eyebrow="Expertise Technique"
          title="Compétences &"
          accent="Technologies."
          subtitle="Une maîtrise complète de la chaîne applicative : interfaces soignées, APIs robustes, bases de données relationnelles et applications mobiles."
        />

        {skillGroups.length > 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {skillGroups.map((group, groupIdx) => (
              <Reveal key={group.id} delay={groupIdx * 0.08}>
                <div className="card-surface h-full rounded-2xl p-6 sm:p-7">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2 sm:mb-6">
                    <h3 className="font-display text-lg font-bold text-white sm:text-xl">
                      {group.label}
                    </h3>
                    <span className="shrink-0 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-0.5 font-mono text-[11px] font-semibold text-emerald-400">
                      {group.skills.length} compétences
                    </span>
                  </div>

                  <div className="space-y-5">
                    {group.skills.map((skill) => (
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

        {technologyGroups.length > 0 && (
          <Reveal delay={0.15} className="mt-10 sm:mt-14">
            <div className="rounded-2xl border border-white/10 bg-[#0e1012] p-5 sm:p-7">
              <p className="mb-6 font-mono text-[11px] font-semibold tracking-[0.2em] text-emerald-400 uppercase">
                Stack & Outils au quotidien
              </p>
              <div className="grid grid-cols-1 gap-x-6 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
                {technologyGroups.map((group) => (
                  <div key={group.id} className="min-w-0">
                    <h3
                      className={`mb-3 flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.12em] uppercase ${group.headingClass}`}
                    >
                      <span
                        className={`size-1.5 shrink-0 rounded-full ${group.dotClass}`}
                        aria-hidden="true"
                      />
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
