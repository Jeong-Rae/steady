import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import '~/theme.css'
import './layout.css'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { OverlayProvider } from 'overlay-kit'
import { BacktestPage, Guide } from '@/backtest'
import { Header } from './Header'

const client = new QueryClient()
createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={client}>
    <OverlayProvider>
      <Header>
        <Guide />
      </Header>
      <BacktestPage />
    </OverlayProvider>
  </QueryClientProvider>,
)
