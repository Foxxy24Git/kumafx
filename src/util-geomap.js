export const MAP_THEMES = {
    standard: {
        key: "standard",
        url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
    },
    cyberDark: {
        key: "cyberDark",
        url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
    },
};

const STANDARD_COLORS = {
    UP: "#8cb82b",
    DOWN: "#dc2626",
    WARN: "#eab308",
    PAUSED: "#64748b",
    PENDING: "#3b82f6",
};

const CYBER_DARK_COLORS = {
    UP: "#00ff88",
    DOWN: "#ff0055",
    WARN: "#ffb703",
    PAUSED: "#64748b",
    PENDING: "#00b4ff",
};

/**
 * Get tile layer configuration for the given map theme
 * @param {string} theme Theme key ("standard" or "cyberDark")
 * @returns {object} Tile layer config { key, url, attribution, maxZoom }
 */
export function getMapThemeConfig(theme) {
    return MAP_THEMES[theme] || MAP_THEMES.standard;
}

/**
 * Get the marker color for a monitor status, adapted to the active theme
 * @param {string} status Monitor status (UP, DOWN, WARN, PAUSED, PENDING)
 * @param {boolean} cyberDark Whether Cyber Dark theme is active
 * @returns {string} Hex color code
 */
export function getStatusColor(status, cyberDark) {
    const palette = cyberDark ? CYBER_DARK_COLORS : STANDARD_COLORS;
    return palette[status] || palette.PENDING;
}

/**
 * Split monitor fields or a query into case-insensitive search words.
 * @param {string} text Text to split
 * @returns {string[]} Search words
 */
export function getGeoMapSearchWords(text) {
    return text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
}

/**
 * Check for one missing, extra, substituted or swapped character.
 * @param {string} searchWord Word entered by the user
 * @param {string} monitorWord Word from a monitor field
 * @returns {boolean} Whether the words differ by one edit
 */
function isOneEditAway(searchWord, monitorWord) {
    let shorter = searchWord;
    let longer = monitorWord;
    if (shorter.length > longer.length) {
        [shorter, longer] = [longer, shorter];
    }
    if (longer.length - shorter.length > 1) {
        return false;
    }

    let index = 0;
    while (index < shorter.length && shorter[index] === longer[index]) {
        index++;
    }

    if (shorter.length < longer.length) {
        return shorter.slice(index) === longer.slice(index + 1);
    }
    if (index === shorter.length) {
        return false;
    }

    return shorter.slice(index + 1) === longer.slice(index + 1) ||
        (shorter[index] === longer[index + 1] && shorter[index + 1] === longer[index] &&
            shorter.slice(index + 2) === longer.slice(index + 2));
}

/**
 * Match each query word by prefix, allowing one typo only if no prefixes produce a result.
 * @param {Array} entries Monitors and their indexed search words
 * @param {string[]} query Search words
 * @returns {Array} Matching monitors
 */
export function searchGeoMapMonitors(entries, query) {
    const exact = [];
    const typoCandidates = [];

    for (const { monitor, words } of entries) {
        const unmatched = query.filter((term) => !words.some((word) => word.startsWith(term)));
        if (unmatched.length === 0) {
            exact.push(monitor);
        } else if (unmatched.length === 1 && unmatched[0].length >= 5) {
            typoCandidates.push({ monitor, words, term: unmatched[0] });
        }
    }

    if (exact.length) {
        return exact;
    }
    return typoCandidates.filter(({ words, term }) => words.some((word) => isOneEditAway(term, word)))
        .map(({ monitor }) => monitor);
}
