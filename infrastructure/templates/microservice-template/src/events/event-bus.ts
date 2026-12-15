import type { Logger } from '@kokom/logger';
import { RabbitMQClient } from '@kokom/messaging';

export const KOKOM_EVENTS_EXCHANGE = 'kokom.events';

/**
 * Coordinates RabbitMQ event publishing and consumption for the microservice.
 */
export class ServiceEventBus {
  constructor(
    private readonly client: RabbitMQClient,
    private readonly service: string,
    private readonly logger?: Logger
  ) {}

  async publishDomainEvent<TPayload extends Record<string, unknown>>(
    routingKey: string,
    eventType: string,
    payload: TPayload,
    correlationId?: string
  ): Promise<boolean> {
    return this.client.publish(KOKOM_EVENTS_EXCHANGE, routingKey, {
      eventType,
      eventVersion: '1.0',
      source: this.service,
      correlationId,
      payload
    });
  }

  async subscribe(
    queue: string,
    routingKeys: string[],
    handler: (payload: Record<string, unknown>) => Promise<void>
  ): Promise<void> {
    await this.client.assertTopology({
      exchange: KOKOM_EVENTS_EXCHANGE,
      exchangeType: 'topic',
      queue,
      routingKeys
    });

    await this.client.consume(queue, async (event) => {
      this.logger?.info({ eventType: event.eventType, eventId: event.eventId }, 'Consuming domain event');
      await handler(event.payload);
    });
  }
}
