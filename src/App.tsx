import { AppRouter } from './router'
import { ServerErrorsProvider } from './hooks/ServerErrorsProvider'

function App() {
  return (
    <ServerErrorsProvider>
      <AppRouter />
    </ServerErrorsProvider>
  )
}

export default App
