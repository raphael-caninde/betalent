import { createFileRoute, notFound } from '@tanstack/react-router'
import LZUTF8 from 'lzutf8'
import { ReactFlowProvider } from 'reactflow'
import { z } from 'zod'
import { CanvasPreview } from '@/widgets/canvas-preview'

export const Route = createFileRoute('/preview')({
  component: Preview,
  validateSearch: z.object({
    data: z.string().catch(''),
  }),
  beforeLoad({ search: { data } }) {
    try {
      const encode = 'Base64'
      return {
        preview: JSON.parse(
          LZUTF8.decompress(decodeURIComponent(data.replace(/_/g, '/')), {
            inputEncoding: encode,
          }),
        ),
      }
    } catch (_error) {
      throw notFound()
    }
  },
})

function Preview() {
  const context = Route.useRouteContext()
  if (!context.preview) {
    return null
  }
  return (
    <div className="h-screen w-screen bg-gray-base">
      <ReactFlowProvider>
        <CanvasPreview nodes={context.preview.nodes} edges={context.preview.edges} />
      </ReactFlowProvider>
    </div>
  )
}
