# mcp-server-parcel

`mcp-server-parcel` exposes the [Parcel](https://parcelapp.net) delivery tracking API as an MCP server.

Deploy this server directly to [MCP Nest](https://mcpnest.dev)

<a href="https://mcpnest.dev/deploy?server=mcp-server-parcel&package-manager=npx&env[PARCEL_API_KEY]=">
    <img src="https://mcpnest.dev/images/deploy-on-mcpnest.png" alt="Deploy on MCP Nest" height="32" />
  </a>

## Install

Run it directly with:

```bash
npx -y mcp-server-parcel
```

## Usage with Claude

Add it to your MCP configuration:

```json
{
  "mcpServers": {
    "parcel": {
      "command": "npx",
      "args": ["-y", "mcp-server-parcel"],
      "env": {
        "PARCEL_API_KEY": "your-parcel-api-key"
      }
    }
  }
}
```

## Configuration

The server reads credentials from environment variables:

Required:

- `PARCEL_API_KEY` — API key generated at [web.parcelapp.net](https://web.parcelapp.net)

If you use `fnox`, you can also run it like this:

```bash
fnox x -- npx -y mcp-server-parcel
```

## What it can do

This MCP server exposes the Parcel delivery tracking API, including:

- listing supported carriers
- listing tracked deliveries (active or recent)
- adding new deliveries by tracking number and carrier code
