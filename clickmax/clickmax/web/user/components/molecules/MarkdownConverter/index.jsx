'use client'

import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'

export default function MarkdownConverter ({ children }) {
  return (
    <Markdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeRaw]}
      components={{
        table: props => <table className='border-solid border border-heading my-6' {...props} />,
        th: props => <th className='border-solid border border-heading' {...props} />,
        thead: props => <thead className='border-solid border border-heading' {...props} />,
        tbody: props => <tbody className='border-solid border border-heading' {...props} />,
        td: props => <td className='border-solid border border-heading p-2' {...props} />,
        h2: props => <h2 className='text-lg font-bold mb-6' {...props} />,
        p: props => <p className='mb-4' {...props} />,
        ol: props => <ol className='list-decimal list-outside mb-4 ml-10' {...props} />,
        ul: props => <ul className='list-disc list-outside mb-4 ml-10' {...props} />,
      }}
    >
      {children}
    </Markdown>
  )
}
