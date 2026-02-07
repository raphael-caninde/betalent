import { Icons } from '@/components/atoms'
import { cn } from '@/utils/classnames'

export default function ActionEditorButton ({ type, activeClass = '', activeColor = '#20009E', defaultColor = '#6B7280', onClick, editorContext, ...props }) {
  if (!editorContext) {
    return <></>
  }

  const fillColor = editorContext.isActive(`${type}`) ? activeColor : defaultColor

  const typedButtons = {
    bold: {
      icon: <Icons.Bold width={20} fill={fillColor} />,
      editorFunction: () => editorContext.chain().focus().toggleBold().run(),
    },
    italic: {
      icon: <Icons.Italic width={20} fill={fillColor} />,
      editorFunction: () => editorContext.chain().focus().toggleItalic().run(),
    },
    strike: {
      icon: <Icons.StrikeThrough width={20} fill={fillColor} />,
      editorFunction: () => editorContext.chain().focus().toggleStrike().run(),
    },
    code: {
      icon: <Icons.Code width={20} stroke={fillColor} />,
      editorFunction: () => editorContext.chain().focus().toggleCode().run(),
    },
    bulletList: {
      icon: <Icons.BulletList width={20} fill={fillColor} />,
      editorFunction: () => editorContext.chain().focus().toggleBulletList().run(),
    },
    orderedList: {
      icon: <Icons.OrderedList width={20} fill={fillColor} />,
      editorFunction: () => editorContext.chain().focus().toggleOrderedList().run(),
    },
    clearMarks: {
      icon: <Icons.RemoveFormatting width={20} />,
      editorFunction: () => editorContext.chain().focus().unsetAllMarks().run(),
    },
    clearAllFormating: {
      icon: <Icons.Eraser width={20} />,
      editorFunction: () => editorContext.chain().focus().unsetAllMarks().clearNodes().run(),
    },
    paragraph: {
      icon: <Icons.Paragraph width={20} height={20} stroke={fillColor} />,
      editorFunction: () => editorContext.chain().focus().setParagraph().run(),
    },
    h1: {
      icon: <Icons.Heading1 width={20} stroke={editorContext.isActive('heading', { level: 1 }) ? activeColor : defaultColor} />,
      editorFunction: () => editorContext.chain().focus().toggleHeading({ level: 1 }).run(),
    },
    h2: {
      icon: <Icons.Heading2 width={20} stroke={editorContext.isActive('heading', { level: 2 }) ? activeColor : defaultColor} />,
      editorFunction: () => editorContext.chain().focus().toggleHeading({ level: 2 }).run(),
    },
    h3: {
      icon: <Icons.Heading3 width={20} stroke={editorContext.isActive('heading', { level: 3 }) ? activeColor : defaultColor} />,
      editorFunction: () => editorContext.chain().focus().toggleHeading({ level: 3 }).run(),
    },
    h4: {
      icon: <Icons.Heading4 width={20} stroke={editorContext.isActive('heading', { level: 4 }) ? activeColor : defaultColor} />,
      editorFunction: () => editorContext.chain().focus().toggleHeading({ level: 4 }).run(),
    },
    h5: {
      icon: <Icons.Heading5 width={20} fill={editorContext.isActive('heading', { level: 5 }) ? activeColor : defaultColor} />,
      editorFunction: () => editorContext.chain().focus().toggleHeading({ level: 5 }).run(),
    },
    h6: {
      icon: <Icons.Heading6 width={20} fill={editorContext.isActive('heading', { level: 6 }) ? activeColor : defaultColor} />,
      editorFunction: () => editorContext.chain().focus().toggleHeading({ level: 6 }).run(),
    },
    horizontalRule: {
      icon: <Icons.LineDashed width={20} />,
      editorFunction: () => editorContext.chain().focus().setHorizontalRule().run(),
    },
    // hardBreak: {
    //   icon: <Icons.OrderedList width={20} />,
    //   editorFunction: () => editorContext.chain().focus().setHardBreak().run(),
    // },
    undo: {
      icon: <Icons.ReverseLeft width={20} />,
      editorFunction: () => editorContext.chain().focus().undo().run(),
      disabled: !editorContext.can().chain().focus().undo().run()
    },
    redo: {
      icon: <Icons.ReverseRight width={20} />,
      editorFunction: () => editorContext.chain().focus().redo().run(),
      disabled: !editorContext.can().chain().focus().redo().run()
    },
    alignLeft: {
      icon: <Icons.AlignLeft width={20} />,
      editorFunction: () => editorContext.chain().focus().setTextAlign('left').run(),
    },
    alignRight: {
      icon: <Icons.AlignRight width={20} />,
      editorFunction: () => editorContext.chain().focus().setTextAlign('right').run(),
    },
    alignCenter: {
      icon: <Icons.AlignCenter width={20} />,
      editorFunction: () => editorContext.chain().focus().setTextAlign('center').run(),
    },
    alignJustify: {
      icon: <Icons.AlignJustified width={20} height={20} />,
      editorFunction: () => editorContext.chain().focus().setTextAlign('justify').run(),
    },
    superscript: {
      icon: <Icons.Superscript width={20} stroke={fillColor} />,
      editorFunction: () => editorContext.chain().focus().toggleSuperscript().run(),
    },
    subscript: {
      icon: <Icons.Subscript width={20} stroke={fillColor} />,
      editorFunction: () => editorContext.chain().focus().toggleSubscript().run(),
    },
  }

  return (
      <button
        type="button"
        onClick={() => {
          typedButtons[type].editorFunction()
          if (onClick) {
            onClick()
          }
        }}
        disabled={typedButtons[type].disabled ? typedButtons[type].disabled : false}
        className={cn(editorContext.isActive(type) ? activeClass : '')}
        {...props}
      >
        {typedButtons[type].icon}
      </button>
  )
}
