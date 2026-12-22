import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import '~/theme.css'
import './layout.css'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BacktestPage } from '@/backtest'

const client = new QueryClient()
createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={client}>
    <BacktestPage />
  </QueryClientProvider>,
)
