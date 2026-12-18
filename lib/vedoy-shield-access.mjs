// Legacy Studio repositories are single-tenant until migrated. Fail closed.
export const LEGACY_ORG="org_vedoy";
export function verifiedSubject(value){return typeof value==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);}
export function shieldOwner(session){return session?.organizationId===LEGACY_ORG&&session.role==="vedoy_owner"&&session.email?.trim().toLowerCase()==="leander@vedoy.store"&&verifiedSubject(session.userId);}
export function shieldLegacyRole(session,allowedEmails,membershipRole){
 if(!session||session.organizationId!==LEGACY_ORG||!verifiedSubject(session.userId)||typeof session.email!=="string")return null;
 if(shieldOwner(session))return "vedoy_owner";
 const email=session.email.trim().toLowerCase();
 if(!allowedEmails.includes(email))return null;
 if(!["admin","owner"].includes(session.role)||!["admin","owner"].includes(membershipRole))return null;
 return session.role==="owner"&&membershipRole==="owner"?"owner":"admin";
}
