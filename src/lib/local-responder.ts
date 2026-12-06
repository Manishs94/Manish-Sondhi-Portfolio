// Built-in answers for the portfolio assistant, used when the AI is switched off or unavailable.
// Written in Manish's first-person voice, like the AI. Everything is assembled from the knowledge
// base, so it says nothing the site doesn't.
import {
  profile,
  knowledgeExperience as jobs,
  knowledgeCaseStudies as caseStudies,
  knowledgeSideProjects as sideProjects,
  knowledgeCertifications as certifications,
  type KnowledgeCaseStudy,
} from './portfolio-knowledge-base.js';

export interface AssistantLink {
  label: string;
  href: string;
}

export interface LocalAnswer {
  content: string;
  links?: AssistantLink[];
  suggestions?: string[];
}


const shorten = (text: string, max = 200) => {
  const lead = text.split(' — ')[0].trim();
  const base = lead.length >= 60 ? lead : text;
  return base.length <= max ? base : `${base.slice(0, max).replace(/\s+\S*$/, '')}…`;
};
const firstSentence = (text: string) => text.split(/(?<=\.)\s/)[0];
const bullets = (items: string[]) => items.map((i) => `• ${i}`).join('\n');
const caseLink = (c: KnowledgeCaseStudy): AssistantLink => ({ label: c.title, href: c.path });
const byPath = (...paths: string[]) =>
  paths.map((p) => caseStudies.find((c) => c.path === p)).filter((c): c is KnowledgeCaseStudy => Boolean(c));

const findJob = (company: string) => jobs.find((j) => j.company.toLowerCase().includes(company));
const highlightsOf = (job: (typeof jobs)[number]) => job.highlights.flatMap((g) => g.items);

// --- case study matching -------------------------------------------------------------------
const STOP = new Set(
  'the and for with from its own each one two before into that this than a an to of in on as is it be by or not what how who why tell about me more show his him you your yours does did do walk through'.split(' ')
);
// Words shared by many titles count for less, so "Cync" alone routes to the job, not a case study.
const WEAK = new Set(['collateral', 'design', 'system', 'systems', 'platform', 'management', 'loan', 'loans', 'work', 'project', 'advance', 'role', 'roles']);
// Company names alone should reach the role overview, not one case study.
const COMPANY = new Set(['va', 'cync', 'bank', 'america', 'boa']);

const tokens = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/[\s-]+/)
    .filter((t) => t.length > 1 && !STOP.has(t));

const caseKeywords = caseStudies.map((c) => new Set(tokens(`${c.title} ${c.path.split('/').pop()}`)));

const matchCaseStudies = (question: string) => {
  const words = new Set(tokens(question));
  const scored = caseStudies
    .map((c, i) => {
      let score = 0;
      caseKeywords[i].forEach((k) => {
        if (words.has(k) || words.has(k.replace(/s$/, ''))) score += COMPANY.has(k) ? 0.25 : WEAK.has(k) ? 0.5 : 1;
      });
      return { c, score };
    })
    .filter((s) => s.score >= 1)
    .sort((a, b) => b.score - a.score);
  if (!scored.length) return [];
  return scored.filter((s) => s.score === scored[0].score).map((s) => s.c);
};

// --- answers ---------------------------------------------------------------------------------
const FOLLOW_UPS = {
  start: ['Give me a quick overview of your work', 'What are your strongest case studies?', 'What role are you looking for next?'],
};

const overview = (): LocalAnswer => ({
  content: `I'm a product designer with 9+ years owning design strategy across complex, regulated enterprise platforms — financial services, lending, and government health systems. I work at the intersection of design, product, and engineering: resolving architectural ambiguity before it costs engineering cycles, defining interaction models that become the implementation baseline, and building systems other teams build on.\n\nRight now I'm a ${profile.currentRole}.`,
  links: [
    { label: 'Experience', href: '/experience' },
    { label: 'All work', href: '/portfolio' },
  ],
  suggestions: ['What are your strongest case studies?', 'How do you design human-in-the-loop systems?', 'What role are you looking for next?'],
});

const experienceList = (): LocalAnswer => ({
  content: `I've spent 9+ years in product design:\n\n${bullets(jobs.map((j) => `${j.title}, ${j.company} (${j.period})`))}`,
  links: [{ label: 'Full experience', href: '/experience' }],
  suggestions: ['What do you do at Infinite Computer Solutions?', 'What did you do at Cync?', 'Tell me about Bank of America'],
});

const JOB_CASES: Record<string, string[]> = {
  infinite: ['/work/veteran-exam-scheduling-portal', '/work/va-operations-design-system'],
  cync: ['/work/cync-collateral-platform', '/work/cync-advance-analytics', '/work/cync-design-system'],
  'bank of america': ['/work/bank-of-america-mobile-banking'],
};

const jobDetail = (key: string): LocalAnswer | null => {
  const job = findJob(key);
  if (!job) return null;
  const related = byPath(...(JOB_CASES[key] ?? []));
  const concept =
    key === 'bank of america'
      ? '\n\nThe Bill Pay case study on this site is a concept redesign, not production work.'
      : '';
  return {
    content: `${/present/i.test(job.period) ? "I'm a" : /^founding/i.test(job.title) ? 'I was the' : 'I was a'} ${job.title} at ${job.company} (${job.period}, ${job.location}).\n\n${firstSentence(job.description)}\n\nA few highlights:\n${bullets(
      highlightsOf(job).slice(0, 3).map((h) => shorten(h))
    )}${concept}`,
    links: [...related.map(caseLink), { label: 'Full experience', href: '/experience' }],
    suggestions: related.length ? [`Walk me through ${related[0].title}`] : ['Show me the strongest case studies'],
  };
};

const caseDetail = (c: KnowledgeCaseStudy): LocalAnswer => {
  const parts = [`${c.title}\n\n${c.summary}`];
  if (c.overview?.challenge) parts.push(`Problem: ${shorten(c.overview.challenge, 260)}`);
  if (c.overview?.solution) parts.push(`Approach: ${shorten(c.overview.solution, 260)}`);
  if (c.facts.length) parts.push(bullets(c.facts.slice(0, 3)));
  return {
    content: parts.join('\n\n'),
    links: [{ label: 'Read the case study', href: c.path }],
    suggestions: ['What other case studies do you have?', 'How do you design human-in-the-loop systems?'],
  };
};

const caseChoice = (matches: KnowledgeCaseStudy[]): LocalAnswer => ({
  content: `A few case studies fit that:\n\n${bullets(matches.slice(0, 5).map((c) => c.title))}`,
  links: matches.slice(0, 5).map(caseLink),
});

const featured = (): LocalAnswer => {
  const picks = byPath(
    '/work/veteran-exam-scheduling-portal',
    '/work/cync-collateral-platform',
    '/work/cync-advance-analytics',
    '/work/bank-of-america-mobile-banking'
  );
  return {
    content: `If you only have a few minutes, I'd start with these:\n\n${bullets(picks.map((c) => `${c.title}: ${shorten(c.summary, 140)}`))}\n\nThere are ${caseStudies.length} case studies in all, grouped by product on my portfolio page.`,
    links: [...picks.map(caseLink), { label: 'All work', href: '/portfolio' }],
    suggestions: picks.slice(0, 2).map((c) => `Walk me through ${c.title}`),
  };
};

// Matching bullets are quoted nearly whole: the matched detail often sits after the first clause.
const highlightsMatching = (pattern: RegExp, limit = 3) =>
  jobs
    .flatMap((j) => highlightsOf(j).map((h) => ({ h, company: j.company })))
    .filter(({ h }) => pattern.test(h))
    .slice(0, limit)
    .map(({ h, company }) => `${h.length <= 340 ? h : `${h.slice(0, 340).replace(/\s+\S*$/, '')}…`} (${company})`);

const humanInTheLoop = (): LocalAnswer => ({
  content: `This is the work I care most about: decision systems where software calculates or suggests, and a person stays accountable for the call. Some examples:\n\n${bullets(
    highlightsMatching(/override|natural-language rule|automated valuation/i)
  )}`,
  links: byPath('/work/fleet-financing', '/work/borrowing-base-certificate', '/work/appraisal').map(caseLink),
  suggestions: ['Walk me through Fleet Financing', 'What tools do you use?'],
});

const designSystems = (): LocalAnswer => ({
  content: `Design systems are a big part of my work:\n\n${bullets(highlightsMatching(/design system|component system|table system/i))}`,
  links: byPath('/work/cync-design-system', '/work/va-operations-design-system').map(caseLink),
  suggestions: ['Walk me through the VA design system', 'Show me the strongest case studies'],
});

const accessibility = (): LocalAnswer => ({
  content: `Accessibility (WCAG 2.1 AA) is part of how I design, not a pass at the end. Where it shows up in my work:\n\n${bullets(
    highlightsMatching(/WCAG|14px minimum/i)
  )}`,
  links: [{ label: 'Experience', href: '/experience' }],
});

const skills = (): LocalAnswer => ({
  content: `What I'm strongest at:\n${bullets(profile.coreSkills.slice(0, 10))}\n\nDay to day I work in ${profile.tools.join(', ')}.`,
  links: [{ label: 'Experience and skills', href: '/experience' }],
  suggestions: ['What certifications do you have?', 'How do you use AI in your work?'],
});

const credentials = (): LocalAnswer => ({
  content: `I have a ${profile.education.map((e) => `${e.degree} from ${e.institution}`).join('; ')}.\n\nCertifications:\n${bullets(
    certifications.map((c) => `${c.title} (${c.issuer}${c.issued ? `, ${c.issued}` : ''})`)
  )}`,
  links: [{ label: 'See certificates', href: '/experience' }],
});

const aiTools = (): LocalAnswer => ({
  content: `I use AI tools every day, with a person (me) checking the output:\n\n${bullets(highlightsMatching(/Claude|ChatGPT|Figma Make|Figma agent/i, 3))}`,
  links: [{ label: 'Experience', href: '/experience' }],
  suggestions: ['How do you design human-in-the-loop systems?'],
});

const fit = (): LocalAnswer => ({
  content: `I'm looking for ${profile.lookingFor.charAt(0).toLowerCase()}${profile.lookingFor.slice(1)}\n\nWhat I'd bring:\n${bullets([
    '9+ years on complex, regulated platforms in lending, financial services, and government health',
    'Human-in-the-loop decision design: override-with-rationale, AI-assisted rule entry, audit-ready surfaces',
    'Design systems at scale, including a 60+ component system across concurrent engineering teams',
  ])}`,
  links: [
    { label: 'Contact', href: '/contact' },
    { label: 'LinkedIn', href: profile.contact.linkedin },
  ],
  suggestions: ['What are your strongest case studies?', 'Give me a quick overview of your work'],
});

const contact = (): LocalAnswer => ({
  content: `I'd be glad to hear from you. The contact form on this site comes straight to me, or you can find me on LinkedIn.`,
  links: [
    { label: 'Contact form', href: '/contact' },
    { label: 'LinkedIn', href: profile.contact.linkedin },
  ],
});

const sideProjectList = (): LocalAnswer => ({
  content: `Alongside the case studies I have ${sideProjects.length} smaller builds and experiments, each with a live link:\n\n${bullets(
    sideProjects.slice(0, 6).map((p) => p.title)
  )}`,
  links: [
    ...sideProjects.slice(0, 3).map((p) => ({ label: p.title, href: p.liveUrl })),
    { label: 'All side projects', href: '/portfolio#side-projects' },
  ],
});

const notCovered = (): LocalAnswer => ({
  content: `That's something I'd rather talk about directly, so the contact form is the best route. Happy to tell you about my experience, case studies, design approach, or skills here.`,
  links: [{ label: 'Contact form', href: '/contact' }],
  suggestions: FOLLOW_UPS.start,
});

const menu = (): LocalAnswer => ({
  content: `Ask me about my experience, case studies, design approach, or skills. Here are a few places to start:`,
  suggestions: ['Give me a quick overview of your work', 'What are your strongest case studies?', 'What did you design for the VA?', 'What role are you looking for next?'],
});

const has = (q: string, ...terms: (string | RegExp)[]) =>
  terms.some((t) => (typeof t === 'string' ? q.includes(t) : t.test(q)));

export function answerLocally(question: string): LocalAnswer {
  const q = ` ${question.toLowerCase().replace(/[^\w\s'-]/g, ' ').replace(/\s+/g, ' ')} `;

  if (has(q, /\b(salary|compensation|pay rate|hourly rate|visa|sponsorship|relocat\w*|married|religion)\b/)) return notCovered();
  if (has(q, /^\s*(hi|hello|hey|yo|good (morning|afternoon|evening))\b/) && q.trim().split(' ').length <= 3) return menu();
  if (has(q, 'contact', 'reach', 'email', 'get in touch', 'linkedin', 'phone', 'schedule', 'interview')) return contact();

  const cases = matchCaseStudies(question);
  if (cases.length === 1) return caseDetail(cases[0]);
  if (cases.length > 1) return caseChoice(cases);

  if (has(q, 'infinite', 'mde4vets', ' va ', 'veteran', 'federal', 'government', 'loyalsource')) return jobDetail('infinite')!;
  if (has(q, 'cync')) return jobDetail('cync')!;
  if (has(q, 'bank of america', ' boa ', 'bofa', 'bill pay')) return jobDetail('bank of america')!;
  if (has(q, 'freelance', 'innovative design', 'startup')) return jobDetail('innovative')!;

  if (has(q, 'side project', 'live demo', 'demo', 'github', 'source code', 'experiment')) return sideProjectList();
  if (has(q, 'human-in-the-loop', 'human in the loop', 'hitl', 'overrid', 'rationale', 'decision', 'explainab')) return humanInTheLoop();
  if (has(q, ' ai ', 'claude', 'chatgpt', 'figma make', 'llm', 'artificial')) return aiTools();
  if (has(q, 'design system', 'component')) return designSystems();
  if (has(q, 'accessib', 'wcag', 'a11y', 'screen reader')) return accessibility();
  if (has(q, 'certif', 'education', 'degree', 'course', 'university', 'college')) return credentials();
  if (has(q, 'skill', 'tool', 'stack', 'figma', 'software', 'technolog')) return skills();
  if (has(q, 'hire', 'hiring', 'fit', 'looking for', 'next role', 'available', 'open to', 'why should', 'strength', 'recruit')) return fit();
  if (has(q, 'case stud', 'project', 'portfolio', 'work sample', 'strongest', 'best work', 'examples', 'show me')) return featured();
  if (has(q, 'experience', 'career', 'background', 'history', 'roles', 'jobs', 'worked', 'resume')) return experienceList();
  if (has(q, 'overview', 'about', 'summary', 'who is', 'introduc', 'tell me', 'quick')) return overview();

  return menu();
}
