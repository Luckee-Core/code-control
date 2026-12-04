/**
 * Where conventions are edited (code-control-express-server ADR 013). With
 * NEXT_PUBLIC_CONVENTIONS_SOURCE=conventions-manager this app is read-only for conventions and links
 * to Conventions Manager instead; `local` (default) keeps the editors, for rollback.
 */
export const isConventionsReadOnly = (): boolean =>
  process.env.NEXT_PUBLIC_CONVENTIONS_SOURCE?.trim() === 'conventions-manager';

/** Conventions Manager's Conventions list (its detail page is not addressable by URL). */
export const getConventionsManagerConventionsUrl = (): string => {
  const origin = (process.env.NEXT_PUBLIC_CONVENTIONS_MANAGER_WEB_URL?.trim() || 'http://127.0.0.1:3207').replace(/\/+$/, '');
  return `${origin}/conventions`;
};
