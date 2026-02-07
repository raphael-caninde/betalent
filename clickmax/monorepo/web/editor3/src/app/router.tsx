import { Sentry } from '@clickmax/sentry-web'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AssetProvider } from '@/entities/asset/model/provider'
import { AssetFolderProvider } from '@/entities/asset-folder/model/provider'
import { EditorProvider } from '@/entities/editor/model/provider'
import { UiProvider } from '@/entities/editor/model/ui/provider'
import { StyleGuideProvider } from '@/entities/style-guide/model/provider'
import { EditorPage } from '@/pages/editor'
import { PreviewPage } from '@/pages/preview'
import { CheckoutProvider } from '@/widgets/editor-right-checkout/settings-drawer-checkout/use-checkout-context/provider'
import { ErrorBoundary } from './error-boundary'
import { PrivateRoute } from './private-route'

export const appRouter = Sentry.wrapCreateBrowserRouterV6(createBrowserRouter)([
  {
    path: '/',
    element: <Navigate to={'/editor'} />,
    ErrorBoundary,
  },
  {
    path: '/editor',
    element: (
      <StyleGuideProvider>
        <AssetFolderProvider>
          <AssetProvider>
            <UiProvider>
              <EditorProvider>
                <CheckoutProvider>
                  <PrivateRoute>
                    <EditorPage />
                  </PrivateRoute>
                </CheckoutProvider>
              </EditorProvider>
            </UiProvider>
          </AssetProvider>
        </AssetFolderProvider>
      </StyleGuideProvider>
    ),
    ErrorBoundary,
  },
  {
    path: '/preview',
    element: (
      <StyleGuideProvider>
        <AssetFolderProvider>
          <AssetProvider>
            <UiProvider>
              <EditorProvider>
                <CheckoutProvider>
                  <PrivateRoute>
                    <PreviewPage />
                  </PrivateRoute>
                </CheckoutProvider>
              </EditorProvider>
            </UiProvider>
          </AssetProvider>
        </AssetFolderProvider>
      </StyleGuideProvider>
    ),
    ErrorBoundary,
  },
])
