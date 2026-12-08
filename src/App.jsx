/** @jsxImportSource @sieger/i18n-runtime */
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Cloud,
  Database,
  Globe2,
  Layers3,
  Menu,
  Network,
  Send,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from 'lucide-react'
import {
  siAmazonwebservices,
  siAnthropic,
  siClaude,
  siGooglegemini,
  siMongodb,
  siOpenai,
} from 'simple-icons/icons'
import { Link, NavLink, Route, Routes, useLocation, useParams } from './router'
import { languageOptions, useLanguage } from './i18n'
import ArticleBody from './cms/ArticleBody'
import { useContent } from './cms/ContentContext'
import {
  aiModels,
  aiServiceMatrix,
  aiStudioReasons,
  careerJobs,
  claudeModels,
  cloudPlatforms,
  geminiModels,
  geminiPlatformLayers,
  minimaxCapabilities,
  openAiModels,
  openModelProviders,
} from './content'
import heroImage from './assets/home/hero-glass.jpg'
import awsManagedServiceBadge from './assets/home/aws-managed-service.png'
import googleCloudSymbol from './assets/home/google-cloud-symbol-2026.svg'
import siegerWordmark from './assets/home/sieger-wordmark.png'
import microsoftSolutionsBadge from './assets/home/microsoft-solutions-lockup.png'
import { CoverImage } from './media'

const googleCredentials = [
  { scope: 'Google Cloud', level: 'PREMIER', label: 'Co-sell & Services Partner', color: '#4285f4' },
  { scope: 'Google Cloud', level: 'COMPETENCY', label: 'Infrastructure', color: '#185abc' },
  { scope: 'Google Cloud', level: 'COMPETENCY', label: 'Telecom, Media & Gaming', color: '#34a853' },
  { scope: 'Google Workspace', level: 'SELECT', label: 'Co-sell & Services Partner', color: '#f9ab00' },
]

const AsiaNetworkMap = lazy(() => import('./AsiaNetworkMap'))
const Admin = lazy(() => import('./cms/Admin'))

function ScrollManager() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

function RevealObserver() {
  const { pathname } = useLocation()
  useEffect(() => {
    const root = document.getElementById('root')
    const seen = new WeakSet()
    const observer = 'IntersectionObserver' in window
      ? new IntersectionObserver(
          (entries) => entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add('is-visible')),
          { threshold: 0.12 },
        )
      : null

    const register = (node) => {
      if (!(node instanceof Element)) return
      const candidates = node.matches('[data-reveal]')
        ? [node, ...node.querySelectorAll('[data-reveal]')]
        : node.querySelectorAll('[data-reveal]')
      candidates.forEach((candidate) => {
        if (seen.has(candidate)) return
        seen.add(candidate)
        if (observer) observer.observe(candidate)
        else candidate.classList.add('is-visible')
      })
    }

    register(root)
    const mutationObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => mutation.addedNodes.forEach(register))
    })
    mutationObserver.observe(root, { childList: true, subtree: true })

    return () => {
      observer?.disconnect()
      mutationObserver.disconnect()
    }
  }, [pathname])
  return null
}

function Brand({ inverse = false }) {
  return (
    <Link className={`brand ${inverse ? 'brand--inverse' : ''}`} to="/" aria-label="Sieger home">
      <img src={siegerWordmark} alt="" />
    </Link>
  )
}
const simpleBrandIcons = {
  'Amazon Web Services': siAmazonwebservices,
  AWS: siAmazonwebservices,
  'Google Gemini': siGooglegemini,
  Gemini: siGooglegemini,
  'Anthropic Claude': siClaude,
  Claude: siClaude,
  Anthropic: siAnthropic,
  OpenAI: siOpenai,
  MongoDB: siMongodb,
}

const genericBrandIcons = {
  'Multi-cloud': Cloud,
  'MiniMax & open models': Network,
  MiniMax: Sparkles,
  Kimi: Network,
  Vidu: Layers3,
  'Happy Horse AI': Zap,
  'Data & Analytics': Database,
  'Security Partners': ShieldCheck,
  'Global Infrastructure': Globe2,
  'Tencent Cloud': Cloud,
  'Alibaba Cloud': Cloud,
  Agora: Network,
  Akamai: Globe2,
  Cloudflare: ShieldCheck,
  'Kling AI': Sparkles,
  'Tencent Cloud AI': Cloud,
  'BytePlus ModelArk': Layers3,
}

function BrandIcon({ name, mono = false }) {
  if (name === 'Google Cloud') {
    return (
      <span className={`brand-icon brand-icon--google-cloud ${mono ? 'brand-icon--mono' : ''}`} data-brand={name} aria-hidden="true">
        <img src={googleCloudSymbol} alt="" />
      </span>
    )
  }


  if (name === 'Microsoft Azure' || name === 'Azure') {
    return (
      <span className={`brand-icon brand-icon--azure ${mono ? 'brand-icon--mono' : ''}`} aria-hidden="true">
        <svg viewBox="0 0 16 16"><path fillRule="evenodd" clipRule="evenodd" d="M15.3702 13.6799L11.3702 1.67989C11.3006 1.47291 11.1652 1.29438 10.9846 1.17159C10.804 1.0488 10.5882 0.988513 10.3702 0.999896H5.63017C5.42052 0.999354 5.21598 1.0647 5.04551 1.18672C4.87504 1.30875 4.74724 1.48127 4.68015 1.67989L0.630165 13.6799C0.577646 13.8346 0.56382 13.9998 0.589943 14.1611C0.616066 14.3225 0.681335 14.4749 0.780007 14.6052C0.878678 14.7354 1.00778 14.8395 1.15598 14.9083C1.30419 14.9771 1.46699 15.0086 1.63017 14.9999H4.56016C4.76809 14.9984 4.97035 14.932 5.13883 14.8101C5.30731 14.6883 5.43363 14.5169 5.50016 14.3199L6.11015 12.5399L9.11015 14.8099C9.28448 14.9362 9.49495 15.0028 9.71018 14.9999H14.3902C14.5517 15.0052 14.7121 14.9712 14.8576 14.901C15.0032 14.8307 15.1295 14.7263 15.2259 14.5965C15.3222 14.4668 15.3856 14.3156 15.4107 14.156C15.4359 13.9963 15.422 13.833 15.3702 13.6799ZM9.75016 14.3399C9.67748 14.3399 9.60693 14.3153 9.55015 14.2699L3.90018 10.0799L3.81016 10.0099H6.81016L6.89017 9.79988L7.89017 7.26988L10.1302 13.8999C10.1482 13.9555 10.1515 14.0148 10.1399 14.072C10.1283 14.1293 10.1022 14.1826 10.064 14.2269C10.0258 14.2711 9.97689 14.3047 9.92191 14.3245C9.86694 14.3443 9.80778 14.3496 9.75016 14.3399ZM14.4201 14.3399H10.7002C10.7749 14.1262 10.7749 13.8935 10.7002 13.6799L6.65018 1.67989H10.3702C10.4408 1.68024 10.5095 1.70258 10.5669 1.74379C10.6242 1.78501 10.6673 1.84308 10.6902 1.9099L14.7402 13.9099C14.7538 13.9597 14.756 14.012 14.7464 14.0628C14.7369 14.1136 14.7159 14.1615 14.6851 14.203C14.6542 14.2444 14.6144 14.2783 14.5685 14.302C14.5226 14.3257 14.4718 14.3387 14.4201 14.3399Z" /></svg>
      </span>
    )
  }

  const simpleIcon = simpleBrandIcons[name]
  if (simpleIcon) {
    return (
      <span className={`brand-icon brand-icon--simple ${mono ? 'brand-icon--mono' : ''}`} data-brand={name} style={{ '--brand-color': `#${simpleIcon.hex}` }} aria-hidden="true">
        <svg viewBox="-1 -1 26 26"><path d={simpleIcon.path} /></svg>
      </span>
    )
  }

  const GenericIcon = genericBrandIcons[name] || Layers3
  return <span className={`brand-icon brand-icon--generic ${mono ? 'brand-icon--mono' : ''}`} aria-hidden="true"><GenericIcon /></span>
}

const navItems = [
  { label: 'Products', to: '/products', mega: true },
  { label: 'Industries', to: '/industries' },
  { label: 'Case Studies', to: '/case-studies' },
  { label: 'Services', to: '/services' },
  { label: 'Partners', to: '/partners' },
  { label: 'About', to: '/about' },
  { label: 'Journal', to: '/blog' },
]

function LanguageSelector() {
  const [open, setOpen] = useState(false)
  const { language, setLanguage } = useLanguage()
  const rootRef = useRef(null)
  const activeLanguage = languageOptions.find(({ code }) => code === language) || languageOptions[0]

  useEffect(() => {
    const closeOnOutsideClick = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [])

  return (
    <div className="language-select" ref={rootRef}>
      <button className="language-select-trigger" type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-haspopup="menu" aria-label="Switch language">
        <Globe2 aria-hidden="true" />
        <span className="language-current-long" data-i18n-ignore>{activeLanguage.label}</span>
        <span className="language-current-short" data-i18n-ignore>{activeLanguage.short}</span>
        <ChevronDown aria-hidden="true" />
      </button>
      <div className={`language-menu ${open ? 'is-open' : ''}`} role="menu" aria-label="Switch language">
        <span className="language-menu-label">Language / 语言</span>
        {languageOptions.map((option) => (
          <button
            type="button"
            role="menuitemradio"
            aria-checked={language === option.code}
            className={language === option.code ? 'active' : ''}
            dir={option.code === 'ar' ? 'rtl' : 'ltr'}
            lang={option.lang}
            key={option.code}
            data-i18n-ignore
            onClick={() => {
              setLanguage(option.code)
              setOpen(false)
            }}
          >
            <span>{option.label}</span>
            <small>{option.short}</small>
            {language === option.code && <Check aria-hidden="true" />}
          </button>
        ))}
      </div>
    </div>
  )
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [productsOpen, setProductsOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    setMenuOpen(false)
    setProductsOpen(false)
  }, [pathname])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    const onKey = (event) => event.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <Brand />
          <nav className="desktop-nav" aria-label="Primary navigation">
            {navItems.map((item) => (
              <div className="nav-item" key={item.to} onMouseEnter={() => item.mega && setProductsOpen(true)} onMouseLeave={() => item.mega && setProductsOpen(false)}>
                <NavLink to={item.to} className={({ isActive }) => (isActive ? 'active' : '')}>
                  {item.label}
                  {item.mega && <ChevronDown size={13} strokeWidth={1.6} />}
                </NavLink>
                {item.mega && productsOpen && <ProductMegaMenu />}
              </div>
            ))}
          </nav>
          <div className="header-actions">
            <LanguageSelector />
            <span className="header-locations">GLOBAL</span>
            <Link className="header-cta" to="/contact">Start a project <ArrowUpRight size={15} /></Link>
            <button className="menu-button" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu /></button>
          </div>
        </div>
      </header>
      <MobileMenu open={menuOpen} close={() => setMenuOpen(false)} />
    </>
  )
}

function ProductMegaMenu() {
  return (
    <div className="mega-menu">
      <div className="mega-intro">
        <span className="kicker light">PRODUCT ECOSYSTEM</span>
        <p>Cloud, AI and enabling technology—assembled around one business outcome.</p>
        <Link to="/products">View all products <ArrowRight size={15} /></Link>
      </div>
      <div>
        <p className="mega-label">Cloud infrastructure</p>
        {cloudPlatforms.map((item) => <Link key={item.slug} to={`/products/cloud/${item.slug}`}><span className="mega-link-label"><BrandIcon name={item.eyebrow} />{item.eyebrow}</span><ArrowUpRight size={14} /></Link>)}
      </div>
      <div>
        <p className="mega-label">AI models</p>
        {aiModels.map((item) => <Link key={item.slug} to={`/products/ai/${item.slug}`}><span className="mega-link-label"><BrandIcon name={item.eyebrow} />{item.eyebrow}</span><ArrowUpRight size={14} /></Link>)}
      </div>
    </div>
  )
}

function MobileMenu({ open, close }) {
  return (
    <div className={`mobile-menu ${open ? 'is-open' : ''}`} aria-hidden={!open}>
      <div className="mobile-menu-top"><Brand inverse /><button onClick={close} aria-label="Close menu"><X /></button></div>
      <nav aria-label="Mobile navigation">
        {navItems.map((item, index) => (
          <Link key={item.to} to={item.to}><span>0{index + 1}</span>{item.label}<ArrowUpRight /></Link>
        ))}
      </nav>
      <div className="mobile-menu-bottom">
        <p>Tokyo · Singapore · Shanghai<br />Hong Kong · Dubai</p>
        <Link to="/contact">sales@sieger-global.com</Link>
      </div>
    </div>
  )
}

function Kicker({ children, light = false }) {
  return <div className={`kicker ${light ? 'light' : ''}`}><span />{children}</div>
}

function SectionTitle({ index, jp, title, copy, light = false }) {
  return (
    <div className={`section-title ${light ? 'section-title--light' : ''}`} data-reveal>
      <div className="section-meta"><span>{index}</span><span>{jp}</span></div>
      <div><h2>{title}</h2>{copy && <p>{copy}</p>}</div>
    </div>
  )
}

function ArrowLink({ to, children, light = false }) {
  return <Link className={`arrow-link ${light ? 'arrow-link--light' : ''}`} to={to}><span>{children}</span><ArrowUpRight size={18} /></Link>
}

function Home() {
  const { siteContent } = useContent()
  const { hero, intro } = siteContent.home
  return (
    <main>
      <section className="hero">
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-copy">
          <Kicker>{hero.kicker}</Kicker>
          <h1><span>{hero.lineOne}</span><span>{hero.lineTwoPrefix} <em>{hero.emphasis}</em></span></h1>
          <div className="hero-copy-bottom">
            <p>{hero.description}</p>
            <ArrowLink to="/contact">{hero.cta}</ArrowLink>
            <HeroCredentialStrip />
          </div>
        </div>
        <div className="hero-visual">
          <img src={heroImage} alt="Blue geometric glass architecture in Tokyo" />
          <div className="hero-image-overlay" />
          <div className="hero-vertical">クラウドを、事業の力へ。</div>
          <div className="hero-coordinate"><span>35.6762° N</span><span>139.6503° E</span></div>
          <div className="hero-seal"><Cloud size={28} /><span>CLOUD<br />CRAFT</span></div>
        </div>
        <a className="scroll-cue" href="#intro"><ArrowDown size={16} /> SCROLL TO DISCOVER</a>
      </section>

      <CredentialsShowcase />

      <section className="intro-section" id="intro">
        <div className="vertical-label">私たちについて</div>
        <div className="intro-heading" data-reveal>
          <Kicker>{intro.kicker}</Kicker>
          <h2>{intro.title}<br /><span>{intro.subtitle}</span></h2>
        </div>
        <div className="intro-copy" data-reveal>
          <p>{intro.paragraphOne}</p>
          <p>{intro.paragraphTwo}</p>
          <ArrowLink to="/about">{intro.cta}</ArrowLink>
        </div>
      </section>

      <Capabilities />
      <TwentyAiShowcase />
      <ServicesPreview />
      <IndustriesPreview />
      <CaseStudiesPreview />
      <GlobalPresence />
      <JournalPreview />
      <ClosingCta />
    </main>
  )
}

function HeroCredentialStrip() {
  return (
    <div className="hero-credential-strip" aria-label="Cloud credentials">
      <span><BrandIcon name="Google Cloud" /><small>Google Cloud</small><b>Premier Partner</b></span>
      <span><BrandIcon name="Microsoft Azure" /><small>Microsoft</small><b>Solutions Partner</b></span>
      <span><BrandIcon name="Amazon Web Services" /><small>AWS</small><b>Managed Service Provider</b></span>
      <span><ShieldCheck /><small>Technical support</small><b>24/7 coverage</b></span>
    </div>
  )
}
function CredentialsShowcase() {
  const { language } = useLanguage()
  const isChinese = language === 'zh' || language === 'zh-Hant'
  return (
    <section className="credentials-showcase">
      <div className="credentials-copy" data-reveal>
        <Kicker>PARTNER CREDENTIALS</Kicker>
        <div className="credentials-copy-main">
          <h2>Recognized by the platforms shaping enterprise technology.</h2>
          <p>Cloud, workspace and industry credentials—presented together as evidence of the expertise behind every engagement.</p>
        </div>
      </div>

      <article className="credential-feature" dir="ltr" aria-label="Google Cloud Telecom, Media and Gaming Competency">
        <div className="credential-feature-partner">
          <img src={googleCloudSymbol} alt="" />
          <span>Google Cloud</span>
        </div>
        <div className="credential-feature-detail">
          <span>FEATURED INDUSTRY COMPETENCY</span>
          <h3>Telecom, Media &amp; Gaming</h3>
        </div>
        <div className="credential-feature-index">
          <strong>COMPETENCY</strong>
        </div>
      </article>

      <div className="credential-ledger" dir="ltr">
        <article className="credential-group credential-group--google">
          <header>
            <div className="credential-group-symbols">
              <img src={googleCloudSymbol} alt="" />
            </div>
            <div><span>GOOGLE ECOSYSTEM</span><strong>Cloud &amp; Workspace</strong></div>
          </header>
          <div className="credential-records">
            {googleCredentials.map((credential, index) => (
              <div className="credential-record" key={`${credential.level}-${credential.label}`}>
                <span>0{index + 1}</span>
                <div><small>{credential.scope}</small><strong>{isChinese && credential.level === 'PREMIER' ? '菁英' : credential.level}</strong></div>
                <p style={{ '--credential-color': credential.color }}>{credential.label}</p>
              </div>
            ))}
          </div>
        </article>

        <article className="credential-group credential-group--partner">
          <header>
            <img className="credential-partner-logo credential-partner-logo--microsoft" src={microsoftSolutionsBadge} alt="" loading="lazy" />
            <div><span>MICROSOFT</span><strong>Cloud ecosystem</strong></div>
          </header>
          <div className="credential-partner-proof"><span>PARTNER DESIGNATION</span><strong>Solutions Partner</strong></div>
        </article>

        <article className="credential-group credential-group--partner">
          <header>
            <img className="credential-partner-logo credential-partner-logo--aws" src={awsManagedServiceBadge} alt="" loading="lazy" />
            <div><span>AMAZON WEB SERVICES</span><strong>AWS Partner Network</strong></div>
          </header>
          <div className="credential-partner-proof"><span>PARTNER DESIGNATION</span><strong>Managed Service Provider</strong></div>
        </article>
      </div>
    </section>
  )
}


const agentPracticeCapabilities = [
  {
    title: 'Build — Agent Building',
    copy: 'Conversational customer service agents, code-first multi-agent systems, and RAG knowledge grounding with ADK, Microsoft Agent Framework, LangGraph, RAG Engine, Bedrock Knowledge Bases, and Foundry IQ.',
    Icon: Network,
  },
  {
    title: 'Run — Hosted Execution',
    copy: 'Deployment and scaling on Agent Engine, AgentCore Runtime, and Foundry Hosted Runtime, with session memory, sandboxed code execution, and MCP tool integration.',
    Icon: Zap,
  },
  {
    title: 'Govern — Governance & Operations',
    copy: 'Agent identity and permissions, end-to-end observability and evaluation, content safety, and prompt-injection protection across Agent Identity, AgentCore Identity, and Entra Agent ID.',
    Icon: ShieldCheck,
  },
]

function Capabilities() {
  const [tab, setTab] = useState('cloud')
  const data = tab === 'cloud' ? cloudPlatforms : aiModels
  return (
    <section className="capabilities section-dark">
      <SectionTitle index="01" jp="プロダクト" title="From Cloud Infrastructure to Enterprise AI Agents — Built, Deployed, and Governed on GCP, AWS, and Azure." copy="A Google Cloud Premier Partner, AWS Managed Service Provider, and Microsoft Solutions Partner, Sieger helps companies build, scale, and govern cloud workloads and production AI agents across all three major clouds." light />
      <div className="agent-practice">
        <p className="agent-practice-lead" data-reveal>We build and operate enterprise AI agents on the platforms the three major clouds are betting on—Gemini Enterprise Agent Platform on Google Cloud, Amazon Bedrock AgentCore on AWS, and Foundry Agent Service on Azure—with access to leading models including Gemini, Claude, and GPT across clouds.</p>
        <div className="agent-practice-grid">
          {agentPracticeCapabilities.map(({ title, copy, Icon }, index) => (
            <article key={title} data-reveal style={{ '--delay': `${index * 70}ms` }}>
              <span>0{index + 1}</span>
              <Icon />
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
        <article className="agent-feature-case" data-reveal>
          <div><span>FEATURED AGENT CASE</span><strong>Customer service · Gaming</strong></div>
          <h3>Tier-1 player support, automated.</h3>
          <p>AI Agent — A gaming client deployed a multi-agent customer service system on Google Cloud’s Customer Engagement Suite, automating tier-1 player support with knowledge-grounded answers and human handoff.</p>
        </article>
      </div>
      <div className="tab-bar" role="tablist">
        <button className={tab === 'cloud' ? 'active' : ''} onClick={() => setTab('cloud')} role="tab"><Cloud /><span>Cloud infrastructure<small data-i18n-ignore>Google Cloud · AWS · Azure · MongoDB</small></span></button>
        <button className={tab === 'ai' ? 'active' : ''} onClick={() => setTab('ai')} role="tab"><Sparkles /><span>AI model ecosystem<small data-i18n-ignore>Gemini · Claude · GPT · MiniMax · new releases</small></span></button>
      </div>
      <div className="capability-list">
        {data.map((item, index) => (
          <Link className="capability-row" to={`/products/${tab}/${item.slug}`} key={item.slug} data-reveal style={{ '--delay': `${index * 70}ms` }}>
            <span className="capability-num">0{index + 1}</span>
            <div><span className="capability-jp">{item.jp}</span><div className="capability-name"><BrandIcon name={item.eyebrow} /><h3>{item.eyebrow}</h3></div></div>
            <p>{item.intro}</p>
            <span className="round-arrow"><ArrowUpRight /></span>
          </Link>
        ))}
      </div>
      <div className="section-end-link"><ArrowLink to="/products" light>Explore the full ecosystem</ArrowLink></div>
    </section>
  )
}

function ServicesPreview() {
  const { siteContent } = useContent()
  const { items: servicePillars, preview } = siteContent.services
  return (
    <section className="services-preview">
      <SectionTitle index="02" jp={preview.label} title={preview.title} copy={preview.description} />
      <div className="service-grid">
        {servicePillars.map((item, index) => (
          <Link to="/services" className={`service-card service-card--${index + 1}`} key={item.number} data-reveal style={{ '--delay': `${index * 60}ms` }}>
            <span className="service-number">{item.number}</span>
            <span className="service-icon">{[<Network />, <ShieldCheck />, <Zap />, <Cloud />, <Database />][index]}</span>
            <div><span>{item.jp}</span><h3>{item.title}</h3><p>{item.summary}</p></div>
            <ArrowUpRight className="service-arrow" />
          </Link>
        ))}
      </div>
    </section>
  )
}

function IndustriesPreview() {
  const { siteContent } = useContent()
  const { items: industries, preview } = siteContent.industries
  const [active, setActive] = useState(0)
  const item = industries[active]
  return (
    <section className="industries-preview">
      <div className="industry-side">
        <Kicker light>{preview.kicker}</Kicker>
        <div className="industry-metric" key={item.slug}><strong>{item.metric}</strong><span>{item.metricLabel}</span></div>
        <p>{item.outcome}</p>
        <ArrowLink to={`/industries/${item.slug}`} light>{preview.cta}</ArrowLink>
      </div>
      <div className="industry-main">
        <SectionTitle index="03" jp={preview.label} title={preview.title} light />
        <div className="industry-selector">
          {industries.map((industry, index) => (
            <button className={active === index ? 'active' : ''} onMouseEnter={() => setActive(index)} onFocus={() => setActive(index)} onClick={() => setActive(index)} key={industry.slug}>
              <span>{industry.number}</span><b>{industry.name}</b><small>{industry.jp}</small><ArrowRight />
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

function CaseStudyLink({ study, children, ...props }) {
  return study.websiteUrl
    ? <a href={study.websiteUrl} target="_blank" rel="noopener noreferrer" {...props}>{children}</a>
    : <Link to={`/case-studies/${study.slug}`} {...props}>{children}</Link>
}

function CaseStudiesPreview() {
  const { siteContent } = useContent()
  const { items: caseStudies, preview } = siteContent.caseStudies
  return (
    <section className="case-preview">
      <div className="case-preview-heading" data-reveal>
        <Kicker>{preview.kicker}</Kicker>
        <h2>{preview.lineOne}<br /><span>{preview.emphasis}</span></h2>
        <p>{preview.description}</p>
        <ArrowLink to="/case-studies">{preview.cta}</ArrowLink>
      </div>
      <div className="case-preview-list">
        {caseStudies.map((study, index) => (
          <CaseStudyLink study={study} className="case-preview-card" key={study.slug} data-reveal style={{ '--delay': `${index * 70}ms` }}>
            <header><span>{study.number}</span><BrandIcon name={study.brand || 'Google Cloud'} /></header>
            <div><small>{study.industry} · {study.region}</small><h3>{study.client}</h3><p>{study.title}</p></div>
            <ArrowUpRight />
          </CaseStudyLink>
        ))}
      </div>
    </section>
  )
}

const hubs = ['Tokyo', 'Shanghai', 'Hong Kong', 'Singapore', 'Dubai'].map((city) => ({ city }))

function GlobalPresence() {
  const [activeHub, setActiveHub] = useState('Tokyo')
  return (
    <section className="global-presence">
      <SectionTitle index="04" jp="拠点" title="Close to your team. Connected to the world." copy="All available cloud regions, connected through one delivery team." />
      <div className="map-panel" data-reveal>
        <Suspense fallback={<div className="map-loading" aria-label="Loading map" />}>
          <AsiaNetworkMap activeHub={activeHub} onHubChange={setActiveHub} />
        </Suspense>
        <div className="map-word">GLOBAL</div>
        <div className="map-card">
          <span>ACTIVE HUB</span><strong>{activeHub}</strong><p>Local insight.<br />One global standard.</p>
        </div>
      </div>
      <div className="number-grid">
        <div><strong>5+</strong><span>Years of<br />experience</span></div>
        <div><strong>2,000+</strong><span>Active cloud<br />projects</span></div>
        <div><strong>5+</strong><span>Global cloud<br />partnerships</span></div>
        <div><strong>20+</strong><span>Certified<br />experts</span></div>
      </div>
    </section>
  )
}

function JournalPreview() {
  const { publicPosts, siteContent } = useContent()
  const featuredPosts = publicPosts.slice(0, 2)
  return (
    <section className="journal-preview">
      <SectionTitle index="05" jp={siteContent.journal.label} title={siteContent.journal.previewTitle} />
      <div className="journal-grid">
        {featuredPosts.map((item, index) => (
          <Link to={`/blog/${item.slug}`} className="journal-card" key={item.title} data-reveal>
            {item.cover?.url
              ? <div className="journal-art journal-art--photo"><CoverImage cover={item.cover} maxWidth={1200} sizes="(max-width: 960px) 100vw, 30vw" /></div>
              : <div className={`journal-art journal-art--${index + 1}`}><span>{index === 0 ? 'AI' : 'EVENT'}</span></div>}
            <div className="journal-info"><div><span>{item.type}</span><time>{item.date}</time></div><h3>{item.title}</h3><p>{item.excerpt}</p><ArrowUpRight /></div>
          </Link>
        ))}
      </div>
      <div className="section-end-link"><ArrowLink to="/blog">Visit the journal</ArrowLink></div>
    </section>
  )
}

function ClosingCta() {
  const { siteContent } = useContent()
  const content = siteContent.closingCta
  return (
    <section className="closing-cta">
      <div className="closing-mark" aria-hidden="true"><span /><span /><span /></div>
      <div><Kicker light>{content.kicker}</Kicker><h2>{content.title}<br />{content.titleSecond} <em>{content.emphasis}</em></h2></div>
      <div className="closing-action"><p>{content.description}</p><Link to="/contact">{content.button} <ArrowUpRight /></Link></div>
      <div className="vertical-jp">次の一歩を、ともに。</div>
    </section>
  )
}

function PageHero({ kicker, title, jp, copy, dark = false, children }) {
  return (
    <section className={`page-hero ${dark ? 'page-hero--dark' : ''}`}>
      <div className="page-hero-grid" />
      <div className="page-hero-heading"><Kicker light={dark}>{kicker}</Kicker><h1>{title}</h1></div>
      <div className="page-hero-aside"><span>{jp}</span><p>{copy}</p>{children}</div>
    </section>
  )
}

function ProductIndex() {
  return (
    <main>
      <PageHero kicker="PRODUCT ECOSYSTEM" title={<>Technology should<br />create <em>freedom.</em></>} jp="プロダクト" copy="A complete cloud and AI ecosystem designed to accelerate transformation, improve efficiency and keep your options open." dark />
      <ProductFamily
        title="Cloud infrastructure"
        jp="クラウド基盤"
        copy="Cloud infrastructure built for scale, reliability, and AI workloads. We design and operate secure infrastructure on GCP, AWS, and Azure for critical systems and modern AI workloads—from GPU and TPU compute to vector search, low-latency networking, and managed agent runtimes. Proven architecture, cost optimization, and 24/7 operations keep your business and your agents running."
        items={cloudPlatforms}
        base="cloud"
        icon={<Cloud />}
      />
      <InfraAgentBridge />
      <ProductFamily
        title="AI & agent ecosystem"
        jp="AI モデル"
        copy="Enterprise agents and leading models across Google Cloud, AWS, and Azure—with early access to current Gemini, Claude, GPT, MiniMax, and specialist model releases as they become available."
        items={aiModels}
        base="ai"
        icon={<Sparkles />}
        dark
      />
      <AiServiceMatrix />
      <TwentyAiShowcase />
      <OtherServices />
      <ClosingCta />
    </main>
  )
}

function ProductFamily({ title, jp, copy, items, base, icon, dark = false }) {
  return (
    <section className={`product-family ${dark ? 'section-dark' : ''}`}>
      <div className="product-family-head"><span className="family-icon">{icon}</span><div><span>{jp}</span><h2>{title}</h2><p>{copy}</p></div></div>
      <div className="product-family-list">
        {items.map((item, index) => (
          <Link to={`/products/${base}/${item.slug}`} key={item.slug} data-reveal>
            <span>0{index + 1}</span><div><small>{item.jp}</small><div className="product-name"><BrandIcon name={item.eyebrow} /><h3>{item.eyebrow}</h3></div><p>{item.intro}</p></div><ArrowUpRight />
          </Link>
        ))}
      </div>
    </section>
  )
}

function OtherServices() {
  const items = [
    ['Content Delivery', 'Fast, resilient global delivery for media and digital products.'],
    ['Security', 'Layered protection, governance and operational confidence.'],
    ['Cost Intelligence', 'Commercial guidance and FinOps built into daily operation.'],
    ['Happy Horse AI', 'A platform for building, deploying, and managing autonomous enterprise agents. Its integrated orchestration engine supports the complete agent lifecycle, from multi-model prototyping to production monitoring, self-healing, and reliable multi-step automation.'],
  ]
  return (
    <section className="other-services">
      <SectionTitle index="04" jp="その他" title="The connective tissue of a stronger platform." />
      <div className="other-service-list">
        {items.map(([title, copy], index) => (
          <div key={title} data-reveal>
            <span>0{index + 1}</span>
            <div className="other-service-name"><BrandIcon name={title} /><h3>{title}</h3></div>
            <p>{copy}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

function InfraAgentBridge() {
  return (
    <section className="infra-agent-bridge">
      <div><Kicker light>INFRASTRUCTURE FOR AGENTS</Kicker><h2>Running AI agents<br />in production?</h2></div>
      <div><p>Agent runtimes, sandboxes, memory, and observability are infrastructure problems. See how our AI & agent practice connects them across clouds.</p><a href="#ai-agent-ecosystem">Explore AI & agents <ArrowUpRight /></a></div>
    </section>
  )
}

function AiServiceMatrix() {
  return (
    <section className="ai-service-matrix section-dark" id="ai-agent-ecosystem">
      <SectionTitle index="03" jp="AI サービス" title="One agent practice. Five production paths." copy="Choose the model and cloud combination that fits your data, compliance, and operating model." light />
      <div className="ai-service-table">
        <div className="ai-service-table-head"><span>Service / model</span><span>Cloud platform</span><span>Description & key features</span></div>
        {aiServiceMatrix.map((item, index) => (
          <article key={`${item.service}-${item.cloud}`} data-reveal>
            <span>0{index + 1}</span>
            <strong data-i18n-ignore>{item.service}</strong>
            <p data-i18n-ignore>{item.cloud}</p>
            <p>{item.copy}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

function TwentyAiShowcase() {
  return (
    <section className="twentyai-showcase">
      <div className="twentyai-copy" data-reveal>
        <Kicker>202AI / ENTERPRISE AGENTS</Kicker>
        <span className="twentyai-badge">Gemini Enterprise supported</span>
        <h2>One workspace for people.<br />One control plane for agents.</h2>
        <p>Sieger helps enterprises build, deploy, and manage AI agents for customer service, knowledge search, and workflow automation. With 202AI, teams bring agents into everyday work with centralized access control and governance.</p>
        <div className="twentyai-links">
          <a href="https://agent.202ai.xyz/" target="_blank" rel="noopener noreferrer">Explore 202AI Agent Console <ArrowUpRight /></a>
          <a href="https://202ai.xyz/" target="_blank" rel="noopener noreferrer">Visit the 202AI website <ArrowUpRight /></a>
        </div>
      </div>
      <div className="twentyai-system" data-reveal>
        {[
          ['01', 'Workspace', 'A focused employee entry point for approved agents, skills, models, and Google productivity tools.'],
          ['02', 'Agent Console', 'Identity, seats, permissions, resources, quotas, publishing, and audit are managed in one control plane.'],
          ['03', 'Governed release', 'Human review, security checks, versioned experience, and rollback keep enterprise deployment explainable.'],
        ].map(([number, title, copy]) => <article key={number}><span>{number}</span><h3>{title}</h3><p>{copy}</p></article>)}
      </div>
    </section>
  )
}

function PlatformRoute({ type }) {
  const { slug } = useParams()
  const item = (type === 'cloud' ? cloudPlatforms : aiModels).find((entry) => entry.slug === slug)
  if (!item) return <NotFound />
  return <PlatformDetail item={item} type={type} />
}

function PlatformDetail({ item, type }) {
  const peers = type === 'cloud' ? cloudPlatforms : aiModels
  return (
    <main>
      <section className="detail-hero">
        <div className="detail-breadcrumb"><Link to="/products">Products</Link><span>/</span><span>{type === 'cloud' ? 'Cloud infrastructure' : 'AI models'}</span></div>
        <div className="detail-hero-main">
          <div>
            <Kicker>{item.eyebrow}</Kicker>
            {item.slug === 'google-cloud' && (
              <div className="platform-credential-badge" data-i18n-ignore>
                <img src={googleCloudSymbol} alt="" />
                <span>Google Cloud</span>
                <strong>Premier Partner</strong>
              </div>
            )}
            <h1>{item.title}</h1><p>{item.intro}</p><ArrowLink to="/contact">Talk to a specialist</ArrowLink>
          </div>
          <div className="detail-orbit" style={{ '--platform': item.tone }}><span>{item.jp}</span><i /><i /><i /><div><BrandIcon name={item.eyebrow} mono /></div></div>
        </div>
      </section>
      <section className="detail-stats">
        {item.stats.map(([label, desc], index) => <div key={label}><span>0{index + 1}</span><strong>{label}</strong><p>{desc}</p></div>)}
      </section>
      <section className="detail-content">
        <SectionTitle index="01" jp="選ばれる理由" title={`Why Sieger for ${item.eyebrow}?`} />
        <div className="detail-section-list">
          {item.sections.map(([title, copy], index) => <div key={title} data-reveal><span>0{index + 1}</span><h3>{title}</h3><p>{copy}</p></div>)}
        </div>
      </section>
      <PlatformDeepDive slug={item.slug} />
      <section className="use-case-band">
        <Kicker light>WHERE IT CREATES VALUE</Kicker><h2>Built around work<br />that matters.</h2>
        <div>{item.useCases.map((useCase, index) => <span key={useCase}><b>0{index + 1}</b>{useCase}</span>)}</div>
      </section>
      <section className="peer-links"><span>Explore more</span>{peers.filter((peer) => peer.slug !== item.slug).map((peer) => <Link to={`/products/${type}/${peer.slug}`} key={peer.slug}><span><BrandIcon name={peer.eyebrow} /><span>{peer.eyebrow}</span></span><ArrowUpRight /></Link>)}</section>
      <ClosingCta />
    </main>
  )
}

function PlatformDeepDive({ slug }) {
  if (slug === 'google-cloud') return <CloudClaudeSection platform="gcp" />
  if (slug === 'aws') return <CloudClaudeSection platform="aws" />
  if (slug === 'gemini') return <GeminiDeepDive />
  if (slug === 'claude') return <ClaudeDeepDive />
  if (slug === 'openai') return <OpenAiDeepDive />
  if (slug === 'other-models') return <OpenModelDeepDive />
  return null
}

function CloudClaudeSection({ platform }) {
  const isAws = platform === 'aws'
  return (
    <section className="cloud-claude-section section-dark">
      <div data-reveal>
        <Kicker light>{isAws ? 'CLAUDE ON AWS' : 'CLAUDE ON GOOGLE CLOUD'}</Kicker>
        <h2>{isAws ? 'Claude reasoning, native to your AWS operating model.' : 'Claude reasoning, connected to your Google Cloud data.'}</h2>
        <p>{isAws
          ? 'Deploy Claude through Amazon Bedrock with Knowledge Bases, AgentCore, AWS identity controls, observability, and a managed infrastructure foundation built for production.'
          : 'Bring Claude into Google Cloud workflows alongside Gemini models, enterprise data, agent tooling, identity controls, and the infrastructure required for governed production use.'}</p>
        <Link to="/products/ai/claude">Explore Claude deployment options <ArrowUpRight /></Link>
      </div>
      <div className="cloud-claude-stack" data-reveal>
        {(isAws
          ? [['Amazon Bedrock', 'Managed model access'], ['Knowledge Bases', 'Enterprise grounding'], ['AgentCore', 'Agent runtime and operations']]
          : [['Enterprise data', 'Grounded context'], ['Gemini + Claude', 'Model choice'], ['Agent tooling', 'Governed workflows']]
        ).map(([title, copy], index) => <article key={title}><span>0{index + 1}</span><BrandIcon name={index === 1 && !isAws ? 'Anthropic Claude' : isAws ? 'Amazon Web Services' : 'Google Cloud'} /><h3>{title}</h3><p>{copy}</p></article>)}
      </div>
    </section>
  )
}

function ModelShowcase({ index, jp, title, copy, models }) {
  return (
    <section className="model-showcase">
      <SectionTitle index={index} jp={jp} title={title} copy={copy} />
      <div className="model-showcase-grid">
        {models.map((model, modelIndex) => (
          <article key={model.name} data-reveal>
            <span>0{modelIndex + 1}</span>
            {'type' in model ? <small>{model.type}</small> : null}
            <h3 data-i18n-ignore>{model.name}</h3>
            <p>{model.copy}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

function GeminiDeepDive() {
  return (
    <>
      <ModelShowcase
        index="02"
        jp="コアモデル"
        title="The Gemini model family, updated."
        copy="Current production choices across language, reasoning, image, audio, and video."
        models={geminiModels}
      />
      <section className="agent-platform-section section-dark">
        <div className="agent-platform-copy" data-reveal>
          <Kicker light>GEMINI ENTERPRISE AGENT PLATFORM</Kicker>
          <h2>Build, scale, govern,<br />and optimize.</h2>
          <p>Gemini Enterprise Agent Platform is an open, comprehensive platform that helps businesses build, scale, govern, and optimize enterprise agents grounded in their data. It provides a full-stack foundation and developer choice for turning applications and workflows into reliable agentic systems at global scale.</p>
        </div>
        <div className="agent-platform-stack" data-reveal>
          {geminiPlatformLayers.map(([layer, capabilities], index) => (
            <div key={layer}>
              <span>0{index + 1}</span>
              <h3>{layer}</h3>
              <div>{capabilities.map((capability) => <small data-i18n-ignore key={capability}>{capability}</small>)}</div>
            </div>
          ))}
        </div>
      </section>
      <section className="studio-section">
        <SectionTitle index="04" jp="開発環境" title="Start in Google AI Studio. Scale with confidence." copy="A rapid prototyping and development environment for validating Gemini ideas before enterprise deployment." />
        <div className="studio-reasons">
          {aiStudioReasons.map(([title, copy], index) => <article key={title} data-reveal><span>0{index + 1}</span><h3>{title}</h3><p>{copy}</p></article>)}
        </div>
      </section>
    </>
  )
}

function ClaudeDeepDive() {
  return (
    <>
      <ModelShowcase
        index="02"
        jp="CLAUDE MODELS"
        title="A focused model family for demanding work."
        copy="Three tiers for expert reasoning, creative interaction, and fast enterprise automation."
        models={claudeModels}
      />
      <section className="claude-platform-section">
        <SectionTitle index="03" jp="導入オプション" title="Claude: AWS or Google Cloud?" copy="Choose based on where your data lives, how your workflows run, and which cloud controls your teams already operate." />
        <div className="claude-platform-grid">
          <article data-reveal>
            <span data-i18n-ignore>AWS / AMAZON BEDROCK</span>
            <div className="claude-platform-name"><BrandIcon name="Amazon Web Services" /><h3 data-i18n-ignore>Claude on Amazon Bedrock</h3></div>
            <strong>Bedrock Model Hub</strong>
            <p>Native AWS model access with Bedrock Knowledge Bases, agent workflows, security controls, and a broad multi-model ecosystem for evaluation and routing.</p>
            <div><small data-i18n-ignore>Knowledge Bases</small><small data-i18n-ignore>AgentCore</small><small data-i18n-ignore>Multi-model routing</small></div>
          </article>
          <article data-reveal>
            <span data-i18n-ignore>GCP / GEMINI ENTERPRISE AGENT PLATFORM</span>
            <div className="claude-platform-name"><BrandIcon name="Google Cloud" /><h3 data-i18n-ignore>Claude on Google Cloud</h3></div>
            <strong>Gemini Enterprise Platform</strong>
            <p>Advanced Claude reasoning combined with Google Cloud data, Gemini models, agent tooling, and enterprise infrastructure for flexible cross-cloud deployment.</p>
            <div><small data-i18n-ignore>Enterprise data</small><small data-i18n-ignore>Agent tooling</small><small data-i18n-ignore>Cross-cloud flexibility</small></div>
          </article>
        </div>
      </section>
    </>
  )
}

function OpenAiDeepDive() {
  return (
    <ModelShowcase
      index="02"
      jp="CURRENT MODELS"
      title="The current GPT-5.6 model family."
      copy="Three production tiers for frontier capability, balanced enterprise work, and efficient high-volume automation."
      models={openAiModels}
    />
  )
}

function OpenModelDeepDive() {
  return (
    <>
      <ModelShowcase
        index="02"
        jp="MODEL ECOSYSTEM"
        title="Specialist models, ready for production."
        copy="Access MiniMax, Kling AI, Tencent Cloud AI, and BytePlus capabilities through one governed delivery model."
        models={openModelProviders}
      />
      <MiniMaxDeepDive />
    </>
  )
}

function MiniMaxDeepDive() {
  return (
    <section className="minimax-section">
      <div className="minimax-heading" data-reveal>
        <Kicker>MINIMAX AI</Kicker>
        <h2>All-modal intelligence,<br />built for interaction.</h2>
        <p>MiniMax is a generative AI company specializing in proprietary foundation models across text, expressive speech, and high-fidelity video. Its multimodal systems are designed for social AI, interactive gaming, audiobooks, and empathetic voice-driven assistants.</p>
      </div>
      <div className="minimax-capabilities">
        {minimaxCapabilities.map(([title, copy], index) => <article key={title} data-reveal><span>0{index + 1}</span><h3>{title}</h3><p>{copy}</p></article>)}
      </div>
    </section>
  )
}

function IndustriesIndex() {
  const { siteContent } = useContent()
  const { hero, items: industries } = siteContent.industries
  return (
    <main>
      <PageHero kicker={hero.kicker} title={<>{hero.lineOne}<br />{hero.lineTwoPrefix} <em>{hero.emphasis}</em></>} jp={hero.label} copy={hero.description} dark />
      <section className="industry-index-list">
        {industries.map((industry) => (
          <Link to={`/industries/${industry.slug}`} key={industry.slug} data-reveal>
            <span className="industry-index-num">{industry.number}</span>
            <div><small>{industry.jp}</small><h2>{industry.name}</h2><p>{industry.intro}</p></div>
            <div className="industry-index-metric"><strong>{industry.metric}</strong><span>{industry.metricLabel}</span></div>
            <ArrowUpRight />
          </Link>
        ))}
      </section>
      <ClosingCta />
    </main>
  )
}

function CaseStudiesIndex() {
  const { siteContent } = useContent()
  const { hero, intro, detail, items: caseStudies } = siteContent.caseStudies
  return (
    <main>
      <PageHero
        kicker={hero.kicker}
        title={<>{hero.lineOne}<br /><em>{hero.emphasis}</em></>}
        jp={hero.label}
        copy={hero.description}
        dark
      />
      <section className="case-index-intro">
        <div><Kicker>{intro.kicker}</Kicker><h2>{intro.lineOne}<br />{intro.lineTwo}</h2></div>
        <p>{intro.description}</p>
      </section>
      <section className="case-index-grid">
        {caseStudies.map((study, index) => (
          <CaseStudyLink study={study} className="case-index-card" key={study.slug} data-reveal style={{ '--delay': `${index * 70}ms` }}>
            <div className="case-index-card-top"><span>{study.number}</span><BrandIcon name={study.brand || 'Google Cloud'} /><small>{study.industry}</small></div>
            <div><h2>{study.client}</h2><h3>{study.title}</h3><p>{study.summary}</p></div>
            <footer><span>{study.region}</span><b>{study.websiteUrl ? 'Visit customer website' : detail.cardCta}</b><ArrowUpRight /></footer>
          </CaseStudyLink>
        ))}
      </section>
      <ClosingCta />
    </main>
  )
}

function CaseStudyRoute() {
  const { slug } = useParams()
  const { siteContent } = useContent()
  const { detail, items: caseStudies } = siteContent.caseStudies
  const study = caseStudies.find((item) => item.slug === slug && !item.websiteUrl)
  if (!study) return <NotFound />
  const relatedStudies = caseStudies.filter((item) => !item.websiteUrl && item.category === study.category)
  const currentIndex = relatedStudies.findIndex((item) => item.slug === slug)
  const nextStudy = relatedStudies.length > 1 ? relatedStudies[(currentIndex + 1) % relatedStudies.length] : null

  return (
    <main className="case-detail-page">
      <section className="case-detail-hero">
        <div className="case-detail-hero-grid" aria-hidden="true" />
        <div className="case-detail-meta"><span>{detail.storyLabel} / {study.number}</span><span>{study.industry}</span><span>{study.region}</span></div>
        <div className="case-detail-brand"><BrandIcon name="Google Cloud" /><span>{detail.brandLabel}</span></div>
        <h1>{study.title}</h1>
        <p>{study.summary}</p>
        <div className="case-detail-client"><small>{detail.clientLabel}</small><strong>{study.client}</strong></div>
      </section>

      <section className="case-detail-overview">
        <aside><Kicker>{detail.aboutLabel}</Kicker><h2>{study.client}</h2></aside>
        <p>{study.about}</p>
      </section>

      <section className="case-detail-narrative">
        <article data-reveal><span>01</span><Kicker>{detail.challengeLabel}</Kicker><h2>{detail.challengeTitle}</h2><p>{study.challenge}</p></article>
        <article data-reveal><span>02</span><Kicker>{detail.solutionLabel}</Kicker><h2>{detail.solutionTitle}</h2>{study.solution.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</article>
      </section>

      <section className="case-detail-results section-dark">
        <SectionTitle index="03" jp={detail.resultsLabel} title={detail.resultsTitle} light />
        <div className="case-result-grid">
          {study.results.map(([title, copy], index) => <article key={title} data-reveal><span>0{index + 1}</span><h3>{title}</h3><p>{copy}</p></article>)}
        </div>
      </section>

      <section className="case-detail-products">
        <div><Kicker>{detail.productsLabel}</Kicker><h2>{detail.productsTitleLineOne}<br />{detail.productsTitleLineTwo}</h2></div>
        <div>{study.products.map((product) => <span key={product}>{product}</span>)}</div>
      </section>

      {nextStudy && <section className="case-detail-next">
        <span>{detail.nextLabel}</span>
        <CaseStudyLink study={nextStudy}><small>{nextStudy.client}</small><h2>{nextStudy.title}</h2><ArrowUpRight /></CaseStudyLink>
      </section>}
      <ClosingCta />
    </main>
  )
}

function IndustryRoute() {
  const { slug } = useParams()
  const { siteContent } = useContent()
  const { detailEmphasis, detail, items: industries } = siteContent.industries
  const item = industries.find((entry) => entry.slug === slug)
  if (!item) return <NotFound />
  return (
    <main>
      <PageHero kicker={`${detail.kicker} / ${item.number}`} title={<>{item.name}<br /><em>{detailEmphasis}</em></>} jp={item.jp} copy={item.intro} dark>
        <div className="page-metric"><strong>{item.metric}</strong><span>{item.metricLabel}</span></div>
      </PageHero>
      <section className="challenge-outcome">
        <div data-reveal><Kicker>{detail.pressureLabel}</Kicker><h2>{detail.pressureTitle}</h2><p>{item.challenge}</p></div>
        <div data-reveal><Kicker>{detail.outcomeLabel}</Kicker><h2>{detail.outcomeTitle}</h2><p>{item.outcome}</p></div>
      </section>
      <section className="industry-feature-grid">
        {item.features.map((feature, index) => <div key={feature}><span>0{index + 1}</span><Layers3 /><h3>{feature}</h3></div>)}
      </section>
      <IndustryCaseStudy item={item} label={detail.caseLabel} />
      <ClosingCta />
    </main>
  )
}

function IndustryCaseStudy({ item, label }) {
  return (
    <section className="industry-case-study">
      <div className="industry-case-heading" data-reveal>
        <Kicker light>{label}</Kicker>
        <span>{item.number} / {item.name}</span>
        <h2>{item.caseTitle}</h2>
      </div>
      <div className="industry-case-body" data-reveal>
        <p>{item.caseBrief}</p>
        <div>{item.caseResults.map(([metric, label]) => <article key={label}><strong>{metric}</strong><span>{label}</span></article>)}</div>
      </div>
    </section>
  )
}

function Services() {
  const [open, setOpen] = useState(0)
  const { siteContent } = useContent()
  const { hero, detail, items: servicePillars, outcomes, migration } = siteContent.services
  return (
    <main>
      <PageHero kicker={hero.kicker} title={<>{hero.lineOne}<br />{hero.lineTwoPrefix} <em>{hero.emphasis}</em></>} jp={hero.label} copy={hero.description} dark />
      <section className="service-accordion">
        {servicePillars.map((item, index) => (
          <div className={`service-accordion-item ${open === index ? 'active' : ''}`} key={item.number}>
            <button onClick={() => setOpen(open === index ? -1 : index)} aria-expanded={open === index}>
              <span>{item.number}</span><small>{item.jp}</small><h2>{item.title}</h2><i><ChevronDown /></i>
            </button>
            <div className="service-accordion-body">
              <p>{item.summary}</p><ul>{item.points.map((point) => <li key={point}><Check />{point}</li>)}</ul><Link to="/contact">{detail.cta} <ArrowUpRight /></Link>
            </div>
          </div>
        ))}
      </section>
      <OutcomeTable content={outcomes} />
      <MigrationSteps content={migration} />
      <ClosingCta />
    </main>
  )
}

function OutcomeTable({ content }) {
  return (
    <section className="outcome-table">
      <SectionTitle index="06" jp={content.label} title={content.title} light />
      <div>{content.items.map(([metric, label]) => <div key={label}><strong>{metric}</strong><span>{label}</span><ArrowUpRight /></div>)}</div>
    </section>
  )
}

function MigrationSteps({ content }) {
  return (
    <section className="migration-steps">
      <SectionTitle index="07" jp={content.label} title={content.title} copy={content.description} />
      <div>{content.steps.map((step, index) => <div key={step}><span>0{index + 1}</span><i /><p>{step}</p></div>)}</div>
    </section>
  )
}

function Partners() {
  const partnerGroups = [
    {
      title: 'Cloud & data platforms',
      items: [
        { name: 'Google Cloud', copy: 'Premier Partner expertise for cloud infrastructure, data, AI, workspace, and managed services.' },
        { name: 'Microsoft Azure', copy: 'Solutions Partner capability across Azure infrastructure, identity, data, and Microsoft Foundry workloads.' },
        { name: 'Amazon Web Services', copy: 'AWS Managed Service Provider support for architecture, migration, operations, and cost governance.' },
        { name: 'MongoDB', copy: 'Modern application data architecture built for secure, scalable, globally distributed services.' },
      ],
    },
    {
      title: 'Technology network',
      items: [
        { name: 'Tencent Cloud', copy: 'Cloud, media, data, and AI services for reliable delivery across China and international markets.' },
        { name: 'Alibaba Cloud', copy: 'Scalable regional infrastructure, data platforms, and digital services for growing businesses.' },
        { name: 'Agora', copy: 'Real-time engagement infrastructure for voice, video, live interaction, and global communications.' },
        { name: 'Akamai', copy: 'Global edge delivery, performance, and security for latency-sensitive digital products.' },
        { name: 'Cloudflare', copy: 'Connected security, networking, and application delivery at the global edge.' },
      ],
    },
    {
      title: 'AI ecosystem',
      items: [
        { name: 'MiniMax', copy: 'All-modal AI across text, audio, and video, with advanced reasoning, expressive speech synthesis, and cinematic generation.' },
        { name: 'Kimi', copy: 'Long-context intelligence for large documents, research, summarization, extraction, and precise retrieval across massive inputs.' },
        { name: 'Vidu', copy: 'Native text-to-video and image-to-video generation with strong physical understanding, visual consistency, and cinematic quality.' },
      ],
    },
  ]
  return (
    <main>
      <PageHero kicker="PARTNER NETWORK" title={<>Better together,<br />stronger <em>in practice.</em></>} jp="パートナー" copy="Certified relationships with leading technology platforms give our clients direct expertise, commercial flexibility and a broader path forward." dark />
      <section className="partner-intro"><h2>Partnership only matters<br />when it improves the outcome.</h2><p>We combine platform access with real implementation experience—helping teams choose well, deploy correctly and keep improving after launch.</p></section>
      <section className="partner-groups">
        {partnerGroups.map((group, groupIndex) => (
          <div className="partner-group" key={group.title} data-reveal>
            <header><span>0{groupIndex + 1}</span><h3>{group.title}</h3></header>
            <div className="partner-card-grid">
              {group.items.map((item) => (
                <article key={item.name}>
                  <div className="partner-item-label"><BrandIcon name={item.name} /><strong data-i18n-ignore>{item.name}</strong></div>
                  <p>{item.copy}</p>
                </article>
              ))}
            </div>
          </div>
        ))}
      </section>
      <section className="partner-benefits">
        <SectionTitle index="03" jp="価値" title="What our network unlocks." light />
        <div><p><b>01</b>Certified architecture expertise</p><p><b>02</b>Faster technical escalation</p><p><b>03</b>Flexible billing and procurement</p><p><b>04</b>Continuous platform insight</p></div>
      </section>
      <ClosingCta />
    </main>
  )
}

function About() {
  return (
    <main>
      <PageHero kicker="ABOUT SIEGER" title={<>Ambitious about<br />making things <em>clear.</em></>} jp="私たちについて" copy="Sieger was founded in 2021 on a simple conviction: cloud technology should simplify business, not complicate it." dark />
      <section className="about-story">
        <div className="vertical-label">雲の先へ</div>
        <div data-reveal><Kicker>OUR STORY</Kicker><h2>Regional understanding.<br />A global standard.</h2></div>
        <div data-reveal><p>Across Hong Kong, Shanghai, Tokyo, Singapore and Dubai, Sieger pioneers IT service modernization for enterprises in finance, retail, IoT, gaming, internet and social platforms.</p><p>We design and operate smart, cost-efficient environments across migration, architecture, DevOps, data and managed services—always with a clear, measurable outcome in view.</p></div>
      </section>
      <section className="vision-mission">
        <div data-reveal><span>01 / VISION</span><h2>To be the trusted global partner that helps businesses unlock the full value of the cloud.</h2></div>
        <div data-reveal><span>02 / MISSION</span><h2>To combine technical excellence with close collaboration, so clients can overcome complexity and focus on building the future.</h2></div>
      </section>
      <section className="competitive-edge">
        <SectionTitle index="03" jp="私たちの強み" title="Confidence is built, not claimed." />
        <div>
          {[
            ['Expert guidance, not guesswork', 'Proven technical consulting makes cloud decisions accurate, secure and aligned with long-term goals.'],
            ['End-to-end value creation', 'One team owns the lifecycle from architecture and deployment to training and managed services.'],
            ['Protect time, budget and focus', 'Avoid expensive wrong turns early and keep attention on scaling the business.'],
            ['Regional leader, global standard', 'Deep Asia-Pacific experience meets the quality expected of a world-class cloud partner.'],
          ].map(([title, copy], index) => <div key={title} data-reveal><span>0{index + 1}</span><h3>{title}</h3><p>{copy}</p></div>)}
        </div>
      </section>
      <GlobalPresence />
      <ClosingCta />
    </main>
  )
}

function Careers() {
  return (
    <main>
      <PageHero kicker="JOIN US" title={<>Build what matters.<br />Grow <em>across borders.</em></>} jp="採用情報" copy="Join a multi-cloud team solving real infrastructure, data, and AI challenges across Asia and global markets." dark />
      <section className="careers-intro">
        <div data-reveal><Kicker>01 / ABOUT US</Kicker><h2>Clear thinking.<br />Serious technology.<br />Shared progress.</h2></div>
        <div data-reveal>
          <p>Sieger Tech is an official cloud partner of Google Cloud, AWS, and Microsoft Azure, collaborating closely with industry leaders like MongoDB, Alibaba Cloud, Tencent Cloud, and BytePlus. Deeply rooted in cloud services for years, our team provides enterprises with high-quality, cost-effective multi-cloud solutions. We have helped over a hundred companies achieve digital transformation, expand into overseas markets, and boost operational efficiency.</p>
          <a className="career-about-link" href="https://www.sieger-global.com" target="_blank" rel="noreferrer">Learn more <ArrowUpRight /></a>
        </div>
      </section>
      <section className="career-list">
        {careerJobs.map((job) => (
          <article className="career-role" key={job.number}>
            <header>
              <span>{job.number}</span>
              <div><small>OPEN POSITION</small><h2>{job.titleEn}</h2></div>
              <div><p>{job.overviewEn}</p><strong data-i18n-ignore>{job.tags}</strong></div>
            </header>
            <div className="career-role-details">
              <section>
                <h3>02 / Responsibilities</h3>
                <ul>{job.responsibilities.map(([, en]) => <li key={en}><span>{en}</span></li>)}</ul>
              </section>
              <section>
                <h3>03 / Qualifications</h3>
                <ul>{job.qualifications.map(([, en]) => <li key={en}><span>{en}</span></li>)}</ul>
              </section>
            </div>
            <footer>
              <div><span>04 / How to apply</span><p>Send your résumé to</p></div>
              <a href={`mailto:hr@sieger-global.com?subject=${encodeURIComponent(`Application — ${job.titleEn}`)}`}>hr@sieger-global.com <ArrowUpRight /></a>
            </footer>
          </article>
        ))}
      </section>
    </main>
  )
}

function Blog() {
  const { publicPosts, siteContent } = useContent()
  const [featuredPost, ...remainingPosts] = publicPosts
  const journal = siteContent.journal
  return (
    <main>
      <PageHero kicker={journal.kicker} title={<>{journal.title}<br /><em>{journal.emphasis}</em></>} jp={journal.label} copy={journal.description} dark />
      {featuredPost ? <>
        <section className="blog-feature">
          {featuredPost.cover?.url
            ? <Link className="blog-feature-art blog-feature-art--photo" to={`/blog/${featuredPost.slug}`}><CoverImage cover={featuredPost.cover} maxWidth={1600} sizes="(max-width: 960px) 100vw, 55vw" eager /></Link>
            : <Link className="blog-feature-art" to={`/blog/${featuredPost.slug}`}><span>01</span><div /><p>JOURNAL</p></Link>}
          <div><Kicker>FEATURED / {featuredPost.type}</Kicker><time>{featuredPost.date} · {featuredPost.readTime}</time><h2>{featuredPost.title}</h2><p>{featuredPost.excerpt}</p><Link to={`/blog/${featuredPost.slug}`}>Read the full article <ArrowUpRight /></Link></div>
        </section>
        <section className="blog-list">
          {remainingPosts.map((item, index) => (
            <Link className={`blog-list-item${item.cover?.url ? ' blog-list-item--cover' : ''}`} to={`/blog/${item.slug}`} key={item.slug} data-reveal><span>{String(index + 2).padStart(2, '0')}</span><div><small>{item.type} · {item.date} · {item.readTime}</small><h2>{item.title}</h2><p>{item.excerpt}</p></div><CoverImage cover={item.cover} className="blog-list-thumb" maxWidth={480} sizes="200px" /><ArrowUpRight /></Link>
          ))}
        </section>
      </> : <section className="blog-empty"><span>JOURNAL / 00</span><h2>New ideas are being prepared.</h2><p>Published articles will appear here.</p></section>}
      <Newsletter />
    </main>
  )
}

function BlogPost() {
  const { slug } = useParams()
  const { publicPosts } = useContent()
  const post = publicPosts.find((entry) => entry.slug === slug)
  if (!post) return <NotFound />
  const related = publicPosts.filter((entry) => entry.slug !== slug).slice(0, 3)

  return (
    <main className="article-page">
      <section className="article-hero">
        <div className="article-hero-meta"><Link to="/blog">Journal</Link><span>/</span><span>{post.type}</span></div>
        <h1>{post.title}</h1>
        <div className="article-byline"><span>{post.date}</span><span>{post.readTime}</span><span>Sieger Editorial</span></div>
      </section>
      {post.cover?.url && <figure className="article-cover"><CoverImage cover={post.cover} maxWidth={2400} sizes="(max-width: 1320px) 100vw, 1320px" eager /></figure>}
      <section className="article-layout">
        <aside>
          <Link to="/blog"><ArrowRight /> Back to all articles</Link>
          <div><span>Original editorial</span><p>The complete published copy from Sieger’s journal.</p></div>
          {post.sourceUrl && <a href={post.sourceUrl} target="_blank" rel="noreferrer">View original source <ArrowUpRight /></a>}
        </aside>
        <ArticleBody post={post} />
      </section>
      <section className="article-related">
        <SectionTitle index="NEXT" jp="最新情報" title="Continue reading." />
        <div>{related.map((entry, index) => <Link to={`/blog/${entry.slug}`} key={entry.slug}><span>0{index + 1}</span><small>{entry.type} · {entry.date}</small><h3>{entry.title}</h3><ArrowUpRight /></Link>)}</div>
      </section>
      <ClosingCta />
    </main>
  )
}

function Newsletter() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const submit = (event) => {
    event.preventDefault()
    if (!email) return
    setSent(true)
  }
  return (
    <section className="newsletter">
      <div><Kicker light>STAY CURRENT</Kicker><h2>Useful signals,<br />delivered quietly.</h2></div>
      {sent ? <p className="form-success"><Check />You’re on the list. Thank you.</p> : (
        <form onSubmit={submit}><label htmlFor="newsletter-email">Work email</label><div><input id="newsletter-email" type="email" required placeholder="name@company.com" value={email} onChange={(event) => setEmail(event.target.value)} /><button>Subscribe <ArrowRight /></button></div><label className="check-label"><input type="checkbox" required /> I agree to receive Sieger news and updates.</label></form>
      )}
    </section>
  )
}

function Contact() {
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const [topic, setTopic] = useState('Cloud infrastructure')
  const { siteContent } = useContent()
  const content = siteContent.contact
  const sent = status === 'sent'
  const submit = async (event) => {
    event.preventDefault()
    if (status === 'sending') return
    const form = new FormData(event.currentTarget)
    setStatus('sending')
    setError('')
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(form), topic, consent: form.get('consent') === 'on' }),
      })
      if (!response.ok) throw new Error(response.status === 429 ? 'rate-limited' : 'failed')
      setStatus('sent')
    } catch (submitError) {
      setError(submitError.message === 'rate-limited' ? 'rate-limited' : 'failed')
      setStatus('idle')
    }
  }
  return (
    <main className="contact-page">
      <section className="contact-intro">
        <Kicker light>{content.kicker}</Kicker><h1>{content.title}<br />{content.titleSecond} <em>{content.emphasis}</em></h1><p>{content.description}</p>
        <a href={`mailto:${content.email}`}>{content.email} <ArrowUpRight /></a>
        <div className="contact-hubs">{hubs.map((hub) => <span key={hub.city}>{hub.city}</span>)}</div>
      </section>
      <section className="contact-form-wrap">
        {sent ? (
          <div className="contact-success"><span><Check /></span><Kicker>MESSAGE RECEIVED</Kicker><h2>Thank you.<br />We’ll be in touch.</h2><p>Your enquiry has been recorded. Our team will respond within one business day.</p><Link to="/">Return home <ArrowRight /></Link></div>
        ) : (
          <form className="contact-form" onSubmit={submit}>
            <div className="form-heading"><span>01</span><h2>About you</h2></div>
            <div className="form-row"><label>First name<input name="firstName" required placeholder="Taro" /></label><label>Last name<input name="lastName" required placeholder="Yamada" /></label></div>
            <label>Work email<input type="email" name="email" required placeholder="taro@company.com" /></label>
            <label>Company<input name="company" required placeholder="Company name" /></label>
            <div className="form-heading"><span>02</span><h2>How can we help?</h2></div>
            <fieldset><legend>Area of interest</legend><div className="topic-grid">{['Cloud infrastructure', 'AI models', 'Migration', 'Managed services', 'Data & analytics', 'Other'].map((item) => <button type="button" className={topic === item ? 'active' : ''} onClick={() => setTopic(item)} key={item}>{item}{topic === item && <Check />}</button>)}</div></fieldset>
            <label>Tell us a little more<textarea name="message" required maxLength={5000} rows="5" placeholder="What are you planning, and what is getting in the way?" /></label>
            <label className="contact-honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
            <label className="check-label"><input type="checkbox" name="consent" required /> I agree to the processing of my information according to the privacy policy.</label>
            {error && <p className="contact-error" role="alert">{error === 'rate-limited' ? 'Too many enquiries were sent from this network. Please try again later.' : 'Your enquiry could not be sent. Please try again in a moment.'} {'Or email us directly:'} <a href={`mailto:${content.email}`}>{content.email}</a></p>}
            <button className="submit-button" type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send enquiry'} <Send /></button>
          </form>
        )}
      </section>
    </main>
  )
}

const legalContent = {
  privacy: {
    kicker: 'PRIVACY POLICY',
    title: 'Your information, treated with care.',
    updated: 'Last updated: August 2026',
    sections: [
      ['Information we collect', 'We may collect contact details, business information and the content of enquiries that you voluntarily submit through this website. Basic technical and usage data may also be collected to keep the site secure and improve its performance.'],
      ['How we use information', 'Information is used to respond to enquiries, deliver requested services, maintain business relationships, improve our website and meet legal or security obligations.'],
      ['Sharing and retention', 'We do not sell personal information. Data may be shared with trusted service providers where necessary to operate our business, subject to appropriate safeguards, and retained only for as long as needed.'],
      ['Your choices', 'You may request access, correction or deletion of personal information, or withdraw marketing consent, by contacting sales@sieger-global.com.'],
    ],
  },
  accessibility: {
    kicker: 'ACCESSIBILITY',
    title: 'A digital experience for everyone.',
    updated: 'Accessibility statement',
    sections: [
      ['Our commitment', 'Sieger is committed to making this website usable by as many people as possible, including people who use assistive technologies.'],
      ['What we support', 'The site is designed with semantic structure, keyboard navigation, visible focus states, text alternatives, responsive layouts and consideration for reduced motion.'],
      ['Ongoing improvement', 'Accessibility is an ongoing practice. We review new content and interface changes and work to address barriers as they are identified.'],
      ['Feedback', 'If you encounter an accessibility issue or need information in another format, email sales@sieger-global.com and tell us the page and assistance you need.'],
    ],
  },
}

function LegalPage({ type }) {
  const content = legalContent[type]
  return (
    <main>
      <PageHero kicker={content.kicker} title={content.title} jp="方針" copy={content.updated} dark />
      <section className="legal-content">
        {content.sections.map(([title, copy], index) => <div key={title}><span>0{index + 1}</span><h2>{title}</h2><p>{copy}</p></div>)}
      </section>
    </main>
  )
}

function NotFound() {
  return <main className="not-found"><span>404</span><h1>This path has drifted<br />out of the cloud.</h1><Link to="/">Return home <ArrowRight /></Link></main>
}

function Footer() {
  const { siteContent } = useContent()
  const { footer, contact, industries } = siteContent
  return (
    <footer className="site-footer">
      <div className="footer-top"><Brand inverse /><p>{footer.tagline}</p><a href={`mailto:${contact.email}`}>{contact.email} <ArrowUpRight /></a></div>
      <div className="footer-nav">
        <div><span>Products</span><Link to="/products">Cloud infrastructure</Link><Link to="/products">AI model ecosystem</Link><Link to="/services">Other services</Link></div>
        <div><span>Industries</span>{industries.items.map((item) => <Link key={item.slug} to={`/industries/${item.slug}`}>{item.name}</Link>)}</div>
        <div><span>Our company</span><Link to="/services">Services</Link><Link to="/partners">Partners</Link><Link to="/case-studies">Case Studies</Link><Link to="/about">About</Link><Link to="/careers">Join Us</Link><Link to="/blog">Journal</Link><Link to="/contact">Contact</Link></div>
        <div><span>Connect</span><a href="https://x.com/Siegercloud" target="_blank" rel="noreferrer">X / @Siegercloud</a><a href="https://www.linkedin.com/company/sieger-pte-ltd/?viewAsMember=true" target="_blank" rel="noreferrer">LinkedIn</a><Link to="/privacy">Privacy policy</Link><Link to="/accessibility">Accessibility</Link></div>
      </div>
      <div className="footer-bottom"><span>{footer.copyright}</span><span>{footer.locations}</span><button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Back to top <ArrowUpRight /></button></div>
      <div className="footer-wordmark">SIEGER</div>
    </footer>
  )
}

export default function App() {
  const { language } = useLanguage()
  const { pathname } = useLocation()

  if (pathname === '/admin' || pathname.startsWith('/admin/')) return <Suspense fallback={<div className="cms-loading">正在载入内容系统…</div>}><Admin /></Suspense>

  return (
    <div className="app" key={language}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <ScrollManager />
      <RevealObserver />
      <Header />
      <div id="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<ProductIndex />} />
          <Route path="/products/cloud/:slug" element={<PlatformRoute type="cloud" />} />
          <Route path="/products/ai/:slug" element={<PlatformRoute type="ai" />} />
          <Route path="/case-studies" element={<CaseStudiesIndex />} />
          <Route path="/case-studies/:slug" element={<CaseStudyRoute />} />
          <Route path="/industries" element={<IndustriesIndex />} />
          <Route path="/industries/:slug" element={<IndustryRoute />} />
          <Route path="/services" element={<Services />} />
          <Route path="/partners" element={<Partners />} />
          <Route path="/about" element={<About />} />
          <Route path="/careers" element={<Careers />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy" element={<LegalPage type="privacy" />} />
          <Route path="/accessibility" element={<LegalPage type="accessibility" />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
      <Footer />
    </div>
  )
}
