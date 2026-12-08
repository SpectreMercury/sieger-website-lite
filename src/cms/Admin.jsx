import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Eye,
  FileText,
  ImagePlus,
  KeyRound,
  Languages,
  LayoutDashboard,
  LogOut,
  Monitor,
  Plus,
  Save,
  Settings2,
  RefreshCw,
  Sparkles,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react'
import { Link } from '../router'
import { useContent } from './ContentContext'
import ArticleBody from './ArticleBody'
import { getArticleEditorContent, hasArticleContent } from './article-content'
import { cmsMode, configureGeminiKey, getStoredSession, validateSession, loadGeminiSettings, signIn, signOut, uploadArticleImage } from './content-client'
import { CoverImage } from '../media'
import { defaultSiteContent, emptyArticle } from './default-content'
import RichTextEditor from './RichTextEditor'

const contentAreas = [
  ['home', '首页与博客'],
  ['services', '服务'],
  ['industries', '行业'],
  ['cases', '客户案例'],
  ['global', '联系与全站'],
]

const serviceGroupNames = ['托管与运营服务', '架构评估', 'DevOps 服务', '云迁移', '数据服务']
const industryGroupNames = ['互联网', '游戏', '社交与物联网', '金融']
const caseGroupNames = defaultSiteContent.caseStudies.items.map((study) => study.client)

const contentGroups = [
  {
    area: 'home',
    title: '首页首屏',
    description: '访客进入官网后最先看到的核心信息。',
    fields: [
      ['home.hero.kicker', '眉题'],
      ['home.hero.lineOne', '主标题第一行'],
      ['home.hero.lineTwoPrefix', '主标题第二行前缀'],
      ['home.hero.emphasis', '主标题强调文字'],
      ['home.hero.description', '首屏简介', 'textarea'],
      ['home.hero.cta', '首屏按钮'],
    ],
  },
  {
    area: 'home',
    title: '首页公司介绍',
    description: '首页第二屏的品牌介绍和了解更多入口。',
    fields: [
      ['home.intro.kicker', '眉题'],
      ['home.intro.title', '标题'],
      ['home.intro.subtitle', '强调副标题'],
      ['home.intro.paragraphOne', '介绍第一段', 'textarea'],
      ['home.intro.paragraphTwo', '介绍第二段', 'textarea'],
      ['home.intro.cta', '按钮文字'],
    ],
  },
  {
    area: 'home',
    title: 'Journal / 博客',
    description: '博客首页和首页文章预览区的标题文案。',
    fields: [
      ['journal.kicker', '眉题'],
      ['journal.title', '标题第一行'],
      ['journal.emphasis', '强调标题'],
      ['journal.label', '辅助标签'],
      ['journal.description', '栏目简介', 'textarea'],
      ['journal.previewTitle', '首页预览区标题'],
    ],
  },
  {
    area: 'services',
    title: '服务页面首屏',
    description: '首页服务预览与服务总览页顶部的标题文案。',
    fields: [
      ['services.preview.label', '首页预览辅助标签'],
      ['services.preview.title', '首页预览标题'],
      ['services.preview.description', '首页预览说明', 'textarea'],
      ['services.hero.kicker', '眉题'],
      ['services.hero.lineOne', '主标题第一行'],
      ['services.hero.lineTwoPrefix', '主标题第二行前缀'],
      ['services.hero.emphasis', '强调文字'],
      ['services.hero.label', '辅助标签'],
      ['services.hero.description', '首屏简介', 'textarea'],
      ['services.detail.cta', '服务详情咨询按钮'],
    ],
  },
  ...serviceGroupNames.map((title, index) => ({
    area: 'services',
    title: `服务 ${String(index + 1).padStart(2, '0')} · ${title}`,
    description: '首页服务卡片与服务详情页共用这组内容。',
    fields: [
      [`services.items.${index}.title`, '服务名称'],
      [`services.items.${index}.jp`, '辅助标签'],
      [`services.items.${index}.summary`, '服务简介', 'textarea'],
      [`services.items.${index}.points`, '服务要点（每行一项）', 'list'],
    ],
  })),
  {
    area: 'services',
    title: '服务成果与迁移流程',
    description: '服务页面下半部分的数据成果和五步迁移框架。',
    fields: [
      ['services.outcomes.title', '成果区标题'],
      ['services.outcomes.label', '成果区标签'],
      ['services.outcomes.items', '成果数据（数值 | 说明）', 'pairs'],
      ['services.migration.title', '迁移流程标题'],
      ['services.migration.label', '迁移流程标签'],
      ['services.migration.description', '迁移流程说明', 'textarea'],
      ['services.migration.steps', '迁移步骤（每行一步）', 'list'],
    ],
  },
  {
    area: 'industries',
    title: '行业页面首屏',
    description: '首页行业预览、行业总览页以及行业详情页的顶部文案。',
    fields: [
      ['industries.preview.kicker', '首页预览眉题'],
      ['industries.preview.label', '首页预览辅助标签'],
      ['industries.preview.title', '首页预览标题'],
      ['industries.preview.cta', '首页预览按钮'],
      ['industries.hero.kicker', '眉题'],
      ['industries.hero.lineOne', '主标题第一行'],
      ['industries.hero.lineTwoPrefix', '主标题第二行前缀'],
      ['industries.hero.emphasis', '强调文字'],
      ['industries.hero.label', '辅助标签'],
      ['industries.hero.description', '首屏简介', 'textarea'],
      ['industries.detailEmphasis', '详情页强调短语'],
    ],
  },
  {
    area: 'industries',
    title: '行业详情页固定文案',
    description: '所有行业详情页共用的章节标签与标题。',
    fields: [
      ['industries.detail.kicker', '详情页眉题'],
      ['industries.detail.pressureLabel', '挑战区标签'],
      ['industries.detail.pressureTitle', '挑战区标题'],
      ['industries.detail.outcomeLabel', '成果区标签'],
      ['industries.detail.outcomeTitle', '成果区标题'],
      ['industries.detail.caseLabel', '精选案例标签'],
    ],
  },
  ...industryGroupNames.map((title, index) => ({
    area: 'industries',
    title: `行业 ${String(index + 1).padStart(2, '0')} · ${title}`,
    description: '行业列表、首页行业预览与对应详情页会同步更新。',
    fields: [
      [`industries.items.${index}.name`, '行业名称'],
      [`industries.items.${index}.jp`, '辅助标签'],
      [`industries.items.${index}.metric`, '核心指标'],
      [`industries.items.${index}.metricLabel`, '指标说明'],
      [`industries.items.${index}.intro`, '行业简介', 'textarea'],
      [`industries.items.${index}.challenge`, '行业挑战', 'textarea'],
      [`industries.items.${index}.outcome`, '解决成果', 'textarea'],
      [`industries.items.${index}.features`, '能力要点（每行一项）', 'list'],
      [`industries.items.${index}.caseTitle`, '精选案例标题'],
      [`industries.items.${index}.caseBrief`, '精选案例简介', 'textarea'],
      [`industries.items.${index}.caseResults`, '案例指标（数值 | 说明）', 'pairs'],
    ],
  })),
  {
    area: 'cases',
    title: '客户案例页面首屏',
    description: '首页案例预览与客户案例总览页的首屏和介绍区域。',
    fields: [
      ['caseStudies.preview.kicker', '首页预览眉题'],
      ['caseStudies.preview.lineOne', '首页预览标题第一行'],
      ['caseStudies.preview.emphasis', '首页预览强调标题'],
      ['caseStudies.preview.description', '首页预览说明', 'textarea'],
      ['caseStudies.preview.cta', '首页预览按钮'],
      ['caseStudies.hero.kicker', '眉题'],
      ['caseStudies.hero.lineOne', '主标题第一行'],
      ['caseStudies.hero.emphasis', '强调文字'],
      ['caseStudies.hero.label', '辅助标签'],
      ['caseStudies.hero.description', '首屏简介', 'textarea'],
      ['caseStudies.intro.kicker', '介绍区眉题'],
      ['caseStudies.intro.lineOne', '介绍区标题第一行'],
      ['caseStudies.intro.lineTwo', '介绍区标题第二行'],
      ['caseStudies.intro.description', '介绍区说明', 'textarea'],
    ],
  },
  {
    area: 'cases',
    title: '案例详情页固定文案',
    description: '案例列表按钮与所有案例详情页共用的章节标签和标题。',
    fields: [
      ['caseStudies.detail.cardCta', '案例列表按钮'],
      ['caseStudies.detail.storyLabel', '案例详情眉题'],
      ['caseStudies.detail.brandLabel', '品牌辅助说明'],
      ['caseStudies.detail.clientLabel', '客户标签'],
      ['caseStudies.detail.aboutLabel', '客户介绍标签'],
      ['caseStudies.detail.challengeLabel', '挑战区标签'],
      ['caseStudies.detail.challengeTitle', '挑战区标题'],
      ['caseStudies.detail.solutionLabel', '解决方案标签'],
      ['caseStudies.detail.solutionTitle', '解决方案标题'],
      ['caseStudies.detail.resultsLabel', '成果区辅助标签'],
      ['caseStudies.detail.resultsTitle', '成果区标题'],
      ['caseStudies.detail.productsLabel', '产品区标签'],
      ['caseStudies.detail.productsTitleLineOne', '产品区标题第一行'],
      ['caseStudies.detail.productsTitleLineTwo', '产品区标题第二行'],
      ['caseStudies.detail.nextLabel', '下一案例标签'],
    ],
  },
  ...caseGroupNames.map((title, index) => ({
    area: 'cases',
    title: `案例 ${String(index + 1).padStart(2, '0')} · ${title}`,
    description: defaultSiteContent.caseStudies.items[index].websiteUrl ? '客户卡片链接到客户官网。' : '案例卡片与完整案例详情页共用这组内容。',
    fields: [
      [`caseStudies.items.${index}.client`, '客户名称'],
      [`caseStudies.items.${index}.industry`, '所属行业'],
      [`caseStudies.items.${index}.region`, '地区'],
      [`caseStudies.items.${index}.title`, '案例标题'],
      [`caseStudies.items.${index}.summary`, '案例摘要', 'textarea'],
      ...(defaultSiteContent.caseStudies.items[index].websiteUrl ? [
        [`caseStudies.items.${index}.websiteUrl`, '客户官网链接'],
      ] : [
      [`caseStudies.items.${index}.about`, '客户介绍', 'textarea'],
      [`caseStudies.items.${index}.challenge`, '业务挑战', 'textarea'],
      [`caseStudies.items.${index}.solution`, '解决方案（每行一段）', 'list'],
      [`caseStudies.items.${index}.results`, '案例成果（标题 | 说明）', 'pairs'],
      [`caseStudies.items.${index}.products`, '使用的产品（每行一项）', 'list'],
      ]),
    ],
  })),
  {
    area: 'global',
    title: '联系页面',
    description: '联系页首屏与全站联系邮箱。',
    fields: [
      ['contact.kicker', '眉题'],
      ['contact.title', '标题第一行'],
      ['contact.titleSecond', '标题第二行'],
      ['contact.emphasis', '强调文字'],
      ['contact.description', '说明', 'textarea'],
      ['contact.email', '联系邮箱', 'email'],
    ],
  },
  {
    area: 'global',
    title: '全站行动号召',
    description: '多个页面底部共用的咨询入口。',
    fields: [
      ['closingCta.kicker', '眉题'],
      ['closingCta.title', '标题第一行'],
      ['closingCta.titleSecond', '标题第二行'],
      ['closingCta.emphasis', '强调文字'],
      ['closingCta.description', '说明', 'textarea'],
      ['closingCta.button', '按钮文字'],
    ],
  },
  {
    area: 'global',
    title: '页脚',
    description: '官网底部长期展示的品牌与公司信息。',
    fields: [
      ['footer.tagline', '品牌标语', 'textarea'],
      ['footer.copyright', '版权信息'],
      ['footer.locations', '办公地点'],
    ],
  },
]

const getAtPath = (value, path) => path.split('.').reduce((current, key) => current?.[key], value) ?? ''

function formatStructuredField(value, type) {
  if (type === 'list') return Array.isArray(value) ? value.join('\n') : ''
  if (type === 'pairs') return Array.isArray(value) ? value.map((pair) => pair.join(' | ')).join('\n') : ''
  return value
}

function parseStructuredField(value, type) {
  if (type === 'list') return value.split('\n').map((item) => item.trim()).filter(Boolean)
  if (type === 'pairs') return value.split('\n').map((item) => item.trim()).filter(Boolean).map((item) => {
    const separator = item.indexOf('|')
    return separator === -1 ? [item, ''] : [item.slice(0, separator).trim(), item.slice(separator + 1).trim()]
  })
  return value
}

function setAtPath(value, path, nextValue) {
  const keys = path.split('.')
  const clone = structuredClone(value)
  let cursor = clone
  keys.slice(0, -1).forEach((key) => {
    cursor[key] ||= {}
    cursor = cursor[key]
  })
  cursor[keys.at(-1)] = nextValue
  return clone
}

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function CmsLogin({ onSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [working, setWorking] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setWorking(true)
    setError('')
    try {
      const session = await signIn(email, password)
      onSuccess(session)
    } catch (nextError) {
      setError(nextError.message)
    } finally {
      setWorking(false)
    }
  }

  return (
    <main className="cms-login">
      <div className="cms-login-mark" aria-hidden="true">S</div>
      <section>
        <div className="cms-login-label"><span /> SIEGER CONTENT STUDIO</div>
        <h1>让每一次发布，<br />都保持品牌的清晰。</h1>
        <p>登录后可配置官网重点文案、创建博客文章、保存草稿并正式发布。</p>
        <form onSubmit={submit}>
          <label>管理员邮箱<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" required /></label>
          <label>密码<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required /></label>
          {error && <p className="cms-form-error">{error}</p>}
          <button type="submit" disabled={working}>{working ? '正在验证…' : '登录内容后台'} <ArrowUpRight /></button>
        </form>
        <Link to="/"><ArrowLeft /> 返回官网</Link>
      </section>
    </main>
  )
}

function WebsiteEditor({ onFeedback }) {
  const { sourceSiteContent, updateSiteContent } = useContent()
  const [draft, setDraft] = useState(sourceSiteContent)
  const [activeArea, setActiveArea] = useState('home')
  const [saving, setSaving] = useState(false)
  const visibleGroups = contentGroups.filter((group) => group.area === activeArea)

  useEffect(() => setDraft(sourceSiteContent), [sourceSiteContent])

  const save = async () => {
    setSaving(true)
    try {
      const result = await updateSiteContent(draft)
      onFeedback(result.changedCount
        ? `官网文案已发布，${result.translatedCount} 个改动字段已同步到其他语言。`
        : '官网文案没有变化，无需重新翻译。')
    } catch (error) {
      onFeedback(error.message, true)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="cms-workspace">
      <header className="cms-workspace-head">
        <div><span>WEBSITE CONTENT</span><h1>官网文案</h1><p>以简体中文编辑；发布时只翻译本次发生变化的字段。</p></div>
        <div className="cms-head-actions"><Link to="/" target="_blank">预览官网 <Eye /></Link><button onClick={save} disabled={saving}><Save /> {saving ? '发布中…' : '发布更改'}</button></div>
      </header>
      <nav className="cms-content-tabs" aria-label="官网内容区域">
        {contentAreas.map(([area, label]) => <button className={activeArea === area ? 'active' : ''} type="button" onClick={() => setActiveArea(area)} key={area}>{label}<span>{contentGroups.filter((group) => group.area === area).length}</span></button>)}
      </nav>
      <div className="cms-content-groups">
        {visibleGroups.map((group, groupIndex) => (
          <section className="cms-content-group" key={group.title}>
            <header><span>{String(groupIndex + 1).padStart(2, '0')}</span><div><h2>{group.title}</h2><p>{group.description}</p></div></header>
            <div className="cms-field-grid">
              {group.fields.map(([path, label, type = 'text']) => (
                <label className={['textarea', 'list', 'pairs'].includes(type) ? 'cms-field-wide' : ''} key={path}>
                  <span>{label}</span>
                  {['textarea', 'list', 'pairs'].includes(type)
                    ? <><textarea rows={type === 'textarea' ? 3 : 5} value={formatStructuredField(getAtPath(draft, path), type)} onChange={(event) => setDraft(setAtPath(draft, path, parseStructuredField(event.target.value, type)))} />{type !== 'textarea' && <small className="cms-structured-tip">{type === 'list' ? '每行代表一项；调整顺序会同步改变前台顺序。' : '每行一组，使用“ | ”分隔数值或标题与说明。'}</small>}</>
                    : <input type={type} value={getAtPath(draft, path)} onChange={(event) => setDraft(setAtPath(draft, path, event.target.value))} />}
                </label>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}

function ArticlePreviewModal({ article, device, onDeviceChange, onClose, onPublish, publishing }) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !publishing) onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [onClose, publishing])

  return (
    <div className="cms-preview-shell" role="dialog" aria-modal="true" aria-label="文章发布预览">
      <header className="cms-preview-header">
        <div><span>PREVIEW</span><strong>发布前预览</strong><small>当前内容尚未发布</small></div>
        <div className="cms-preview-device-switch" aria-label="预览尺寸">
          <button className={device === 'desktop' ? 'active' : ''} type="button" onClick={() => onDeviceChange('desktop')}><Monitor /> 桌面</button>
          <button className={device === 'mobile' ? 'active' : ''} type="button" onClick={() => onDeviceChange('mobile')}><Smartphone /> 手机</button>
        </div>
        <button className="cms-preview-close" type="button" aria-label="关闭预览" disabled={publishing} onClick={onClose}><X /></button>
      </header>
      <div className="cms-preview-stage">
        <div className={`cms-preview-viewport cms-preview-viewport--${device}`}>
          <article className="cms-preview-page">
            <section className="cms-preview-hero">
              <div className="cms-preview-meta"><span>Journal</span><i>/</i><span>{article.type}</span></div>
              <h1>{article.title}</h1>
              <div className="cms-preview-byline"><span>{article.date}</span><span>{article.readTime}</span><span>Sieger Editorial</span></div>
            </section>
            <CoverImage cover={article.cover} className="cms-preview-cover" maxWidth={1600} sizes="760px" eager />
            <ArticleBody post={article} className="article-content cms-preview-body" />
          </article>
        </div>
      </div>
      <footer className="cms-preview-footer">
        <p><Eye /><span><strong>请检查标题、正文排版、图片和手机显示效果</strong><small>确认无误后才会正式出现在官网 Journal。</small></span></p>
        <div><button type="button" disabled={publishing} onClick={onClose}>返回修改</button><button className="cms-preview-confirm" type="button" disabled={publishing} onClick={onPublish}><Check /> {publishing ? '正在发布…' : '确认并发布'}</button></div>
      </footer>
    </div>
  )
}

function CoverField({ cover, onChange, onFeedback }) {
  const inputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [dragging, setDragging] = useState(false)

  const upload = async (file) => {
    if (!file || uploading) return
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) return onFeedback('封面请使用 JPG、PNG、WebP 或 GIF 图片。', true)
    if (file.size > 6 * 1024 * 1024) return onFeedback('封面图片不能超过 6 MB。', true)
    setUploading(true)
    try {
      const url = await uploadArticleImage(file)
      onChange({ url, alt: cover?.alt || '' })
      onFeedback('封面已上传，保存或发布后生效。')
    } catch (error) {
      onFeedback(error.message, true)
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const onDrop = (event) => {
    event.preventDefault()
    setDragging(false)
    upload(event.dataTransfer.files?.[0])
  }

  return (
    <div className="cms-cover-field">
      <span className="cms-cover-label">封面图（可选）</span>
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={(event) => upload(event.target.files?.[0])} />
      {cover?.url ? (
        <div className="cms-cover-preview">
          <CoverImage cover={cover} maxWidth={1200} sizes="(max-width: 900px) 100vw, 720px" eager />
          <div className="cms-cover-actions">
            <button type="button" onClick={() => inputRef.current?.click()} disabled={uploading}><RefreshCw /> {uploading ? '上传中…' : '更换'}</button>
            <button type="button" onClick={() => onChange(null)} disabled={uploading}><Trash2 /> 移除</button>
          </div>
        </div>
      ) : (
        <button type="button" className={`cms-cover-drop${dragging ? ' is-dragging' : ''}`} disabled={uploading}
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)} onDrop={onDrop}>
          <ImagePlus />
          <strong>{uploading ? '正在上传…' : '点击上传或拖入封面图'}</strong>
          <small>建议 16:9 横图、宽度不小于 1600px；JPG / PNG / WebP / GIF，6 MB 以内。显示在文章顶部、博客列表和首页洞察卡片。</small>
        </button>
      )}
      {cover?.url && <label><span>封面描述</span><input value={cover.alt || ''} placeholder="简要描述图片内容，用于无障碍阅读和搜索引擎" onChange={(event) => onChange({ ...cover, alt: event.target.value })} /></label>}
    </div>
  )
}

function ArticleEditor({ onFeedback }) {
  const { posts, publishArticle, updateArticle } = useContent()
  const [selectedSlug, setSelectedSlug] = useState(posts[0]?.slug || '')
  const selected = posts.find((post) => post.slug === selectedSlug)
  const [draft, setDraft] = useState(selected || emptyArticle())
  const [bodyContent, setBodyContent] = useState(() => getArticleEditorContent(selected))
  const [bodyHtml, setBodyHtml] = useState(selected?.bodyHtml || '')
  const [editorKey, setEditorKey] = useState(() => selected?.slug || 'new-0')
  const [previewArticle, setPreviewArticle] = useState(null)
  const [previewDevice, setPreviewDevice] = useState('desktop')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const next = posts.find((post) => post.slug === selectedSlug)
    if (!next) return
    setDraft(next)
    setBodyContent(getArticleEditorContent(next))
    setBodyHtml(next.bodyHtml || '')
    setEditorKey(next.slug)
  }, [posts, selectedSlug])

  const createNew = () => {
    const next = emptyArticle()
    setSelectedSlug('')
    setDraft(next)
    setBodyContent(next.content)
    setBodyHtml('')
    setEditorKey(`new-${Date.now()}`)
  }

  const updateField = (key, value) => {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  const prepareArticle = (status = draft.status) => {
    if (!draft.title.trim()) {
      onFeedback('请先填写文章标题。', true)
      return null
    }
    if (!draft.excerpt.trim()) {
      onFeedback('请先填写文章摘要。', true)
      return null
    }
    if (!hasArticleContent(bodyContent)) {
      onFeedback('请先填写文章正文。', true)
      return null
    }

    const slug = draft.slug || slugify(draft.title) || `article-${Date.now()}`
    return {
      ...draft,
      slug,
      content: bodyContent,
      bodyHtml,
      status,
      publishedAt: status === 'published' ? (draft.publishedAt || new Date().toISOString()) : draft.publishedAt,
      sortOrder: draft.sortOrder || Date.now(),
    }
  }

  const save = async (status = draft.status) => {
    const article = prepareArticle(status)
    if (!article) return null

    setSaving(true)
    try {
      if (status === 'published') await publishArticle(article)
      else await updateArticle(article)
      setSelectedSlug(article.slug)
      setDraft(article)
      onFeedback(status === 'published' ? '文章已发布，并完成四种目标语言的全文翻译。' : status === 'archived' ? '文章已归档。' : '中文草稿已保存。')
      return article
    } catch (error) {
      onFeedback(error.message, true)
      return null
    } finally {
      setSaving(false)
    }
  }

  const openPreview = () => {
    const article = prepareArticle('published')
    if (!article) return
    setPreviewDevice('desktop')
    setPreviewArticle(article)
  }

  const publishFromPreview = async () => {
    const article = await save('published')
    if (article) setPreviewArticle(null)
  }

  return (
    <div className="cms-workspace cms-articles-workspace">
      <header className="cms-workspace-head">
        <div><span>EDITORIAL DESK</span><h1>博客与文章</h1><p>以简体中文撰写；每次确认发布都会全文翻译并更新其他语言版本。</p></div>
        <button className="cms-new-button" onClick={createNew}><Plus /> 新建文章</button>
      </header>
      <div className="cms-article-layout">
        <aside className="cms-article-list">
          <div className="cms-list-label"><span>全部内容</span><b>{posts.length}</b></div>
          {posts.map((post) => (
            <button className={selectedSlug === post.slug ? 'active' : ''} onClick={() => setSelectedSlug(post.slug)} key={post.slug}>
              <span className={`cms-status-dot cms-status-dot--${post.status}`} />
              <div><strong>{post.title}</strong><small>{post.type} · {post.date}</small></div>
              <em>{post.status === 'published' ? '已发布' : post.status === 'archived' ? '已归档' : '草稿'}</em>
            </button>
          ))}
        </aside>
        <section className="cms-article-editor">
          <div className="cms-article-topline">
            <div><span className={`cms-status-dot cms-status-dot--${draft.status}`} /> {draft.status === 'published' ? '已发布' : draft.status === 'archived' ? '已归档' : '草稿'}</div>
            {draft.status === 'published' && draft.slug && <Link to={`/blog/${draft.slug}`} target="_blank">查看文章 <ArrowUpRight /></Link>}
          </div>
          <label className="cms-title-field"><span>文章标题</span><textarea rows="2" value={draft.title} placeholder="输入一个清晰、有信息量的标题" onChange={(event) => {
            const title = event.target.value
            setDraft((current) => ({ ...current, title, slug: selectedSlug ? current.slug : slugify(title) }))
          }} /></label>
          <div className="cms-article-meta-grid">
            <label><span>URL 标识</span><input value={draft.slug} disabled={Boolean(selectedSlug)} placeholder="article-url" onChange={(event) => updateField('slug', slugify(event.target.value))} /></label>
            <label><span>文章类型</span><select value={draft.type} onChange={(event) => updateField('type', event.target.value)}><option>洞察</option><option>分析</option><option>活动</option><option>新闻</option><option>客户案例</option></select></label>
            <label><span>显示日期</span><input value={draft.date} onChange={(event) => updateField('date', event.target.value)} /></label>
            <label><span>阅读时长</span><input value={draft.readTime} onChange={(event) => updateField('readTime', event.target.value)} /></label>
          </div>
          <label><span>文章摘要</span><textarea rows="4" value={draft.excerpt} placeholder="用于文章列表和社交分享的简短摘要" onChange={(event) => updateField('excerpt', event.target.value)} /></label>
          <CoverField cover={draft.cover} onChange={(cover) => updateField('cover', cover)} onFeedback={onFeedback} />
          <label><span>正文排版</span><small className="cms-editor-tip">像常用文档一样排版，无需 Markdown；可点击工具栏上传图片，也可直接粘贴或拖入。</small></label>
          <RichTextEditor key={editorKey} initialContent={bodyContent} onChange={({ json, html }) => {
            setBodyContent(json)
            setBodyHtml(html)
          }} onFeedback={onFeedback} />
          <label><span>原文链接（可选）</span><input type="url" value={draft.sourceUrl} placeholder="https://" onChange={(event) => updateField('sourceUrl', event.target.value)} /></label>
          <label className="cms-feature-check"><input type="checkbox" checked={Boolean(draft.featured)} onChange={(event) => updateField('featured', event.target.checked)} /><span>设为重点文章</span></label>
          <footer className="cms-editor-actions">
            {selectedSlug && draft.status !== 'archived' && <button className="cms-archive-button" onClick={() => save('archived')} disabled={saving}>归档</button>}
            <div><button className="cms-draft-button" onClick={() => save('draft')} disabled={saving}><Save /> 保存草稿</button><button className="cms-publish-button" onClick={openPreview} disabled={saving}><Eye /> 预览并发布</button></div>
          </footer>
        </section>
      </div>
      {previewArticle && <ArticlePreviewModal article={previewArticle} device={previewDevice} onDeviceChange={setPreviewDevice} onClose={() => setPreviewArticle(null)} onPublish={publishFromPreview} publishing={saving} />}
    </div>
  )
}

function TranslationSettings({ onFeedback }) {
  const [settings, setSettings] = useState({ configured: false, keyHint: '', model: 'gemini-3.5-flash-lite', updatedAt: null })
  const [apiKey, setApiKey] = useState('')
  const [loading, setLoading] = useState(cmsMode === 'remote')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    if (cmsMode !== 'remote') return undefined
    loadGeminiSettings()
      .then((next) => active && setSettings(next))
      .catch((error) => active && onFeedback(error.message, true))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [])

  const save = async (event) => {
    event.preventDefault()
    if (!apiKey.trim()) return onFeedback('请输入 Gemini API Key。', true)
    setSaving(true)
    try {
      const next = await configureGeminiKey(apiKey)
      setSettings(next)
      setApiKey('')
      onFeedback('Gemini API Key 已验证并安全保存。')
    } catch (error) {
      onFeedback(error.message, true)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="cms-workspace cms-ai-workspace">
      <header className="cms-workspace-head">
        <div><span>AI LOCALIZATION</span><h1>AI 多语言</h1><p>中文是唯一编辑源；Gemini 自动维护其他四种语言版本。</p></div>
        <div className={`cms-ai-health ${settings.configured ? 'is-ready' : ''}`}><span /> {loading ? '正在检查…' : settings.configured ? '翻译服务已就绪' : '尚未配置 Key'}</div>
      </header>

      <div className="cms-ai-layout">
        <section className="cms-ai-route-card">
          <div className="cms-ai-orbit" aria-hidden="true"><Languages /><i /><i /><i /><i /></div>
          <span>TRANSLATION ROUTE</span>
          <h2>一个中文原稿，<br />四个本地语言版本。</h2>
          <div className="cms-ai-language-flow">
            <strong>简体中文<small>唯一编辑源</small></strong>
            <i>→</i>
            <div><span>EN</span><span>繁</span><span>日</span><span>ع</span></div>
          </div>
        </section>

        <section className="cms-ai-config-card">
          <header><div><KeyRound /><span>Gemini API 配置</span></div><small>Key 不会发送到公开前端</small></header>
          <form onSubmit={save}>
            <label><span>Gemini API Key</span><div className="cms-key-input"><input type="password" value={apiKey} disabled={cmsMode !== 'remote' || saving} autoComplete="new-password" placeholder={settings.configured ? `已配置 ${settings.keyHint} · 输入新 Key 可替换` : '粘贴 Google AI Studio API Key'} onChange={(event) => setApiKey(event.target.value)} /><KeyRound /></div></label>
            <div className="cms-model-lock"><Sparkles /><div><span>翻译模型</span><strong>{settings.model}</strong><small>稳定版 · 高吞吐 · 适合网站与文章翻译</small></div><em>LOCKED</em></div>
            <button type="submit" disabled={cmsMode !== 'remote' || saving}>{saving ? '正在连接 Gemini…' : settings.configured ? '验证并替换 Key' : '验证并保存 Key'} <ArrowUpRight /></button>
          </form>
        </section>

        <section className="cms-ai-policy-card">
          <header><span>AUTOMATION POLICY</span><h2>翻译在什么时候发生？</h2></header>
          <div><span>01</span><div><strong>官网文案：只翻译改动</strong><p>系统逐字段比较保存前后的中文内容，只把本次变化的字段交给 Gemini，未修改部分不会重复调用。</p></div></div>
          <div><span>02</span><div><strong>博客文章：发布时全文翻译</strong><p>保存草稿不会调用模型；点击“确认并发布”后，标题、摘要、类型、阅读时长及完整正文会重新生成四种语言。</p></div></div>
          <div><span>03</span><div><strong>排版与图片：严格保留</strong><p>翻译只改变文字，正文层级、粗体、链接和图片地址会经过结构校验，异常时阻止发布。</p></div></div>
        </section>
      </div>
    </div>
  )
}

export default function Admin() {
  const [session, setSession] = useState(() => cmsMode === 'local' ? { user: { email: '本地预览' }, access_token: 'local' } : getStoredSession())
  const [checkingSession, setCheckingSession] = useState(cmsMode === 'remote')
  useEffect(() => {
    if (cmsMode !== 'remote') return
    let active = true
    validateSession().then((next) => { if (active) setSession(next) }).catch(() => { if (active) setSession(null) }).finally(() => { if (active) setCheckingSession(false) })
    return () => { active = false }
  }, [])
  const [section, setSection] = useState(() => {
    const requested = new URLSearchParams(window.location.search).get('section')
    return ['website', 'articles', 'languages'].includes(requested) ? requested : 'website'
  })
  const [feedback, setFeedback] = useState(null)
  const { loading, error, refresh } = useContent()

  const identity = useMemo(() => session?.user?.email || '管理员', [session])

  const showFeedback = (message, isError = false) => {
    setFeedback({ message, isError })
    window.setTimeout(() => setFeedback(null), 3600)
  }

  if (checkingSession) return <div className="cms-loading">正在验证登录…</div>
  if (!session) return <CmsLogin onSuccess={(nextSession) => { setSession(nextSession); refresh() }} />

  return (
    <main className="cms-shell">
      <aside className="cms-sidebar">
        <Link className="cms-brand" to="/"><span>S</span><div><strong>SIEGER</strong><small>CONTENT STUDIO</small></div></Link>
        <nav>
          <button className={section === 'website' ? 'active' : ''} onClick={() => setSection('website')}><LayoutDashboard /> 官网文案</button>
          <button className={section === 'articles' ? 'active' : ''} onClick={() => setSection('articles')}><FileText /> 博客与文章</button>
          <button className={section === 'languages' ? 'active' : ''} onClick={() => setSection('languages')}><Languages /> AI 多语言</button>
        </nav>
        <div className="cms-system-card"><Settings2 /><div><span>{cmsMode === 'remote' ? '线上发布模式' : '本地预览模式'}</span><p>{cmsMode === 'remote' ? '内容已连接远程数据库。' : '数据仅保存在当前浏览器，配置数据库后可正式上线。'}</p></div></div>
        <footer><div><span>{identity.slice(0, 1).toUpperCase()}</span><p><strong>{identity}</strong><small>Content administrator</small></p></div>{cmsMode === 'remote' && <button aria-label="退出登录" onClick={async () => { try { await signOut(); setSession(null); refresh() } catch (error) { showFeedback(error.message, true) } }}><LogOut /></button>}</footer>
      </aside>
      <div className="cms-main">
        {loading ? <div className="cms-loading">正在载入内容系统…</div> : error ? <div className="cms-loading cms-loading--error">{error}</div> : section === 'website' ? <WebsiteEditor onFeedback={showFeedback} /> : section === 'articles' ? <ArticleEditor onFeedback={showFeedback} /> : <TranslationSettings onFeedback={showFeedback} />}
      </div>
      {feedback && <div className={`cms-toast ${feedback.isError ? 'is-error' : ''}`}><span>{feedback.isError ? '!' : <Check />}</span>{feedback.message}</div>}
    </main>
  )
}
