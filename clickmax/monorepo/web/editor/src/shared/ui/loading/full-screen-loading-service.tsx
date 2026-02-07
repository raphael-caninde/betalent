import type { RefObject } from 'react'
import { useRef } from 'react'
import ReactDOM from 'react-dom/client'
import { createWrapperAndAppendToBody } from '../../lib/create-wrapper-and-append-to-body'
import type { FullScreenLoadingOverlayRef } from './full-screen-loading-overlay'
import { FullScreenLoadingOverlay } from './full-screen-loading-overlay'

class _FullScreenLoadingService {
  private loadingOverlay?: RefObject<FullScreenLoadingOverlayRef>

  static get instance() {
    return new _FullScreenLoadingService()
  }

  private constructor() {
    const loadingRoot = createWrapperAndAppendToBody('loading-portal')

    document.body.append(loadingRoot)

    const LoadingApp = () => {
      this.loadingOverlay = useRef<FullScreenLoadingOverlayRef>(null)

      return <FullScreenLoadingOverlay ref={this.loadingOverlay} />
    }

    ReactDOM.createRoot(loadingRoot).render(<LoadingApp />)
  }

  show() {
    this.loadingOverlay!.current!.show()
  }

  hide() {
    this.loadingOverlay!.current!.hide()
  }
}

export const FullScreenLoadingService = _FullScreenLoadingService.instance
