import { useEffect, useRef, useState } from 'react'
import { EditorContent, useEditor, useEditorState } from '@tiptap/react'
import Placeholder from '@tiptap/extension-placeholder'
import { CharacterCount } from '@tiptap/extensions'
import {
  Baseline,
  Bold,
  Check,
  ChevronDown,
  Code,
  Highlighter,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListIndentDecrease,
  ListIndentIncrease,
  ListOrdered,
  ListTodo,
  LoaderCircle,
  Maximize2,
  Minimize2,
  Minus,
  Quote,
  Redo2,
  RemoveFormatting,
  SquareCode,
  Strikethrough,
  Subscript,
  Superscript,
  Table,
  TextAlignCenter,
  TextAlignEnd,
  TextAlignJustify,
  TextAlignStart,
  Trash2,
  Underline,
  Undo2,
  Unlink,
} from 'lucide-react'
import { uploadArticleImage } from './content-client'
import { createArticleExtensions } from './editor-extensions'

const BLOCK_STYLES = [
  { value: 'paragraph', label: '正文' },
  { value: 'h2', label: '标题 2', style: { fontFamily: 'var(--serif)', fontSize: 20, fontWeight: 600 } },
  { value: 'h3', label: '标题 3', style: { fontFamily: 'var(--serif)', fontSize: 17, fontWeight: 600 } },
  { value: 'h4', label: '标题 4', style: { fontFamily: 'var(--serif)', fontSize: 15, fontWeight: 600 } },
  { value: 'codeBlock', label: '代码块', style: { fontFamily: 'Menlo, Consolas, monospace', fontSize: 12 } },
]

const FONT_FAMILIES = [
  { value: '', label: '默认字体' },
  { value: '"Helvetica Neue", Arial, "PingFang SC", "Microsoft YaHei", sans-serif', label: '无衬线' },
  { value: 'Georgia, "Songti SC", SimSun, serif', label: '衬线 / 宋体', short: '宋体' },
  { value: '"Kaiti SC", STKaiti, KaiTi, serif', label: '楷体' },
  { value: 'Menlo, Consolas, "Courier New", monospace', label: '等宽' },
].map((font) => ({ ...font, style: font.value ? { fontFamily: font.value, fontSize: 15 } : undefined }))

const FONT_SIZES = [
  { value: '', label: '默认字号' },
  ...['12px', '14px', '16px', '18px', '20px', '24px', '28px', '32px', '36px', '48px'].map((size) => ({ value: size, label: size.replace('px', ''), short: size.replace('px', '') })),
]
const LINE_HEIGHTS = [
  { value: '', label: '默认行高' },
  ...['1.2', '1.5', '1.8', '2', '2.5'].map((height) => ({ value: height, label: `${height} 倍`, short: height })),
]
const TEXT_COLORS = ['#102d49', '#263f55', '#6b7c8a', '#0d4f91', '#2e81da', '#0f8a6c', '#c27c0e', '#c0392b', '#8e44ad', '#000000']
const HIGHLIGHT_COLORS = ['#fff3a3', '#ffd8a8', '#ffc9c9', '#d3f9d8', '#c5e4fb', '#e5dbff', '#e9ecef']
const IMAGE_WIDTHS = [25, 50, 75, 100]

function ToolbarButton({ active = false, disabled = false, label, onClick, children }) {
  return <button className={active ? 'active' : ''} type="button" aria-label={label} title={label} disabled={disabled} onClick={onClick}>{children}</button>
}

function ToolbarDropdown({ label, value, options, onChange, width }) {
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const rootRef = useRef(null)
  const triggerRef = useRef(null)
  const menuRef = useRef(null)
  const selected = options.find((option) => option.value === value)
  const triggerLabel = selected?.value ? (selected.short || selected.label) : label

  useEffect(() => {
    if (!open) return undefined
    const close = (event) => !rootRef.current?.contains(event.target) && setOpen(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  useEffect(() => {
    if (open) menuRef.current?.children[activeIndex]?.scrollIntoView({ block: 'nearest' })
  }, [open, activeIndex])

  const openMenu = () => {
    setActiveIndex(Math.max(0, options.findIndex((option) => option.value === value)))
    setOpen(true)
  }

  const choose = (option) => {
    setOpen(false)
    onChange(option.value)
  }

  const handleKeyDown = (event) => {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
        event.preventDefault()
        openMenu()
      }
      return
    }
    if (event.key === 'Escape') {
      event.preventDefault()
      setOpen(false)
      triggerRef.current?.focus()
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActiveIndex((index) => (index + step + options.length) % options.length)
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      choose(options[activeIndex])
    } else if (event.key === 'Tab') {
      setOpen(false)
    }
  }

  return (
    <div className={`cms-dropdown${open ? ' is-open' : ''}`} ref={rootRef} onKeyDown={handleKeyDown}>
      <button
        ref={triggerRef}
        type="button"
        className={`cms-dropdown-trigger${selected?.value ? '' : ' is-placeholder'}`}
        style={{ width }}
        aria-label={label}
        title={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openMenu())}
      >
        <span>{triggerLabel}</span>
        <ChevronDown aria-hidden="true" />
      </button>
      {open && (
        <ul className="cms-dropdown-menu" role="listbox" aria-label={label} ref={menuRef}>
          {options.map((option, index) => (
            <li
              key={option.value}
              role="option"
              aria-selected={option.value === value}
              className={`${index === activeIndex ? 'is-active' : ''}${option.value === value ? ' is-selected' : ''}`}
              onMouseEnter={() => setActiveIndex(index)}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(option)}
            >
              <span style={option.style}>{option.label}</span>
              {option.value === value && <Check aria-hidden="true" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function ColorPicker({ label, icon, value, colors, onPick, onClear }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const close = (event) => !rootRef.current?.contains(event.target) && setOpen(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  const pick = (color) => {
    onPick(color)
    setOpen(false)
  }

  return (
    <div className="cms-color-picker" ref={rootRef}>
      <button className={open ? 'active' : ''} type="button" aria-label={label} title={label} aria-expanded={open} onClick={() => setOpen(!open)}>
        {icon}
        <span className="cms-color-picker-bar" style={{ background: value || 'transparent' }} />
      </button>
      {open && (
        <div className="cms-color-popover" role="dialog" aria-label={label}>
          <div className="cms-color-swatches">
            {colors.map((color) => (
              <button key={color} type="button" aria-label={color} title={color} className={value === color ? 'active' : ''} style={{ background: color }} onClick={() => pick(color)} />
            ))}
          </div>
          <div className="cms-color-popover-footer">
            <label>自定义 <input type="color" value={value && value.startsWith('#') && value.length === 7 ? value : '#000000'} onChange={(event) => onPick(event.target.value)} /></label>
            <button type="button" onClick={() => { onClear(); setOpen(false) }}>清除</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function RichTextEditor({ initialContent, onChange, onFeedback }) {
  const fileInputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)

  const editor = useEditor({
    extensions: [
      ...createArticleExtensions(),
      Placeholder.configure({ placeholder: '从这里开始写正文。选择工具栏即可排版，也可以直接粘贴图片……' }),
      CharacterCount,
    ],
    content: initialContent,
    onCreate: ({ editor: nextEditor }) => onChange({ json: nextEditor.getJSON(), html: nextEditor.getHTML() }),
    onUpdate: ({ editor: nextEditor }) => onChange({ json: nextEditor.getJSON(), html: nextEditor.getHTML() }),
    editorProps: {
      attributes: { class: 'cms-tiptap-content' },
      handlePaste: (_view, event) => {
        const image = [...(event.clipboardData?.files || [])].find((file) => file.type.startsWith('image/'))
        if (!image) return false
        event.preventDefault()
        window.setTimeout(() => uploadAndInsert(image), 0)
        return true
      },
      handleDrop: (_view, event) => {
        const image = [...(event.dataTransfer?.files || [])].find((file) => file.type.startsWith('image/'))
        if (!image) return false
        event.preventDefault()
        window.setTimeout(() => uploadAndInsert(image), 0)
        return true
      },
    },
  })

  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => {
      if (!current) return {}
      const textStyle = current.getAttributes('textStyle')
      const heading = [2, 3, 4].find((level) => current.isActive('heading', { level }))
      return {
        blockStyle: heading ? `h${heading}` : current.isActive('codeBlock') ? 'codeBlock' : 'paragraph',
        fontFamily: textStyle.fontFamily || '',
        fontSize: textStyle.fontSize || '',
        lineHeight: textStyle.lineHeight || '',
        color: textStyle.color || '',
        highlight: current.getAttributes('highlight').color || '',
        bold: current.isActive('bold'),
        italic: current.isActive('italic'),
        underline: current.isActive('underline'),
        strike: current.isActive('strike'),
        code: current.isActive('code'),
        subscript: current.isActive('subscript'),
        superscript: current.isActive('superscript'),
        align: ['left', 'center', 'right', 'justify'].find((align) => current.isActive({ textAlign: align })) || 'left',
        bulletList: current.isActive('bulletList'),
        orderedList: current.isActive('orderedList'),
        taskList: current.isActive('taskList'),
        canSink: current.can().sinkListItem('listItem') || current.can().sinkListItem('taskItem'),
        canLift: current.can().liftListItem('listItem') || current.can().liftListItem('taskItem'),
        blockquote: current.isActive('blockquote'),
        link: current.isActive('link'),
        image: current.isActive('image') ? current.getAttributes('image') : null,
        table: current.isActive('table'),
        canMergeCells: current.can().mergeCells(),
        canSplitCell: current.can().splitCell(),
        canUndo: current.can().undo(),
        canRedo: current.can().redo(),
        characters: current.storage.characterCount.characters(),
        words: current.storage.characterCount.words(),
      }
    },
  })

  useEffect(() => {
    if (!fullscreen) return undefined
    const exit = (event) => event.key === 'Escape' && setFullscreen(false)
    document.addEventListener('keydown', exit)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', exit)
      document.body.style.overflow = ''
    }
  }, [fullscreen])

  const uploadAndInsert = async (file) => {
    if (!editor || uploading) return
    if (!file.type.startsWith('image/')) return onFeedback('请选择 JPG、PNG、WebP 或 GIF 图片。', true)
    if (file.size > 6 * 1024 * 1024) return onFeedback('图片不能超过 6 MB。', true)
    setUploading(true)
    try {
      const src = await uploadArticleImage(file)
      editor.chain().focus().setImage({ src, alt: file.name.replace(/\.[^.]+$/, '') }).run()
      onFeedback('图片已上传并插入正文。')
    } catch (error) {
      onFeedback(error.message, true)
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const setLink = () => {
    const current = editor?.getAttributes('link').href || ''
    const url = window.prompt('请输入链接地址；留空可移除当前链接。', current)
    if (url === null || !editor) return
    if (!url.trim()) return editor.chain().focus().extendMarkRange('link').unsetLink().run()
    editor.chain().focus().extendMarkRange('link').setLink({ href: url.trim(), target: '_blank', rel: 'noopener noreferrer' }).run()
  }

  const setImageAlt = () => {
    const alt = window.prompt('图片说明（替代文字），用于无障碍和搜索引擎：', state?.image?.alt || '')
    if (alt !== null) editor?.chain().focus().updateAttributes('image', { alt: alt.trim() }).run()
  }

  const setBlockStyle = (value) => {
    const chain = editor?.chain().focus()
    if (!chain) return
    if (value === 'paragraph') chain.setParagraph().run()
    else if (value === 'codeBlock') chain.toggleCodeBlock().run()
    else chain.setHeading({ level: Number(value.slice(1)) }).run()
  }

  const run = (command) => () => command(editor?.chain().focus())?.run()
  const indent = () => editor?.chain().focus().sinkListItem(editor.isActive('taskList') ? 'taskItem' : 'listItem').run()
  const outdent = () => editor?.chain().focus().liftListItem(editor.isActive('taskList') ? 'taskItem' : 'listItem').run()
  const imageWidth = Number.parseInt(state?.image?.width, 10) || null
  const imageAlign = state?.image?.align || 'center'

  return (
    <div className={`cms-rich-editor${fullscreen ? ' is-fullscreen' : ''}`}>
      <div className="cms-editor-toolbar" role="toolbar" aria-label="文章排版工具">
        <div>
          <ToolbarButton label="撤销 (⌘Z)" disabled={!state?.canUndo} onClick={run((chain) => chain.undo())}><Undo2 /></ToolbarButton>
          <ToolbarButton label="重做 (⌘⇧Z)" disabled={!state?.canRedo} onClick={run((chain) => chain.redo())}><Redo2 /></ToolbarButton>
        </div>
        <div>
          <ToolbarDropdown label="段落样式" width={84} value={state?.blockStyle || 'paragraph'} options={BLOCK_STYLES} onChange={setBlockStyle} />
          <ToolbarDropdown label="字体" width={92} value={state?.fontFamily || ''} options={FONT_FAMILIES} onChange={(value) => (value ? editor?.chain().focus().setFontFamily(value).run() : editor?.chain().focus().unsetFontFamily().run())} />
          <ToolbarDropdown label="字号" width={66} value={state?.fontSize || ''} options={FONT_SIZES} onChange={(value) => (value ? editor?.chain().focus().setFontSize(value).run() : editor?.chain().focus().unsetFontSize().run())} />
          <ToolbarDropdown label="行高" width={66} value={state?.lineHeight || ''} options={LINE_HEIGHTS} onChange={(value) => (value ? editor?.chain().focus().setLineHeight(value).run() : editor?.chain().focus().unsetLineHeight().run())} />
        </div>
        <div>
          <ToolbarButton label="粗体 (⌘B)" active={state?.bold} onClick={run((chain) => chain.toggleBold())}><Bold /></ToolbarButton>
          <ToolbarButton label="斜体 (⌘I)" active={state?.italic} onClick={run((chain) => chain.toggleItalic())}><Italic /></ToolbarButton>
          <ToolbarButton label="下划线 (⌘U)" active={state?.underline} onClick={run((chain) => chain.toggleUnderline())}><Underline /></ToolbarButton>
          <ToolbarButton label="删除线" active={state?.strike} onClick={run((chain) => chain.toggleStrike())}><Strikethrough /></ToolbarButton>
          <ToolbarButton label="行内代码" active={state?.code} onClick={run((chain) => chain.toggleCode())}><Code /></ToolbarButton>
          <ToolbarButton label="上标" active={state?.superscript} onClick={run((chain) => chain.toggleSuperscript())}><Superscript /></ToolbarButton>
          <ToolbarButton label="下标" active={state?.subscript} onClick={run((chain) => chain.toggleSubscript())}><Subscript /></ToolbarButton>
        </div>
        <div>
          <ColorPicker label="文字颜色" icon={<Baseline />} value={state?.color} colors={TEXT_COLORS} onPick={(color) => editor?.chain().focus().setColor(color).run()} onClear={() => editor?.chain().focus().unsetColor().run()} />
          <ColorPicker label="背景高亮" icon={<Highlighter />} value={state?.highlight} colors={HIGHLIGHT_COLORS} onPick={(color) => editor?.chain().focus().setHighlight({ color }).run()} onClear={() => editor?.chain().focus().unsetHighlight().run()} />
          <ToolbarButton label="清除格式" onClick={run((chain) => chain.unsetAllMarks().unsetTextAlign())}><RemoveFormatting /></ToolbarButton>
        </div>
        <div>
          <ToolbarButton label="左对齐" active={state?.align === 'left'} onClick={run((chain) => chain.setTextAlign('left'))}><TextAlignStart /></ToolbarButton>
          <ToolbarButton label="居中" active={state?.align === 'center'} onClick={run((chain) => chain.setTextAlign('center'))}><TextAlignCenter /></ToolbarButton>
          <ToolbarButton label="右对齐" active={state?.align === 'right'} onClick={run((chain) => chain.setTextAlign('right'))}><TextAlignEnd /></ToolbarButton>
          <ToolbarButton label="两端对齐" active={state?.align === 'justify'} onClick={run((chain) => chain.setTextAlign('justify'))}><TextAlignJustify /></ToolbarButton>
        </div>
        <div>
          <ToolbarButton label="项目列表" active={state?.bulletList} onClick={run((chain) => chain.toggleBulletList())}><List /></ToolbarButton>
          <ToolbarButton label="编号列表" active={state?.orderedList} onClick={run((chain) => chain.toggleOrderedList())}><ListOrdered /></ToolbarButton>
          <ToolbarButton label="待办清单" active={state?.taskList} onClick={run((chain) => chain.toggleTaskList())}><ListTodo /></ToolbarButton>
          <ToolbarButton label="减少缩进 (⇧Tab)" disabled={!state?.canLift} onClick={outdent}><ListIndentDecrease /></ToolbarButton>
          <ToolbarButton label="增加缩进 (Tab)" disabled={!state?.canSink} onClick={indent}><ListIndentIncrease /></ToolbarButton>
        </div>
        <div>
          <ToolbarButton label="引用" active={state?.blockquote} onClick={run((chain) => chain.toggleBlockquote())}><Quote /></ToolbarButton>
          <ToolbarButton label="代码块" active={state?.blockStyle === 'codeBlock'} onClick={run((chain) => chain.toggleCodeBlock())}><SquareCode /></ToolbarButton>
          <ToolbarButton label="分隔线" onClick={run((chain) => chain.setHorizontalRule())}><Minus /></ToolbarButton>
          <ToolbarButton label="插入表格" onClick={run((chain) => chain.insertTable({ rows: 3, cols: 3, withHeaderRow: true }))}><Table /></ToolbarButton>
        </div>
        <div>
          <ToolbarButton label="链接" active={state?.link} onClick={setLink}><Link2 /></ToolbarButton>
          <ToolbarButton label="移除链接" disabled={!state?.link} onClick={run((chain) => chain.extendMarkRange('link').unsetLink())}><Unlink /></ToolbarButton>
          <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={(event) => event.target.files?.[0] && uploadAndInsert(event.target.files[0])} />
          <ToolbarButton label="上传图片" disabled={uploading} onClick={() => fileInputRef.current?.click()}>{uploading ? <LoaderCircle className="is-spinning" /> : <ImagePlus />}</ToolbarButton>
        </div>
        <div className="cms-editor-toolbar-grow">
          <ToolbarButton label={fullscreen ? '退出全屏 (Esc)' : '全屏编辑'} active={fullscreen} onClick={() => setFullscreen(!fullscreen)}>{fullscreen ? <Minimize2 /> : <Maximize2 />}</ToolbarButton>
        </div>
      </div>

      {state?.image && (
        <div className="cms-editor-context" role="toolbar" aria-label="图片设置">
          <span>图片宽度</span>
          {IMAGE_WIDTHS.map((width) => (
            <button key={width} type="button" className={imageWidth === width ? 'active' : ''} onClick={run((chain) => chain.updateAttributes('image', { width }))}>{width}%</button>
          ))}
          <button type="button" className={!imageWidth ? 'active' : ''} onClick={run((chain) => chain.updateAttributes('image', { width: null }))}>原始</button>
          <span>对齐</span>
          <button type="button" aria-label="图片居左" title="居左" className={imageAlign === 'left' ? 'active' : ''} onClick={run((chain) => chain.updateAttributes('image', { align: 'left' }))}><TextAlignStart /></button>
          <button type="button" aria-label="图片居中" title="居中" className={imageAlign === 'center' ? 'active' : ''} onClick={run((chain) => chain.updateAttributes('image', { align: 'center' }))}><TextAlignCenter /></button>
          <button type="button" aria-label="图片居右" title="居右" className={imageAlign === 'right' ? 'active' : ''} onClick={run((chain) => chain.updateAttributes('image', { align: 'right' }))}><TextAlignEnd /></button>
          <button type="button" onClick={setImageAlt}>图片说明</button>
          <button type="button" className="is-danger" onClick={run((chain) => chain.deleteSelection())}><Trash2 />删除图片</button>
        </div>
      )}

      {state?.table && (
        <div className="cms-editor-context" role="toolbar" aria-label="表格设置">
          <span>行</span>
          <button type="button" onClick={run((chain) => chain.addRowBefore())}>上方插入</button>
          <button type="button" onClick={run((chain) => chain.addRowAfter())}>下方插入</button>
          <button type="button" onClick={run((chain) => chain.deleteRow())}>删除行</button>
          <span>列</span>
          <button type="button" onClick={run((chain) => chain.addColumnBefore())}>左侧插入</button>
          <button type="button" onClick={run((chain) => chain.addColumnAfter())}>右侧插入</button>
          <button type="button" onClick={run((chain) => chain.deleteColumn())}>删除列</button>
          <span>单元格</span>
          <button type="button" disabled={!state.canMergeCells} onClick={run((chain) => chain.mergeCells())}>合并</button>
          <button type="button" disabled={!state.canSplitCell} onClick={run((chain) => chain.splitCell())}>拆分</button>
          <button type="button" onClick={run((chain) => chain.toggleHeaderRow())}>表头行</button>
          <button type="button" className="is-danger" onClick={run((chain) => chain.deleteTable())}><Trash2 />删除表格</button>
        </div>
      )}

      <EditorContent editor={editor} />
      <div className="cms-editor-footnote">
        <span>支持直接粘贴或拖入图片 · 图片上限 6 MB · Markdown 快捷输入（# 标题、- 列表、&gt; 引用）</span>
        <span>{state?.characters ?? 0} 字符 · {state?.words ?? 0} 词</span>
      </div>
    </div>
  )
}
