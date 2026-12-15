import { Router } from 'express';
import { validateRequest, z } from '@kokom/validation';
import type { StatusController } from '../controllers/status.controller.js';

const echoBodySchema = z.object({
  message: z.string().min(1).max(500)
});

export function createServiceRouter(statusController: StatusController): Router {
  const router = Router();

  router.get('/info', statusController.getInfo);

  // Example validated endpoint illustrating Zod request validation middleware
  router.post('/echo', validateRequest({ body: echoBodySchema }), (req, res) => {
    res.status(200).json({
      success: true,
      data: req.body,
      correlationId: req.correlationId,
      timestamp: new Date().toISOString()
    });
  });

  return router;
}
