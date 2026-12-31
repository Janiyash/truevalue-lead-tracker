import { Router } from 'express'
import {
  createLead,
  deleteLead,
  getLead,
  listLeads,
  updateLead,
} from '../controllers/leadsController.js'

export const leadsRouter = Router()

leadsRouter.get('/', listLeads)
leadsRouter.get('/:id', getLead)
leadsRouter.post('/', createLead)
leadsRouter.put('/:id', updateLead)
leadsRouter.delete('/:id', deleteLead)
