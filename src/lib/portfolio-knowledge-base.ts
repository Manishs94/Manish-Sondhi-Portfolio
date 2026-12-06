// What the portfolio assistant knows. Built from the same data the site's pages render, plus
// the resume's summary and skills, so the assistant can't drift from (or exceed) what the site says.
// Shared by the server (Claude system prompt) and the browser (built-in fallback responder).
import { experiences } from '../utils/data/experience.js';
import { certifications } from '../utils/data/certifications.js';
import { caseStudies } from '../utils/data/caseStudies.js';
import { portfolioProjects } from '../utils/data/portfolioProjects.js';

export const profile = {
  name: 'Manish Sondhi',
  headline: 'Staff UX Product Designer · Human-in-the-Loop Decision Systems · Complex, Regulated Platforms',
  currentRole: 'Staff UX Product Designer at Infinite Computer Solutions (since May 2026)',
  summary: [
    'Product designer with 9+ years owning design strategy across complex, regulated enterprise platforms — financial services, lending, and government health systems. Operates at the intersection of design, product, and engineering: resolving architectural ambiguity before it costs engineering cycles, defining interaction models that become the implementation baseline, and building systems other teams build on.',
    'At Cync Software, identified that 11 structurally different collateral types required a single adaptive component system — not 11 separate UIs — and proved it out on the Flood/DataVerify integration, keeping the system coherent as it scaled. At Infinite Computer Solutions, designing UI/UX for MDE4Vets, a VA disability-exam platform, and its Veteran-facing portal on a shared design system, across multiple personas and compliance workflows with direct impact on veterans.',
    'Human-in-the-Loop specialist: override-with-rationale patterns, AI-assisted rule entry, audit-ready decision surfaces. Built and scaled a 60+ component design system across concurrent engineering teams. Uses Claude, ChatGPT, and Figma Make daily for IA, discovery, and prototyping.',
  ],
  coreSkills: [
    'Platform Infrastructure & Foundational Systems',
    'Cross-Functional Product Leadership',
    'Systems Thinking & Integration Design',
    'Reusable Patterns & Design Systems',
    'Interaction & Information Architecture',
    'Usability Research & Validation',
    'AI-Assisted Workflow Design',
    'Roadmap Influence & Stakeholder Alignment',
    'Accessibility (WCAG 2.1 AA)',
    'Regulated & Compliance-Driven UX',
    'End-to-End Journey Architecture',
    'Angular & React Platform UX',
    'Prototype-First Design Strategy',
    'Design Mentorship & Practice Elevation',
  ],
  tools: ['Figma', 'FigJam', 'Claude', 'Copilot', 'ChatGPT', 'Figma Make'],
  education: [{ degree: 'B.S. Information Technology', institution: 'Southern New Hampshire University' }],
  lookingFor:
    'Senior product design and design lead roles at enterprise software companies, regulated-industry platforms, and mission-critical SaaS products.',
  contact: {
    contactPage: '/contact',
    linkedin: 'https://www.linkedin.com/in/manish-sondhi-2b3bb2217/',
  },
};

export interface KnowledgeCaseStudy {
  title: string;
  summary: string;
  path: string;
  categories: string[];
  overview?: { challenge?: string; solution?: string; impact?: string };
  facts: string[];
}

export interface KnowledgeSideProject {
  title: string;
  description: string;
  liveUrl: string;
  codeUrl?: string;
  features: string[];
}

const asList = (c: string[] | string | undefined) => (Array.isArray(c) ? c : c ? [c] : []);

export const knowledgeCaseStudies: KnowledgeCaseStudy[] = caseStudies
  .filter((p) => p.isCaseStudy && p.link.startsWith('/'))
  .map((p) => ({
    title: p.title,
    summary: p.subtitle || p.description,
    path: p.link,
    categories: asList(p.category),
    overview: p.overview,
    facts: (p.metrics ?? []).map((m) => `${m.label}: ${m.value}`),
  }));

// Side projects carry only what is observable from the project itself; the data file's
// metrics and problem/process copy are unverified, so they stay out of the assistant.
export const knowledgeSideProjects: KnowledgeSideProject[] = portfolioProjects.map((p) => ({
  title: p.title,
  description: p.description,
  liveUrl: p.demoLink ?? p.link,
  codeUrl: p.githubLink,
  features: p.features ?? p.keyFeatures ?? [],
}));

export const knowledgeExperience = experiences.map((e) => ({
  title: e.title,
  company: e.company,
  location: e.location,
  period: e.period,
  description: e.description,
  highlights: e.highlights,
  keyImpact: e.impact.map((i) => i.metric),
}));

export const knowledgeCertifications = certifications.map((c) => ({
  title: c.title,
  issuer: c.issuer,
  issued: c.issued,
  verifyUrl: c.link,
}));

export const sitePages = [
  { label: 'Home', path: '/' },
  { label: 'All work (case studies grouped by product, plus side projects)', path: '/portfolio' },
  { label: 'Experience, skills, education and certifications', path: '/experience' },
  { label: 'Contact form', path: '/contact' },
];

export const portfolioKnowledgeBase = {
  profile,
  experience: knowledgeExperience,
  caseStudies: knowledgeCaseStudies,
  sideProjects: knowledgeSideProjects,
  certifications: knowledgeCertifications,
  sitePages,
};
