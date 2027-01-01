import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import '@/s3d/theme.css'
import '@/app/layout.css'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { OverlayProvider } from 'overlay-kit'
import { InvestmentResultsPage, Guide } from '@/backtest'
import { Header } from '@/app/Header'

const client = new QueryClient()
createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={client}>
    <OverlayProvider>
      <Header>
        <Guide />
      </Header>
      <InvestmentResultsPage />
    </OverlayProvider>
  </QueryClientProvider>,
)
