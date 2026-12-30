import type { Request, Response } from 'express'
import { categorySchema, headSchema, idParamSchema } from '../schemas/expenseCostHead.schema.js'
import type { ExpenseCostHeadService } from '../services/expenseCostHeadService.js'

export class ExpenseCostHeadController {
  constructor(private readonly service: ExpenseCostHeadService) {}

  list = async (_req: Request, res: Response) => {
    res.json(await this.service.list())
  }

  createCategory = async (req: Request, res: Response) => {
    res.status(201).json(await this.service.createCategory(categorySchema.parse(req.body)))
  }

  renameCategory = async (req: Request, res: Response) => {
    const { id } = idParamSchema.parse(req.params)
    res.json(await this.service.renameCategory(id, categorySchema.parse(req.body)))
  }

  deleteCategory = async (req: Request, res: Response) => {
    await this.service.deleteCategory(idParamSchema.parse(req.params).id)
    res.status(204).end()
  }

  createHead = async (req: Request, res: Response) => {
    const { id } = idParamSchema.parse(req.params)
    res.status(201).json(await this.service.createHead(id, headSchema.parse(req.body)))
  }

  updateHead = async (req: Request, res: Response) => {
    const { id } = idParamSchema.parse(req.params)
    res.json(await this.service.updateHead(id, headSchema.parse(req.body)))
  }

  deleteHead = async (req: Request, res: Response) => {
    await this.service.deleteHead(idParamSchema.parse(req.params).id)
    res.status(204).end()
  }
}
