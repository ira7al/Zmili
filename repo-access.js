export function canAccessRepository(user, env, repository) {
  const ownerId = String(env?.GITHUB_REPO_OWNER_ID || "").trim();
  if (!/^\d{1,20}$/.test(ownerId)) return false;
  return user?.uid === `github:${ownerId}` && repository === "ira7al/Zmili";
}
