export function buildOpenApiSpec(config) {
    return {
        openapi: '3.0.3',
        info: {
            title: 'Kokom API Gateway',
            version: config.version,
            description: 'Centralized REST entry point for Kokom group-first social microservices.'
        },
        servers: [
            {
                url: `http://localhost:${config.port}`,
                description: 'Local development gateway'
            }
        ],
        paths: {
            '/health': {
                get: {
                    summary: 'Liveness probe',
                    responses: {
                        '200': { description: 'Gateway process is alive' }
                    }
                }
            },
            '/ready': {
                get: {
                    summary: 'Readiness probe checking PostgreSQL, Redis, and RabbitMQ',
                    responses: {
                        '200': { description: 'All required dependencies are ready' },
                        '503': { description: 'One or more dependencies are unavailable' }
                    }
                }
            },
            '/metrics': {
                get: {
                    summary: 'Basic in-process HTTP and memory metrics',
                    responses: {
                        '200': { description: 'Current metrics snapshot' }
                    }
                }
            },
            '/api/v1': {
                get: {
                    summary: 'API v1 metadata and registered microservice routes',
                    responses: {
                        '200': { description: 'API Gateway metadata' }
                    }
                }
            }
        }
    };
}
//# sourceMappingURL=openapi.js.map