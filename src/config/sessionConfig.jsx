export const SESSION_CONFIG = {
  ADMIN_IDLE_TIMEOUT: 15 * 60 * 1000,
  CUSTOMER_IDLE_TIMEOUT: 30 * 60 * 1000,
  WARNING_DURATION: 60 * 1000,
  ACTIVITY_STORAGE_PREFIX: "shopnest:session-activity:",
  ACTIVITY_PERSIST_INTERVAL: 1000,
};

export function getSessionActivityStorageKey(uid) {
  return `${SESSION_CONFIG.ACTIVITY_STORAGE_PREFIX}${encodeURIComponent(uid)}`;
}
