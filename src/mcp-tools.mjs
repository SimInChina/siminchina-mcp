/**
 * SimInChina Read-Only MCP Tool Definitions & Handlers (9 Deterministic Tools)
 * All responses are derived deterministically from bundled SimInChina JSON datasets.
 */

import {
  AIRPORT_DESKS,
  CARRIERS,
  CHINA_APPS,
  DEVICES,
  MAINLAND_CARRIERS_SUMMARY,
  PLANS,
  calculateRoamingBreakeven,
  comparePlans,
  evaluateConnectivityRoute,
  getDeviceReport,
} from './engine.mjs';

export const READ_ONLY_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
};

export const MCP_TOOLS = [
  {
    name: 'compare_china_esims',
    description:
      'Filter and compare 12 verified China connectivity plans (8 travel eSIMs, 2 mainland physical +86 SIM cards, and 2 overseas pocket Wi-Fi devices) by trip length, TikTok or AI exit-IP support, hotspot rules, and direct non-affiliate benchmarks.',
    inputSchema: {
      type: 'object',
      properties: {
        category: {
          type: 'string',
          enum: ['esim', 'physical-sim', 'pocket-wifi', 'all'],
          description: 'Plan category filter: travel esim (8 plans), physical-sim (2), pocket-wifi (2), or all (12).',
        },
        tripDays: {
          type: 'number',
          description: 'Trip duration in calendar days (1 to 365) used to estimate covering tier cost in USD.',
        },
        needTikTokOrAi: {
          type: 'boolean',
          description: 'Set true to require non-HK overseas routing where TikTok, ChatGPT, and Claude are reported accessible.',
        },
        needMainlandWifiActivation: {
          type: 'boolean',
          description: 'Set true to return only options activatable directly over Mainland China hotel Wi-Fi without a VPN.',
        },
        directBenchmarkOnly: {
          type: 'boolean',
          description: 'Set true to restrict results to unaffiliated direct carrier control benchmarks (3HK DIY, Airport SIM, Nihao Mobile).',
        },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: 'calculate_roaming_breakeven',
    description:
      'Calculate international roaming costs across 15 home carriers in the US, UK, Australia, Singapore, and Malaysia against China travel eSIM pricing, returning exact breakeven thresholds, billing-cycle caps, and anti-bill-shock toggles.',
    inputSchema: {
      type: 'object',
      properties: {
        country: {
          type: 'string',
          enum: ['US', 'UK', 'AU', 'SG', 'MY', 'ALL'],
          description: 'Home carrier country code (US, UK, AU, SG, MY) or ALL to inspect all 15 tracked carriers.',
        },
        carrier: {
          type: 'string',
          description: 'Optional carrier name or slug such as T-Mobile, Verizon, AT&T, Google Fi, Optus, Singtel, SIMBA, Maxis, or CelcomDigi.',
        },
        tierName: {
          type: 'string',
          description: 'Optional specific tariff tier substring (for example Unlimited Ultimate, TravelPass, Flexible, Choice Plus, or ReadyRoam).',
        },
        tripDays: {
          type: 'number',
          description: 'Length of stay in China in days (1 to 365) used to compute roaming totals and billing-cycle caps.',
        },
        needTikTokOrAi: {
          type: 'boolean',
          description: 'Whether to benchmark against Singapore-routed eSIM tiers (true) or Hong Kong standard value tiers (false).',
        },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: 'evaluate_china_connectivity_route',
    description:
      'Run the five-branch deterministic decision engine factoring carrier-lock status, smartphone eSIM tray hardware, home roaming allowance, +86 SMS needs, and AI or TikTok access to select the optimal setup.',
    inputSchema: {
      type: 'object',
      properties: {
        tripDays: {
          type: 'number',
          description: 'Total trip length in Mainland China in days (1 to 365).',
        },
        country: {
          type: 'string',
          enum: ['US', 'UK', 'AU', 'SG', 'MY', 'OTHER'],
          description: 'Traveler home country code for carrier roaming checks, or OTHER if unlisted.',
        },
        carrier: {
          type: 'string',
          description: 'Home mobile carrier name or ID (leave empty or use none if not roaming).',
        },
        tierName: {
          type: 'string',
          description: 'Optional home carrier plan tier name to evaluate included GB allowances or daily pass fees.',
        },
        hardware: {
          type: 'string',
          enum: ['unlocked', 'us-esim-only', 'carrier-locked'],
          description: 'Handset SIM constraint: carrier-free dual-mode (unlocked), zero physical tray (us-esim-only), or carrier-locked.',
        },
        deviceQuery: {
          type: 'string',
          description: 'Optional smartphone model or Apple/Samsung model number (such as A3518, iPhone 17 US, Pixel 10, or SM-S9380).',
        },
        needTikTokOrAi: {
          type: 'boolean',
          description: 'Whether uninterrupted cellular access to TikTok, ChatGPT, and Claude is required.',
        },
        needPlus86: {
          type: 'boolean',
          description: 'Whether a genuine Mainland +86 mobile number is required for local SMS or domestic courier voice calls.',
        },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: 'check_app_plus86_requirement',
    description:
      'Inspect 20 essential China travel apps (Alipay, WeChat, DiDi, Amap, Railway 12306, Meituan, Dianping, museums, and public Wi-Fi) for +86 phone number necessity, foreign-number reliability, and mini-program bypass steps.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Optional app name, English slug, or Chinese name substring (for example alipay, didi, 12306, meituan, dianping, or wifi).',
        },
        category: {
          type: 'string',
          enum: ['all', 'payments', 'maps-transit', 'tickets-travel', 'food-local', 'utilities', 'social-shopping'],
          description: 'Optional topical category filter across the 20-app matrix.',
        },
        plus86NeedLevel: {
          type: 'string',
          enum: ['all', 'not-needed', 'optional-workaround', 'strongly-recommended', 'hard-required'],
          description: 'Optional filter by +86 phone number requirement severity tier.',
        },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: 'check_phone_china_compatibility',
    description:
      'Audit 35 smartphone hardware models (Apple, Google Pixel, Samsung, Xiaomi, OnePlus, OPPO, Motorola, Huawei) for travel eSIM capability, SIM tray count, China 5-model domestic carrier eSIM whitelist, and Pixel VoLTE status.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Device model name, slug, or hardware code such as A3518, A3713, Pixel 11, Pixel 10, SM-F9710, CPH2771, or ZA/A.',
        },
        brand: {
          type: 'string',
          enum: ['all', 'Apple', 'Google', 'Samsung', 'Xiaomi', 'OnePlus', 'OPPO', 'Motorola', 'Huawei'],
          description: 'Optional smartphone manufacturer filter.',
        },
        region: {
          type: 'string',
          enum: ['all', 'US', 'Global', 'HK & Macau', 'Mainland China'],
          description: 'Optional purchase region filter to isolate eSIM-only or dual-physical-SIM variants.',
        },
        onlyTravelEsimSupported: {
          type: 'boolean',
          description: 'When true, returns only handset profiles that physically support international travel eSIM installation.',
        },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: 'get_airport_sim_counters',
    description:
      'Retrieve 2026 arrival-hall tourist SIM desk schedules, 24-hour visitor centers, passport KYC steps, and ¥85/¥135/¥195 prepaid packs at Shanghai Pudong (PVG), Beijing Capital (PEK), Beijing Daxing (PKX), and Guangzhou Baiyun (CAN).',
    inputSchema: {
      type: 'object',
      properties: {
        airportCode: {
          type: 'string',
          enum: ['PVG', 'PEK', 'PKX', 'CAN', 'ALL'],
          description: 'Three-letter IATA airport code (PVG, PEK, PKX, CAN) or ALL for every tracked Mainland arrival hub.',
        },
        overnightArrival: {
          type: 'boolean',
          description: 'Set true to highlight whether 24/7 walk-up SIM issuance is available for late-night arrivals (21:00-07:00).',
        },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: 'check_exit_ip_routing',
    description:
      'Explain how overseas roaming exit gateways (Singapore MCC 525, Hong Kong MCC 454, smart routing, and domestic MCC 460) affect WhatsApp, Google, TikTok, ChatGPT, Claude, Zoom, and Chinese payment app latency.',
    inputSchema: {
      type: 'object',
      properties: {
        service: {
          type: 'string',
          enum: ['all', 'whatsapp', 'google', 'instagram', 'tiktok', 'chatgpt', 'claude', 'zoom'],
          description: 'Target app or web service to evaluate across Singapore, Hong Kong, smart-routed, and Mainland domestic gateways.',
        },
        exitGateway: {
          type: 'string',
          enum: ['all', 'SG', 'HK', 'SG+HK-Smart', 'CN', 'home_roaming'],
          description: 'Optional gateway profile filter to inspect routing behavior and matching plans.',
        },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: 'get_whatsapp_china_troubleshooting',
    description:
      'Provide step-by-step fixes for WhatsApp disconnects in Mainland China, covering iOS 05:00 hotel Wi-Fi Auto-Join drops, touchdown dual-SIM recovery, phone-number retention, laptop hotspot tethering, and call data budgets.',
    inputSchema: {
      type: 'object',
      properties: {
        topic: {
          type: 'string',
          enum: ['all', 'hotel_wifi_drop', 'connecting_on_arrival', 'account_number_safety', 'laptop_whatsapp_web', 'call_data_budget', 'app_comparison'],
          description: 'Specific WhatsApp troubleshooting scenario or all to receive the complete verified playbook.',
        },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: 'get_methodology_and_sources',
    description:
      'Return editorial two-track verification dates, three-tier evidence taxonomy, zero-screenshot hands-on gate status, non-affiliate benchmark policy, primary reference URLs, and CC BY 4.0 dataset metadata.',
    inputSchema: {
      type: 'object',
      properties: {
        section: {
          type: 'string',
          enum: ['all', 'verification_status', 'evidence_tiers', 'benchmarks', 'sources', 'dataset_counts'],
          description: 'Methodology slice to return (default all).',
        },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
];

function handleCheckAppPlus86(args = {}) {
  const q = String(args.query || '').trim().toLowerCase();
  const cat = args.category && args.category !== 'all' ? args.category : null;
  const level = args.plus86NeedLevel && args.plus86NeedLevel !== 'all' ? args.plus86NeedLevel : null;

  const matched = CHINA_APPS.filter((a) => {
    if (cat && a.category !== cat) return false;
    if (level && a.plus86NeedLevel !== level) return false;
    if (q) {
      const hay = `${a.id} ${a.name} ${a.chineseName} ${a.category} ${a.miniProgramBypass.summary}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const levelCounts = {
    'not-needed': CHINA_APPS.filter((a) => a.plus86NeedLevel === 'not-needed').length,
    'optional-workaround': CHINA_APPS.filter((a) => a.plus86NeedLevel === 'optional-workaround').length,
    'strongly-recommended': CHINA_APPS.filter((a) => a.plus86NeedLevel === 'strongly-recommended').length,
    'hard-required': CHINA_APPS.filter((a) => a.plus86NeedLevel === 'hard-required').length,
  };

  return {
    matrixSummary: {
      totalAppsTracked: CHINA_APPS.length,
      travelEsimsWithNativePlus86: '0 of 8 tracked travel eSIMs',
      requirementDistribution: levelCounts,
      virtualSms2026Update:
        '3HK/SoSIM closed new Mainland +86 sub-numbers; compliant remote passport-verified eSender SMS reception resumed in 2026 (HK$118/180d, SMS-only, no domestic voice or bank opening), whereas SMS-Activate shut down permanently in Dec 2025.',
    },
    matchedCount: matched.length,
    apps: matched,
    referenceUrl: 'https://siminchina.com/esim/with-phone-number',
  };
}

function handleCheckPhoneCompatibility(args = {}) {
  const q = String(args.query || '').trim();
  const brand = args.brand && args.brand !== 'all' ? args.brand : null;
  const region = args.region && args.region !== 'all' ? args.region : null;
  const onlyEsim = Boolean(args.onlyTravelEsimSupported);

  let matched = [...DEVICES];
  if (brand) matched = matched.filter((d) => d.brand.toLowerCase() === brand.toLowerCase());
  if (region) matched = matched.filter((d) => d.region.toLowerCase() === region.toLowerCase());
  if (onlyEsim) matched = matched.filter((d) => d.supportsTravelEsim === true);
  if (q) {
    const ql = q.toLowerCase();
    matched = matched.filter((d) => {
      const hay = `${d.id} ${d.brand} ${d.modelName} ${d.modelNumbers.join(' ')} ${d.region}`.toLowerCase();
      return hay.includes(ql);
    });
  }

  const exactReport = q && matched.length === 1 ? getDeviceReport(matched[0].id) : q ? getDeviceReport(q) : null;

  return {
    databaseSummary: {
      totalDevicesTracked: DEVICES.length,
      mainlandCarrierEsimWhitelistLate2026: [
        'iPhone Air (A3518)',
        'iPhone 17e (A3635)',
        'iPhone 18 Pro (A3715)',
        'iPhone 18 Pro Max (A3718)',
        'iPhone Duo (A3721)',
      ],
      pixelChinaVolteBoundary:
        'Pixel 6-10 lack native Mainland China IMS/VoLTE carrier profiles; Pixel 11 is the first Pixel series with native China Mobile/Unicom/Telecom VoLTE via GSMA NSX.',
    },
    matchedCount: matched.length,
    exactDiagnostic: exactReport
      ? {
          usEsimOnly: exactReport.usEsimOnly,
          mainlandWhitelistNote: exactReport.mainlandWhitelistNote,
          volteNote: exactReport.volteNote,
        }
      : null,
    devices: matched,
    referenceUrl: 'https://siminchina.com/sim-card',
  };
}

function handleAirportSimCounters(args = {}) {
  const code = String(args.airportCode || 'ALL').toUpperCase();
  const overnight = Boolean(args.overnightArrival);
  const desks = code === 'ALL' ? AIRPORT_DESKS : AIRPORT_DESKS.filter((a) => a.code === code);

  return {
    queriedAirport: code,
    overnightArrivalMode: overnight,
    kycRequirement:
      'Original physical passport with entry stamp and live counter facial verification required under MIIT Order No. 25 and 2019 real-name rules. Tourist 7/15/30-day prepaid packs (¥85 / ¥135 / ¥195) auto-expire without in-person cancellation.',
    desks: desks.map((d) => ({
      ...d,
      overnightRecommendation: overnight
        ? d.full24hSimIssue
          ? `YES - ${d.code} operates 24/7 Foreign Visitor Service Center issuance overnight.`
          : `CAUTION - ${d.code} carrier SIM booths close 18:00-21:00; pre-install an overseas travel eSIM before flying.`
        : d.overnightAdvice,
    })),
    mainlandCarriers: MAINLAND_CARRIERS_SUMMARY,
    cityBackupNote:
      'If airport booths are closed, visit a carrier self-operated flagship branch (中国联通自营营业厅 or 中国移动营业厅) downtown with your original passport.',
    referenceUrl: 'https://siminchina.com/sim-card',
  };
}

function handleExitIpRouting(args = {}) {
  const service = String(args.service || 'all').toLowerCase();
  const gateway = args.exitGateway && args.exitGateway !== 'all' ? args.exitGateway : null;

  const gatewayProfiles = [
    {
      gateway: 'SG',
      typicalSimMcc: 'MCC 525',
      whatsapp: 'Reported Yes',
      google: 'Reported Yes',
      instagram: 'Reported Yes',
      tiktok: 'Reported Yes (Android standalone TikTok app may still require mobile web browser on some profiles)',
      chatgpt: 'Reported Yes',
      claude: 'Reported Yes',
      zoom: 'Reported Yes',
      cnAppLatency: 'Medium (longer return path than Hong Kong peering)',
      matchingPlans: PLANS.filter((p) => p.exitIpCountry === 'SG').map((p) => ({ id: p.id, brand: p.brand, planName: p.planName })),
    },
    {
      gateway: 'SG+HK-Smart',
      typicalSimMcc: 'MCC 525/454 or Virtual Location',
      whatsapp: 'Reported Yes',
      google: 'Reported Yes',
      instagram: 'Reported Yes',
      tiktok: 'Reported Yes on Trip.com SG Smart (iOS); Partial on Airalo/Saily/Pocket Wi-Fi depending on wholesale batch',
      chatgpt: 'Reported Yes (Saily requires enabling in-app Virtual Location outside Hong Kong)',
      claude: 'Reported Yes (Saily requires enabling in-app Virtual Location outside Hong Kong)',
      zoom: 'Reported Yes',
      cnAppLatency: 'Low to Medium (Airalo Chinacom has traveler-reported higher latency on DiDi/Alipay/Amap)',
      matchingPlans: PLANS.filter((p) => p.exitIpCountry === 'SG+HK-Smart').map((p) => ({ id: p.id, brand: p.brand, planName: p.planName })),
    },
    {
      gateway: 'HK',
      typicalSimMcc: 'MCC 454',
      whatsapp: 'Reported Yes',
      google: 'Reported Yes',
      instagram: 'Reported Yes',
      tiktok: 'Reported No (region-blocked on pure Hong Kong exit IP)',
      chatgpt: 'Reported No (OpenAI region-blocked on Hong Kong IP)',
      claude: 'Reported No (Anthropic region-blocked on Hong Kong IP)',
      zoom: 'Reported Yes',
      cnAppLatency: 'Low (fastest regional peering for Alipay, WeChat, Amap, and DiDi)',
      matchingPlans: PLANS.filter((p) => p.exitIpCountry === 'HK').map((p) => ({ id: p.id, brand: p.brand, planName: p.planName })),
    },
    {
      gateway: 'CN',
      typicalSimMcc: 'MCC 460',
      whatsapp: 'Blocked',
      google: 'Blocked',
      instagram: 'Blocked',
      tiktok: 'Blocked (Mainland Douyin is separate)',
      chatgpt: 'Blocked',
      claude: 'Blocked',
      zoom: 'Restricted / Blocked on standard international endpoints',
      cnAppLatency: 'Lowest (native Mainland carrier network)',
      matchingPlans: PLANS.filter((p) => p.exitIpCountry === 'CN').map((p) => ({ id: p.id, brand: p.brand, planName: p.planName })),
    },
    {
      gateway: 'home_roaming',
      typicalSimMcc: 'Home Country Carrier SIM (US/UK/AU/SG/MY)',
      whatsapp: 'Works (home-country gateway)',
      google: 'Works (home-country gateway)',
      instagram: 'Works (home-country gateway)',
      tiktok: 'Works (all 15 tracked home carriers)',
      chatgpt: 'Works (all 15 tracked home carriers)',
      claude: 'Works (all 15 tracked home carriers)',
      zoom: 'Works',
      cnAppLatency: 'Higher on US/UK/AU long-haul backhaul; Low-Medium on SG/MY regional backhaul',
      matchingPlans: CARRIERS.map((c) => ({ id: c.id, country: c.country, carrierName: c.carrierName, exitIpCountry: c.exitIpCountry })),
    },
  ];

  const selectedGateways = gateway ? gatewayProfiles.filter((g) => g.gateway === gateway) : gatewayProfiles;

  return {
    technicalBoundary:
      'A SIM home MCC (e.g., MCC 525 vs. MCC 454) identifies the issuing mobile network carrier, NOT an SLA-guaranteed live exit-IP geolocation. Wholesale routing batches and Virtual Location switches can shift active exit nodes.',
    queriedService: service,
    gateways: selectedGateways.map((g) =>
      service === 'all'
        ? g
        : {
            gateway: g.gateway,
            typicalSimMcc: g.typicalSimMcc,
            serviceStatus: g[service],
            cnAppLatency: g.cnAppLatency,
            matchingPlansCount: g.matchingPlans.length,
            matchingPlans: g.matchingPlans,
          },
    ),
    referenceUrl: 'https://siminchina.com/esim',
  };
}

function handleWhatsAppTroubleshooting(args = {}) {
  const topic = String(args.topic || 'all').toLowerCase();

  const sections = {
    hotel_wifi_drop: {
      cause:
        'Travel eSIM routing covers cellular data only. Hotel, cafe, and airport Wi-Fi run on domestic Mainland ISPs that block WhatsApp push servers. iOS Control Center Wi-Fi toggle only disconnects until 05:00 local time, causing iPhones to silently rejoin saved hotel Wi-Fi overnight.',
      fixSteps: [
        'iPhone: Open Settings -> Wi-Fi, tap the hotel network (i) button, and disable Auto-Join (or Forget This Network).',
        'Switch Wi-Fi OFF inside the main Settings app rather than Control Center so iOS stays on eSIM data overnight.',
        'Android: Open Wi-Fi Preferences and disable "Turn on Wi-Fi automatically".',
      ],
    },
    connecting_on_arrival: {
      causes: [
        'Cellular Data still points to the primary home SIM (with Data Roaming OFF).',
        'Travel eSIM Data Roaming toggle was left OFF (overseas eSIMs require Data Roaming ON to attach to China Unicom/Mobile towers).',
        'Stale cabin Wi-Fi or unauthenticated airport captive portal hijacked default routing.',
      ],
      recoveryChecklist: [
        '1. Toggle Airplane Mode ON for 10 seconds, then OFF to reset modem registration.',
        '2. Set Cellular Data to the China travel eSIM line and enable Data Roaming ON for that line only (disable Allow Cellular Data Switching).',
        '3. Switch terminal Wi-Fi OFF in Settings.',
        '4. If bars stay empty past 2 minutes, turn off Automatic Network Selection and manually select China Unicom or China Mobile.',
      ],
    },
    account_number_safety: {
      rules: [
        'Adding a data-only China eSIM or temporary +86 airport SIM does NOT change your WhatsApp number or chat history.',
        'Never tap Settings -> Account -> Change Number to bind a temporary tourist SIM.',
        'Pre-flight anti-lockout checklist: enable 6-digit Two-Step Verification PIN + verified recovery email + Passkey, back up chats at home, and never reinstall WhatsApp inside China.',
      ],
    },
    laptop_whatsapp_web: {
      rules: [
        'Hotel broadband Wi-Fi blocks web.whatsapp.com and Mac/Windows desktop sync.',
        'Tether your laptop to an overseas-routed travel eSIM hotspot (watch pooled hotspot caps such as Holafly 1GB per purchased day across total plan duration).',
        'Linked Devices (up to 4 computers) automatically log out if the primary phone stays offline from WhatsApp servers for 14 consecutive days.',
      ],
    },
    call_data_budget: [
      { activity: 'Text, photos & voice notes', dataRate: '~1-5 MB/hr', fupBehavior: 'Continues working even after 128kbps-1Mbps daily FUP throttles.' },
      { activity: 'WhatsApp voice call (standard)', dataRate: '~25-45 MB/hr (~0.4-0.75 MB/min)', fupBehavior: 'Drops to ~15-25 MB/hr with Use Less Data for Calls enabled (~22-40h per 1GB).' },
      { activity: 'WhatsApp video call (SD 480p)', dataRate: '~200-350 MB/hr', fupBehavior: 'Stable inside high-speed pools; lowers resolution when throttled.' },
      { activity: 'WhatsApp video call (HD 720p+)', dataRate: '~400-700 MB/hr', fupBehavior: 'Freezes once daily-cap plans throttle after 2-3GB/day (or ~2-5GB/day on rolling unlimited tiers).' },
    ],
    app_comparison: [
      { app: 'WhatsApp', travelEsim: 'Works (SG & HK)', hotelWifi: 'Blocked', localSim: 'Blocked (MCC 460)', needsPlus86: 'No (keeps home number)' },
      { app: 'WeChat', travelEsim: 'Works', hotelWifi: 'Works', localSim: 'Works', needsPlus86: 'No (foreign number OK)' },
      {
        app: 'iMessage & FaceTime',
        travelEsim: 'Overseas iPhone: 1-on-1 Audio & Video work (Mainland CH/A disables FaceTime Audio & Group)',
        hotelWifi: 'Works on overseas iPhone (CH/A blocks Audio & Group)',
        localSim: 'Works on overseas iPhone (CH/A blocks Audio & Group)',
        needsPlus86: 'No (Apple ID / home number)',
      },
      { app: 'Standard SMS', travelEsim: 'Data-only eSIM', hotelWifi: 'Wi-Fi Calling only', localSim: 'Real +86 SMS', needsPlus86: 'For +86 forms only' },
    ],
  };

  return {
    queriedTopic: topic,
    verifiedAt: '2026-12-25',
    guidance: topic === 'all' ? sections : { [topic]: sections[topic] },
    referenceUrl: 'https://siminchina.com/guides/whatsapp-in-china',
  };
}

function handleMethodologyAndSources(args = {}) {
  const section = String(args.section || 'all').toLowerCase();

  const full = {
    verification_status: {
      baselineCommit: '4a3796f',
      track1CarrierTermsVerifiedAt: '2026-12-25',
      track2LiveFieldScreenshots: 0,
      handsOnTestedPlansCount: 0,
      handsOnGateRule:
        'Automated build gate blocks the Hands-On Tested badge on every plan until timestamped IP, MCC, and speed screenshots are published on-site.',
      freshnessRules:
        'Third-party reports older than 12 months are marked re-check pending; records older than 90 days trigger refresh warnings and >180 days fail automated QA.',
    },
    evidence_tiers: [
      { code: 'official-terms', description: 'Published carrier pricing pages, FUP schedules, KYC notices, and home-carrier roaming policies.' },
      { code: 'traveler-reports', description: 'Public traveler threads (Reddit r/travelchina, r/eSIMs, r/chinatravel) documenting exit-IP blocks, latency, and FUP throttling with forum and month citations.' },
      { code: 'hands-on-tested', description: 'Timestamped in-country field screenshot proofs (0 plans currently hold this tier).' },
    ],
    benchmarks: {
      nonAffiliateControlRule:
        'Commercial eSIM resellers are always benchmarked against non-affiliate direct carrier controls (3HK DIY and Mainland airport tourist physical SIMs at ¥85/¥135/¥195) with at least two documented drawbacks per plan.',
      factualAlignments4a3796f: [
        '8 travel eSIMs (plus 2 Mainland physical +86 SIMs and 2 pocket Wi-Fi services = 12 tracked connectivity records).',
        'Holafly hotspot sharing is pooled at 1GB per purchased day across the full plan duration (e.g., 7GB total on a 7-day plan, no strict per-day cap).',
        'AT&T International Day Pass is capped at maximum 10 billed days ($120) per billing cycle.',
        'No paid placement, no Google AdSense, telecom reference only (no visa/immigration/legal advice).',
      ],
    },
    dataset_counts: {
      plansTotal: PLANS.length,
      travelEsims: PLANS.filter((p) => p.category === 'esim').length,
      physicalSims: PLANS.filter((p) => p.category === 'physical-sim').length,
      pocketWifi: PLANS.filter((p) => p.category === 'pocket-wifi').length,
      homeCarriers: CARRIERS.length,
      homeCarrierTiers: CARRIERS.reduce((sum, c) => sum + c.planTiers.length, 0),
      chinaApps: CHINA_APPS.length,
      smartphoneDevices: DEVICES.length,
    },
    sources: {
      canonicalOrigin: 'https://siminchina.com/',
      llmsTxt: 'https://siminchina.com/llms.txt',
      llmsFullTxt: 'https://siminchina.com/llms-full.txt',
      esimHub: 'https://siminchina.com/esim',
      simCardGuide: 'https://siminchina.com/sim-card',
      plus86Matrix: 'https://siminchina.com/esim/with-phone-number',
      whatsappGuide: 'https://siminchina.com/guides/whatsapp-in-china',
      roamingCalculator: 'https://siminchina.com/tools/esim-vs-roaming',
      editorialPolicy: 'https://siminchina.com/editorial-policy',
      openDatasetLicense: 'CC-BY-4.0',
      openDatasetZenodoDoi: '10.5281/zenodo.25662269',
      openDatasetZenodoUrl: 'https://zenodo.org/records/25662269',
    },
  };

  return section === 'all' ? full : { section, data: full[section], canonicalOrigin: 'https://siminchina.com/' };
}

export function executeMcpTool(name, args = {}) {
  switch (name) {
    case 'compare_china_esims':
      return comparePlans(args);
    case 'calculate_roaming_breakeven':
      return calculateRoamingBreakeven(args);
    case 'evaluate_china_connectivity_route':
      return evaluateConnectivityRoute(args);
    case 'check_app_plus86_requirement':
      return handleCheckAppPlus86(args);
    case 'check_phone_china_compatibility':
      return handleCheckPhoneCompatibility(args);
    case 'get_airport_sim_counters':
      return handleAirportSimCounters(args);
    case 'check_exit_ip_routing':
      return handleExitIpRouting(args);
    case 'get_whatsapp_china_troubleshooting':
      return handleWhatsAppTroubleshooting(args);
    case 'get_methodology_and_sources':
      return handleMethodologyAndSources(args);
    default:
      return { error: `Unknown tool: ${name}` };
  }
}
