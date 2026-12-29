#!/usr/bin/env node
import { bucket, storage } from './gcloud.ts'

const project = process.env.STEADY_PROJECT ?? 'dusst-steady'
const [command, member] = process.argv.slice(2)

if (command === 'create') {
  storage('buckets', 'create', bucket, '--project=' + project, '--location=asia-northeast3',
    '--default-storage-class=STANDARD', '--public-access-prevention', '--uniform-bucket-level-access')
} else if ((command === 'reader' || command === 'publisher') && member) {
  const role = command === 'reader' ? 'roles/storage.objectViewer' : 'roles/storage.objectUser'
  storage('buckets', 'add-iam-policy-binding', bucket, '--project=' + project,
    '--member=' + member, '--role=' + role, '--condition=None')
} else {
  console.error('storage.ts create | reader <member> | publisher <member>')
  process.exitCode = 1
}
