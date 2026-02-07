'use client'

import rehypeParse from 'rehype-parse'
import rehypeStringify from 'rehype-stringify'
import { unified } from 'unified'
import { visit } from 'unist-util-visit'

// TODO: revert process

// function markdownToHtml() {
//   return (tree) => {
//     visit(tree, 'text', (node, index, parent) => {
//       const italicMatches = node.value.match(/_(.*?)_/g)
//       if (italicMatches) {
//         italicMatches.forEach(match => {
//           const text = match.slice(1, -1)
//           const emElement = {
//             type: 'element',
//             tagName: 'em',
//             children: [{ type: 'text', value: text }]
//           }
//           node.value = node.value.replace(match, emElement)
//         })
//       }
//       const boldMatches = node.value.match(/\*(.*?)\*/g)
//       if (boldMatches) {
//         boldMatches.forEach(match => {
//           const text = match.slice(1, -1)
//           const strongElement = {
//             type: 'element',
//             tagName: 'strong',
//             children: [{ type: 'text', value: text }]
//           }
//           node.value = node.value.replace(match, strongElement)
//         })
//       }
//     })
//   }
// }

function applyCustomFormattingRules () {
  const formatRules = {
    em: '_',
    strong: '*',
    del: '~',
    s: '~',
    code: '```'
  }

  return (tree) => {
    visit(tree, 'element', (node, index, parent) => {
      const wrapper = formatRules[node.tagName]
      if (wrapper) {
        if (!(node.tagName === 'code' && parent.tagName === 'pre')) {
          wrapTextWith(node, wrapper, parent, index)
        }
      }
    })
  }
}

function wrapTextWith (node, wrapper, parent, index) {
  let value = node.children.map(child => child.value).join('')
  value = value.trim()
  value = value.replace(/(\S)([_*~]|```)/g, (match, p1, p2, offset) => {
    if (offset > 0 && !p1.endsWith('  ')) {
      return p1 + '  ' + p2
    }
    return match
  })

  const textNode = { type: 'text', value: `${wrapper}${value}${wrapper}` }
  parent.children.splice(index, 1, textNode)
}

export async function processHtmlWithCustomFormatting (htmlString) {
  const processedHtml = await unified()
    .use(rehypeParse, { fragment: true })
    .use(applyCustomFormattingRules)
    .use(rehypeStringify)
    .process(htmlString)

  return processedHtml.value
}
