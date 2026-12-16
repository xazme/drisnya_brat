import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  error: Error | null
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return { error: error instanceof Error ? error : new Error(String(error)) }
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error('Ошибка интерфейса', error, info)
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children
    return (
      <div className="error-boundary">
        <Alert
          tone="danger"
          icon="alert-triangle"
          title="Что-то пошло не так"
          description={error.message}
          action={
            <>
              <Button onClick={() => this.setState({ error: null })}>Попробовать снова</Button>
              <Button variant="primary" onClick={() => window.location.reload()}>
                Перезагрузить страницу
              </Button>
            </>
          }
        />
      </div>
    )
  }
}
