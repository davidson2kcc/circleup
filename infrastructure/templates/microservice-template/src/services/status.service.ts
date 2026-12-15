import type { ServiceConfig } from '../config/env.js';

export class StatusService {
  constructor(private readonly config: ServiceConfig) {}

  getServiceInfo() {
    return {
      service: this.config.service,
      version: this.config.version,
      environment: this.config.nodeEnv,
      ownedSchema: this.config.dbSchema
    };
  }
}
