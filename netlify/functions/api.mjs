import { getStore } from '@netlify/blobs'

import { timingSafeEqual, randomUUID } from 'node:crypto'

const STORE_NAME = 'hpl-season-2-players'

const response = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,

    headers: {
      'Content-Type': 'application/json; charset=utf-8',

      'Cache-Control': 'no-store',

      'X-Content-Type-Options': 'nosniff'
    }
  })

// Normalize Registration ID

// Normalize Registration ID

const normalizeId = value => {
  let id = String(value ?? '')
    .normalize('NFKC')

    .replace(/[\u200B-\u200D\uFEFF]/g, '')

    .trim()

    .toUpperCase()

    .replace(/[\u2010-\u2015\u2212]/g, '-')

    .replace(/\s+/g, '')

  // Serial number support: 1 -> TOURNAMENT-001

  if (/^\d+$/.test(id)) {
    id = `TOURNAMENT-${id.padStart(3, '0')}`
  }

  return id
}

const normalizePhone = value => {
  let phone = String(value ?? '')
    .normalize('NFKC')

    .replace(/[০-৯]/g, digit => String('০১২৩৪৫৬৭৮৯'.indexOf(digit)))

    .replace(/\D/g, '')

  // Accept Bangladesh country-code format as well.

  if (phone.startsWith('880') && phone.length === 13) {
    phone = '0' + phone.slice(3)
  }

  return phone
}

const validPhone = value => /^01[3-9]\d{8}$/.test(normalizePhone(value))

// Flexible ID validation

const validId = value => {
  const id = normalizeId(value)

  return id.length > 0 && id.length <= 80 && /^[A-Z0-9\_-]+$/.test(id)
}

const normalizeName = value =>
  String(value ?? '')
    .trim()

    .replace(/\s+/g, ' ')

    .toLocaleLowerCase()

const equal = (a, b) => {
  const x = Buffer.from(String(a ?? ''))

  const y = Buffer.from(String(b ?? ''))

  return x.length === y.length && timingSafeEqual(x, y)
}

const allowedCategories = ['Junior', 'Senior', 'Open']

const allowedRoles = ['Batsman', 'Bowler', 'All-rounder', 'Wicketkeeper']

const allowedSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL']

// Get all registered players

async function listPlayers (db) {
  let cursor

  const rows = []

  do {
    const page = await db.list({
      prefix: 'player/',

      ...(cursor ? { cursor } : {})
    })

    for (const item of page.blobs) {
      const player = await db.get(item.key, {
        type: 'json'
      })

      if (player) rows.push(player)
    }

    cursor = page.cursor
  } while (cursor)

  return rows
}

// Get all registered team owners

async function listOwners (db) {
  let cursor

  const rows = []

  do {
    const page = await db.list({
      prefix: 'owner/',

      ...(cursor ? { cursor } : {})
    })

    for (const item of page.blobs) {
      const owner = await db.get(item.key, {
        type: 'json'
      })

      if (owner) rows.push(owner)
    }

    cursor = page.cursor
  } while (cursor)

  return rows
}

// Generate unique Tournament ID

async function allocateTournamentId (db) {
  const storedCounter = Number.parseInt(
    (await db.get('meta/last-serial')) || '0',

    10
  )

  const players = await listPlayers(db)

  const highestExisting = players.reduce(
    (highest, player) => {
      const match = String(player.id || '').match(/^TOURNAMENT-(\d+)$/i)

      return match ? Math.max(highest, Number(match[1])) : highest
    },

    0
  )

  let serial =
    Math.max(
      Number.isFinite(storedCounter) ? storedCounter : 0,

      highestExisting
    ) + 1

  let id = `TOURNAMENT-${String(serial).padStart(3, '0')}`

  while (await db.get(`player/${id}`)) {
    serial++

    id = `TOURNAMENT-${String(serial).padStart(3, '0')}`
  }

  await db.set('meta/last-serial', String(serial))

  return id
}

// Validate date of birth

function validDob (dob) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dob ?? ''))) {
    return false
  }

  const date = new Date(`${dob}T00:00:00.000Z`)

  return (
    Number.isFinite(date.getTime()) &&
    date.toISOString().slice(0, 10) === dob &&
    date <= new Date()
  )
}

export default async function handler (req) {
  const url = new URL(req.url)

  const pathname = url.pathname.replace(/\/+$/, '').toLowerCase()

  // Resolve actions from the original /api/... path.

  // Rewrites must preserve id and phone query parameters.

  const routeActions = {
    '/api/register': 'register',
    '/api/lookup': 'lookup',

    '/api/status': 'status',

    '/api/jersey': 'jersey',

    '/api/recover': 'recover',

    '/api/admin': 'admin',

    '/api/approve': 'approve',

    '/api/reject': 'reject',

    '/api/payment': 'payment',

    '/api/delete': 'delete',

    '/api/deleteall': 'deleteall',

    '/api/delete-all': 'deleteall',

    '/api/owner-register': 'ownerregister',

    '/api/owner-admin': 'owneradmin',

    '/api/owner-payment': 'ownerpayment',
    '/api/owner-status': 'ownerstatus',
    '/api/owner-delete': 'ownerdelete'
  }

  const queryAction = (url.searchParams.get('action') || '')
    .trim()
    .toLowerCase()

  const action = queryAction || routeActions[pathname] || ''

  console.log('HPL API DEBUG:', {
    pathname,

    queryAction,

    action,

    method: req.method
  })

  // Read the configured secret and submitted password consistently.

  // A 12-character minimum is recommended, but must not silently reject

  // an existing valid local password.

  const adminPassword = String(process.env.HPL_ADMIN_PASSWORD || '').trim()

  const suppliedPassword = String(
    req.headers.get('x-admin-password') || ''
  ).trim()

  const adminPasswordConfigured = adminPassword.length > 0

  const isAdmin = Boolean(
    adminPasswordConfigured &&
      suppliedPassword.length > 0 &&
      equal(suppliedPassword, adminPassword)
  )

  const adminAuthFailure = () => {
    if (!adminPasswordConfigured) {
      return response(
        {
          error:
            'Admin password configure করা নেই। Project-এর root folder-এ .env ফাইলে HPL_ADMIN_PASSWORD সেট করে server restart করো।'
        },

        503
      )
    }

    if (!isAdmin) {
      return response(
        { error: 'অ্যাডমিন পাসওয়ার্ড সঠিক নয়। আবার চেষ্টা করো।' },

        401
      )
    }

    return null
  }

  try {
    const db = getStore({
      name: STORE_NAME,

      consistency: 'strong'
    })

    // ==========================================

    // ==========================================
    // TEAM OWNER REGISTRATION
    // ==========================================

    if (action === 'ownerregister' && req.method === 'POST') {
      const raw = await req.text()

      if (raw.length > 1400000) {
        return response(
          { error: 'ছবি অনেক বড়। আবার ক্রপ করে চেষ্টা করো।' },
          413
        )
      }

      const d = JSON.parse(raw)

      const teamName = String(d.teamName || '').trim()
      const ownerName = String(d.ownerName || '').trim()
      const phone = normalizePhone(d.phone || d.mobileNumber)
      const email = String(d.email || '').trim()
      const sponsor = String(d.sponsor || '').trim()
      const photo = String(d.photo || d.ownerPhoto || '')
      const notes = String(d.notes || d.teamMotto || '').trim()

      // Applicant-submitted fee status is stored only as a claim.
      // The actual payment status always starts as DUE and must be
      // verified and updated by an authenticated administrator.
      const submittedFee = String(d.paymentStatus || d.feeStatus || 'DUE')
        .trim()
        .toUpperCase()

      const submittedFeeStatus = ['PAID', 'FULL_PAID', 'FULL PAID'].includes(
        submittedFee
      )
        ? 'PAID'
        : ['PARTIAL', 'HALF_PAID', 'HALF PAID'].includes(submittedFee)
        ? 'PARTIAL'
        : 'DUE'

      if (!teamName || !ownerName || !validPhone(phone)) {
        return response(
          {
            error: 'টিমের নাম, মালিকের পূর্ণ নাম ও সঠিক মোবাইল নম্বর দিতে হবে।'
          },
          400
        )
      }

      if (
        teamName.length > 150 ||
        ownerName.length > 150 ||
        email.length > 200 ||
        sponsor.length > 200 ||
        notes.length > 1500
      ) {
        return response({ error: 'তথ্যের দৈর্ঘ্য অনুমোদিত সীমার বেশি।' }, 400)
      }

      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return response({ error: 'সঠিক Email অথবা Facebook ID দাও।' }, 400)
      }

      if (
        photo &&
        (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(photo) ||
          photo.length > 1100000)
      ) {
        return response({ error: 'মালিকের ছবিটি সঠিক নয় অথবা অনেক বড়।' }, 400)
      }

      const id = `OWNER-${randomUUID().slice(0, 8).toUpperCase()}`
      const now = new Date().toISOString()

      const owner = {
        id,
        teamName,
        ownerName,
        phone,
        email,
        sponsor,
        photo,
        notes,
        submittedFeeStatus,
        paymentStatus: 'DUE',
        createdAt: now,
        updatedAt: now
      }

      await db.setJSON(`owner/${id}`, owner)

      return response(
        {
          ok: true,
          message: 'টিম মালিকের আবেদন সফলভাবে জমা হয়েছে।',
          owner: {
            id: owner.id,
            teamName: owner.teamName,
            ownerName: owner.ownerName,
            paymentStatus: owner.paymentStatus,
            createdAt: owner.createdAt
          }
        },
        201
      )
    }

    // ==========================================
    // ADMIN: GET ALL TEAM OWNERS
    // ==========================================

    if (action === 'owneradmin' && req.method === 'GET') {
      const authFailure = adminAuthFailure()
      if (authFailure) return authFailure

      const rows = await listOwners(db)

      rows.sort((a, b) =>
        String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
      )

      const total = rows.length
      const paid = rows.filter(owner => owner.paymentStatus === 'PAID').length
      const partial = rows.filter(
        owner => owner.paymentStatus === 'PARTIAL'
      ).length
      const due = rows.filter(
        owner => !['PAID', 'PARTIAL'].includes(owner.paymentStatus)
      ).length

      return response({
        ok: true,
        rows,
        summary: {
          total,
          paid,
          partial,
          due
        }
      })
    }

    // ==========================================
    // ADMIN: UPDATE TEAM OWNER PAYMENT
    // ==========================================

    if (action === 'ownerpayment' && req.method === 'POST') {
      const authFailure = adminAuthFailure()
      if (authFailure) return authFailure

      const d = await req.json()
      const id = String(d.id || '')
        .trim()
        .toUpperCase()
      const paymentStatus = String(d.paymentStatus || '')
        .trim()
        .toUpperCase()

      if (!/^OWNER-[A-F0-9]{8}$/.test(id)) {
        return response({ error: 'সঠিক Team Owner ID দিতে হবে।' }, 400)
      }

      if (!['PAID', 'PARTIAL', 'DUE'].includes(paymentStatus)) {
        return response(
          { error: 'Payment Status PAID, PARTIAL অথবা DUE হতে হবে।' },
          400
        )
      }

      const owner = await db.get(`owner/${id}`, {
        type: 'json'
      })

      if (!owner) {
        return response({ error: 'টিম মালিকের তথ্য পাওয়া যায়নি।' }, 404)
      }

      const now = new Date().toISOString()

      const updatedOwner = {
        ...owner,
        paymentStatus,
        paymentUpdatedAt: now,
        updatedAt: now
      }

      await db.setJSON(`owner/${id}`, updatedOwner)

      return response({
        ok: true,
        message: 'টিম মালিকের Payment Status আপডেট হয়েছে।',
        owner: updatedOwner
      })
    }

    // ==========================================
    // TEAM OWNER: CHECK REGISTRATION FEE STATUS
    // ==========================================

    if (action === 'ownerstatus' && req.method === 'POST') {
      const d = await req.json()
      const id = normalizeId(d.id)
      const phone = normalizePhone(d.phone)

      if (!/^OWNER-[A-F0-9]{8}$/.test(id)) {
        return response(
          {
            ok: false,
            error: 'সঠিক Owner Registration ID দাও।'
          },
          400
        )
      }

      if (!validPhone(phone)) {
        return response(
          {
            ok: false,
            error: 'সঠিক মোবাইল নম্বর দাও।'
          },
          400
        )
      }

      const owner = await db.get(`owner/${id}`, {
        type: 'json'
      })

      if (!owner) {
        return response(
          {
            ok: false,
            error: 'এই তথ্য দিয়ে কোনো Team Owner পাওয়া যায়নি।'
          },
          404
        )
      }

      if (!equal(normalizePhone(owner.phone), phone)) {
        return response(
          {
            ok: false,
            error: 'Owner ID অথবা মোবাইল নম্বর সঠিক নয়।'
          },
          404
        )
      }

      return response({
        ok: true,

        owner: {
          id: owner.id,
          teamName: owner.teamName,
          ownerName: owner.ownerName,
          paymentStatus: owner.paymentStatus || 'DUE',
          createdAt: owner.createdAt,
          paymentUpdatedAt: owner.paymentUpdatedAt || null,

          ...(['PAID', 'PARTIAL'].includes(owner.paymentStatus)
            ? {
                photo: owner.photo,
                phone: owner.phone,
                email: owner.email,
                sponsor: owner.sponsor,
                notes: owner.notes
              }
            : {})
        }
      })
    }

    // ==========================================
    // ADMIN: DELETE TEAM OWNER
    // ==========================================

    if (action === 'ownerdelete' && req.method === 'POST') {
      const authFailure = adminAuthFailure()

      if (authFailure) return authFailure

      const d = await req.json()

      const id = String(d.id || '')
        .trim()
        .toUpperCase()

      if (!/^OWNER-[A-F0-9]{8}$/.test(id)) {
        return response({ error: 'সঠিক Team Owner ID দিতে হবে।' }, 400)
      }

      const owner = await db.get(`owner/${id}`, {
        type: 'json'
      })

      if (!owner) {
        return response({ error: 'Team Owner-এর তথ্য পাওয়া যায়নি।' }, 404)
      }

      await db.delete(`owner/${id}`)

      return response({
        ok: true,
        deletedId: id,
        message: 'Team Owner সফলভাবে মুছে ফেলা হয়েছে।'
      })
    }

    // 1. PLAYER REGISTRATION

    // ==========================================

    if (action === 'register' && req.method === 'POST') {
      const raw = await req.text()

      if (raw.length > 1400000) {
        return response(
          { error: 'ছবি অনেক বড়, আবার ক্রপ করো' },

          413
        )
      }

      const d = JSON.parse(raw)

      const {
        name,

        dob,

        category,

        role,

        father,

        address,

        photo
      } = d

      const phone = normalizePhone(d.phone)

      if (
        ![name, dob, father, address, photo].every(
          v => typeof v === 'string' && v.trim()
        ) ||
        !validPhone(phone)
      ) {
        return response(
          {
            error: 'সব প্রয়োজনীয় তথ্য, সঠিক ফোন নম্বর এবং ছবি দিতে হবে'
          },

          400
        )
      }

      if (![name, father, address].every(v => v.length <= 300)) {
        return response(
          { error: 'নাম বা ঠিকানা খুব বড়' },

          400
        )
      }

      if (
        !allowedCategories.includes(category) ||
        !allowedRoles.includes(role)
      ) {
        return response(
          { error: 'বিভাগ বা ভূমিকা সঠিক নয়' },

          400
        )
      }

      if (!validDob(dob)) {
        return response(
          { error: 'জন্মতারিখ সঠিক নয়' },

          400
        )
      }

      if (
        !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(photo) ||
        photo.length > 1100000
      ) {
        return response(
          { error: 'ছবি ক্রপ করে আবার দাও' },

          400
        )
      }

      const id = await allocateTournamentId(db)

      const now = new Date().toISOString()

      const player = {
        id,

        name: name.trim(),

        dob,

        category,

        role,

        father: father.trim(),

        address: address.trim(),

        phone,

        photo,

        status: 'PENDING',

        paymentStatus: 'DUE',

        jerseyNumber: '',

        jerseySize: '',

        createdAt: now,

        updatedAt: now
      }

      await db.setJSON(`player/${id}`, player)

      return response(
        {
          id,

          status: player.status,

          createdAt: now
        },

        201
      )
    }

    // ==========================================

    // PLAYER LOOKUP BY PERSONAL DETAILS

    // ==========================================

    if (action === 'lookup' && req.method === 'POST') {
      const d = await req.json()

      const name = String(d.name ?? '')
        .trim()

        .replace(/\s+/g, ' ')

      const dob = String(d.dob ?? '').trim()

      const father = String(d.father ?? '')
        .trim()

        .replace(/\s+/g, ' ')

      if (
        !name ||
        name.length > 300 ||
        !father ||
        father.length > 300 ||
        !validDob(dob)
      ) {
        return response(
          {
            error: 'সঠিক নাম, জন্মতারিখ ও পিতার নাম দাও।'
          },

          400
        )
      }

      const players = await listPlayers(db)

      const matches = players.filter(
        p =>
          normalizeName(p.name) === normalizeName(name) &&
          p.dob === dob &&
          normalizeName(p.father) === normalizeName(father)
      )

      if (matches.length === 0) {
        return response(
          {
            error: 'এই তথ্য দিয়ে কোনো রেজিস্ট্রেশন পাওয়া যায়নি।'
          },

          404
        )
      }

      if (matches.length > 1) {
        return response(
          {
            error: 'একাধিক আবেদন পাওয়া গেছে। Admin-এর সঙ্গে যোগাযোগ করো।'
          },

          409
        )
      }

      const player = matches[0]

      return response({
        ok: true,

        player: {
          id: player.id,

          name: player.name,

          dob: player.dob,

          father: player.father,

          category: player.category,

          role: player.role,

          status: player.status,

          rejectionReason: player.rejectionReason || '',

          createdAt: player.createdAt,

          jerseyNumber: player.jerseyNumber || '',

          jerseySize: player.jerseySize || '',

          paymentStatus: player.paymentStatus || 'DUE'
        }
      })
    }

    // ==========================================

    // 2. PLAYER STATUS CHECK

    // ==========================================

    if (action === 'status' && req.method === 'GET') {
      const rawId = url.searchParams.get('id') || ''

      const id = normalizeId(rawId)

      const phone = normalizePhone(url.searchParams.get('phone'))

      // Validate ID

      if (!validId(id)) {
        return response(
          {
            ok: false,

            error: 'Registration ID দাও।'
          },
          400
        )
      }

      // Validate phone

      if (!validPhone(phone)) {
        return response(
          {
            ok: false,

            error: 'সঠিক ১১ সংখ্যার মোবাইল নম্বর দাও।'
          },
          400
        )
      }

      // First search using database key

      let player = await db.get(
        `player/${id}`,

        { type: 'json' }
      )

      // Fallback: Search using stored player ID

      if (!player) {
        const players = await listPlayers(db)

        player = players.find(item => normalizeId(item.id) === id) || null
      }

      // Player not found

      if (!player) {
        return response(
          {
            ok: false,

            error: 'এই Registration ID দিয়ে কোনো আবেদন পাওয়া যায়নি।'
          },
          404
        )
      }

      // Verify registered mobile number

      if (
        !equal(
          normalizePhone(player.phone),

          phone
        )
      ) {
        return response(
          {
            ok: false,

            error: 'মোবাইল নম্বর মেলেনি।'
          },
          404
        )
      }

      // Successful result

      return response({
        ok: true,

        player: {
          ...player,

          id: player.id || id
        }
      })
    }

    // ==========================================

    // 3. JERSEY INFORMATION SUBMISSION

    // ==========================================

    if (action === 'jersey' && req.method === 'POST') {
      const d = await req.json()

      const id = normalizeId(d.id)

      const phone = normalizePhone(d.phone)

      const jerseyName = String(d.jerseyName || '')
        .trim()

        .replace(/\s+/g, ' ')

      const number = String(d.number || '').trim()

      const size = String(d.size || '')
        .trim()
        .toUpperCase()

      if (!validId(id) || !validPhone(phone)) {
        return response(
          { error: 'সঠিক Registration ID ও মোবাইল নম্বর দাও।' },

          400
        )
      }

      const player = await db.get(`player/${id}`, { type: 'json' })

      if (!player || !equal(normalizePhone(player.phone), phone)) {
        return response(
          { error: 'খেলোয়াড়ের তথ্য যাচাই করা যায়নি।' },

          403
        )
      }

      // Jersey details are available immediately after admin approval.

      // No payment confirmation is required for this step.

      if (String(player.status || '').toUpperCase() !== 'CONFIRMED') {
        return response(
          { error: 'Admin Approval হওয়ার পর Jersey Information দেওয়া যাবে।' },

          403
        )
      }

      if (
        player.jerseySubmitted ||
        (player.jerseyName && player.jerseyNumber && player.jerseySize)
      ) {
        return response(
          { error: 'তোমার Jersey Information আগে থেকেই জমা হয়েছে।' },

          409
        )
      }

      if (!jerseyName || jerseyName.length > 25) {
        return response(
          { error: 'Jersey Name ১ থেকে ২৫ অক্ষরের মধ্যে দাও।' },

          400
        )
      }

      if (!/^\d{1,3}$/.test(number) || !allowedSizes.includes(size)) {
        return response(
          { error: 'সঠিক Jersey Number এবং Jersey Size দাও।' },

          400
        )
      }

      const now = new Date().toISOString()

      const updatedPlayer = {
        ...player,

        jerseyName,

        jerseyNumber: number,

        jerseySize: size,

        jerseySubmitted: true,

        jerseySubmittedAt: now,

        updatedAt: now
      }

      await db.setJSON(`player/${id}`, updatedPlayer)

      return response({
        ok: true,

        message: 'Jersey Information সফলভাবে জমা হয়েছে।',

        player: updatedPlayer
      })
    }

    // ==========================================

    // 4. RECOVER REGISTRATION ID

    // ==========================================

    if (action === 'recover' && req.method === 'POST') {
      const d = await req.json()

      const name = String(d.name || '').trim()

      const dob = String(d.dob || '').trim()

      const phone = normalizePhone(d.phone)

      if (!name || name.length > 300 || !validDob(dob) || !validPhone(phone)) {
        return response(
          {
            error: 'সঠিক নাম, জন্মতারিখ ও ১১ সংখ্যার মোবাইল নম্বর দাও'
          },

          400
        )
      }

      const players = await listPlayers(db)

      const matches = players.filter(
        p =>
          normalizeName(p.name) === normalizeName(name) &&
          p.dob === dob &&
          equal(p.phone, phone)
      )

      if (matches.length === 0) {
        return response(
          {
            error:
              'তথ্য মেলেনি। Registration-এর সময় দেওয়া নাম, জন্মতারিখ ও মোবাইল নম্বর যাচাই করো।'
          },

          404
        )
      }

      if (matches.length > 1) {
        return response(
          {
            error: 'একাধিক আবেদন পাওয়া গেছে। অ্যাডমিনের সঙ্গে যোগাযোগ করো।'
          },

          409
        )
      }

      const player = matches[0]

      return response({
        success: true,

        id: player.id,

        status: player.status,

        createdAt: player.createdAt
      })
    }

    // ==========================================

    // 5. ADMIN PLAYER LIST

    // ==========================================

    if (action === 'admin' && req.method === 'GET') {
      const authFailure = adminAuthFailure()

      if (authFailure) return authFailure

      const rows = await listPlayers(db)

      rows.sort((a, b) =>
        String(b.createdAt).localeCompare(String(a.createdAt))
      )

      return response({ rows })
    }

    // ==========================================

    // 6. UPDATE PAYMENT STATUS

    // ==========================================

    if (action === 'payment' && req.method === 'POST') {
      const authFailure = adminAuthFailure()

      if (authFailure) return authFailure

      const { id: rawId, paymentStatus } = await req.json()

      const id = normalizeId(rawId)

      const normalizedPaymentStatus = String(paymentStatus || '').toUpperCase()

      if (!validId(id)) {
        return response({ error: 'সঠিক Registration ID দাও' }, 400)
      }

      if (!['PAID', 'DUE'].includes(normalizedPaymentStatus)) {
        return response({ error: 'Payment status PAID অথবা DUE হতে হবে' }, 400)
      }

      const player = await db.get(`player/${id}`, { type: 'json' })

      if (!player) {
        return response({ error: 'আবেদন পাওয়া যায়নি' }, 404)
      }

      const now = new Date().toISOString()

      const updatedPlayer = {
        ...player,

        paymentStatus: normalizedPaymentStatus,

        paymentUpdatedAt: now,

        updatedAt: now
      }

      await db.setJSON(`player/${id}`, updatedPlayer)

      return response({
        ok: true,

        id,

        paymentStatus: normalizedPaymentStatus,

        updatedAt: now
      })
    }

    // ==========================================

    // 6. APPROVE PLAYER

    // ==========================================

    if (action === 'approve' && req.method === 'POST') {
      const authFailure = adminAuthFailure()

      if (authFailure) return authFailure

      const { id: rawId } = await req.json()

      const id = normalizeId(rawId)

      if (!validId(id)) {
        return response(
          { error: 'সঠিক Registration ID দাও' },

          400
        )
      }

      const player = await db.get(
        `player/${id}`,

        { type: 'json' }
      )

      if (!player) {
        return response(
          { error: 'আবেদন পাওয়া যায়নি' },

          404
        )
      }

      const now = new Date().toISOString()

      await db.setJSON(`player/${id}`, {
        ...player,

        status: 'CONFIRMED',

        approvedAt: now,

        updatedAt: now
      })

      return response({
        ok: true,

        status: 'CONFIRMED'
      })
    }

    // ==========================================

    // 7. REJECT PLAYER

    // ==========================================

    if (action === 'reject' && req.method === 'POST') {
      const authFailure = adminAuthFailure()

      if (authFailure) return authFailure

      const { id: rawId, reason } = await req.json()

      const id = normalizeId(rawId)

      if (!validId(id)) {
        return response(
          { error: 'সঠিক Registration ID দাও' },

          400
        )
      }

      const player = await db.get(
        `player/${id}`,

        { type: 'json' }
      )

      if (!player) {
        return response(
          { error: 'আবেদন পাওয়া যায়নি' },

          404
        )
      }

      const now = new Date().toISOString()

      await db.setJSON(`player/${id}`, {
        ...player,

        status: 'REJECTED',

        rejectionReason: String(reason || '')
          .trim()

          .slice(0, 300),

        rejectedAt: now,

        updatedAt: now
      })

      return response({
        ok: true,

        status: 'REJECTED'
      })
    }

    // ==========================================

    // 8. DELETE ONE PLAYER

    // ==========================================

    if (action === 'delete' && req.method === 'POST') {
      const authFailure = adminAuthFailure()

      if (authFailure) return authFailure

      const { id: rawId } = await req.json()

      const id = normalizeId(rawId)

      if (!validId(id)) {
        return response(
          { error: 'সঠিক Registration ID দাও' },

          400
        )
      }

      const player = await db.get(
        `player/${id}`,

        { type: 'json' }
      )

      if (!player) {
        return response(
          { error: 'আবেদন পাওয়া যায়নি' },

          404
        )
      }

      await db.delete(`player/${id}`)

      return response({
        ok: true,

        id,

        message: 'Player application deleted successfully'
      })
    }

    // ==========================================

    // 9. DELETE ALL PLAYERS

    // ==========================================

    if (action === 'deleteall' && req.method === 'POST') {
      const authFailure = adminAuthFailure()

      if (authFailure) return authFailure

      const { confirmation } = await req.json()

      if (confirmation !== 'DELETE ALL') {
        return response(
          { error: 'DELETE ALL লিখে নিশ্চিত করো' },

          400
        )
      }

      let cursor

      let deletedCount = 0

      do {
        const page = await db.list({
          prefix: 'player/',

          ...(cursor ? { cursor } : {})
        })

        for (const item of page.blobs) {
          await db.delete(item.key)

          deletedCount++
        }

        cursor = page.cursor
      } while (cursor)

      // Keep serial counter to avoid reusing deleted IDs.

      return response({
        ok: true,

        deletedCount,

        message: 'All applications deleted successfully'
      })
    }

    // ==========================================

    // 10. METHOD VALIDATION

    // ==========================================

    const knownActions = [
      'register',
      'lookup',
      'status',
      'jersey',
      'recover',
      'admin',
      'approve',
      'reject',
      'payment',
      'delete',
      'deleteall',
      'ownerregister',
      'owneradmin',
      'ownerpayment',
      'ownerdelete',
      'ownerstatus'
    ]

    if (knownActions.includes(action)) {
      return response(
        {
          error: 'এই API-এর জন্য HTTP method অনুমোদিত নয়'
        },

        405
      )
    }

    return response(
      { error: 'API পাওয়া যায়নি' },

      404
    )
  } catch (error) {
    console.error('HPL API error:', error)

    if (error instanceof SyntaxError) {
      return response(
        { error: 'JSON তথ্য সঠিক নয়' },

        400
      )
    }

    return response(
      {
        error: 'সার্ভারে সমস্যা হয়েছে; Netlify Functions পরীক্ষা করো'
      },

      500
    )
  }
}
