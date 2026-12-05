const { test } = require("node:test");
const assert = require("node:assert/strict");
const { applyHeartbeatInterval } = require("../../server/heartbeat-interval");

test("updates all monitor intervals and restarts only effectively active monitors", async () => {
    const monitors = [{ id: 1, active: 1 }, { id: 2, active: 0 }, { id: 3, active: 1 }];
    const restarted = [];
    let stored;
    await applyHeartbeatInterval(10, {
        update: async (interval) => { stored = interval; },
        list: async () => monitors,
        isActive: async (monitor) => monitor.id === 1,
        restart: async (monitor) => { restarted.push(monitor.id); },
    });
    assert.equal(stored, 10);
    assert.deepEqual(restarted, [1]);
});

test("rejects invalid heartbeat intervals before changing monitors", async () => {
    for (const value of [0, -1, 1.5, "10", NaN]) {
        await assert.rejects(applyHeartbeatInterval(value, {}), /interval/i);
    }
});
