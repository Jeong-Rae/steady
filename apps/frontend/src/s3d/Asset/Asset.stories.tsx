import { documentation } from '../documentation'
import { Asset } from './Asset'
import meta from './Asset.meta'

export default { component: Asset, ...documentation(meta) }

export const Error = { args: { name: 'error', size: 36 } }
export const Documents = { args: { name: 'documents', size: 48 } }
