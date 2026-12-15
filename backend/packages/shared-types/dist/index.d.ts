export type ServiceEnvironment = 'development' | 'test' | 'production';
export interface ApiErrorDetail {
    field?: string;
    message: string;
    code?: string;
}
export interface ApiErrorPayload {
    code: string;
    message: string;
    details?: ApiErrorDetail[];
}
export interface ApiResponse<T = unknown> {
    success: boolean;
    data?: T;
    error?: ApiErrorPayload;
    correlationId?: string;
    timestamp: string;
}
export type DependencyHealthState = 'up' | 'down' | 'disabled';
export interface DependencyCheckResult {
    status: DependencyHealthState;
    latencyMs?: number;
    message?: string;
}
export interface HealthResponse {
    status: 'ok';
    service: string;
    version: string;
    uptimeSeconds: number;
    timestamp: string;
}
export interface ReadinessResponse {
    status: 'ready' | 'degraded';
    service: string;
    version: string;
    timestamp: string;
    dependencies: Record<string, DependencyCheckResult>;
}
export interface DomainEvent<TPayload = Record<string, unknown>> {
    eventId: string;
    eventType: string;
    eventVersion: string;
    source: string;
    occurredAt: string;
    correlationId?: string;
    payload: TPayload;
}
export interface PaginationQuery {
    page: number;
    limit: number;
}
export interface ServiceRouteDefinition {
    prefix: string;
    service: string;
    targetEnvVar: string;
    description: string;
}
//# sourceMappingURL=index.d.ts.map