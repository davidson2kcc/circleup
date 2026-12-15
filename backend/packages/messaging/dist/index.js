import { randomUUID } from 'node:crypto';
import amqp from 'amqplib';
/**
 * Managed RabbitMQ client supporting durable exchanges/queues, dead-letter queues,
 * header-based retry handling, event publishing/consuming, and graceful shutdown.
 */
export class RabbitMQClient {
    config;
    connection = null;
    channel = null;
    consumerTags = [];
    isClosing = false;
    constructor(config) {
        this.config = config;
    }
    async connect() {
        if (this.connection && this.channel)
            return;
        this.isClosing = false;
        const connection = await amqp.connect(this.config.url, { timeout: 5000 });
        connection.on('error', (err) => {
            if (!this.isClosing) {
                this.config.logger?.error({ err }, 'RabbitMQ connection error');
            }
        });
        connection.on('close', () => {
            this.connection = null;
            this.channel = null;
            if (!this.isClosing) {
                this.config.logger?.warn('RabbitMQ connection closed');
            }
        });
        const channel = await connection.createChannel();
        await channel.prefetch(this.config.prefetch ?? 10);
        this.connection = connection;
        this.channel = channel;
        this.config.logger?.info('RabbitMQ connection and channel established');
    }
    isConnected() {
        return this.connection !== null && this.channel !== null;
    }
    async ping() {
        if (!this.isConnected()) {
            await this.connect();
        }
        if (!this.channel) {
            throw new Error('RabbitMQ channel is not available');
        }
    }
    requireChannel() {
        if (!this.channel) {
            throw new Error('RabbitMQ client is not connected. Call connect() first.');
        }
        return this.channel;
    }
    /**
     * Asserts a durable exchange, durable main queue, and durable dead-letter exchange + queue.
     */
    async assertTopology(options) {
        const channel = this.requireChannel();
        const exchangeType = options.exchangeType ?? 'topic';
        const dlxExchange = options.dlxExchange ?? `${options.exchange}.dlx`;
        const dlqQueue = options.dlqQueue ?? `${options.queue}.dlq`;
        const dlqRoutingKey = `${options.queue}.dead`;
        await channel.assertExchange(options.exchange, exchangeType, { durable: true });
        await channel.assertExchange(dlxExchange, 'direct', { durable: true });
        await channel.assertQueue(dlqQueue, { durable: true });
        await channel.bindQueue(dlqQueue, dlxExchange, dlqRoutingKey);
        await channel.assertQueue(options.queue, {
            durable: true,
            arguments: {
                'x-dead-letter-exchange': dlxExchange,
                'x-dead-letter-routing-key': dlqRoutingKey
            }
        });
        for (const key of options.routingKeys) {
            await channel.bindQueue(options.queue, options.exchange, key);
        }
    }
    /**
     * Publishes a persistent domain event to the specified exchange and routing key.
     */
    async publish(exchange, routingKey, event) {
        const channel = this.requireChannel();
        await channel.assertExchange(exchange, 'topic', { durable: true });
        const fullEvent = {
            eventId: event.eventId ?? randomUUID(),
            eventType: event.eventType,
            eventVersion: event.eventVersion,
            source: event.source ?? this.config.service,
            occurredAt: event.occurredAt ?? new Date().toISOString(),
            correlationId: event.correlationId,
            payload: event.payload
        };
        const body = Buffer.from(JSON.stringify(fullEvent));
        return channel.publish(exchange, routingKey, body, {
            persistent: true,
            contentType: 'application/json',
            messageId: fullEvent.eventId,
            correlationId: fullEvent.correlationId,
            timestamp: Date.now()
        });
    }
    /**
     * Consumes events from a durable queue with automatic retry and DLQ routing on exhaustion.
     */
    async consume(queue, handler, options = {}) {
        const channel = this.requireChannel();
        if (options.prefetch) {
            await channel.prefetch(options.prefetch);
        }
        const maxRetries = options.maxRetries ?? 3;
        const retryDelayMs = options.retryDelayMs ?? 1000;
        const { consumerTag } = await channel.consume(queue, async (msg) => {
            if (!msg)
                return;
            const retryCount = Number(msg.properties.headers?.['x-retry-count'] ?? 0);
            try {
                const event = JSON.parse(msg.content.toString('utf-8'));
                await handler(event, msg);
                channel.ack(msg);
            }
            catch (err) {
                this.config.logger?.error({ err, queue, retryCount, messageId: msg.properties.messageId }, 'Failed to process RabbitMQ message');
                if (retryCount < maxRetries) {
                    setTimeout(() => {
                        try {
                            if (!this.channel || this.isClosing)
                                return;
                            this.channel.sendToQueue(queue, msg.content, {
                                ...msg.properties,
                                persistent: true,
                                headers: {
                                    ...(msg.properties.headers ?? {}),
                                    'x-retry-count': retryCount + 1
                                }
                            });
                            this.channel.ack(msg);
                        }
                        catch (requeueErr) {
                            this.config.logger?.error({ err: requeueErr }, 'Failed to requeue message; routing to DLQ');
                            channel.nack(msg, false, false);
                        }
                    }, retryDelayMs);
                }
                else {
                    // Exceeded retries: reject without requeue so RabbitMQ routes to DLX/DLQ
                    channel.nack(msg, false, false);
                }
            }
        });
        this.consumerTags.push(consumerTag);
        return consumerTag;
    }
    async close() {
        this.isClosing = true;
        try {
            if (this.channel) {
                for (const tag of this.consumerTags) {
                    await this.channel.cancel(tag).catch(() => undefined);
                }
                this.consumerTags.length = 0;
                await this.channel.close().catch(() => undefined);
            }
            if (this.connection) {
                await this.connection.close().catch(() => undefined);
            }
        }
        finally {
            this.channel = null;
            this.connection = null;
        }
    }
}
//# sourceMappingURL=index.js.map