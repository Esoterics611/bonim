// Invite codes. The code goes in the link; only its hash is stored, so the database
// alone cannot be used to join.
import { createHash, randomBytes } from 'node:crypto';

export const CODE = /^[A-Za-z0-9_-]{32}$/;
export const newCode = () => randomBytes(24).toString('base64url');
export const hashOf = (code: string) => createHash('sha256').update(code).digest('hex');
export const inviteLink = (origin: string, code: string) => `${origin}/join/${code}`;
