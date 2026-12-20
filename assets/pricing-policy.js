/* Generated from pricing-policy.json by backend/pricing_policy.py. No network calls. */
(function (root) {
  'use strict';
  const POLICY = {"schema_version":4,"id":"launch-dec2026-rounded-v1","currency":"KZT","default_storefront":"pro","timezone":"Asia/Almaty","rounding":"whole_kzt_commercial","tiers":{"start":{"launch_price":9900},"pro":{"launch_price":11900},"max":{"launch_price":14900}},"storefronts":{"start":{"discount_percent":50,"ends_at":"2026-12-21T00:00:00+05:00","launch_prices":{"start":9900,"pro":11900,"max":14900},"regular_prices":{"start":19800,"pro":23800,"max":29800}},"pro":{"discount_percent":50,"ends_at":"2026-12-21T00:00:00+05:00","launch_prices":{"start":11900,"pro":14900,"max":17900},"regular_prices":{"start":23800,"pro":29800,"max":35800}},"max":{"discount_percent":50,"ends_at":"2027-01-01T00:00:00+05:00","launch_prices":{"start":14900,"pro":17900,"max":20900},"regular_prices":{"start":29800,"pro":35800,"max":41800}}}};
  function instant(value) {
    if (value === undefined) return Date.now();
    if (value instanceof Date) return value.getTime();
    if (typeof value === 'number' && Number.isFinite(value)) return new Date(value).getTime();
    if (typeof value === 'string' && /(?:Z|[+-]\d{2}:\d{2})$/i.test(value)) return Date.parse(value);
    return NaN;
  }
  function knownStorefront(key) {
    return typeof key === 'string' && Object.prototype.hasOwnProperty.call(POLICY.storefronts, key);
  }
  function context(explicit) {
    if (explicit !== undefined) return knownStorefront(explicit) ? explicit : null;
    const helper = root.AcademyStorefront;
    if (helper && helper.key !== undefined) return knownStorefront(helper.key) ? helper.key : null;
    const path = root.location && root.location.pathname;
    const match = typeof path === 'string' && path.match(/(?:^|\/)(start|pro|max)(?:\/|$)/);
    if (match) return match[1];
    const doc = root.document;
    const declared = doc && ((doc.documentElement && doc.documentElement.dataset && doc.documentElement.dataset.storefront)
      || (doc.body && doc.body.dataset && doc.body.dataset.storefront));
    if (declared !== undefined && declared !== null && declared !== '') return knownStorefront(declared) ? declared : null;
    return POLICY.default_storefront;
  }
  function get(tier, value, storefront) {
    if (typeof tier !== 'string' || !Object.prototype.hasOwnProperty.call(POLICY.tiers, tier)) return null;
    const key = context(storefront);
    if (!key) return null;
    const now = instant(value);
    if (!Number.isFinite(now)) return null;
    const campaign = POLICY.storefronts[key];
    const launch = campaign.launch_prices[tier];
    const regular = campaign.regular_prices[tier];
    const active = now < Date.parse(campaign.ends_at);
    return Object.freeze({id: POLICY.id, storefront: key, tier: tier,
      amount: active ? launch : regular,
      regular_price: regular, launch_price: launch,
      discount_percent: active ? campaign.discount_percent : 0, active: active,
      ends_at: campaign.ends_at, timezone: POLICY.timezone});
  }
  const api = Object.freeze({get: get});
  root.AcademyPricing = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
