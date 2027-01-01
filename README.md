# SimInChina MCP Server (`siminchina-mcp`)

Standalone, zero-dependency, read-only Model Context Protocol (MCP) server exposing deterministic China travel connectivity data from [SimInChina](https://siminchina.com/) (`STANDALONE_STDIO`). No API keys, no remote calls, and no user telemetry are required at runtime: all four structured JSON source files ship directly inside the package and match the verified `2026-12-25` baseline published at [siminchina.com/llms-full.txt](https://siminchina.com/llms-full.txt).

## Dataset Scope & Evidence Boundaries

Every tool response follows SimInChina's two-track verification standard documented at [siminchina.com/editorial-policy](https://siminchina.com/editorial-policy):

- **12 Connectivity Plans**: 8 overseas travel eSIMs (Trip.com HK Standard, Trip.com SG Smart, Airalo Chinacom, Holafly China, Nomad China, Saily China, Jetpac China, and the non-affiliate 3HK DIY benchmark), 2 Mainland physical +86 SIM benchmarks (airport Unicom/Telecom/Mobile tourist packs and Nihao Mobile), and 2 overseas-routed pocket Wi-Fi options (GlocalMe and TravelWifi). None of the 8 tracked travel eSIMs includes a native Mainland +86 phone number.
- **15 Home Carriers (26 Roaming Tiers)**: Deterministic China roaming cost and breakeven calculations across US (T-Mobile, Google Fi, Verizon, AT&T), UK (Three UK, O2 UK, EE, Vodafone UK), Australia (Optus, Telstra), Singapore (Singtel, SIMBA Telecom, Eight Telecom), and Malaysia (Maxis, CelcomDigi), including AT&T's 10-day / $120 billing-cycle cap.
- **20 China Apps (+86 Matrix)**: Foreign-number registration status, Alipay/WeChat mini-program workarounds, and hard +86 walls across payments, maps, high-speed rail (12306), food delivery, shared bikes, museums, and public Wi-Fi portals.
- **35 Smartphone Hardware Profiles**: Regional eSIM availability, physical SIM tray counts, China's late-2026 five-model Mainland carrier eSIM whitelist (iPhone Air A3518, iPhone 17e A3635, iPhone 18 Pro A3715, iPhone 18 Pro Max A3718, and iPhone Duo A3721), Hong Kong dual-SIM shifts, and Google Pixel 6-10 domestic VoLTE gaps resolved natively starting with Pixel 11 via GSMA NSX.
- **Two-Track Disclosure**: Carrier terms verification baseline is `2026-12-25`, while live field screenshot count is `0` (`0` plans carry the Hands-On Tested badge). Holafly hotspot sharing is accurately documented as a pooled allowance of 1GB per purchased day across the full plan duration (for example, 7GB total on a 7-day plan, with no strict per-day cap).

## Quickstart (`STANDALONE_STDIO`)

Run locally with Node.js (`>= 18`):

```bash
npx -y siminchina-mcp@1.0.0
```

Configure in Claude Desktop, Cursor, Windsurf, or any stdio MCP client:

```json
{
  "mcpServers": {
    "siminchina": {
      "command": "npx",
      "args": ["-y", "siminchina-mcp@1.0.0"]
    }
  }
}
```

Verify local installation and run the deterministic test suite from source:

```bash
npm test
```

## Available Read-Only Tools (9)

All 9 tools declare `readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`, and `openWorldHint: false`.

| Tool Name | Purpose & Inputs | Primary Reference Page |
| :--- | :--- | :--- |
| `compare_china_esims` | Filter and rank all 12 China plans (8 travel eSIMs, 2 physical +86 SIMs, 2 pocket Wi-Fi) by `tripDays`, `category`, `needTikTokOrAi`, `needMainlandWifiActivation`, and `directBenchmarkOnly`. | [China eSIM Hub](https://siminchina.com/esim) |
| `calculate_roaming_breakeven` | Compute home carrier roaming cost across 15 carriers (US, UK, AU, SG, MY) versus China travel eSIM pricing with billing-cycle caps and anti-bill-shock steps. | [eSIM vs. Roaming Calculator](https://siminchina.com/tools/esim-vs-roaming) |
| `evaluate_china_connectivity_route` | Execute SimInChina's five-branch deterministic decision tree factoring carrier lock, eSIM-only hardware, home roaming allowance, +86 needs, and AI/TikTok exit routing. | [eSIM vs. Roaming Calculator](https://siminchina.com/tools/esim-vs-roaming) |
| `check_app_plus86_requirement` | Query 20 China travel apps by name, category, or +86 requirement tier (`not-needed`, `optional-workaround`, `strongly-recommended`, `hard-required`) with step-by-step workarounds. | [+86 Phone Number Matrix](https://siminchina.com/esim/with-phone-number) |
| `check_phone_china_compatibility` | Check 35 smartphone models by brand, model code (`A3518`, `A3713`, `SM-F9710`, `ZA/A`), or region for travel eSIM support, SIM trays, Mainland whitelist status, and China VoLTE. | [China SIM Card & Hardware Guide](https://siminchina.com/sim-card) |
| `get_airport_sim_counters` | Look up arrival-hall SIM counters, 24/7 visitor service desks, queue times, passport KYC rules, and ¥85/¥135/¥195 prepaid packs at `PVG`, `PEK`, `PKX`, and `CAN`. | [China SIM Card Guide](https://siminchina.com/sim-card) |
| `check_exit_ip_routing` | Inspect how Singapore (`MCC 525`), Hong Kong (`MCC 454`), smart-routed, domestic (`MCC 460`), and home-roaming gateways affect WhatsApp, Google, TikTok, ChatGPT, Claude, and Zoom. | [China eSIM Exit-IP Guide](https://siminchina.com/esim) |
| `get_whatsapp_china_troubleshooting` | Return verified fixes for iOS `05:00` hotel Wi-Fi Auto-Join drops, touchdown `Connecting...` recovery, dual-SIM account safety, laptop WhatsApp Web tethering, and call data budgets. | [WhatsApp in China Guide](https://siminchina.com/guides/whatsapp-in-china) |
| `get_methodology_and_sources` | Output two-track verification dates, three-tier evidence definitions, non-affiliate benchmark policy, dataset counts, and canonical URLs. | [Editorial Policy](https://siminchina.com/editorial-policy) |

## Exposed Read-Only MCP Resources (4)

| Resource URI | Records | Contents |
| :--- | ---: | :--- |
| `siminchina://dataset/plans` | 12 | Full structured JSON catalog of 8 travel eSIMs, 2 Mainland physical +86 SIM cards, and 2 pocket Wi-Fi plans. |
| `siminchina://dataset/roaming-carriers` | 15 | Home carrier China roaming tariff schedules (26 tiers) across US, UK, AU, SG, and MY. |
| `siminchina://dataset/china-apps` | 20 | China app +86 phone number necessity ratings and Alipay/WeChat mini-program workarounds. |
| `siminchina://dataset/devices` | 35 | Smartphone regional hardware compatibility profiles covering travel eSIM, SIM trays, and VoLTE. |

## Core Reference Links

- Open Archival Dataset (CC BY 4.0 · Zenodo DOI `10.5281/zenodo.25662269`): [https://zenodo.org/records/25662269](https://zenodo.org/records/25662269)
- Main China Connectivity Hub: [https://siminchina.com/](https://siminchina.com/)
- Machine-Readable Full Reference: [https://siminchina.com/llms-full.txt](https://siminchina.com/llms-full.txt)
- China eSIM Comparison & Exit-IP Routing: [https://siminchina.com/esim](https://siminchina.com/esim)
- Mainland Airport Physical SIM Guide: [https://siminchina.com/sim-card](https://siminchina.com/sim-card)
- China eSIM With Phone Number (+86 20-App Matrix): [https://siminchina.com/esim/with-phone-number](https://siminchina.com/esim/with-phone-number)
- WhatsApp in China Troubleshooting Guide: [https://siminchina.com/guides/whatsapp-in-china](https://siminchina.com/guides/whatsapp-in-china)
- Interactive Roaming Calculator & 35-Phone Checker: [https://siminchina.com/tools/esim-vs-roaming](https://siminchina.com/tools/esim-vs-roaming)
- Editorial Policy & Evidence Standards: [https://siminchina.com/editorial-policy](https://siminchina.com/editorial-policy)
- Field Notes on 20 China Apps & +86 Rules (Substack): [https://siminchina.substack.com/p/siminchina-field-notes-navigating](https://siminchina.substack.com/p/siminchina-field-notes-navigating)
- China eSIM Routing & Roaming Dataset Technical Overview (GitHub Pages): [https://siminchina.github.io/china-esim-routing-dataset-2026.html](https://siminchina.github.io/china-esim-routing-dataset-2026.html)
- Kaggle Open Dataset & Breakeven Notebook: [https://www.kaggle.com/code/sotomicheal/china-travel-esim-vs-roaming-breakeven-2026](https://www.kaggle.com/code/sotomicheal/china-travel-esim-vs-roaming-breakeven-2026)

## License & Scope Disclaimer

MIT License. SimInChina is an independent telecom reference resource publishing carrier specifications and labeled traveler reports only; it does not provide visa, customs, legal, or immigration advice.
