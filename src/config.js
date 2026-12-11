/**
 * Build-time site config, baked in by vite.config.js via `define`
 * (DESIGN.md 7.8). `__SITE_CONFIG__` is injected at build time, so it
 * only exists as a literal in the compiled bundle, never fetched at
 * runtime.
 * @typedef {Object} SiteConfig
 * @property {string} eventName
 * @property {string} siteUrl
 * @property {string} salt
 * @property {number} variantCount
 * @property {number} sessionMinutes
 * @property {string} submitInstructions
 * @property {number[]} hintPenaltyPct
 * @property {number[]} rankThresholdsPct
 * @property {number} coreMaxPoints
 */

/* global __SITE_CONFIG__ */

/** @type {SiteConfig} */
export const siteConfig = __SITE_CONFIG__
