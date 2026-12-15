import { type ConsumeMessage } from 'amqplib';
import type { Logger } from '@kokom/logger';
import type { DomainEvent } from '@kokom/shared-types';
export interface RabbitMQClientConfig {
    url: string;
    service: string;
    logger?: Logger;
    prefetch?: number;
}
export interface QueueTopologyOptions {
    exchange: string;
    exchangeType?: 'topic' | 'direct' | 'fanout';
    queue: string;
    routingKeys: string[];
    dlxExchange?: string;
    dlqQueue?: string;
}
export interface ConsumeOptions {
    maxRetries?: number;
    retryDelayMs?: number;
    prefetch?: number;
}
export type EventHandler<TPayload = Record<string, unknown>> = (event: DomainEvent<TPayload>, raw: ConsumeMessage) => Promise<void>;
/**
 * Managed RabbitMQ client supporting durable exchanges/queues, dead-letter queues,
 * header-based retry handling, event publishing/consuming, and graceful shutdown.
 */
export declare class RabbitMQClient {
    private readonly config;
    private connection;
    private channel;
    private readonly consumerTags;
    private isClosing;
    constructor(config: RabbitMQClientConfig);
    connect(): Promise<void>;
    isConnected(): boolean;
    ping(): Promise<void>;
    private requireChannel;
    /**
     * Asserts a durable exchange, durable main queue, and durable dead-letter exchange + queue.
     */
    assertTopology(options: QueueTopologyOptions): Promise<void>;
    /**
     * Publishes a persistent domain event to the specified exchange and routing key.
     */
    publish<TPayload = Record<string, unknown>>(exchange: string, routingKey: string, event: Omit<DomainEvent<TPayload>, 'eventId' | 'occurredAt' | 'source'> & Partial<Pick<DomainEvent<TPayload>, 'eventId' | 'occurredAt' | 'source'>>): Promise<boolean>;
    /**
     * Consumes events from a durable queue with automatic retry and DLQ routing on exhaustion.
     */
    consume<TPayload = Record<string, unknown>>(queue: string, handler: EventHandler<TPayload>, options?: ConsumeOptions): Promise<string>;
    close(): Promise<void>;
}
//# sourceMappingURL=index.d.ts.map