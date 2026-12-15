import type { Request, Response } from 'express';
import type { ApiResponse } from '@kokom/shared-types';
import type { StatusService } from '../services/status.service.js';

export class StatusController {
  constructor(private readonly statusService: StatusService) {}

  getInfo = (req: Request, res: Response): void => {
    const payload: ApiResponse = {
      success: true,
      data: this.statusService.getServiceInfo(),
      correlationId: req.correlationId,
      timestamp: new Date().toISOString()
    };
    res.status(200).json(payload);
  };
}
