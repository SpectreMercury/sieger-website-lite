import { useMemo } from 'react'
import DOMPurify from 'dompurify'

export default function ArticleBody({ post, className = 'article-content' }) {
  const safeHtml = useMemo(() => post.bodyHtml
    ? DOMPurify.sanitize(post.bodyHtml, {
        USE_PROFILES: { html: true },
        ADD_ATTR: ['target', 'rel'],
        FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed'],
      })
    : '', [post.bodyHtml])

  if (safeHtml) return <article className={`${className} article-rich-content`} dangerouslySetInnerHTML={{ __html: safeHtml }} />

  return (
    <article className={className}>
      {(post.blocks || []).map((block, index) => block.type === 'heading'
        ? <h2 key={`${index}-${block.text}`}>{block.text}</h2>
        : <p className={index === 0 ? 'article-lead' : ''} key={`${index}-${block.text}`}>{block.text}</p>)}
    </article>
  )
}
