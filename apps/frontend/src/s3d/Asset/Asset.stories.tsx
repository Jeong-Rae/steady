import errorAsset from '@/assets/status/error.svg'
import emptyDocuments from '@/assets/status/empty-documents.svg'
import { documentation } from '../documentation'
import { Asset } from './Asset'
import meta from './Asset.meta'

export default { component: Asset, ...documentation(meta) }

export const Error = { args: { src: errorAsset, size: 36 } }
export const Documents = { args: { src: emptyDocuments, size: 48 } }
