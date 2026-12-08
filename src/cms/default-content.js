import bundledPosts from '../blog-posts.json'
import { caseStudies as bundledCaseStudies } from '../case-studies'
import { industries as bundledIndustries, servicePillars as bundledServicePillars } from '../content'
import { emptyTiptapDocument } from './article-content'

export const defaultSiteContent = {
  home: {
    hero: {
      kicker: 'Cloud transformation',
      lineOne: 'Cloud, built',
      lineTwoPrefix: 'with',
      emphasis: 'clarity.',
      description: 'A Google Cloud Premier Partner, AWS Managed Service Provider, and Microsoft Solutions Partner. Sieger helps companies build, optimize, and scale securely across the cloud.',
      cta: 'Discuss your next move',
    },
    intro: {
      kicker: 'ONE PARTNER, EVERY CLOUD',
      title: 'Complex technology.',
      subtitle: 'A remarkably clear path forward.',
      paragraphOne: 'Sieger integrates leading cloud platforms, AI models and data technologies into systems built for measurable business outcomes. From architecture and migration to secure daily operations, one certified team owns the path from idea to production.',
      paragraphTwo: 'Founded in 2021, we work from Tokyo, Shanghai, Hong Kong, Singapore and Dubai—bringing local context to one consistent global delivery standard.',
      cta: 'Meet Sieger',
    },
  },
  journal: {
    kicker: 'SIEGER JOURNAL',
    title: 'Ideas for the',
    emphasis: 'next architecture.',
    label: '最新情報',
    description: 'Platform news, practical cloud guidance and field notes from across the markets we serve.',
    previewTitle: 'Signals worth paying attention to.',
  },
  services: {
    preview: {
      label: 'サービス',
      title: 'From first decision to daily operation.',
      description: 'Five connected service pillars. One accountable team.',
    },
    hero: {
      kicker: 'SERVICE MODEL',
      lineOne: 'One team.',
      lineTwoPrefix: 'Five',
      emphasis: 'disciplines.',
      label: 'サービス',
      description: 'A connected operating model from strategy and architecture to migration, data and round-the-clock management.',
    },
    detail: {
      cta: 'Speak with our team',
    },
    items: bundledServicePillars,
    outcomes: {
      label: '成果',
      title: 'Better systems show up in the numbers.',
      items: [['30%', 'Lower infrastructure cost'], ['74%', 'Higher employee satisfaction'], ['50%', 'Shorter recovery time'], ['60%', 'Greater deployment efficiency']],
    },
    migration: {
      label: '移行プロセス',
      title: 'A measured way forward.',
      description: 'Our migration framework replaces uncertainty with five clear stages.',
      steps: ['Assessment & discovery', 'Cloud foundation build', 'Automation & containerization', 'Infrastructure optimization', 'Migration validation'],
    },
  },
  industries: {
    preview: {
      kicker: 'PROVEN IN THE REAL WORLD',
      label: '業界',
      title: 'Built for pressure, wherever it appears.',
      cta: 'Read the field note',
    },
    hero: {
      kicker: 'INDUSTRIES',
      lineOne: 'Experience shaped',
      lineTwoPrefix: 'by',
      emphasis: 'real pressure.',
      label: '業界別ソリューション',
      description: 'We understand the performance, security and data realities behind fast-moving digital businesses.',
    },
    detailEmphasis: 'without limits.',
    detail: {
      kicker: 'INDUSTRY',
      pressureLabel: 'THE PRESSURE',
      pressureTitle: 'What the business is up against.',
      outcomeLabel: 'THE OUTCOME',
      outcomeTitle: 'What changes with the right foundation.',
      caseLabel: 'SELECTED CASE / 合作案例',
    },
    items: bundledIndustries,
  },
  caseStudies: {
    preview: {
      kicker: 'CUSTOMER STORIES',
      lineOne: 'Global ambition.',
      emphasis: 'Proven in production.',
      description: 'Meet the organizations building with cloud infrastructure, data, and AI.',
      cta: 'Explore all case studies',
    },
    hero: {
      kicker: 'CUSTOMER STORIES',
      lineOne: 'Built for every',
      emphasis: 'critical moment.',
      label: '導入事例',
      description: 'Explore our customers across cloud infrastructure, data, and enterprise AI.',
    },
    intro: {
      kicker: 'CUSTOMER SPOTLIGHT',
      lineOne: 'Real systems.',
      lineTwo: 'Measurable confidence.',
      description: 'From game launches and biopharma platforms to intelligent operations and AI cloud computers, discover the businesses behind the technology.',
    },
    detail: {
      cardCta: 'Read the case study',
      storyLabel: 'CUSTOMER STORY',
      brandLabel: 'Google Cloud customer story',
      clientLabel: 'CLIENT',
      aboutLabel: 'ABOUT THE CLIENT',
      challengeLabel: 'THE CHALLENGE',
      challengeTitle: 'What the business needed to solve.',
      solutionLabel: 'THE SOLUTION',
      solutionTitle: 'Architecture designed for production.',
      resultsLabel: '成果',
      resultsTitle: 'What changed with the right foundation.',
      productsLabel: 'PRODUCTS USED',
      productsTitleLineOne: 'Google Cloud,',
      productsTitleLineTwo: 'composed as one.',
      nextLabel: 'NEXT CUSTOMER STORY',
    },
    items: bundledCaseStudies,
  },
  contact: {
    kicker: 'CONTACT SIEGER',
    title: 'Let’s make your',
    titleSecond: 'next move',
    emphasis: 'clear.',
    description: 'Tell us where you are today and what you want to change. A cloud specialist will get back to you.',
    email: 'sales@sieger-global.com',
  },
  closingCta: {
    kicker: 'YOUR NEXT MOVE',
    title: 'Make the cloud',
    titleSecond: 'feel',
    emphasis: 'simple.',
    description: 'Tell us what is slowing you down. Our cloud specialists will help you identify the clearest way forward.',
    button: 'Start a conversation',
  },
  footer: {
    tagline: 'Cloud technology,\nmade remarkably clear.',
    copyright: '© 2026 Sieger PTE. LTD.',
    locations: 'Hong Kong · Shanghai · Tokyo · Singapore · Dubai',
  },
}

export const defaultPosts = bundledPosts.map((post, index) => ({
  ...post,
  status: 'published',
  featured: index === 0,
  sortOrder: 1000 - index,
}))

export const emptyArticle = () => ({
  slug: '',
  title: '',
  date: new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()).replaceAll('/', '.'),
  publishedAt: new Date().toISOString(),
  readTime: '阅读 3 分钟',
  type: '洞察',
  excerpt: '',
  sourceUrl: '',
  blocks: [{ type: 'paragraph', text: '' }],
  content: emptyTiptapDocument(),
  bodyHtml: '',
  status: 'draft',
  featured: false,
  cover: null,
  sortOrder: Date.now(),
})
