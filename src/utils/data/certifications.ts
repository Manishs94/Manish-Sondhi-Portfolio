// Certifications, kept in step with the resume. Used by the Experience page and the portfolio assistant.

export type Certification = {
    title: string;
    issuer: string;
    description?: string;
    issued?: string;
    credentialId?: string;
    link?: string;
    image?: string;
    type: string;
};

export const certifications: Certification[] = [{
    title: 'Google UX Design Professional Certificate',
    issuer: 'Google · Coursera',
    description: 'Comprehensive certification in UX design principles, research methodologies, design thinking, prototyping, wireframing, and usability testing. Covers end-to-end UX design process from problem discovery through testing and iteration.',
    credentialId: 'YFMCQB9B53QO',
    link: 'https://www.coursera.org/account/accomplishments/specialization/YFMCQB9B53QO',
    image: '/lovable-uploads/40a88f6c-2ff7-46f9-a46b-c70eecdba6e3.png',
    type: 'certification'
  },
  {
    title: 'Generative AI for UX Designers',
    issuer: 'Coursera Instructor Network',
    issued: 'Mar 2025',
    description: 'Specialized certification in applying generative AI and ChatGPT to UX design workflows. Covers AI-assisted design workflows, conversational UX patterns, workflow automation, and ethical considerations for responsible AI experiences.',
    credentialId: 'FS4PK9ZJ12M9',
    image: '/certificates/FS4PK9ZJ12M9.jpg',
    link: 'https://www.coursera.org/account/accomplishments/verify/FS4PK9ZJ12M9',
    type: 'certification'
  },
  {
    title: 'Introduction to Claude Cowork',
    issuer: 'Anthropic',
    issued: 'Jul 2026',
    credentialId: 'xikeyg3zxtza',
    image: '/certificates/xikeyg3zxtza.jpg',
    link: 'https://verify.skilljar.com/c/xikeyg3zxtza',
    type: 'certification'
  },
  {
    title: 'Claude Platform 101',
    issuer: 'Anthropic',
    issued: 'Jul 2026',
    credentialId: '3ngki3hviuar',
    image: '/certificates/3ngki3hviuar.jpg',
    link: 'https://verify.skilljar.com/c/3ngki3hviuar',
    type: 'certification'
  },
  {
    title: 'Claude Code 101',
    issuer: 'Anthropic',
    issued: 'Jul 2026',
    credentialId: 'w86dcjcunc5m',
    image: '/certificates/w86dcjcunc5m.jpg',
    link: 'https://verify.skilljar.com/c/w86dcjcunc5m',
    type: 'certification'
  },
  {
    title: 'Claude 101',
    issuer: 'Anthropic',
    issued: 'Jul 2026',
    credentialId: 'yrp29sunnufd',
    image: '/certificates/yrp29sunnufd.jpg',
    link: 'https://verify.skilljar.com/c/yrp29sunnufd',
    type: 'certification'
  },
  {
    title: 'AI Fluency Framework & Foundations',
    issuer: 'Anthropic',
    issued: 'Mar 2026',
    credentialId: 'icstrxtf8mg5',
    image: '/certificates/icstrxtf8mg5.jpg',
    link: 'https://verify.skilljar.com/c/icstrxtf8mg5',
    type: 'certification'
  },
  {
    title: 'Fundamentals of UI/UX Design',
    issuer: 'Microsoft · Coursera',
    issued: 'Apr 2025',
    description: 'Microsoft course covering the fundamentals of UI/UX design.',
    credentialId: 'TEVZ3KW4DW64',
    image: '/certificates/TEVZ3KW4DW64.jpg',
    link: 'https://www.coursera.org/account/accomplishments/records/TEVZ3KW4DW64',
    type: 'certification'
  }];
