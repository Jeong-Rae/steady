import errorAsset from '@/assets/status/error.svg'
import emptyDocuments from '@/assets/status/empty-documents.svg'
import { documentation } from '@/s3d/documentation'
import { Asset } from '@/s3d/Asset/Asset'
import meta from '@/s3d/Asset/Asset.meta'

export default { component: Asset, ...documentation(meta) }

export const Error = { args: { src: errorAsset, size: 36, color: 'original' } }
export const Documents = { args: { src: emptyDocuments, size: 48 } }
