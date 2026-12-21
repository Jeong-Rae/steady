import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import '../s3d/theme.css'
import './layout.css'

import { createRoot } from 'react-dom/client'
import { useState } from 'react'
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query'
import * as Dialog from '@radix-ui/react-dialog'
import { CircleHelp, X } from 'lucide-react'
import { Button } from '../s3d/Button'
import { Settings } from '../backtest/configure/Settings'
import { Performance } from '../backtest/performance/Performance'
import { Trades } from '../backtest/trades/Trades'
import { defaults, simulate } from '../backtest/model'
function Guide() {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button>
          <CircleHelp size={18} />
          이용 가이드
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content className="panel guide">
          <div className="row">
            <Dialog.Title>백테스트 이용 가이드</Dialog.Title>
            <Dialog.Close asChild>
              <Button aria-label="닫기">
                <X />
              </Button>
            </Dialog.Close>
          </div>
          <Dialog.Description>
            과거에 이 전략으로 투자했다면 자산이 어떻게 변했을지 계산해요. 조건을 바꾼 뒤 백테스트 실행을
            눌러 주세요.
          </Dialog.Description>
          <h3>이동평균선 교차</h3>
          <p>
            단기선이 장기선을 위로 통과하면 다음 거래일 시가에 사고, 아래로 통과하면 팔아요. 시작일
            전에도 장기 기간만큼의 일봉이 필요해요.
          </p>
          <h3>매수 후 보유</h3>
          <p>첫 거래일 시가에 살 수 있는 만큼 사고 마지막 거래일 종가로 평가해요.</p>
          <h3>최대 낙폭(MDD)</h3>
          <p>
            투자 중 자산이 이전 최고점에서 가장 많이 하락한 비율이에요. 초기 투자금도 최고점 계산에
            포함해요.
          </p>
          <h3>데이터와 계산 기준</h3>
          <p>금융위원회 삼성전자 일봉 · 2021.12.20 ~ 2026.12.17</p>
          <p>수수료, 세금, 배당은 반영하지 않아요. 과거 수익률이 미래 수익을 보장하지 않아요.</p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function App() {
  const [request, set] = useState(defaults)
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: ['backtest', request],
    queryFn: ({ signal }) => simulate(request, signal),
    retry: false,
    refetchOnWindowFocus: false,
  })
  return (
    <>
      <header>
        <div className="wrap row">
          <div className="brand">
            <svg width="34" height="32" viewBox="0 0 34 32" aria-hidden="true">
              <g fill="currentColor" transform="skewX(-14)">
                <rect x="6" y="17" width="7.5" height="13" rx="3.75" />
                <rect x="16" y="10" width="7.5" height="20" rx="3.75" />
                <rect x="26" y="2" width="7.5" height="28" rx="3.75" />
              </g>
            </svg>
            Steady
          </div>
          <h1>백테스트</h1>
          <Guide />
        </div>
      </header>
      <main className="wrap">
        <Settings
          pending={isFetching}
          run={(value) => {
            if (JSON.stringify(value) === JSON.stringify(request)) void refetch()
            else set(value)
          }}
        />
        <div key={JSON.stringify(request)} className="results" aria-busy={isFetching}>
          {error ? (
            <div className="panel message" role="alert">
              {error instanceof TypeError ? '서버 연결을 확인해 주세요.' : error.message}
              <Button appearance="soft" onClick={() => refetch()}>
                다시 시도
              </Button>
            </div>
          ) : data ? (
            <>
              <Performance request={request} result={data} />
              <Trades fills={data.fills} />
            </>
          ) : (
            <div className="panel message" role="status">
              백테스트 결과를 계산하고 있어요.
            </div>
          )}
        </div>
      </main>
    </>
  )
}
const client = new QueryClient()
createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={client}>
    <App />
  </QueryClientProvider>,
)
