import type { User } from 'oidc-client-ts';

export const STAFF_ROLES = [
  'REVIEWER',
  'EDITOR',
  'ADMIN',
  'SUPER_ADMIN',
] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

const RANK: Record<StaffRole, number> = {
  REVIEWER: 1,
  EDITOR: 2,
  ADMIN: 3,
  SUPER_ADMIN: 4,
};

/** Extract Cognito groups from the access/ID token claims. */
export function groupsFromUser(user: User | null | undefined): StaffRole[] {
  if (!user) return [];
  const claims = user.profile as Record<string, unknown>;
  const raw = claims['cognito:groups'];
  const groups = Array.isArray(raw) ? raw : [];
  return groups.filter((g): g is StaffRole =>
    (STAFF_ROLES as readonly string[]).includes(g as string),
  );
}

/** Highest-ranked staff role the user holds, or null. */
export function highestRole(groups: StaffRole[]): StaffRole | null {
  return groups.reduce<StaffRole | null>(
    (best, g) => (best === null || RANK[g] > RANK[best] ? g : best),
    null,
  );
}

/** True when the user meets the minimum required staff role. */
export function hasMinimumRole(
  groups: StaffRole[],
  minimum: StaffRole,
): boolean {
  const top = highestRole(groups);
  return top !== null && RANK[top] >= RANK[minimum];
}
