// Shared by the browser editor and the server HTML renderer, so a published
// article renders exactly the formatting the editor produced.
import StarterKit from '@tiptap/starter-kit'
import { mergeAttributes } from '@tiptap/core'
import Image from '@tiptap/extension-image'
import TextAlign from '@tiptap/extension-text-align'
import { TextStyleKit } from '@tiptap/extension-text-style'
import Highlight from '@tiptap/extension-highlight'
import Subscript from '@tiptap/extension-subscript'
import Superscript from '@tiptap/extension-superscript'
import { TableKit } from '@tiptap/extension-table'
import { TaskItem, TaskList } from '@tiptap/extension-list'

export const IMAGE_ALIGNMENTS = ['left', 'center', 'right']

// Image with an editor-controlled display width (percentage) and alignment.
export const ArticleImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: null,
        parseHTML: (element) => element.getAttribute('data-width') || null,
        renderHTML: () => ({}),
      },
      align: {
        default: 'center',
        parseHTML: (element) => element.getAttribute('data-align') || 'center',
        renderHTML: () => ({}),
      },
    }
  },
  renderHTML({ node, HTMLAttributes }) {
    const width = Number.parseInt(node.attrs.width, 10)
    const align = IMAGE_ALIGNMENTS.includes(node.attrs.align) ? node.attrs.align : 'center'
    const margin = align === 'left' ? 'margin-left:0;margin-right:auto' : align === 'right' ? 'margin-left:auto;margin-right:0' : 'margin-left:auto;margin-right:auto'
    const style = [width > 0 && width <= 100 ? `width:${width}%` : '', margin].filter(Boolean).join(';')
    return ['img', mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
      ...(width > 0 && width <= 100 ? { 'data-width': String(width) } : {}),
      'data-align': align,
      style,
    })]
  },
})

export function createArticleExtensions() {
  return [
    StarterKit.configure({
      heading: { levels: [2, 3, 4] },
      link: { openOnClick: false, autolink: true, defaultProtocol: 'https' },
    }),
    ArticleImage.configure({ allowBase64: true, HTMLAttributes: { loading: 'lazy' } }),
    TextAlign.configure({ types: ['heading', 'paragraph'] }),
    TextStyleKit,
    Highlight.configure({ multicolor: true }),
    Subscript,
    Superscript,
    TableKit.configure({ table: { resizable: true } }),
    TaskList,
    TaskItem.configure({ nested: true }),
  ]
}
