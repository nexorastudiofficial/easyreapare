import { neon } from '@neondatabase/serverless'

function getNeonUrl(): string {
  const fromEnv = import.meta.env.VITE_NEON_DATABASE_URL?.trim()
  if (!fromEnv) {
    throw new Error('VITE_NEON_DATABASE_URL is not configured')
  }
  return fromEnv
}

async function runQuery<T = Record<string, any>>(text: string, params: unknown[] = []): Promise<T[]> {
  const sql = neon(getNeonUrl())
  const res: any = await sql.query(text, params)
  if (Array.isArray(res)) return res as T[]
  if (res && Array.isArray(res.rows)) return res.rows as T[]
  return []
}

export interface StorePublicInfo {
  store_id: string
  store_name: string
  store_name_ar?: string
  store_name_fr?: string
  store_name_en?: string
  store_phone: string
  store_address: string
  store_address_ar?: string
  store_address_fr?: string
  store_address_en?: string
  updated_at?: string
}

export interface PublicRepairTicket {
  store_id: string
  id: number
  ticket_number: string
  customer_name: string
  device_type: string
  device_brand_name: string
  device_model_name: string
  device_color: string
  problem_description: string
  diagnosis: string
  repair_notes: string
  assigned_to_name: string
  priority: string
  status: string
  estimated_cost: number
  total_cost: number
  paid_amount: number
  payment_status: string
  estimated_completion: string
  warranty_days: number
  warranty_expires: string
  received_at: string
  diagnosed_at: string
  repair_started_at: string
  completed_at: string
  delivered_at: string
  accessories_received: string
  condition_at_intake: string
  device_images: string
  updated_at: string
  created_at: string
}

export interface RepairTimelineEntry {
  id: number
  ticket_id: number
  status: string
  notes: string
  user_name: string
  created_at: string
}

export interface RepairPhotoItem {
  id: string
  src: string
  photo_type: string
  notes: string
  created_at: string
}

export interface TrackedRepairResult {
  store: StorePublicInfo | null
  ticket: PublicRepairTicket
  timeline: RepairTimelineEntry[]
  photos: RepairPhotoItem[]
}

export function parseCombinedTrackingId(raw: string): { shopSeries: string; deviceSeries: string } | null {
  const clean = raw.trim()
  const dashIdx = clean.lastIndexOf('-')
  if (dashIdx <= 0 || dashIdx >= clean.length - 1) return null
  const shopSeries = clean.slice(0, dashIdx).trim()
  const deviceSeries = clean.slice(dashIdx + 1).trim().toUpperCase()
  if (!shopSeries || !deviceSeries) return null
  return { shopSeries, deviceSeries }
}

function parseDeviceImages(raw: string, fallbackCreatedAt: string): RepairPhotoItem[] {
  if (!raw || !raw.trim()) return []
  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((item): item is string => typeof item === 'string' && (item.startsWith('data:image/') || item.startsWith('http')))
      .map((src, idx) => ({
        id: `device-img-${idx}`,
        src,
        photo_type: 'intake',
        notes: '',
        created_at: fallbackCreatedAt,
      }))
  } catch {
    return []
  }
}

export async function fetchStorePublicInfo(storeId: string): Promise<StorePublicInfo | null> {
  const cleanStoreId = storeId.trim()
  if (!cleanStoreId) return null
  const rows = await runQuery<StorePublicInfo>(
    `SELECT store_id, store_name, store_name_ar, store_name_fr, store_name_en,
            store_phone, store_address, store_address_ar, store_address_fr, store_address_en, updated_at
     FROM easyrepair_stores
     WHERE store_id = $1
     LIMIT 1`,
    [cleanStoreId]
  ).catch(() => [])
  return rows[0] || null
}

export async function fetchTrackedRepair(params: {
  combinedId?: string
  shopSeries?: string
  deviceSeries?: string
  ticketNumber?: string
}): Promise<TrackedRepairResult | null> {
  const parsed = params.combinedId ? parseCombinedTrackingId(params.combinedId) : null
  const cleanShop = (parsed?.shopSeries || params.shopSeries || '').trim()
  const cleanDevice = (parsed?.deviceSeries || params.deviceSeries || '').trim().toUpperCase()
  const cleanTicket = (params.ticketNumber || '').trim()

  if (!cleanDevice || (!cleanShop && !cleanTicket)) return null

  const baseSelect = `
    SELECT
      store_id, id, ticket_number, customer_name,
      device_type, device_brand_name, device_model_name, device_color,
      problem_description, diagnosis, repair_notes, assigned_to_name,
      priority, status, estimated_cost, total_cost, paid_amount,
      payment_status, estimated_completion, warranty_days, warranty_expires,
      received_at, diagnosed_at, repair_started_at, completed_at, delivered_at,
      accessories_received, condition_at_intake, device_images, updated_at, created_at
    FROM easyrepair_repair_tickets
  `

  let ticketRows: PublicRepairTicket[] = []
  if (cleanShop && cleanTicket) {
    ticketRows = await runQuery<PublicRepairTicket>(
      `${baseSelect}
       WHERE store_id = $1
         AND LOWER(TRIM(ticket_number)) = LOWER(TRIM($2))
         AND UPPER(TRIM(COALESCE(track_token, ''))) = $3
       ORDER BY id DESC
       LIMIT 1`,
      [cleanShop, cleanTicket, cleanDevice]
    )
  } else if (cleanShop) {
    ticketRows = await runQuery<PublicRepairTicket>(
      `${baseSelect}
       WHERE store_id = $1
         AND UPPER(TRIM(COALESCE(track_token, ''))) = $2
       ORDER BY updated_at DESC NULLS LAST, id DESC
       LIMIT 1`,
      [cleanShop, cleanDevice]
    )
  } else if (cleanTicket) {
    ticketRows = await runQuery<PublicRepairTicket>(
      `${baseSelect}
       WHERE LOWER(TRIM(ticket_number)) = LOWER(TRIM($1))
         AND UPPER(TRIM(COALESCE(track_token, ''))) = $2
       ORDER BY updated_at DESC NULLS LAST, id DESC
       LIMIT 1`,
      [cleanTicket, cleanDevice]
    )
  }

  const ticket = ticketRows[0]
  if (!ticket) return null

  const [store, timelineRows, photoRows] = await Promise.all([
    fetchStorePublicInfo(ticket.store_id),
    runQuery<RepairTimelineEntry>(
      `SELECT id, ticket_id, status, notes, user_name, created_at
       FROM easyrepair_repair_timeline
       WHERE store_id = $1 AND ticket_id = $2
       ORDER BY created_at DESC, id DESC`,
      [ticket.store_id, ticket.id]
    ).catch(() => []),
    runQuery<{ id: number; ticket_id: number; photo_path: string; photo_type: string; notes: string; created_at: string }>(
      `SELECT id, ticket_id, photo_path, photo_type, notes, created_at
       FROM easyrepair_repair_photos
       WHERE store_id = $1 AND ticket_id = $2
       ORDER BY created_at ASC, id ASC`,
      [ticket.store_id, ticket.id]
    ).catch(() => []),
  ])

  const intakePhotos = parseDeviceImages(ticket.device_images || '', ticket.received_at || ticket.created_at || '')
  const extraPhotos: RepairPhotoItem[] = photoRows
    .filter((p) => p.photo_path && (p.photo_path.startsWith('data:image/') || p.photo_path.startsWith('http')))
    .map((p) => ({
      id: `photo-row-${p.id}`,
      src: p.photo_path,
      photo_type: p.photo_type || 'repair',
      notes: p.notes || '',
      created_at: p.created_at || '',
    }))

  const seenSrc = new Set<string>()
  const photos: RepairPhotoItem[] = []
  for (const item of [...intakePhotos, ...extraPhotos]) {
    if (seenSrc.has(item.src)) continue
    seenSrc.add(item.src)
    photos.push(item)
  }

  return {
    store,
    ticket,
    timeline: timelineRows,
    photos,
  }
}
