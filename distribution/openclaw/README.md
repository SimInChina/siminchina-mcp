# SimInChina MCP for OpenClaw

SimInChina connects OpenClaw agents to deterministic calculators, decision advisors, and compatibility probes via a remote Streamable-HTTP MCP server.

- Website: https://siminchina.com
- Remote MCP endpoint: https://siminchina.com/api/mcp
- Source: https://github.com/SimInChina/siminchina-mcp

The bundle declares a `streamable-http` MCP connection. After enabling it in OpenClaw, verify connectivity by invoking only the read-only `compare_china_esims` tool.
