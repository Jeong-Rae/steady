import type { Fill } from '../model'

export const side = (f: Fill) => (f.side === 'BUY' ? '매수' : '매도')
