import type {SessionPayload} from "./types";
export const LEGACY_ORG:string;
export function verifiedSubject(value:unknown):value is string;
export function shieldOwner(session:SessionPayload|null):boolean;
export function shieldLegacyRole(session:SessionPayload|null,allowedEmails:string[],membershipRole:string|null):"vedoy_owner"|"owner"|"admin"|null;
