export function newSession(userId: string) {
  const expiresAt = Date.now() + 3600000; // session expiry
  return { userId, expiresAt };
}
