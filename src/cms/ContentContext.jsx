import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { translateNow, useLanguage } from '../i18n'
import { defaultPosts, defaultSiteContent } from './default-content'
import {
  loadCmsData,
  publishArticleWithTranslations as persistPublishedArticle,
  publishSiteContent as persistPublishedSiteContent,
  saveArticle as persistArticle,
} from './content-client'
import { mergeDeep } from './merge-content'

const ContentContext = createContext(null)

function translateDeep(value, language) {
  if (typeof value === 'string') return translateNow(value, language)
  if (Array.isArray(value)) return value.map((item) => translateDeep(item, language))
  if (!value || typeof value !== 'object') return value
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, translateDeep(item, language)]))
}

function localizeEntity(base, explicitTranslation, language) {
  if (language === 'en') return base
  return translateDeep(mergeDeep(base, explicitTranslation), language)
}

function getTranslation(rows, scope, contentId, language) {
  return rows.find((row) => row.scope === scope && row.contentId === contentId && row.language === language)?.translations
}

function collectChangedPaths(previous, next, prefix = '') {
  if (typeof next === 'string') return previous === next ? [] : [prefix]
  if (Array.isArray(next)) {
    const lengthChanged = !Array.isArray(previous) || previous.length !== next.length ? [prefix] : []
    return [
      ...lengthChanged,
      ...next.flatMap((item, index) => collectChangedPaths(previous?.[index], item, `${prefix}.${index}`)),
    ]
  }
  if (!next || typeof next !== 'object') return previous === next ? [] : [prefix]
  return Object.keys(next).flatMap((key) => collectChangedPaths(previous?.[key], next[key], prefix ? `${prefix}.${key}` : key))
}

function mergeTranslationRows(current, incoming = []) {
  const next = new Map(current.map((row) => [`${row.scope}:${row.contentId}:${row.language}`, row]))
  incoming.forEach((row) => next.set(`${row.scope}:${row.contentId}:${row.language}`, row))
  return [...next.values()]
}

export function ContentProvider({ children }) {
  const { language } = useLanguage()
  const [baseSiteContent, setBaseSiteContent] = useState(defaultSiteContent)
  const [basePosts, setBasePosts] = useState(defaultPosts)
  const [translations, setTranslations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const data = await loadCmsData()
      setBaseSiteContent(data.siteContent)
      setBasePosts(data.posts)
      setTranslations(data.translations || [])
      setError('')
    } catch (nextError) {
      setError(nextError.message || '内容加载失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const editorSiteContent = useMemo(
    () => localizeEntity(baseSiteContent, getTranslation(translations, 'site', 'primary', 'zh'), 'zh'),
    [baseSiteContent, translations],
  )

  const siteContent = useMemo(
    () => localizeEntity(baseSiteContent, getTranslation(translations, 'site', 'primary', language), language),
    [baseSiteContent, translations, language],
  )

  const posts = useMemo(
    () => basePosts.map((post) => localizeEntity(post, getTranslation(translations, 'post', post.slug, 'zh'), 'zh')),
    [basePosts, translations],
  )

  const localizedPosts = useMemo(
    () => basePosts.map((post) => localizeEntity(post, getTranslation(translations, 'post', post.slug, language), language)),
    [basePosts, translations, language],
  )

  const updateSiteContent = useCallback(async (content) => {
    const changedPaths = collectChangedPaths(editorSiteContent, content).filter(Boolean)
    const result = await persistPublishedSiteContent(content, baseSiteContent, changedPaths)
    setBaseSiteContent(result.content)
    setTranslations((current) => mergeTranslationRows(current, result.translations))
    return result
  }, [baseSiteContent, editorSiteContent])

  const updateArticle = useCallback(async (article) => {
    await persistArticle(article)
    setBasePosts((current) => {
      const next = [...current.filter((post) => post.slug !== article.slug), article]
      return next.sort((a, b) => Number(b.sortOrder || 0) - Number(a.sortOrder || 0))
    })
    return article
  }, [])

  const publishArticle = useCallback(async (article) => {
    const result = await persistPublishedArticle(article)
    setBasePosts((current) => {
      const next = [...current.filter((post) => post.slug !== result.article.slug), result.article]
      return next.sort((a, b) => Number(b.sortOrder || 0) - Number(a.sortOrder || 0))
    })
    setTranslations((current) => mergeTranslationRows(current, result.translations))
    return result
  }, [])

  const publicPosts = useMemo(
    () => localizedPosts.filter((post) => post.status === 'published').sort((a, b) => {
      const featuredDifference = Number(Boolean(b.featured)) - Number(Boolean(a.featured))
      return featuredDifference || Number(b.sortOrder || 0) - Number(a.sortOrder || 0)
    }),
    [localizedPosts],
  )

  const value = useMemo(() => ({
    siteContent,
    sourceSiteContent: editorSiteContent,
    posts,
    publicPosts,
    loading,
    error,
    refresh,
    updateSiteContent,
    updateArticle,
    publishArticle,
  }), [siteContent, editorSiteContent, posts, publicPosts, loading, error, refresh, updateSiteContent, updateArticle, publishArticle])

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
}

export function useContent() {
  const context = useContext(ContentContext)
  if (!context) throw new Error('useContent must be used inside ContentProvider')
  return context
}
