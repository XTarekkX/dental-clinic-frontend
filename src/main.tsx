import React from 'react'
import ReactDOM from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'motion/react'
import { Toaster } from 'react-hot-toast'
import App from './App'
import { retryDelay, shouldRetryQuery } from './utils/queryRetry'
import './index.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: shouldRetryQuery,
      retryDelay,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
})

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      {/* `reducedMotion="user"` swaps every spring/layout animation in the
          app for an opacity cross-fade when the OS asks for less motion. */}
      <MotionConfig reducedMotion="user">
        <App />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#FDFCF9',
              color: '#232119',
              border: '1px solid #E4E1DB',
              borderRadius: '8px',
              boxShadow: '0 12px 32px -12px rgba(35, 33, 25, 0.28)',
              fontSize: '14px',
              fontFamily: 'Archivo, ui-sans-serif, system-ui, sans-serif',
            },
            success: { iconTheme: { primary: '#008372', secondary: '#FDFCF9' } },
            error: { iconTheme: { primary: '#A44C38', secondary: '#FDFCF9' } },
          }}
        />
      </MotionConfig>
    </QueryClientProvider>
  </React.StrictMode>,
)