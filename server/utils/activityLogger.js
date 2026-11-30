import ActivityLog from '../models/ActivityLog.js';

export async function logActivity({ actor = null, actorUsername = 'system', action, entityType, entityId = null, details = '' }) {
  try {
    await ActivityLog.create({
      actor: actor?._id || actor || null,
      actorUsername: actor?.username || actorUsername,
      action,
      entityType,
      entityId: entityId ? String(entityId) : null,
      details,
    });
  } catch {
    // Activity logging should never break primary business operations
  }
}
