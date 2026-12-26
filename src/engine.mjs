/**
 * SimInChina Deterministic Connectivity Engine
 * Synchronized read-only from SimInChina baseline commit 4a3796f (verified 2026-12-25).
 * Canonical reference: https://siminchina.com/ | https://siminchina.com/llms-full.txt
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../data');

function loadJson(filename) {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, filename), 'utf8').replace(/^\uFEFF/, ''));
}

export const PLANS = loadJson('plans.json');
export const CARRIERS = loadJson('roaming-carriers.json');
export const CHINA_APPS = loadJson('china-apps.json');
export const DEVICES = loadJson('devices.json');

export const FX_USD_PER_UNIT = {
  US: 1,
  UK: 1.31,
  AU: 0.65,
  SG: 0.775,
  MY: 0.242,
};

export const MIN_SAVINGS_DISPLAY_USD = 5;

export const AIRPORT_DESKS = [
  {
    code: 'PVG',
    city: 'Shanghai',
    airport: 'Shanghai Pudong International Airport',
    full24hSimIssue: true,
    serviceCenter24h:
      'T1 (opposite International Arrival Gate 9) and T2 (opposite Exit 2A) Foreign Visitor One-Stop Service Centers operate 24/7 and issue tourist physical SIMs on-site.',
    carrierBoothHours: 'Standalone carrier booths ~09:00-21:30; One-Stop Service Centers 24/7',
    typicalQueueMinutes: '15-25 min (faster overnight; busier 15:00-19:00)',
    overnightAdvice: 'Strongest 24/7 arrival fallback: both T1 and T2 One-Stop Centers process passport and live facial KYC overnight.',
    prepaidTiersRmb: ['7d/15GB ¥85 (~$12.80)', '15d/30GB ¥135 (~$20.30)', '30d/60GB ¥195 (~$29.30)'],
    verifiedAt: '2026-12-25',
    sourceUrl: 'https://siminchina.com/sim-card',
  },
  {
    code: 'PEK',
    city: 'Beijing',
    airport: 'Beijing Capital International Airport',
    full24hSimIssue: false,
    serviceCenter24h:
      'T2 and T3 international arrival halls house China Unicom and China Mobile booths; the T3 Exit B Beijing Service desk assists 24h for visitor guidance and pre-booked pickup, not guaranteed overnight walk-up SIM activation.',
    carrierBoothHours: 'T3 Unicom ~07:00-21:00; T3 Mobile ~09:00-20:00; T2 Mobile ~09:00-18:00',
    typicalQueueMinutes: '20-35 min (peaks midday and pre-closing)',
    overnightAdvice: 'Carrier SIM desks close 18:00-21:00; pre-install an overseas travel eSIM before flying if landing on a red-eye flight.',
    prepaidTiersRmb: ['7d/15GB ¥85 (~$12.80)', '15d/30GB ¥135 (~$20.30)', '30d/60GB ¥195 (~$29.30)'],
    verifiedAt: '2026-12-25',
    sourceUrl: 'https://siminchina.com/sim-card',
  },
  {
    code: 'PKX',
    city: 'Beijing',
    airport: 'Beijing Daxing International Airport',
    full24hSimIssue: false,
    serviceCenter24h:
      'Standalone carrier counters sit on 1F (China Unicom) and 3F (China Mobile) past customs; the 1F Beijing Service desk assists 24h, while walk-up SIM activation pauses after carrier booths close.',
    carrierBoothHours: '1F Unicom ~07:00-19:00; 3F Mobile ~09:00-19:00',
    typicalQueueMinutes: '10-20 min (shorter lines, earliest ~19:00 closing)',
    overnightAdvice: 'Earliest carrier counter closings (~19:00); red-eye arrivals must not rely on walk-up SIM issuance.',
    prepaidTiersRmb: ['7d/15GB ¥85 (~$12.80)', '15d/30GB ¥135 (~$20.30)', '30d/60GB ¥195 (~$29.30)'],
    verifiedAt: '2026-12-25',
    sourceUrl: 'https://siminchina.com/sim-card',
  },
  {
    code: 'CAN',
    city: 'Guangzhou',
    airport: 'Guangzhou Baiyun International Airport',
    full24hSimIssue: true,
    serviceCenter24h:
      'All domestic and international flights operate from T2 and T3 only: former T1 international/regional flights relocated to T3 on 2026-01-22, and T1 closed completely for renovation on 2026-05-07 (Metro Line 3 Airport South station suspended; transfer via Gaozeng Exit B to T3 shuttle bus). Both T2 and T3 run 24/7 Foreign Visitor Service Centers.',
    carrierBoothHours: 'T2 & T3 Foreign Visitor Service Centers 24/7; standalone carrier booths ~08:00-22:00',
    typicalQueueMinutes: '15-30 min (T2/T3 consolidate former T1 volume)',
    overnightAdvice: 'Both T2 and T3 24/7 visitor centers handle overnight arrivals; note T1 closure (2026-05-07) and T3 shuttle access via Gaozeng Exit B.',
    prepaidTiersRmb: ['7d/15GB ¥85 (~$12.80)', '15d/30GB ¥135 (~$20.30)', '30d/60GB ¥195 (~$29.30)'],
    verifiedAt: '2026-12-25',
    sourceUrl: 'https://siminchina.com/sim-card',
  },
];

export const MAINLAND_CARRIERS_SUMMARY = [
  {
    carrier: 'China Unicom',
    bestFor: 'Broadest 4G/5G band fit (B1/B3/n78) for US/EU/AU phones and Tier-1/2 city coverage',
    balanceSmsCode: 'Send CXLL to 10010 (Chinese reply; translate via Alipay screenshot)',
    touristPackRange: '¥85 / ¥135 / ¥195 (auto-expire, no store visit needed to cancel)',
  },
  {
    carrier: 'China Mobile',
    bestFor: 'Strongest rural coverage (Xinjiang, Tibet, Western Sichuan, high-speed rail corridors) on n41/n79',
    balanceSmsCode: 'Send CXYL to 10086 (Chinese reply; translate via Alipay screenshot)',
    touristPackRange: '¥85 / ¥135 / ¥195 (auto-expire, no store visit needed to cancel)',
  },
  {
    carrier: 'China Telecom',
    bestFor: 'Dense urban 5G and indoor city reception (requires native VoLTE; Pixel 6-10 lose voice/SMS, Pixel 11 adds native VoLTE)',
    balanceSmsCode: 'Send 108 to 10001 (Chinese reply; translate via Alipay screenshot)',
    touristPackRange: '¥85 / ¥135 / ¥195 (auto-expire, no store visit needed to cancel)',
  },
];

function normalizeKey(value) {
  return String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function estimateApproxEsimCostUsd(days, needTikTokAi = true) {
  const safeDays = Math.max(1, Math.min(365, Math.round(Number(days) || 10)));
  const monthlyCycles = Math.max(1, Math.ceil(safeDays / 30));
  if (needTikTokAi) {
    if (safeDays <= 7) return 7.0;
    if (safeDays <= 15) return 17.0;
    return Math.round(28.0 * monthlyCycles * 100) / 100;
  }
  if (safeDays <= 7) return 8.9;
  if (safeDays <= 15) return 16.5;
  return Math.round(29.8 * monthlyCycles * 100) / 100;
}

export function estimateRoamingCostUsd(days, tier) {
  if (!tier || !tier.supportedInChina || tier.dailyRateUsd === null || tier.dailyRateUsd === undefined) {
    return null;
  }
  if (tier.breakEvenDaysVsEsim === 'free-within-cap' || tier.dailyRateUsd === 0) {
    return 0;
  }
  const safeDays = Math.max(1, Math.min(365, Math.round(Number(days) || 10)));
  const monthlyCycles = Math.max(1, Math.ceil(safeDays / 30));

  if (
    tier.dailyRateLocal &&
    (/\/ ?7d/i.test(tier.dailyRateLocal) || /\/ ?(3-7d|trip)/i.test(tier.dailyRateLocal))
  ) {
    const blocks = Math.max(1, Math.ceil(safeDays / 7));
    const raw = tier.dailyRateUsd * 7 * blocks;
    if (tier.cycleCapUsd !== null && tier.cycleCapUsd !== undefined) {
      const cap = tier.cycleCapUsd * monthlyCycles;
      if (raw > cap) return Math.round(cap * 100) / 100;
    }
    return Math.round(raw * 100) / 100;
  }

  if (tier.dailyRateLocal && /\/ ?30d/i.test(tier.dailyRateLocal)) {
    return Math.round(tier.dailyRateUsd * monthlyCycles * 100) / 100;
  }

  const raw = tier.dailyRateUsd * safeDays;
  if (tier.cycleCapUsd !== null && tier.cycleCapUsd !== undefined) {
    const cap = tier.cycleCapUsd * monthlyCycles;
    if (raw > cap) return Math.round(cap * 100) / 100;
  }
  return Math.round(raw * 100) / 100;
}

function isLowCapFreeTierOverDays(days, tier) {
  if (tier.breakEvenDaysVsEsim !== 'free-within-cap') return false;
  if (tier.includedHighSpeedGb >= 15) return days > 49;
  if (tier.includedHighSpeedGb >= 5) return days > 10;
  return days > 7;
}

export function isHomeCarrierBetterForTrip(days, carrier, tier, approxEsimUsd) {
  if (!tier || !tier.supportedInChina) return false;
  if (tier.breakEvenDaysVsEsim === 'never-use-roaming') return false;
  if (carrier.roamingSuspensionWarningDays !== null && days >= carrier.roamingSuspensionWarningDays) {
    return false;
  }
  const roamingUsd = estimateRoamingCostUsd(days, tier);
  if (roamingUsd === null) return false;
  if (tier.breakEvenDaysVsEsim === 'free-within-cap') {
    return !isLowCapFreeTierOverDays(days, tier);
  }
  return roamingUsd <= approxEsimUsd;
}

export function computeNetSavingsUsd(roamingUsd, esimUsd, skipEsim) {
  if (skipEsim || roamingUsd === null || roamingUsd === undefined || esimUsd === null || esimUsd === undefined) {
    return null;
  }
  const diff = Math.round(roamingUsd - esimUsd);
  return diff >= MIN_SAVINGS_DISPLAY_USD ? diff : null;
}

export function formatCarrierBreakEvenLabel(carrierId, tier) {
  const val = tier.breakEvenDaysVsEsim;
  if (val === 'free-within-cap') return 'Included ($0 within cap)';
  if (val === 'never-use-roaming') return 'Never use unbundled';
  const local = tier.dailyRateLocal || '';
  if (carrierId === 'sg-singtel' && /30d/i.test(local)) return '8-30d trips';
  if (carrierId === 'my-celcomdigi' && /7d/i.test(local) && tier.cycleCapUsd !== null) return '8-30d trips';
  if (carrierId === 'my-maxis' && /7d/i.test(local) && tier.cycleCapUsd !== null) return '16-30d (SG/AI)';
  return `Up to ${val}d`;
}

export function findCarrier(country, carrierQuery) {
  const qNorm = normalizeKey(carrierQuery);
  const cFilter = country && country !== 'ALL' && country !== 'OTHER' ? String(country).toUpperCase() : null;
  const pool = cFilter ? CARRIERS.filter((c) => c.country === cFilter) : CARRIERS;
  if (!qNorm || qNorm === 'none' || qNorm === 'all') return null;
  return (
    pool.find((c) => c.id === carrierQuery) ||
    pool.find((c) => normalizeKey(c.id) === qNorm) ||
    pool.find((c) => normalizeKey(c.carrierName) === qNorm) ||
    pool.find((c) => normalizeKey(c.carrierName).includes(qNorm) || normalizeKey(c.id).includes(qNorm)) ||
    null
  );
}

export function findCarrierTier(carrier, tierQuery) {
  if (!carrier || !carrier.planTiers.length) return null;
  const q = String(tierQuery || '').trim().toLowerCase();
  if (!q) return carrier.planTiers.find((t) => t.supportedInChina) || carrier.planTiers[0];
  return (
    carrier.planTiers.find((t) => t.tierName.toLowerCase() === q) ||
    carrier.planTiers.find((t) => t.tierName.toLowerCase().includes(q)) ||
    carrier.planTiers.find((t) => normalizeKey(t.tierName).includes(normalizeKey(q))) ||
    carrier.planTiers[0]
  );
}

export function getDeviceReport(deviceQuery) {
  if (!deviceQuery) return null;
  const raw = String(deviceQuery).trim();
  const lower = raw.toLowerCase();
  const norm = normalizeKey(raw);
  const device =
    DEVICES.find((d) => d.id.toLowerCase() === lower) ||
    DEVICES.find((d) => d.modelNumbers.some((m) => m.toLowerCase() === lower || normalizeKey(m) === norm)) ||
    DEVICES.find((d) => d.modelName.toLowerCase().includes(lower)) ||
    DEVICES.find((d) => normalizeKey(`${d.brand} ${d.modelName}`).includes(norm)) ||
    null;
  if (!device) return null;

  const usEsimOnly = !device.hasPhysicalSimSlot && device.supportsTravelEsim && !device.supportsMainlandCarrierEsim;
  let mainlandWhitelistNote = null;
  if (device.supportsMainlandCarrierEsim) {
    mainlandWhitelistNote =
      'Mainland carrier eSIM whitelist model (late-2026 5-model whitelist: iPhone Air A3518, iPhone 17e A3635, iPhone 18 Pro A3715, iPhone 18 Pro Max A3718, iPhone Duo A3721): eligible for in-store domestic carrier eSIM with passport/ID verification.';
  } else if (usEsimOnly) {
    mainlandWhitelistNote =
      'eSIM-only hardware with 0 physical SIM slots and excluded from China late-2026 5-model Mainland carrier eSIM whitelist (A3518, A3635, A3715, A3718, A3721). Cannot hold a native +86 Mainland SIM.';
  } else if (!device.supportsTravelEsim && device.brand === 'Apple') {
    mainlandWhitelistNote =
      'Dual physical-SIM Hong Kong/Macau iPhone 11-16 and non-whitelist Mainland CH/A iPhone 11-17 models omit travel eSIM hardware (HK iPhone 17 A3520 and 18 Pro A3714/A3717 added travel eSIM).';
  }

  let volteNote = null;
  if (device.brand === 'Google' && device.chinaVolteStatus === 'native') {
    volteNote =
      'Google Pixel 11 supports native China Mobile/Unicom/Telecom VoLTE via GSMA NSX (note: US slab Pixel 11/11 Pro/11 Pro XL are eSIM-only; US Pixel 11 Pro Fold and Global Pixel 11 retain 1 physical SIM tray).';
  } else if (device.chinaVolteStatus === 'limited-no-ims') {
    volteNote =
      'Google Pixel 6-10 lack native Mainland China IMS/VoLTE carrier profiles (fixed starting on Pixel 11 via GSMA NSX). Local +86 physical SIMs often drop voice calls and SMS after China 3G shutdown.';
  } else if (device.chinaVolteStatus === 'requires-config') {
    volteNote =
      'Non-China regional firmware may need VoLTE verification for a local Mainland +86 physical SIM; overseas data travel eSIMs operate normally.';
  }

  return {
    device,
    hasTravelEsim: device.supportsTravelEsim,
    physicalSimSlots: device.physicalSimSlots,
    usEsimOnly,
    mainlandWhitelistNote,
    volteNote,
  };
}

function selectCoveringTier(plan, days) {
  const safeDays = Math.max(1, Math.round(Number(days) || 10));
  const sorted = [...plan.tiers].sort((a, b) => a.days - b.days);
  const exact = sorted.find((t) => t.days >= safeDays);
  if (exact) {
    return {
      tier: exact,
      estimatedTotalUsd: exact.priceUsd,
      effectiveDailyUsd: Math.round((exact.priceUsd / safeDays) * 100) / 100,
    };
  }
  const longest = sorted[sorted.length - 1];
  const cycles = Math.max(1, Math.ceil(safeDays / longest.days));
  const total = Math.round(longest.priceUsd * cycles * 100) / 100;
  return {
    tier: longest,
    cyclesRequired: cycles,
    estimatedTotalUsd: total,
    effectiveDailyUsd: Math.round((total / safeDays) * 100) / 100,
  };
}

export function comparePlans({
  category = 'esim',
  tripDays = 10,
  needTikTokOrAi = false,
  needMainlandWifiActivation = false,
  directBenchmarkOnly = false,
} = {}) {
  const safeDays = Math.max(1, Math.min(365, Math.round(Number(tripDays) || 10)));
  let filtered = [...PLANS];

  if (category && category !== 'all') {
    filtered = filtered.filter((p) => p.category === category);
  }
  if (needTikTokOrAi) {
    filtered = filtered.filter(
      (p) => p.accessMatrix.chatgpt === true && (p.accessMatrix.tiktok === true || p.accessMatrix.tiktok === 'partial'),
    );
  }
  if (needMainlandWifiActivation) {
    filtered = filtered.filter((p) => p.canActivateOnMainlandWifi === 'yes' || p.canActivateOnMainlandWifi === 'partial');
  }
  if (directBenchmarkOnly) {
    filtered = filtered.filter((p) => p.isAffiliate === false);
  }

  const ranked = filtered
    .map((p) => {
      const estimate = selectCoveringTier(p, safeDays);
      return {
        id: p.id,
        brand: p.brand,
        planName: p.planName,
        category: p.category,
        isDirectBenchmark: !p.isAffiliate,
        evidenceTier: p.evidenceTier,
        exitIpCountry: p.exitIpCountry,
        simMccCode: p.simMccCode,
        accessMatrix: p.accessMatrix,
        phoneNumber: p.phoneNumber,
        hotspotPolicy: p.hotspotPolicy,
        requiresHkOfcaKyc: p.requiresHkOfcaKyc,
        requiresCnPassportInPerson: p.requiresCnPassportInPerson,
        canActivateOnMainlandWifi: p.canActivateOnMainlandWifi,
        tripEstimate: estimate,
        allTiers: p.tiers,
        pros: p.pros,
        cons: p.cons,
        verifiedAt: p.verifiedAt,
        sourceUrl: p.sourceUrl,
      };
    })
    .sort((a, b) => a.tripEstimate.estimatedTotalUsd - b.tripEstimate.estimatedTotalUsd);

  return {
    catalogSummary: {
      totalTrackedPlans: PLANS.length,
      travelEsims: PLANS.filter((p) => p.category === 'esim').length,
      physicalSims: PLANS.filter((p) => p.category === 'physical-sim').length,
      pocketWifi: PLANS.filter((p) => p.category === 'pocket-wifi').length,
      noneOf8TravelEsimsIncludePlus86: true,
    },
    filtersApplied: {
      category,
      tripDays: safeDays,
      needTikTokOrAi,
      needMainlandWifiActivation,
      directBenchmarkOnly,
    },
    matchedCount: ranked.length,
    evidenceBoundary:
      'Home SIM MCC identifies the issuing carrier, not an SLA-guaranteed public exit IP. Where evidenceTier is traveler-reports, app access reflects conditional community-reported behavior; 0 plans carry the Hands-On Tested badge as of 2026-12-25.',
    plans: ranked,
    referenceUrl: 'https://siminchina.com/esim',
  };
}

export function calculateRoamingBreakeven({
  country = 'ALL',
  carrier = '',
  tierName = '',
  tripDays = 10,
  needTikTokOrAi = true,
} = {}) {
  const safeDays = Math.max(1, Math.min(365, Math.round(Number(tripDays) || 10)));
  const approxEsimUsd = estimateApproxEsimCostUsd(safeDays, needTikTokOrAi);

  const selectedCarrier = carrier && carrier.toLowerCase() !== 'all' ? findCarrier(country, carrier) : null;
  const targets = selectedCarrier
    ? [selectedCarrier]
    : country && country.toUpperCase() !== 'ALL'
      ? CARRIERS.filter((c) => c.country === country.toUpperCase())
      : CARRIERS;

  const comparisons = targets.map((c) => {
    const tier = selectedCarrier && tierName ? findCarrierTier(c, tierName) : c.planTiers.find((t) => t.supportedInChina) || c.planTiers[0];
    const estimatedRoamingUsd = estimateRoamingCostUsd(safeDays, tier);
    const keepHome = isHomeCarrierBetterForTrip(safeDays, c, tier, approxEsimUsd);
    const overSuspensionCap = c.roamingSuspensionWarningDays !== null && safeDays >= c.roamingSuspensionWarningDays;
    const lowCapOver = isLowCapFreeTierOverDays(safeDays, tier);

    let verdict = 'switch-to-esim';
    let recommendation = `Buy a covering China travel eSIM (~$${approxEsimUsd.toFixed(2)} USD).`;
    if (overSuspensionCap) {
      verdict = 'warning-cap';
      recommendation = `Approaches/exceeds ~${c.roamingSuspensionWarningDays}-day overseas suspension warning; use a China travel eSIM.`;
    } else if (lowCapOver) {
      verdict = 'warning-cap';
      recommendation = `Included ${tier.includedHighSpeedGb}GB free bucket may exhaust over ${safeDays} days (throttles to ${tier.throttleSpeedKbps ?? 256}kbps); add a backup travel eSIM.`;
    } else if (keepHome) {
      verdict = 'keep-home-carrier';
      recommendation =
        estimatedRoamingUsd === 0
          ? `Keep ${c.carrierName} ($0 included within ${tier.includedHighSpeedGb}GB cap) and skip buying a travel eSIM.`
          : `Keep ${c.carrierName} pass (~$${estimatedRoamingUsd.toFixed(2)} USD) — equal to or cheaper than a covering travel eSIM (~$${approxEsimUsd.toFixed(2)} USD).`;
    }

    return {
      carrierId: c.id,
      country: c.country,
      carrierName: c.carrierName,
      evaluatedTier: tier.tierName,
      allTiers: c.planTiers.map((t) => ({
        tierName: t.tierName,
        supportedInChina: t.supportedInChina,
        includedHighSpeedGb: t.includedHighSpeedGb,
        dailyRateLocal: t.dailyRateLocal,
        dailyRateUsd: t.dailyRateUsd,
        cycleCapUsd: t.cycleCapUsd,
        throttleSpeedKbps: t.throttleSpeedKbps,
        breakevenLabel: formatCarrierBreakEvenLabel(c.id, t),
        estimatedCostUsd: estimateRoamingCostUsd(safeDays, t),
      })),
      exitIpCountry: c.exitIpCountry,
      tiktokChatgptWork: c.tiktokChatgptWork,
      estimatedRoamingUsd,
      approxCoveringEsimUsd: approxEsimUsd,
      netSavingsSwitchingToEsimUsd: computeNetSavingsUsd(estimatedRoamingUsd, approxEsimUsd, keepHome),
      verdict,
      recommendation,
      roamingSuspensionWarningDays: c.roamingSuspensionWarningDays,
      antiBillShockSettings: c.antiBillShockSettings,
      verifiedAt: c.verifiedAt,
      sourceUrl: c.sourceUrl,
    };
  });

  return {
    fxBaseline: { date: '2026-12', usdPerUnit: FX_USD_PER_UNIT },
    tripDays: safeDays,
    needTikTokOrAi,
    approxCoveringEsimUsd: approxEsimUsd,
    carriersEvaluated: comparisons.length,
    comparisons,
    interactiveCalculatorUrl: 'https://siminchina.com/tools/esim-vs-roaming',
  };
}

function pickPlansWithControl(preferredIds, fallbackControlId) {
  const byId = new Map(PLANS.map((p) => [p.id, p]));
  const picked = [];
  const used = new Set();
  for (const id of preferredIds) {
    const m = byId.get(id);
    if (m && !used.has(m.id) && picked.length < 3) {
      picked.push(m);
      used.add(m.id);
    }
  }
  if (!picked.some((p) => p.isAffiliate === false)) {
    const ctrl = byId.get(fallbackControlId) || PLANS.find((p) => p.isAffiliate === false);
    if (ctrl) {
      if (picked.length >= 3) picked[2] = ctrl;
      else picked.push(ctrl);
    }
  }
  return picked.map((p) => ({
    id: p.id,
    brand: p.brand,
    planName: p.planName,
    category: p.category,
    exitIpCountry: p.exitIpCountry,
    simMccCode: p.simMccCode,
    isDirectBenchmark: !p.isAffiliate,
    sourceUrl: p.sourceUrl,
  }));
}

export function evaluateConnectivityRoute({
  tripDays = 10,
  country = 'OTHER',
  carrier = '',
  tierName = '',
  hardware = 'unlocked',
  deviceQuery = '',
  needTikTokOrAi = true,
  needPlus86 = false,
} = {}) {
  const safeDays = Math.max(1, Math.min(365, Math.round(Number(tripDays) || 10)));
  const deviceReport = deviceQuery ? getDeviceReport(deviceQuery) : null;
  const effectiveHardware =
    hardware === 'carrier-locked'
      ? 'carrier-locked'
      : deviceReport && deviceReport.usEsimOnly
        ? 'us-esim-only'
        : hardware;

  const matchedCarrier = findCarrier(country, carrier);
  const matchedTier = matchedCarrier ? findCarrierTier(matchedCarrier, tierName) : null;
  const esimEstimateUsd = estimateApproxEsimCostUsd(safeDays, needTikTokOrAi);
  const roamingEstimateUsd = matchedTier ? estimateRoamingCostUsd(safeDays, matchedTier) : null;
  const homeBetter =
    matchedCarrier !== null &&
    matchedTier !== null &&
    isHomeCarrierBetterForTrip(safeDays, matchedCarrier, matchedTier, esimEstimateUsd);

  if (effectiveHardware === 'carrier-locked') {
    return {
      branch: 1,
      badge: 'Carrier-Locked Phone Alert',
      skipEsim: true,
      headline:
        homeBetter && matchedCarrier
          ? `Locked Phone: Use ${matchedCarrier.carrierName} Roaming or Overseas Pocket Wi-Fi`
          : 'Skip Travel eSIMs: Use Home Carrier Roaming or Overseas-Routed Pocket Wi-Fi',
      rationale:
        'A carrier-locked handset rejects both third-party travel eSIMs and Mainland airport physical SIMs. Remove the carrier lock before flying, or rely on home roaming / overseas-routed pocket Wi-Fi (GlocalMe or TravelWifi).',
      roamingEstimateUsd,
      esimEstimateUsd,
      recommendedPlans: pickPlansWithControl(
        ['glocalme-pocket-wifi', 'travelwifi-china', 'airport-unicom-telecom-mobile-control'],
        'airport-unicom-telecom-mobile-control',
      ),
      deviceReport,
      referenceUrl: 'https://siminchina.com/sim-card',
    };
  }

  if (homeBetter && matchedCarrier && matchedTier && !needPlus86) {
    return {
      branch: 2,
      badge: roamingEstimateUsd === 0 ? 'Included Home Roaming - Skip eSIM' : 'Lower-Cost Home Pass - Skip eSIM',
      skipEsim: true,
      headline:
        roamingEstimateUsd === 0
          ? `Stay on ${matchedCarrier.carrierName} ($0 Included) and Skip Buying an eSIM`
          : `Keep ${matchedCarrier.carrierName} Pass (~$${Math.round(roamingEstimateUsd ?? 0)} USD): Cheaper Than an eSIM`,
      rationale: `${matchedCarrier.carrierName} (${matchedTier.tierName}) routes cellular traffic back to ${matchedCarrier.exitIpCountry}, keeping WhatsApp, Google, TikTok, ChatGPT, and Claude accessible without buying an extra eSIM.`,
      roamingEstimateUsd,
      esimEstimateUsd,
      recommendedPlans: pickPlansWithControl(
        needTikTokOrAi ? ['jetpac-china', 'tripcom-sg-smart', '3hk-diy-control'] : ['tripcom-hk-exit', 'nomad-china', '3hk-diy-control'],
        '3hk-diy-control',
      ),
      deviceReport,
      referenceUrl: 'https://siminchina.com/guides/whatsapp-in-china',
    };
  }

  if (deviceReport && !deviceReport.hasTravelEsim) {
    return {
      branch: needPlus86 ? 3 : 5,
      badge: 'No eSIM Hardware Detected',
      skipEsim: true,
      headline: `${deviceReport.device.modelName} Omits Travel eSIM Hardware: Use Dual Physical SIMs or Pocket Wi-Fi`,
      rationale:
        'This regional phone model has no travel eSIM hardware. Pair a physical cross-border roaming SIM or overseas-routed pocket Wi-Fi with an optional walk-up ¥85-¥195 Mainland airport SIM.',
      roamingEstimateUsd,
      esimEstimateUsd,
      recommendedPlans: pickPlansWithControl(
        ['glocalme-pocket-wifi', 'travelwifi-china', 'airport-unicom-telecom-mobile-control'],
        'airport-unicom-telecom-mobile-control',
      ),
      deviceReport,
      referenceUrl: 'https://siminchina.com/sim-card',
    };
  }

  if (needPlus86 && effectiveHardware === 'unlocked') {
    return {
      branch: 3,
      badge: 'Dual-SIM Setup (Overseas eSIM + Airport +86 SIM)',
      skipEsim: false,
      headline: 'Pair an Overseas Data eSIM With a Prepaid Airport +86 Physical SIM',
      rationale:
        'None of the 8 tracked travel eSIMs includes a native Mainland +86 mobile number. Run an overseas travel eSIM for cellular data alongside a walk-up ¥85/¥135/¥195 prepaid airport tourist SIM (or Nihao Mobile) for +86 SMS and local voice.',
      roamingEstimateUsd,
      esimEstimateUsd,
      recommendedPlans: pickPlansWithControl(
        [needTikTokOrAi ? 'jetpac-china' : 'tripcom-hk-exit', 'airport-unicom-telecom-mobile-control', 'nihao-mobile'],
        'airport-unicom-telecom-mobile-control',
      ),
      deviceReport,
      referenceUrl: 'https://siminchina.com/esim/with-phone-number',
    };
  }

  if (needPlus86 && effectiveHardware === 'us-esim-only') {
    return {
      branch: 4,
      badge: 'eSIM-Only Hardware Limit',
      skipEsim: false,
      headline: 'eSIM-Only Phones Cannot Hold a +86 Mainland SIM: Use a Spare Physical-SIM Phone or Mini-Programs',
      rationale:
        'Overseas eSIM-only phones (US iPhone 14-16, 12-market iPhone 17/18 Pro, overseas iPhone Duo, non-A3518 iPhone Air, US slab Pixel 10/11) have 0 SIM trays and are excluded from China late-2026 5-model domestic carrier eSIM whitelist (A3518, A3635, A3715, A3718, A3721). Pair an overseas travel eSIM with Alipay/WeChat mini-programs, pre-verified eSender (HK$118/180d, SMS-only), or a spare physical-SIM phone.',
      roamingEstimateUsd,
      esimEstimateUsd,
      recommendedPlans: pickPlansWithControl(
        [needTikTokOrAi ? 'jetpac-china' : 'tripcom-hk-exit', 'tripcom-sg-smart', 'airport-unicom-telecom-mobile-control'],
        'airport-unicom-telecom-mobile-control',
      ),
      deviceReport,
      referenceUrl: 'https://siminchina.com/esim/with-phone-number',
    };
  }

  const netSavings = computeNetSavingsUsd(roamingEstimateUsd, esimEstimateUsd, false);
  if (needTikTokOrAi) {
    return {
      branch: 5,
      badge: 'Singapore or Smart-Routed China eSIM',
      skipEsim: false,
      headline: 'Pick a Singapore-Routed or Smart-Routed China eSIM (Avoid Pure Hong Kong Exits)',
      rationale:
        'Pure Hong Kong exit IPs (MCC 454) trigger region blocks on TikTok, ChatGPT, and Claude. Pre-install Jetpac (Singapore MCC 525) or Trip.com SG Smart (also activatable over Mainland hotel Wi-Fi); review 3HK DIY as a non-affiliate benchmark.',
      roamingEstimateUsd,
      esimEstimateUsd,
      netSavingsVsHomeRoamingUsd: netSavings,
      recommendedPlans: pickPlansWithControl(['jetpac-china', 'tripcom-sg-smart', '3hk-diy-control'], '3hk-diy-control'),
      deviceReport,
      referenceUrl: 'https://siminchina.com/esim',
    };
  }

  return {
    branch: 5,
    badge: 'Best-Value Overseas China eSIM',
    skipEsim: false,
    headline: 'Choose a Low-Latency Hong Kong-Peered China Travel eSIM',
    rationale:
      'Without TikTok, ChatGPT, Claude, or +86 requirements, Hong Kong-peered eSIMs (Trip.com HK Standard, Nomad Fixed, or the unaffiliated 3HK DIY 365-day benchmark) keep Alipay, WeChat, Amap, DiDi, and WhatsApp fast at lower per-GB cost.',
    roamingEstimateUsd,
    esimEstimateUsd,
    netSavingsVsHomeRoamingUsd: netSavings,
    recommendedPlans: pickPlansWithControl(['tripcom-hk-exit', 'nomad-china', '3hk-diy-control'], '3hk-diy-control'),
    deviceReport,
    referenceUrl: 'https://siminchina.com/esim',
  };
}
