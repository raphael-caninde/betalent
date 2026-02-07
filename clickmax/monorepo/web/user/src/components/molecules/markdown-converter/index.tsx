import Markdown from 'react-markdown'
import rehypeRaw from 'rehype-raw'
import remarkGfm from 'remark-gfm'

interface MarkdownConverterProps {
  children: string
}

const MarkdownConverter: React.FC<MarkdownConverterProps> = ({ children }) => {
  return (
    <Markdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeRaw]}
      components={{
        table: (props: React.ComponentPropsWithoutRef<'table'>) => (
          <table className="my-6 border border-heading border-solid" {...props} />
        ),
        th: (props: React.ComponentPropsWithoutRef<'th'>) => (
          <th className="border border-heading border-solid" {...props} />
        ),
        thead: (props: React.ComponentPropsWithoutRef<'thead'>) => (
          <thead className="border border-heading border-solid" {...props} />
        ),
        tbody: (props: React.ComponentPropsWithoutRef<'tbody'>) => (
          <tbody className="border border-heading border-solid" {...props} />
        ),
        td: (props: React.ComponentPropsWithoutRef<'td'>) => (
          <td className="border border-heading border-solid p-2" {...props} />
        ),
        h2: (props: React.ComponentPropsWithoutRef<'h2'>) => (
          <h2 className="mb-6 font-bold text-lg" {...props} />
        ),
        p: (props: React.ComponentPropsWithoutRef<'p'>) => <p className="mb-4" {...props} />,
        ol: (props: React.ComponentPropsWithoutRef<'ol'>) => (
          <ol className="mb-4 ml-10 list-outside list-decimal" {...props} />
        ),
        ul: (props: React.ComponentPropsWithoutRef<'ul'>) => (
          <ul className="mb-4 ml-10 list-outside list-disc" {...props} />
        ),
      }}
    >
      {children}
    </Markdown>
  )
}

export default MarkdownConverter
