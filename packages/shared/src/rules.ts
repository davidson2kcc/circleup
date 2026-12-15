export type RuleKey =
  | "locationEnabled"
  | "callsEnabled"
  | "expensesEnabled"
  | "mediaEnabled"
  | "eventsEnabled";

export interface PlatformRules {
  minGroupSize: number;
  maxGroupSize: number;
  minRegistrationAge: number;
  maxRegistrationAge: number;
  minJoinAge: number;
  maxJoinAge: number;
  maxImageSizeMb: number;
  maxGroupStorageMb: number;
  maxCallParticipants: number;
  maxCallDurationMinutes: number;
  locationEnabled: boolean;
  callsEnabled: boolean;
  expensesEnabled: boolean;
  mediaEnabled: boolean;
  eventsEnabled: boolean;
}

