export const AUTO_GRAPH_INTERVAL_KEY = "uptime-kuma-auto-graph-interval";
export const MAX_AUTO_GRAPH_INTERVAL = 2147483;

/**
 * Read the graph wake interval saved in this browser. Zero disables Auto Graph.
 * @returns {number} Interval in seconds
 */
export function getAutoGraphInterval() {
    try {
        const interval = Number(localStorage.getItem(AUTO_GRAPH_INTERVAL_KEY));
        if (Number.isInteger(interval) && interval >= 0 && interval <= MAX_AUTO_GRAPH_INTERVAL) {
            return interval;
        }
    } catch {
        // The browser may block access to local storage.
    }
    return 0;
}
