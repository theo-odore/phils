import seed from '../data/default_discoveries.json';
import moods from '../data/moods.json';
import { readStore } from './storage';

const MOOD_MAP = {
  amber_parchment: 'ochre',
  terracotta_sun: 'terracotta',
  taoist_flow: 'terracotta',
  sage_paper: 'sage',
  indigo_void: 'indigo',
  crimson_existential: 'burgundy',
  absurdist_vortex: 'burgundy',
  obsidian_dark: 'cosmic',
  forest_mist: 'ocean',
  slate_stone: 'stone',
  stoic_stone: 'stone',
};

const TYPES = {
  thought_experiment: 'THOUGHT EXPERIMENT',
  scientific_idea: 'SCIENTIFIC IDEA',
  paradox: 'PARADOX',
  philosopher: 'PHILOSOPHER',
  concept: 'CONCEPT',
};

// Mirrors ServerDiscoveryDto.toDomain(), including its synthesized deep content.
export function normalize(d) {
  const type = TYPES[d.type?.toLowerCase()] || 'PHILOSOPHY';
  const people = d.key_people || [];
  const principles = d.core_principles || [];
  const related = d.related_discoveries || [];
  const contrast = (d.contrasting_discoveries || [])[0];

  return {
    ...d,
    type,
    mood: MOOD_MAP[d.background_style] || (moods[d.background_style] ? d.background_style : 'stone'),
    short: d.short_description || '',
    hook: d.hook || 'A DEEP QUESTION WORTH CONTEMPLATING',
    tags: [type],
    quote: people.find((p) => p.quote?.trim())?.quote || 'Wisdom begins in wonder.',
    what: d.section_what_is_this || {
      summary: d.detailed_description || d.short_description || '',
      central_question: d.hook || 'How does this idea reframe our understanding of reality?',
      how_it_works: d.short_description || d.detailed_description || '',
      introductory_example: d.everyday_example,
      importance: `A foundational intellectual model in ${type.toLowerCase()} that provides critical insight into human reasoning, behavior, and the nature of knowledge.`,
      misconceptions: [
        'Often viewed as an abstract academic curiosity rather than a transformative lens for lived experience.',
        'Mistakenly judged in isolation rather than through its dialogue with contrasting traditions of thought.',
      ],
      questions_to_consider: [
        'How would your decisions change if you applied this principle consistently today?',
        'What assumptions or blind spots are challenged when you test this framework in practice?',
      ],
    },
    origin: d.section_origin_context || {
      summary: d.origin_context || 'Formulated through classical philosophical inquiry.',
      era_and_location: people[0]?.era || 'Classical Antiquity',
      historical_circumstances:
        'Emerged during pivotal periods of intellectual transformation, addressing fundamental dilemmas of knowledge, ethics, and nature.',
      motivating_problem:
        'How can an individual achieve clarity, live ethically, and reason truthfully amidst uncertainty and change?',
      historical_legacy:
        'Continues to serve as a cornerstone in ethics, cognition, and modern decision theory.',
    },
    principles: d.section_core_principles?.length
      ? d.section_core_principles
      : principles.map((p, i) => {
          const index = p.indexOf(':');
          return {
            name: index < 0 ? `Principle ${i + 1}` : p.slice(0, index).trim(),
            explanation: index < 0 ? p : p.slice(index + 1).trim(),
            why_it_matters: 'Clarifies the core mechanics and reasoning behind this concept.',
            example: d.everyday_example,
          };
        }),
    thinkers: d.section_key_thinkers?.length
      ? d.section_key_thinkers
      : people.map((p) => ({
          ...p,
          biographical_context: p.role
            ? `${p.role} active during ${p.era || 'antiquity'}.`
            : undefined,
          specific_contribution: `Formulated and popularized key foundational aspects of ${d.title}.`,
        })),
    life: d.section_everyday_life || {
      summary: d.everyday_example || d.short_description || '',
      scenarios: [
        {
          title: 'Navigating Real-World Decisions',
          context:
            'Applying this perspective to modern daily choices, cognitive habits, and interpersonal dynamics.',
          application_steps: [
            'Pause and observe your initial instinctive assumption or emotional reaction.',
            `Frame the situation through the lens and principles of ${d.title}.`,
            'Act with deliberate intention aligned with reasoned reflection rather than default impulse.',
          ],
          reflection:
            'Examining your choices through this lens transforms theoretical wisdom into daily resilience.',
        },
      ],
    },
    critical: d.section_critical_perspectives || {
      proponent_arguments:
        'Advocates argue this framework provides indispensable clarity, cognitive resilience, and intellectual rigor.',
      critic_arguments: contrast
        ? `Contrasting schools of thought, such as ${contrast.title}, argue that this approach may overlook alternative truths: ${contrast.reason || 'different fundamental assumptions about reality'}.`
        : 'Critics debate whether this framework accounts for extreme edge cases and conflicting human intuitions.',
    },
    connected: d.section_connected_ideas?.length
      ? d.section_connected_ideas
      : related.map((r) => ({
          id: r.id || r.title.toLowerCase().replaceAll(' ', '-'),
          title: r.title,
          type: r.type?.toUpperCase() || 'PHILOSOPHY',
          relationship_type: 'Intellectual Kinship',
          explanation:
            r.reason || 'Shares foundational principles and complementary methods of reasoning.',
        })),
    reading: d.reading_depth || { reading_time_minutes: 5 },
  };
}

export function initialDiscoveries() {
  const cache = readStore('discoveries', []);
  const map = new Map(seed.map((d) => [d.id, d]));

  if (Array.isArray(cache)) {
    cache.forEach((d) => {
      if (d?.id && d.title) {
        map.set(d.id, d);
      }
    });
  }

  const deck = [...map.values()].map(normalize);
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function moodStyle(d, dark) {
  const [bg, accent, soft] = (moods[d.mood] || moods.stone)[dark ? 1 : 0];
  return {
    '--mood-bg': bg,
    '--accent': accent,
    '--soft': soft,
  };
}

export function searchDiscoveries(all, query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  return all.filter((d) =>
    [
      d.title,
      d.hook,
      d.short,
      ...d.tags,
      d.detailed_description,
      ...(d.key_people || []).map((p) => p.name),
      ...d.principles.map((p) => p.name),
      ...d.thinkers.map((p) => p.name),
    ].some((value) => value?.toLowerCase().includes(q)),
  );
}

export const whyReasons = {
  PHILOSOPHY:
    "Curated because philosophical systems give you mental operating frameworks for life's toughest uncertainties.",
  PHILOSOPHER:
    'Curated because studying the thinkers themselves illuminates how lived experience shapes radical original thought.',
  PARADOX:
    'Curated because paradoxes break rigid assumptions and force intellectual humility.',
  'THOUGHT EXPERIMENT':
    'Curated because hypothetical scenarios isolate moral and scientific principles from everyday emotional bias.',
  BIAS:
    'Curated because noticing subconscious cognitive traps is the highest leverage way to upgrade your decision making.',
  'COGNITIVE BIAS':
    'Curated because noticing subconscious cognitive traps is the highest leverage way to upgrade your decision making.',
};
