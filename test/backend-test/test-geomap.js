import test from "node:test";
import assert from "node:assert/strict";
import { getGeoMapSearchWords, getMapThemeConfig, getStatusColor, searchGeoMapMonitors } from "../../src/util-geomap.js";

test("getMapThemeConfig returns correct configuration for cyberDark and standard", () => {
    const cyber = getMapThemeConfig("cyberDark");
    assert.equal(cyber.key, "cyberDark");
    assert.match(cyber.url, /openstreetmap\.org/);
    assert.equal(cyber.maxZoom, 19);

    const standard = getMapThemeConfig("standard");
    assert.equal(standard.key, "standard");
    assert.match(standard.url, /openstreetmap\.org/);

    const fallback = getMapThemeConfig("unknown-key");
    assert.equal(fallback.key, "standard");
});

test("getStatusColor returns high-contrast neon palette in cyber dark mode", () => {
    assert.equal(getStatusColor("UP", false), "#8cb82b");
    assert.equal(getStatusColor("UP", true), "#00ff88");

    assert.equal(getStatusColor("DOWN", false), "#dc2626");
    assert.equal(getStatusColor("DOWN", true), "#ff0055");

    assert.equal(getStatusColor("WARN", false), "#eab308");
    assert.equal(getStatusColor("WARN", true), "#ffb703");
});

const entries = [
    { monitor: 1, words: getGeoMapSearchWords("07BAS1 Kantor Bupati SIJUNJUNG") },
    { monitor: 2, words: getGeoMapSearchWords("Switch Sijunjung") },
    { monitor: 3, words: getGeoMapSearchWords("Syariah Bukittinggi") },
    { monitor: 4, words: getGeoMapSearchWords("Bukitinggi Barat") },
    { monitor: 5, words: getGeoMapSearchWords("Kantor Kas") },
];

test("Geo Map search matches every query word by prefix in any order", () => {
    const query = getGeoMapSearchWords("  SIJ bupati ");
    assert.deepEqual(searchGeoMapMonitors(entries, query), [1]);
});

test("Geo Map search allows one typo in a long word when there is no exact prefix result", () => {
    const missingLetter = getGeoMapSearchWords("syariah bukitinggi");
    const swappedLetters = getGeoMapSearchWords("syariah bukittigngi");
    assert.deepEqual(searchGeoMapMonitors(entries, missingLetter), [3]);
    assert.deepEqual(searchGeoMapMonitors(entries, swappedLetters), [3]);
});

test("Geo Map search prefers exact prefixes and keeps short words strict", () => {
    assert.deepEqual(searchGeoMapMonitors(entries, getGeoMapSearchWords("bukitinggi")), [4]);
    assert.deepEqual(searchGeoMapMonitors(entries, getGeoMapSearchWords("kantor kai")), []);
});
