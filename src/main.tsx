import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import '@fontsource-variable/inter/wght.css'
import './index.css'
import './styles/ui/base.css'
import './styles/ui/controls.css'
import './styles/ui/data.css'
import './styles/ui/overlays.css'
import './styles/app.css'
import App from './app/App'
import { ErrorBoundary } from './app/ErrorBoundary'
import { RouterProvider } from './core/router/Router'
import { ThemeProvider } from './core/theme/ThemeProvider'
import { ToastProvider } from './components/ui/Toast'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false },
  },
})

const root = document.getElementById('root')
if (root) {
  createRoot(root).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <ThemeProvider>
            <ErrorBoundary>
              <RouterProvider>
                <App />
              </RouterProvider>
            </ErrorBoundary>
          </ThemeProvider>
        </ToastProvider>
      </QueryClientProvider>
    </StrictMode>,
  )
}
