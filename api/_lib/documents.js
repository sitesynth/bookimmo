// Storage of members' application documents. These are passports and pay slips of EU residents,
// so: files live only on our own server, every part is encrypted (AES-256-GCM) with a key that
// is not in the database, and nothing is ever served from a public URL.
import crypto from 'node:crypto'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { query } from './db.js'

export const PART_BYTES = 1024 * 1024
export const MAX_FILE_BYTES = 15 * PART_BYTES
export const MAX_FILES = 30
export const CATEGORIES = ['schufa', 'income', 'identity', 'rent_proof', 'recommendation']

const ROOT = () => process.env.BOOKIMMO_DOCS_DIR || '/var/lib/bookimmo-docs'

function key() {
  const value = Buffer.from(process.env.BOOKIMMO_DOCS_KEY || '', 'hex')
  if (value.length !== 32) throw new Error('BOOKIMMO_DOCS_KEY must be 32 bytes in hex')
  return value
}

const folder = (id) => {
  if (!/^[a-f0-9-]{36}$/.test(id)) throw new Error('Bad document id')
  return path.join(ROOT(), id)
}

// the content must really be what the name promises
export function sniffType(bytes) {
  if (bytes.subarray(0, 5).toString() === '%PDF-') return 'application/pdf'
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg'
  if (bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'image/png'
  if (bytes.subarray(4, 8).toString() === 'ftyp' && /^(heic|heix|mif1|msf1)/.test(bytes.subarray(8, 12).toString())) return 'image/heic'
  return ''
}

export async function writePart(id, index, bytes) {
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', key(), iv)
  // bound to this document and position, so parts cannot be swapped around
  cipher.setAAD(Buffer.from(`${id}:${index}`))
  const body = Buffer.concat([cipher.update(bytes), cipher.final()])
  await mkdir(folder(id), { recursive: true, mode: 0o700 })
  await writeFile(path.join(folder(id), String(index)), Buffer.concat([iv, cipher.getAuthTag(), body]), { mode: 0o600 })
}

export async function readPart(id, index) {
  const stored = await readFile(path.join(folder(id), String(Number(index))))
  const decipher = crypto.createDecipheriv('aes-256-gcm', key(), stored.subarray(0, 12))
  decipher.setAAD(Buffer.from(`${id}:${Number(index)}`))
  decipher.setAuthTag(stored.subarray(12, 28))
  return Buffer.concat([decipher.update(stored.subarray(28)), decipher.final()])
}

export async function removeFiles(id) {
  await rm(folder(id), { recursive: true, force: true })
}

export async function removeUserDocuments(userId) {
  const { rows } = await query('SELECT id FROM public.user_documents WHERE user_id = $1', [userId])
  for (const row of rows) await removeFiles(row.id)
  await query('DELETE FROM public.user_documents WHERE user_id = $1', [userId])
  // and what was sent in their conversations
  const sent = await query('SELECT id FROM public.message_files WHERE user_id = $1', [userId])
  for (const row of sent.rows) await removeFiles(row.id)
  await query('DELETE FROM public.message_files WHERE user_id = $1', [userId])
}
