# ADR 0003 · Data, realtime, media and calls

**Status** · Accepted.

- PostgreSQL 16 is the source of truth for identity, group membership, rules, and domain records. Use transactions for permissions that depend on mutable limits and for multi-row writes such as expense splits. Use PostGIS `geography(Point, 4326)` for location records. Store money in integer cents with an explicit currency and calculate balances within each currency.
- Redis backs rule caches, Socket.IO fan-out and BullMQ jobs. Keep authoritative policy and domain state in PostgreSQL. After a committed rule change, invalidate affected cache entries and publish an update. Realtime handlers must recheck access when membership or effective rules change.
- LiveKit carries group audio and video. PostgreSQL owns call state and the mapping from an application call to a LiveKit room. The API checks membership, effective rules and call state before it issues a short-lived room-scoped token. Provider webhooks must be verified and processed idempotently.
- Use private Amazon S3 buckets in deployed environments. Use SeaweedFS's S3 endpoint in local development because the existing MinIO image is unavailable from its public registries. The API authorizes short-lived upload and download grants. Keep incoming objects private until a worker confirms limits, validates and re-encodes the file, strips metadata and generates thumbnails. [SeaweedFS local S3 setup](https://github.com/seaweedfs/seaweedfs#quick-start)

Compose runs PostgreSQL/PostGIS, Redis, an S3 endpoint and LiveKit locally. Hosted storage credentials, LiveKit secrets, HTTPS/TURN, private networking and durable storage policies belong to deployment configuration.
