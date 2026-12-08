export const emptyTiptapDocument = () => ({
  type: 'doc',
  content: [{ type: 'paragraph' }],
})

const textNode = (text) => text ? [{ type: 'text', text }] : undefined

export function blocksToTiptapDocument(blocks = []) {
  if (!blocks.length) return emptyTiptapDocument()
  return {
    type: 'doc',
    content: blocks.map((block) => block.type === 'heading'
      ? { type: 'heading', attrs: { level: 2 }, content: textNode(block.text) }
      : { type: 'paragraph', content: textNode(block.text) }),
  }
}

export function getArticleEditorContent(article) {
  return article?.content?.type === 'doc' ? article.content : blocksToTiptapDocument(article?.blocks)
}

export function hasArticleContent(content) {
  if (!content?.content?.length) return false
  const containsUsefulNode = (node) => {
    if (node.type === 'image') return true
    if (typeof node.text === 'string' && node.text.trim()) return true
    return node.content?.some(containsUsefulNode) || false
  }
  return content.content.some(containsUsefulNode)
}
