import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import '@fontsource-variable/inter/wght.css'
import './index.css'
import './styles/ui.css'
import './styles/app.css'
import App from './App'
import { ErrorBoundary } from './app/ErrorBoundary'
import { RouterProvider } from './app/Router'
import { ThemeProvider } from './app/ThemeProvider'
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
