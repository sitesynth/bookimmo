// The agency's own broker software as the source of its flats: read what is for rent there, keep
// ours in step. Read only. Access data is stored encrypted and never leaves the server.
import crypto from 'node:crypto'
import { cleanFields, getProfile, missingFields, ownListing, saveDraft, setLive } from './agency-listings.js'
import { query } from './db.js'

const MAX_FLATS = 100
const MAX_PHOTOS = 20

function key() {
  const value = Buffer.from(process.env.BOOKIMMO_DOCS_KEY || '', 'hex')
  if (value.length !== 32) throw new Error('BOOKIMMO_DOCS_KEY must be 32 bytes in hex')
  return value
}

function seal(value) {
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', key(), iv)
  const body = Buffer.concat([cipher.update(JSON.stringify(value)), cipher.final()])
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64')
}

function open(sealed) {
  const bytes = Buffer.from(sealed, 'base64')
  const decipher = crypto.createDecipheriv('aes-256-gcm', key(), bytes.subarray(0, 12))
  decipher.setAuthTag(bytes.subarray(12, 28))
  return JSON.parse(Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]).toString())
}

async function json(url, options) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(20000) })
  if (response.status === 401 || response.status === 403) throw new Error('crm_wrong_access')
  if (!response.ok) throw new Error('crm_unreachable')
  return response.json()
}

// Propstack answers plain values in lists and { label, value } in the detail
const plain = (value) => (value && typeof value === 'object' && 'value' in value ? value.value : value) ?? ''
const https = (url) => typeof url === 'string' && url.startsWith('https://')

// https://docs.propstack.de/reference/objekte
async function propstack({ apiKey }) {
  const get = (path) => json(`https://api.propstack.de/v1${path}`, { headers: { 'X-API-KEY': apiKey } })
  const list = await get(`/units?marketing_type=RENT&with_meta=1&per=${MAX_FLATS}&page=1`)
  const flats = []
  for (const { id } of (list.data || list).slice(0, MAX_FLATS)) {
    const unit = await get(`/units/${id}?new=1`)
    const status = String(unit.status?.name ?? unit.property_status?.name ?? '')
    if (unit.archived === true || /vermietet|reserviert|verkauft|akquise|entwurf/i.test(status)) continue
    const photos = (unit.images || [])
      .filter((image) => !image.is_private)
      .sort((a, b) => Number(Boolean(a.is_floorplan)) - Number(Boolean(b.is_floorplan)) || (a.position ?? 0) - (b.position ?? 0))
      .map((image) => image.big_url || image.big || image.url || image.original)
    flats.push({
      ref: String(id),
      photos,
      // the house number stays out: agencies often do not publish it
      fields: {
        titleDe: plain(unit.title), descriptionDe: plain(unit.description_note), street: plain(unit.street),
        postcode: plain(unit.zip_code), city: plain(unit.city), district: plain(unit.district),
        rent: plain(unit.base_rent), warmRent: plain(unit.total_rent), deposit: plain(unit.deposit),
        rooms: plain(unit.number_of_rooms), areaSqm: plain(unit.living_space), availableFrom: plain(unit.free_from),
      },
    })
  }
  return flats
}

// https://apidoc.onoffice.de : HMAC-SHA256 over timestamp, token, resourcetype and actionid
export function onofficeAction(token, secret, actionid, resourcetype, parameters, timestamp = Math.floor(Date.now() / 1000)) {
  const hmac = crypto.createHmac('sha256', secret).update(`${timestamp}${token}${resourcetype}${actionid}`).digest('base64')
  return { actionid, resourceid: '', resourcetype, identifier: '', timestamp, hmac, hmac_version: '2', parameters }
}

const onofficeCaller = ({ token, secret }) => async (verb, resourcetype, parameters) => {
  const action = onofficeAction(token, secret, `urn:onoffice-de-ns:smart:2.5:smartml:action:${verb}`, resourcetype, parameters)
  const body = await json('https://api.onoffice.de/api/stable/api.php', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, request: { actions: [action] } }),
  })
  const result = body.response?.results?.[0]
  const code = result?.status?.errorcode ?? body.status?.errorcode
  if (body.status?.code !== 200 || code) {
    console.error('onoffice_error', body.status?.message, result?.status?.message)
    throw new Error('crm_refused')
  }
  return result.data?.records || []
}

async function onoffice(access) {
  const call = onofficeCaller(access)
  const estates = await call('read', 'estate', {
    data: ['Id', 'objekttitel', 'objektbeschreibung', 'strasse', 'plz', 'ort', 'regionaler_zusatz', 'kaltmiete', 'warmmiete', 'kaution', 'anzahl_zimmer', 'wohnflaeche', 'verfuegbar_ab', 'verkauft', 'reserviert'],
    // only what the agency itself has released for publication, for rent, not let yet
    filter: { status: [{ op: '=', val: 1 }], veroeffentlichen: [{ op: '=', val: 1 }], vermarktungsart: [{ op: '=', val: 'miete' }] },
    listlimit: MAX_FLATS,
  })
  const open = estates.filter(({ elements }) => Number(elements.verkauft) !== 1 && Number(elements.reserviert) !== 1)
  if (!open.length) return []

  const pictures = await call('get', 'estatepictures', { estateids: open.map((estate) => Number(estate.id)), categories: ['Titelbild', 'Foto'], size: '1600x1200' })
  const rows = pictures.flatMap((record) => [].concat(record.elements))
  return open.map(({ id, elements: e }) => ({
    ref: String(id),
    photos: rows.filter((row) => String(row.estateid) === String(id))
      .sort((a, b) => Number(b.type === 'Titelbild') - Number(a.type === 'Titelbild'))
      .map((row) => row.url),
    fields: {
      titleDe: e.objekttitel, descriptionDe: e.objektbeschreibung, street: e.strasse, postcode: e.plz, city: e.ort, district: e.regionaler_zusatz,
      rent: e.kaltmiete, warmRent: e.warmmiete, deposit: e.kaution, rooms: e.anzahl_zimmer, areaSqm: e.wohnflaeche, availableFrom: String(e.verfuegbar_ab || '').replace(/^0000-00-00$/, ''),
    },
  }))
}

// https://developers.flowfact.com/api : the user platform token buys a short-lived one, then search.
// Their docs name no photo address, warm rent or deposit, so these flats arrive as drafts for the
// agency to complete. Field names still have to be confirmed against a real account.
const FLOWFACT = 'https://api.production.cloudios.flowfact-prod.cloud'

async function flowfact({ token }) {
  const login = await fetch(`${FLOWFACT}/admin-token-service/public/adminUser/authenticate`, { headers: { token }, signal: AbortSignal.timeout(20000) })
  if (!login.ok) throw new Error('crm_wrong_access')
  const cognitoToken = (await login.text()).trim().replace(/^"|"$/g, '')

  const flats = []
  for (const schema of ['flat_rent', 'house_rent']) {
    const found = await json(`${FLOWFACT}/search-service/schemas/${schema}`, {
      method: 'POST', headers: { cognitoToken, 'Content-Type': 'application/json' },
      body: JSON.stringify({ target: 'ENTITY', fetch: [], conditions: [{ type: 'AND', conditions: [{ type: 'HASFIELDWITHVALUE', field: 'status', value: 'active' }] }], sorts: [] }),
    })
    for (const entry of found.entries || []) {
      const value = (name) => entry[name]?.values?.[0] ?? ''
      const address = value('addresses') || {}
      flats.push({
        ref: String(entry.id), draft: true, photos: [],
        fields: {
          titleDe: value('headline'), descriptionDe: value('textEstate'), street: address.street, postcode: address.zipcode, city: address.city,
          district: address.district, rent: value('rent'), rooms: value('rooms'), areaSqm: value('livingarea'),
        },
      })
    }
  }
  return flats.slice(0, MAX_FLATS)
}

// Applications travel the other way: who applied, how to reach them and their letter. Documents
// stay with us. FlowFact's docs do not say how to create a contact, so nothing is written there.
async function sendToPropstack({ apiKey }, lead, keep) {
  const call = (path, body) => json(`https://api.propstack.de/v1${path}`, {
    headers: { 'X-API-KEY': apiKey, 'Content-Type': 'application/json' }, ...(body ? { method: 'POST', body: JSON.stringify(body) } : {}),
  })
  let contact = lead.contactRef
  if (!contact) {
    const sources = await call('/contact_sources').catch(() => [])
    const source = [].concat(sources.data || sources).find((item) => /book\.immo/i.test(item?.name || ''))
    // the same e-mail is updated there, not doubled; no description, so their notes are not overwritten
    contact = (await call('/contacts', { client: { first_name: lead.firstName, last_name: lead.lastName, email: lead.email, ...(lead.phone ? { home_cell: lead.phone } : {}), ...(source ? { client_source_id: source.id } : {}) } })).id
    await keep(contact)
  }
  const pipelines = (await call('/deal_pipelines')).data || []
  const pipeline = pipelines.find((item) => /miet/i.test(item.name || '')) || pipelines[0]
  const stage = [...(pipeline?.deal_stages || [])].sort((a, b) => (a.position ?? 0) - (b.position ?? 0))[0]
  if (!stage) throw new Error('crm_no_pipeline')
  await call('/client_properties', { client_property: { client_id: Number(contact), property_id: Number(lead.ref), deal_stage_id: stage.id, note: lead.message } })
}

async function sendToOnoffice(access, lead, keep) {
  const call = onofficeCaller(access)
  let contact = lead.contactRef
  if (!contact) {
    const records = await call('create', 'address', { Vorname: lead.firstName, Name: lead.lastName, email: lead.email, ...(lead.phone ? { phone: lead.phone } : {}), checkDuplicate: true, noOverrideByDuplicate: true })
    contact = records[0]?.id
    if (!contact) throw new Error('crm_refused')
    await keep(contact)
  }
  await call('create', 'relation', { relationtype: 'urn:onoffice-de-ns:smart:2.5:relationTypes:estate:address:interested', parentid: [Number(lead.ref)], childid: [Number(contact)] })
  // the letter goes into the agent's log; accounts name their activity types differently, so this may be refused
  await call('create', 'agentslog', { addressids: [Number(contact)], estateid: Number(lead.ref), note: lead.message })
    .catch((error) => console.error('onoffice_note_not_saved', error.message))
}

const SENDERS = { propstack: sendToPropstack, onoffice: sendToOnoffice }
const sending = new Set()

async function send(applicationId) {
  if (sending.has(applicationId)) return
  sending.add(applicationId)
  try {
    const { rows } = await query(
      `SELECT l.contact_ref, l.ref, c.provider, c.secret, a.cover_message, u.email, u.name, p.first_name, p.last_name, p.phone, p.move_in_date
       FROM public.crm_leads l
       JOIN public.crm_connections c ON c.user_id = l.agent_user_id
       JOIN public.applications a ON a.id = l.application_id
       JOIN public.app_users u ON u.id = a.user_id
       LEFT JOIN public.profiles p ON p.user_id = a.user_id
       WHERE l.application_id = $1 AND l.sent_at IS NULL`,
      [applicationId],
    )
    const row = rows[0]
    if (!row) return
    const [provider, ref] = row.ref.split(':')
    // the flat came from another program than the one connected now
    if (provider !== row.provider || !SENDERS[provider]) return
    const [first = '', ...rest] = String(row.name || '').trim().split(/\s+/)
    const lead = {
      ref, contactRef: row.contact_ref, email: row.email, phone: row.phone || '',
      firstName: row.first_name || first, lastName: row.last_name || rest.join(' ') || row.email,
      message: ['Bewerbung über book.immo', row.move_in_date ? `Einzug ab: ${row.move_in_date}` : '', row.cover_message || ''].filter(Boolean).join('\n\n'),
    }
    await SENDERS[provider](open(row.secret), lead, (contact) => query('UPDATE public.crm_leads SET contact_ref = $2 WHERE application_id = $1', [applicationId, String(contact)]))
    await query('UPDATE public.crm_leads SET sent_at = NOW(), error = NULL WHERE application_id = $1', [applicationId])
  } catch (error) {
    console.error('crm_lead_failed', applicationId, error.message)
    await query('UPDATE public.crm_leads SET error = $2, attempts = attempts + 1 WHERE application_id = $1', [applicationId, error.message.startsWith('crm_') ? error.message : 'crm_unreachable'])
  } finally {
    sending.delete(applicationId)
  }
}

// called once, when an application is submitted: only for flats that came from a connected CRM
export async function queueLead(applicationId) {
  const { rows } = await query(
    `INSERT INTO public.crm_leads (application_id, agent_user_id, ref)
     SELECT a.id, lc.agent_user_id, lc.raw_payload->>'crmRef'
     FROM public.applications a
     JOIN public.listings_cache lc ON lc.source = 'agency' AND lc.external_id = COALESCE(a.provider_expose_id, a.property_id)
     JOIN public.crm_connections c ON c.user_id = lc.agent_user_id AND lc.raw_payload->>'crmRef' LIKE c.provider || ':%'
     WHERE a.id = $1 AND a.status <> 'draft' AND c.provider <> 'flowfact'
     ON CONFLICT (application_id) DO NOTHING
     RETURNING application_id`,
    [applicationId],
  )
  if (rows.length) send(applicationId)
}

export async function retryLeads() {
  const { rows } = await query('SELECT application_id FROM public.crm_leads WHERE sent_at IS NULL AND attempts < 5')
  for (const row of rows) await send(row.application_id)
}

export const PROVIDERS = { flowfact: { read: flowfact, needs: ['token'] }, propstack: { read: propstack, needs: ['apiKey'] }, onoffice: { read: onoffice, needs: ['token', 'secret'] } }

const ownCrmFlats = async (userId) => (await query(
  `SELECT external_id, raw_payload->>'crmRef' AS ref, raw_payload->>'crmHash' AS hash, is_active
   FROM public.listings_cache WHERE source = 'agency' AND agent_user_id = $1 AND raw_payload ? 'crmRef'`,
  [userId],
)).rows

// new and changed flats go online, flats that are gone there go offline, the rest is left alone
export async function apply(userId, provider, flats) {
  const known = new Map((await ownCrmFlats(userId)).map((row) => [row.ref, row]))
  const { name } = await getProfile(userId)
  let online = 0
  for (const flat of flats) {
    const ref = `${provider}:${flat.ref}`
    const fields = cleanFields(flat.fields)
    const photos = flat.photos.filter(https).slice(0, MAX_PHOTOS)
    const hash = crypto.createHash('sha256').update(JSON.stringify([fields, photos])).digest('hex')
    const before = known.get(ref)
    known.delete(ref)
    const complete = !missingFields(fields).length
    if (before?.hash === hash) {
      if (before.is_active) online += 1
      continue
    }
    const id = await saveDraft(userId, name, fields, before?.external_id)
    await query(
      `UPDATE public.listings_cache SET image_url = COALESCE($2, image_url), raw_payload = raw_payload || $3::jsonb WHERE source = 'agency' AND external_id = $1`,
      [id, photos[0] || null, JSON.stringify({ ...(photos.length ? { photos, imageUrl: photos[0] } : {}), crmRef: ref, crmHash: hash })],
    )
    // one that the agency took down here by hand stays down
    const takenDown = before && !before.is_active && before.hash !== 'gone'
    if (complete && !takenDown && (!flat.draft || before?.is_active)) {
      if (!before?.is_active) await setLive(await ownListing(id, userId), true)
      online += 1
    }
    // the map service that finds the address allows one request a second
    await new Promise((resolve) => setTimeout(resolve, 1100))
  }
  for (const gone of known.values()) {
    await setLive(await ownListing(gone.external_id, userId), false)
    await query(`UPDATE public.listings_cache SET raw_payload = raw_payload || '{"crmHash":"gone"}' WHERE source = 'agency' AND external_id = $1`, [gone.external_id])
  }
  return { total: flats.length, online }
}

const running = new Set()

export async function sync(userId) {
  if (running.has(userId)) return
  running.add(userId)
  try {
    const { rows } = await query('SELECT provider, secret FROM public.crm_connections WHERE user_id = $1', [userId])
    if (!rows.length) return
    const { provider, secret } = rows[0]
    const result = await apply(userId, provider, await PROVIDERS[provider].read(open(secret)))
    await query('UPDATE public.crm_connections SET last_sync_at = NOW(), last_error = NULL, total = $2, online = $3 WHERE user_id = $1', [userId, result.total, result.online])
  } catch (error) {
    console.error('crm_sync_failed', userId, error.message)
    await query('UPDATE public.crm_connections SET last_error = $2 WHERE user_id = $1', [userId, error.message.startsWith('crm_') ? error.message : 'crm_unreachable'])
  } finally {
    running.delete(userId)
  }
}

export async function syncAll() {
  const { rows } = await query('SELECT user_id FROM public.crm_connections')
  for (const row of rows) await sync(row.user_id)
}

export async function status(userId) {
  const { rows } = await query('SELECT provider, last_sync_at, last_error, total, online FROM public.crm_connections WHERE user_id = $1', [userId])
  const row = rows[0]
  const leads = row ? (await query('SELECT COUNT(sent_at)::int AS sent, COUNT(*) FILTER (WHERE sent_at IS NULL)::int AS waiting FROM public.crm_leads WHERE agent_user_id = $1', [userId])).rows[0] : null
  return row ? { sent: leads.sent, waiting: leads.waiting, provider: row.provider, syncedAt: row.last_sync_at, error: row.last_error, total: row.total, online: row.online, running: running.has(userId) } : null
}

export async function connect(userId, provider, input) {
  const adapter = PROVIDERS[provider]
  if (!adapter) throw new Error('crm_unknown')
  const access = Object.fromEntries(adapter.needs.map((name) => [name, String(input[name] || '').trim().slice(0, 500)]))
  if (Object.values(access).some((value) => !value)) throw new Error('crm_wrong_access')
  await query(
    `INSERT INTO public.crm_connections (user_id, provider, secret) VALUES ($1, $2, $3)
     ON CONFLICT (user_id) DO UPDATE SET provider = EXCLUDED.provider, secret = EXCLUDED.secret, last_error = NULL, last_sync_at = NULL`,
    [userId, provider, seal(access)],
  )
  // the first import takes longer than a request should; the workspace shows how it went
  sync(userId)
}

// the flats stay as they are; they are simply no longer updated
export async function disconnect(userId) {
  await query('DELETE FROM public.crm_connections WHERE user_id = $1', [userId])
}
