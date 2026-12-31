import type { NextFunction, Request, Response } from 'express'
import { Prisma } from '@prisma/client'
import { prisma } from '../lib/prisma.js'
import { HttpError } from '../lib/httpError.js'
import { parseLeadCreate, parseLeadUpdate } from '../lib/validation.js'

function parseId(id: string | string[] | undefined): string {
  const raw = Array.isArray(id) ? id[0] : id
  if (typeof raw !== 'string' || !raw.trim()) {
    throw new HttpError(400, 'Invalid lead id')
  }
  const value = raw.trim()
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
  if (!uuidRegex.test(value)) {
    throw new HttpError(400, 'Invalid lead id', { field: 'id' })
  }
  return value
}

function toLeadResponse(lead: {
  id: string
  name: string
  email: string | null
  phone: string | null
  status: 'New' | 'Contacted' | 'Won' | 'Lost'
  followUpDate: Date | null
  createdAt: Date
  updatedAt: Date
}) {
  return {
    ...lead,
    followUpDate: lead.followUpDate ? lead.followUpDate.toISOString() : null,
    createdAt: lead.createdAt.toISOString(),
    updatedAt: lead.updatedAt.toISOString(),
  }
}

function uniqueConflictError(err: unknown): HttpError | null {
  if (!(err instanceof Prisma.PrismaClientKnownRequestError) || err.code !== 'P2002') return null
  const target = err.meta?.target
  const parts = Array.isArray(target) ? target : typeof target === 'string' ? [target] : []
  const text = parts
    .filter((part): part is string => typeof part === 'string')
    .join(' ')
    .toLowerCase()
  if (text.includes('phone')) {
    return new HttpError(409, 'A lead with this phone number already exists.', {
      field: 'phone',
      code: 'DUPLICATE_PHONE',
    })
  }
  if (text.includes('email')) {
    return new HttpError(409, 'A lead with this email already exists.', {
      field: 'email',
      code: 'DUPLICATE_EMAIL',
    })
  }
  return null
}

export async function listLeads(_req: Request, res: Response, next: NextFunction) {
  try {
    const leads = await prisma.lead.findMany({ orderBy: { createdAt: 'desc' } })
    res.json(leads.map(toLeadResponse))
  } catch (err) {
    next(err)
  }
}

export async function getLead(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseId(req.params.id)
    const lead = await prisma.lead.findUnique({ where: { id } })
    if (!lead) throw new HttpError(404, 'Lead not found')
    res.json(toLeadResponse(lead))
  } catch (err) {
    next(err)
  }
}

export async function createLead(req: Request, res: Response, next: NextFunction) {
  try {
    const input = parseLeadCreate(req.body)
    const lead = await prisma.lead.create({
      data: {
        name: input.name,
        email: input.email ?? null,
        phone: input.phone ?? null,
        status: input.status ?? 'New',
        followUpDate: input.followUpDate ? new Date(input.followUpDate) : null,
      },
    })
    res.status(201).json(toLeadResponse(lead))
  } catch (err) {
    const conflict = uniqueConflictError(err)
    if (conflict) return next(conflict)
    next(err)
  }
}

export async function updateLead(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseId(req.params.id)
    const input = parseLeadUpdate(req.body)

    const existing = await prisma.lead.findUnique({ where: { id } })
    if (!existing) throw new HttpError(404, 'Lead not found')

    const lead = await prisma.lead.update({
      where: { id },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.email !== undefined ? { email: input.email } : {}),
        ...(input.phone !== undefined ? { phone: input.phone } : {}),
        ...(input.status !== undefined ? { status: input.status } : {}),
        ...(input.followUpDate !== undefined
          ? { followUpDate: input.followUpDate ? new Date(input.followUpDate) : null }
          : {}),
      },
    })
    res.json(toLeadResponse(lead))
  } catch (err) {
    const conflict = uniqueConflictError(err)
    if (conflict) return next(conflict)
    next(err)
  }
}

export async function deleteLead(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseId(req.params.id)
    const existing = await prisma.lead.findUnique({ where: { id } })
    if (!existing) throw new HttpError(404, 'Lead not found')
    await prisma.lead.delete({ where: { id } })
    res.status(204).send()
  } catch (err) {
    next(err)
  }
}
