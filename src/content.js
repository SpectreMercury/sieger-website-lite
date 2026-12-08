export const cloudPlatforms = [
  {
    slug: 'google-cloud',
    eyebrow: 'Google Cloud',
    title: 'Turn Google’s technology into business momentum.',
    jp: '技術を、前進する力へ。',
    intro: 'Premier Partner expertise across GCE, GKE, BigQuery, and AI-ready infrastructure for Gemini Enterprise Agent Platform workloads.',
    tone: '#4285F4',
    stats: [['BigQuery', 'Real-time analytics'], ['GKE', 'Scalable microservices'], ['Gemini Enterprise', 'Enterprise agents']],
    sections: [
      ['Technical expertise', 'Modernize data warehouses, build resilient GKE platforms and deploy governed enterprise agents with Gemini Enterprise Agent Platform.'],
      ['Billing optimization', 'Access flexible payment terms, local or USD invoicing, exclusive discount tiers and proactive cost guidance.'],
      ['Seamless migration', 'Move from legacy and monolithic architectures to containerized, observable cloud foundations with modern CI/CD.'],
    ],
    useCases: ['Data warehouse modernization', 'AI & machine learning', 'Application modernization'],
  },
  {
    slug: 'azure',
    eyebrow: 'Microsoft Azure',
    title: 'Make Microsoft cloud work as one connected system.',
    jp: 'つながる環境、ひろがる可能性。',
    intro: 'Microsoft Solutions Partner expertise for Azure compute, networking, and data services, with landing zones ready for Microsoft Foundry workloads.',
    tone: '#0078d4',
    stats: [['Hybrid', 'Cloud architecture'], ['Entra', 'Identity & access'], ['Azure AI', 'Applied intelligence']],
    sections: [
      ['Cloud foundations', 'Establish secure landing zones, governance and scalable network patterns for a dependable Azure environment.'],
      ['Workload modernization', 'Modernize applications and data while maintaining the compatibility your teams depend on.'],
      ['Operations & support', 'Improve visibility, performance and cost with hands-on managed cloud support.'],
    ],
    useCases: ['Hybrid cloud', 'Microsoft ecosystem', 'Secure modernization'],
  },
  {
    slug: 'aws',
    eyebrow: 'Amazon Web Services',
    title: 'Operate AWS with less friction and more control.',
    jp: 'クラウド運用に、確かな基準を。',
    intro: 'As an AWS Managed Service Provider, we architect and operate EC2, EKS, and data platforms—including infrastructure for Bedrock and AgentCore deployments.',
    tone: '#ff9900',
    stats: [['WAF', 'Architecture reviews'], ['24/7', 'Managed monitoring'], ['FinOps', 'Continuous savings']],
    sections: [
      ['Well-Architected reviews', 'Assess operational excellence, security, reliability, performance, cost and sustainability against the six AWS pillars.'],
      ['Managed operations', 'Get proactive monitoring, incident response and direct access to cloud engineers who understand your environment.'],
      ['Commercial flexibility', 'Simplify procurement with assisted contracting, bank transfers, compliant invoices and optimized pricing.'],
    ],
    useCases: ['Global workload delivery', 'Resilient infrastructure', 'Cost governance'],
  },
  {
    slug: 'mongodb',
    eyebrow: 'MongoDB',
    title: 'Give modern applications a data layer built to move.',
    jp: 'アプリケーションデータを、もっと自由に。',
    intro: 'Design and operate secure MongoDB application data platforms for globally distributed services, AI retrieval, analytics, and rapid product growth.',
    tone: '#47a248',
    stats: [['Atlas', 'Managed data platform'], ['Vector', 'AI-ready retrieval'], ['Global', 'Distributed services']],
    sections: [
      ['Application data architecture', 'Shape schemas, indexes, access patterns, and service boundaries around the way your product actually works.'],
      ['AI-ready retrieval', 'Connect governed operational data to vector search and retrieval workflows without creating another data silo.'],
      ['Managed reliability', 'Improve security, observability, scaling, backup, and recovery with an operating model built for production.'],
    ],
    useCases: ['AI knowledge systems', 'Global applications', 'Operational analytics'],
  },
  {
    slug: 'other-cloud',
    eyebrow: 'Multi-cloud',
    title: 'A cloud strategy shaped around your business.',
    jp: '選択肢を、強さに変える。',
    intro: 'Multi-cloud and hybrid architectures for CDN, connectivity, security, and cost optimization across providers.',
    tone: '#4a76a8',
    stats: [['CDN', 'Global acceleration'], ['IDC', 'Infrastructure options'], ['Multi-cloud', 'Vendor freedom']],
    sections: [
      ['Platform selection', 'Compare infrastructure by technical fit, regional coverage, resilience, compliance and total cost.'],
      ['Integrated architecture', 'Connect cloud and on-premise environments through secure, observable and maintainable patterns.'],
      ['One operating model', 'Create consistent governance and support across a heterogeneous technology estate.'],
    ],
    useCases: ['Regional expansion', 'Edge delivery', 'Vendor diversification'],
  },
]

export const aiModels = [
  {
    slug: 'gemini',
    eyebrow: 'Google Gemini',
    title: 'Put multimodal intelligence to work.',
    jp: '知性を、日々の仕事へ。',
    intro: 'Build, scale, govern, and optimize enterprise agents with Gemini Enterprise Agent Platform, then prototype quickly in Google AI Studio.',
    tone: '#3977ea',
    stats: [['Gemini', 'Reasoning & coding'], ['Veo', 'Video generation'], ['Imagen', 'Visual creation']],
    sections: [
      ['World-class models', 'Apply current multimodal models to language, code, image, audio and video workflows.'],
      ['Agentic platform', 'Search enterprise information, orchestrate workflows and build no-code custom agents.'],
      ['Enterprise control', 'Visualize, secure, audit and govern agents while meeting compliance and sovereignty requirements.'],
    ],
    useCases: ['Workplace agents', 'Creative production', 'Knowledge discovery'],
  },
  {
    slug: 'openai',
    eyebrow: 'OpenAI',
    title: 'Build experiences that understand, create and act.',
    jp: 'アイデアから、実装へ。',
    intro: 'Integrate leading language, reasoning, multimodal and media models into secure, production-ready business applications.',
    tone: '#10a37f',
    stats: [['GPT', 'Multimodal intelligence'], ['Agents', 'Workflow automation'], ['Media', 'Image & video']],
    sections: [
      ['Product integration', 'Design useful AI features around real user needs, measurable outcomes and dependable fallbacks.'],
      ['Secure architecture', 'Connect models to enterprise data and tools with access controls, observability and evaluation.'],
      ['Production operations', 'Optimize latency, quality and cost once your AI system meets real users.'],
    ],
    useCases: ['AI-native products', 'Process automation', 'Intelligent support'],
  },
  {
    slug: 'claude',
    eyebrow: 'Anthropic Claude',
    title: 'Reliable reasoning for serious work.',
    jp: '複雑な仕事を、明快に。',
    intro: 'Deploy Claude on Amazon Bedrock or Google Cloud for advanced reasoning, coding, high-context workflows, and autonomous agents.',
    tone: '#8d6e63',
    stats: [['Reasoning', 'Complex analysis'], ['Context', 'Long documents'], ['Code', 'Engineering support']],
    sections: [
      ['Enterprise knowledge', 'Analyze complex documents and synthesize information across large internal knowledge bases.'],
      ['Agent workflows', 'Build dependable assistants with thoughtful tool use, controls and human review.'],
      ['Developer productivity', 'Accelerate planning, implementation and maintenance across software teams.'],
    ],
    useCases: ['Document intelligence', 'Customer operations', 'Software engineering'],
  },
  {
    slug: 'other-models',
    eyebrow: 'MiniMax & open models',
    title: 'Choose the right model, not just the loudest one.',
    jp: '目的に合わせて、最適な知性を。',
    intro: 'Bring MiniMax and specialist models into governed systems when text, expressive speech, video, regional language, or deployment economics demand a better fit.',
    tone: '#537aa3',
    stats: [['Open', 'Flexible deployment'], ['Specialist', 'Task-specific quality'], ['Evaluated', 'Measured selection']],
    sections: [
      ['Model evaluation', 'Compare quality, latency, security and total cost against your own tasks and data.'],
      ['Flexible deployment', 'Select hosted, private and open-weight approaches according to risk and operating needs.'],
      ['Unified operations', 'Monitor and govern a mixed model portfolio through consistent standards.'],
    ],
    useCases: ['Private AI', 'Regional language', 'Cost-sensitive scale'],
  },
]

export const aiServiceMatrix = [
  {
    service: 'Gemini Enterprise Agent Platform',
    cloud: 'Google Cloud',
    copy: 'An open enterprise platform for building, scaling, governing, and optimizing agents grounded in business data.',
  },
  {
    service: 'Google AI Studio',
    cloud: 'Google Cloud',
    copy: 'A lightweight, browser-based workspace for rapid model validation, prompt design, and API prototyping.',
  },
  {
    service: 'Claude',
    cloud: 'Amazon Web Services',
    copy: 'AWS-native access through Amazon Bedrock for long-context reasoning, secure deployment, and agent workflows.',
  },
  {
    service: 'Claude',
    cloud: 'Google Cloud',
    copy: 'Claude on Google Cloud combines advanced reasoning with enterprise data, infrastructure, and cross-cloud flexibility.',
  },
  {
    service: 'OpenAI',
    cloud: 'Microsoft Azure',
    copy: 'Enterprise access to GPT and agent capabilities through Azure architecture, identity, security, and compliance controls.',
  },
]

export const geminiModels = [
  {
    name: 'Lyria 3 Pro',
    type: 'Text-to-music',
    copy: 'Generates high-fidelity, full-length songs up to three minutes long with distinct structures such as verses, choruses, and bridges.',
  },
  {
    name: 'Veo 3.1',
    type: 'Text-to-video',
    copy: 'Creates high-quality, long-form, physically accurate cinematic video with precise creative control.',
  },
  {
    name: 'Gemini 3 Pro Image · Gemini 3.1 Flash Image',
    type: 'Image generation',
    copy: 'Uses native multimodal reasoning for complex image generation, editing, and visual production workflows.',
  },
  {
    name: 'Gemini 3.1 Pro · Gemini 3.5 Flash · Gemini 3.1 Flash-Lite',
    type: 'Multimodal intelligence',
    copy: 'Supports advanced language, complex reasoning, coding, and general agentic understanding.',
  },
]

export const geminiPlatformLayers = [
  ['Build', ['Agent Development Kit', 'Agent Studio', 'Model Garden', 'MCP & tools', 'RAG & grounding']],
  ['Scale', ['Agent Runtime', 'Agent Sessions', 'Agent Sandbox', 'Memory Bank']],
  ['Govern', ['Agent Gateway', 'Agent Identity', 'Agent Policy', 'Agent Security']],
  ['Optimize', ['Agent Evaluation', 'Agent Simulation', 'Agent Observability', 'Agent Optimizer']],
]

export const aiStudioReasons = [
  ['No complex configuration', 'A browser-based IDE removes local setup so teams can prompt, test, and compare Gemini models immediately.'],
  ['Instant API key generation', 'Generate API keys in seconds and connect Gemini to local code or frameworks such as LangChain and LlamaIndex.'],
  ['Smooth enterprise upgrade path', 'Move successful prototypes into Gemini Enterprise Agent Platform for collaboration, compliance, fine-tuning, and production operations.'],
]

export const claudeModels = [
  {
    name: 'Claude Opus 4.8',
    copy: 'An ultimate-tier model for expert reasoning, complex problem solving, advanced coding, scientific discovery, and multi-step autonomous agents.',
  },
  {
    name: 'Claude Fable 5',
    copy: 'A next-generation model for interactive simulations, rich narrative synthesis, multi-agent scenarios, and high-fidelity instruction following.',
  },
  {
    name: 'Claude Sonnet 5',
    copy: 'A versatile model for rapid expert reasoning, full-stack development, real-time data analysis, and autonomous task orchestration.',
  },
]

export const openAiModels = [
  {
    name: 'GPT-5.6 Sol',
    type: 'Flagship intelligence',
    copy: 'OpenAI’s flagship model for complex professional work, advanced reasoning, coding, knowledge workflows, and demanding agent systems.',
  },
  {
    name: 'GPT-5.6 Terra',
    type: 'Balanced production',
    copy: 'A balanced GPT-5.6 tier for everyday enterprise workloads that need strong intelligence with lower operating cost.',
  },
  {
    name: 'GPT-5.6 Luna',
    type: 'Efficient scale',
    copy: 'The cost-efficient GPT-5.6 tier for latency-sensitive, high-volume applications and production automation.',
  },
]

export const openModelProviders = [
  {
    name: 'MiniMax',
    type: 'Multimodal foundation models',
    copy: 'Text, reasoning, expressive speech, and video capabilities for interactive products and content workflows.',
  },
  {
    name: 'Kling AI',
    type: 'Video generation',
    copy: 'Production-oriented image-to-video and text-to-video generation for marketing, media, and creative operations.',
  },
  {
    name: 'Tencent Cloud AI',
    type: 'Regional AI ecosystem',
    copy: 'Enterprise model, media, speech, and cloud services for products operating across China and global markets.',
  },
  {
    name: 'BytePlus ModelArk',
    type: 'Model access platform',
    copy: 'Managed access to model and agent capabilities with deployment options suited to high-scale digital businesses.',
  },
]

export const minimaxCapabilities = [
  ['Text & reasoning', 'Proprietary models optimized for context-aware, long-context dialogue, interactive roleplay, and empathetic conversations.'],
  ['High-fidelity speech', 'Expressive text-to-speech with realistic voice cloning, emotional inflection, and low-latency real-time interaction.'],
  ['Video generation', 'Cinematic text-to-video generation with stable motion, strong visual consistency, and precise instruction following.'],
]

export const careerJobs = [
  {
    number: '01',
    titleZh: '云技术支持工程师',
    titleEn: 'Cloud Support Engineer',
    overviewZh: '面向真实企业场景的多云技术支持岗位。需要能学习、能排障，也能把复杂问题讲清楚。',
    overviewEn: 'A multi-cloud technical support role focused on real-world enterprise scenarios. We need someone who can learn fast, troubleshoot effectively, and articulate complex technical issues clearly.',
    tags: 'GCP · AWS · Azure | AI + Data + Infra | Multi-cloud Solution',
    responsibilities: [
      ['协助客户解决云产品使用问题，包括部署、配置、监控、调试与故障排查。', 'Assist clients in resolving cloud product issues, including deployment, configuration, monitoring, debugging, and troubleshooting.'],
      ['支持计算、网络、负载均衡、CDN、存储、AI 与大数据等相关云服务场景。', 'Support cloud service scenarios related to compute, networking, load balancing, CDN, storage, AI, and big data.'],
      ['为客户提供稳定、清晰、专业的多云技术支持，推动问题闭环。', 'Provide stable, clear, and professional multi-cloud technical support to drive issues to end-to-end resolution.'],
      ['与团队协作处理复杂技术问题，持续提升服务效率。', 'Collaborate with internal teams to handle complex technical issues and continuously improve service efficiency.'],
      ['跟进新的云技术与工具，保持对多云架构的敏感度。', 'Stay current with emerging cloud technologies and maintain a strong understanding of multi-cloud architecture.'],
    ],
    qualifications: [
      ['具备 GCP 或 AWS 产品使用经验者优先。', 'Hands-on experience with GCP or AWS products is preferred.'],
      ['持有相关云认证或技术支持经验者优先。', 'Relevant cloud certifications or technical support experience are a plus.'],
      ['有互联网应用运维经验，理解 IaC 自动化资源创建。', 'Experience in internet application operations and maintenance, with an understanding of Infrastructure as Code for automated resource creation.'],
      ['沟通协作顺畅，具备问题分析能力。', 'Excellent communication and collaboration skills with strong analytical and problem-solving abilities.'],
      ['对多云环境与技术架构保持兴趣。', 'Passionate about multi-cloud environments and technical architecture.'],
      ['能快速响应用户需求，并给出清晰解决方案。', 'Ability to respond quickly to user needs and articulate clear, actionable solutions.'],
    ],
  },
  {
    number: '02',
    titleZh: '销售代表',
    titleEn: 'Sales Representative',
    overviewZh: '面向企业客户的多云产品销售岗位。需要能挖掘需求、讲方案、推进成交，也能协调技术与客户把项目真正落地。',
    overviewEn: 'An enterprise sales role focused on multi-cloud solutions. We are looking for someone who can uncover client needs, present solutions, close deals, and coordinate between clients and technical teams to successfully deliver projects.',
    tags: 'GCP · AWS · Azure | AI + Data + Infra | Multi-cloud Solution',
    responsibilities: [
      ['负责公司云服务及相关产品销售，完成阶段性销售目标。', 'Sell company cloud services and related products while achieving milestone sales targets.'],
      ['挖掘潜在客户，理解业务需求并提供匹配的解决方案。', 'Develop prospective clients, understand their business needs, and provide tailored solutions.'],
      ['推进商务沟通、合同签订及收款，协同技术团队完成交付。', 'Drive commercial communication, contracting, and payment while coordinating technical delivery.'],
      ['维护客户关系，持续跟进使用情况并推动复购与增购。', 'Maintain client relationships, track adoption, and develop renewal and expansion opportunities.'],
      ['洞察市场及客户需求，反馈产品建议并优化销售策略。', 'Gain market and customer insights, provide product recommendations, and optimize sales strategies.'],
      ['制定销售计划，协调内部资源，推动项目高效落地。', 'Formulate sales plans, coordinate internal resources, and ensure efficient project execution.'],
    ],
    qualifications: [
      ['全日制本科及以上学历，2 年以上互联网产品销售经验。', 'Bachelor’s degree or above with at least two years of B2B internet product sales experience.'],
      ['具备良好的沟通、表达及商务谈判能力，可独立宣讲产品。', 'Strong communication, presentation, and commercial negotiation skills.'],
      ['目标感强，热爱销售，具备较强的责任心与执行力。', 'Strong target orientation, accountability, and execution.'],
      ['具备市场分析、客户开发及解决方案推广能力。', 'Proven ability in market analysis, lead generation, and solution selling.'],
      ['有团队协作精神、职业素养及持续学习意识。', 'Team spirit, high professional standards, and a continuous learning mindset.'],
      ['有 GCP、AWS 或海外云服务相关经验者优先。', 'Experience with GCP, AWS, or overseas cloud services is highly preferred.'],
    ],
  },
]

export const industries = [
  {
    slug: 'internet',
    name: 'Internet',
    jp: 'インターネット',
    number: '01',
    metric: '70%',
    metricLabel: 'faster peak video loading',
    intro: 'Elastic infrastructure and content delivery for digital products that cannot afford to slow down.',
    challenge: 'Fast-growing products face volatile traffic, cross-region latency, expensive data transfer and little room for downtime.',
    outcome: 'Sieger helped short-video platforms optimize delivery across Google Cloud and AWS, cutting peak loading time by 70% and cross-region transmission cost by 40%.',
    features: ['Global content delivery', 'Autoscaling architecture', 'Cost-aware data transfer', 'Real-time observability'],
    caseTitle: 'Short-video delivery across cloud regions',
    caseBrief: 'A fast-growing video platform needed to absorb volatile peaks while reducing cross-region latency and transfer cost. Sieger redesigned delivery across Google Cloud and AWS around autoscaling, cost-aware routing, and real-time observability.',
    caseResults: [['70%', 'faster peak loading'], ['40%', 'lower cross-region transfer cost']],
  },
  {
    slug: 'game',
    name: 'Game',
    jp: 'ゲーム',
    number: '02',
    metric: '80%',
    metricLabel: 'fewer peak-hour failures',
    intro: 'Low-latency global platforms that keep every session responsive, even when demand spikes.',
    challenge: 'Launches and live events create extreme concurrency while players expect smooth, fair experiences everywhere.',
    outcome: 'Using high-performance GCP resources, advanced load balancing and cross-region deployment, we helped game developers reduce peak failure rates by 80%.',
    features: ['Global game backends', 'Cross-region deployment', 'DDoS protection', 'Live operations data'],
    caseTitle: 'A game platform built for launch-day pressure',
    caseBrief: 'High-concurrency releases were creating avoidable failure risk. Sieger combined high-performance Google Cloud resources, cross-region deployment, load balancing, and live operations data into a more resilient game backend.',
    caseResults: [['80%', 'fewer peak-hour failures'], ['Global', 'cross-region deployment']],
  },
  {
    slug: 'social',
    name: 'Social / IoT',
    jp: 'ソーシャル・IoT',
    number: '03',
    metric: 'M+',
    metricLabel: 'connected devices supported',
    intro: 'Secure, always-on foundations for products built around people, communities and connected devices.',
    challenge: 'Massive connection counts and sensitive user data demand scalable systems, strong security and reliable real-time processing.',
    outcome: 'A scalable and secure cloud foundation enabled an IoT platform to support millions of connected devices while protecting user data.',
    features: ['High-concurrency services', 'Streaming data pipelines', 'Identity & security', 'Device-scale reliability'],
    caseTitle: 'Secure infrastructure for millions of connected devices',
    caseBrief: 'An IoT platform needed always-on services, streaming data pipelines, and stronger identity controls at device scale. Sieger created a secure foundation that could grow without weakening reliability or data protection.',
    caseResults: [['M+', 'connected devices supported'], ['Always on', 'device-scale reliability']],
  },
  {
    slug: 'finance',
    name: 'Finance',
    jp: '金融',
    number: '04',
    metric: '<1s',
    metricLabel: 'analytical response target',
    intro: 'Trusted cloud and data environments for decisions where speed, security and governance all matter.',
    challenge: 'Financial teams must unify fragmented data and deliver timely insight while meeting demanding security and compliance standards.',
    outcome: 'Fintech teams use our BigQuery and Looker expertise to build precise user profiles, real-time visual analytics and better customer engagement.',
    features: ['Secure data platforms', 'Real-time analytics', 'Compliance architecture', 'Business intelligence'],
    caseTitle: 'Real-time insight for a governed fintech environment',
    caseBrief: 'Fragmented data was slowing customer analysis and decision-making. Sieger used BigQuery and Looker patterns to unify profiles, accelerate visual analytics, and keep governance embedded in the data platform.',
    caseResults: [['<1s', 'analytical response target'], ['Unified', 'customer data view']],
  },
]

export const servicePillars = [
  {
    number: '01',
    title: 'Management Services',
    jp: '運用管理',
    summary: 'Account guidance, technical support and managed operations that stay close to your business.',
    points: ['Detailed usage and billing reports', 'Budget alerts and cost optimization', 'Expert consulting and rapid incident response', '24/7 monitoring with dedicated support'],
  },
  {
    number: '02',
    title: 'Well-Architected Framework',
    jp: '設計評価',
    summary: 'Systematic architecture reviews across the six AWS pillars to reveal risk and improve long-term quality.',
    points: ['Operational excellence', 'Security and reliability', 'Performance efficiency', 'Cost optimization and sustainability'],
  },
  {
    number: '03',
    title: 'DevOps Services',
    jp: '開発運用',
    summary: 'Automated delivery, cloud-native observability and practical ways of working that shorten release cycles.',
    points: ['Managed cloud CI/CD', 'Prometheus and Grafana observability', 'End-to-end professional consulting', 'People and culture training'],
  },
  {
    number: '04',
    title: 'Cloud Migration',
    jp: '移行支援',
    summary: 'A measured path from assessment to modern, automated and optimized cloud infrastructure.',
    points: ['Assessment and discovery', 'Secure cloud foundation build', 'Automation and containerization', 'Optimization and migration validation'],
  },
  {
    number: '05',
    title: 'Data Services',
    jp: 'データ活用',
    summary: 'Unify scattered data, make analysis accessible and turn insight into practical action.',
    points: ['Data collection and integration', 'BigQuery analytics', 'Custom dashboards and CDP foundations', 'Machine learning for prediction and personalization'],
  },
]

export const news = [
  { type: 'Insight', date: '2025.11', title: 'Gemini 3 Officially Launches', desc: 'Redefining enterprise-grade agents and the next generation of applied intelligence.' },
  { type: 'Event', date: '2025.12', title: 'AI-Driven Era', desc: 'Game Globalization Seminar successfully held in Shanghai.' },
]
