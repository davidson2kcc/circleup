INSERT INTO platform_rules (scope_type, scope_id, rules)
VALUES (
  'global',
  'global',
  '{
    "minGroupSize": 2,
    "maxGroupSize": 50,
    "minRegistrationAge": 13,
    "maxRegistrationAge": 120,
    "minJoinAge": 13,
    "maxJoinAge": 120,
    "maxImageSizeMb": 10,
    "maxGroupStorageMb": 1024,
    "maxCallParticipants": 12,
    "maxCallDurationMinutes": 120,
    "locationEnabled": true,
    "callsEnabled": true,
    "expensesEnabled": true,
    "mediaEnabled": true,
    "eventsEnabled": true
  }'::jsonb
)
ON CONFLICT (scope_type, scope_id) DO NOTHING;

