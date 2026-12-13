export function matchesPortal(segment: string) {
  const path = process.env.ADMIN_PORTAL_PATH;
  return !!path && /^\/[a-zA-Z0-9_-]{16,128}$/.test(path) && path === `/${segment}`;
}
