import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { addExternalScripts, addExternalStyles, renderHtml, renderStyles } from './util'
import '../styles/Home.css'

function Home () {
  const query = new URLSearchParams(location.search)

  const pageId = query.get('pageId') || ''

  async function onLoad () {
    // This is for viewing content demonstration.
    // We recommend using server side rendering (eg. Node.js, Next.js) for better SEO

    // Add required styles for viewing the content
    addExternalStyles(['/assets/minimalist-blocks/content.css',
      '/box/box-flex.css',
      '/assets/scripts/glide/css/glide.core.css',
      '/assets/scripts/glide/css/glide.theme.css',
      '/assets/scripts/navbar/navbar.css'])

    // Load content from server
    fetch(`/api/pages/${pageId}/editor`)
      .then(response => response.json())
      .then(response => {
        const html = response.html
        const mainCss = response.mainCss
        const sectionCss = response.sectionCss

        // Render html content
        renderHtml(html)

        // Render Styles
        renderStyles(mainCss, sectionCss) // this appends the styles into head

        // Add required scripts for viewing the content
        addExternalScripts(['/box/box-flex.js',
          '/assets/scripts/glide/glide.js',
          '/assets/scripts/navbar/navbar.min.js'])

        // Show
        const wrapper = document.querySelector('.is-wrapper')
        wrapper.style.opacity = 1
      })
  }

  useEffect(() => {
    onLoad()
  }, [])

  return (
    <>
        <div className="panel-home is-cms" style={{ zIndex: '10' }}>
            <section>
                <Link className="is-btn" to={`/edit?pageId=${pageId}`}>Editar</Link>
            </section>
        </div>

        <div className="is-wrapper" style={{ opacity: 0 }}>
        </div>
    </>
  )
}

export default Home
