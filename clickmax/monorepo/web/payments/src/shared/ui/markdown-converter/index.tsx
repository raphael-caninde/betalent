'use client'

import Markdown from 'react-markdown'
import rehypeRaw from 'rehype-raw'
import remarkGfm from 'remark-gfm'

export default function MarkdownConverter({ children }: { children: string }) {
  return (
    <Markdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeRaw]}
      components={{
        table: (props) => <table className="my-6 border border-heading border-solid" {...props} />,
        th: (props) => <th className="border border-heading border-solid" {...props} />,
        thead: (props) => <thead className="border border-heading border-solid" {...props} />,
        tbody: (props) => <tbody className="border border-heading border-solid" {...props} />,
        td: (props) => <td className="border border-heading border-solid p-2" {...props} />,
        h2: (props) => <h2 className="mb-6 font-bold text-lg" {...props} />,
        p: (props) => <p className="mb-4" {...props} />,
        ol: (props) => <ol className="mb-4 ml-10 list-outside list-decimal" {...props} />,
        ul: (props) => <ul className="mb-4 ml-10 list-outside list-disc" {...props} />,
      }}
    >
      {children}
    </Markdown>
  )
}
