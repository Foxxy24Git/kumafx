const { MIN_INTERVAL_SECOND } = require("../src/util");

/**
 * Apply an interval to all monitors and restart the active ones.
 * @param {number} interval Interval in seconds
 * @param {object} operations Database and scheduling operations
 * @returns {Promise<void>}
 */
async function applyHeartbeatInterval(interval, operations) {
    if (!Number.isSafeInteger(interval) || interval < MIN_INTERVAL_SECOND || interval > 2147483) {
        throw new Error("Invalid heartbeat interval");
    }
    await operations.update(interval);
    const monitors = await operations.list();
    for (const monitor of monitors) {
        if (await operations.isActive(monitor)) {
            await operations.restart(monitor);
        }
    }
}

module.exports = { applyHeartbeatInterval };
