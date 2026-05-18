import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { ParcelClient } from "./parcel.js";

const apiKey = process.env.PARCEL_API_KEY;
if (!apiKey) {
  console.error("Missing required env var: PARCEL_API_KEY");
  process.exit(1);
}

const client = new ParcelClient(apiKey);

function jsonResult(data: unknown) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
  };
}

const server = new McpServer({
  name: "parcel",
  version: "0.1.0",
});

server.registerTool(
  "parcel_supported_carriers",
  {
    title: "Supported Carriers",
    description:
      "List all carriers supported by Parcel for tracking deliveries.",
    annotations: { readOnlyHint: true },
  },
  async () => {
    const carriers = await client.getSupportedCarriers();
    return jsonResult(carriers);
  },
);

server.registerTool(
  "parcel_list_deliveries",
  {
    title: "List Deliveries",
    description:
      "List tracked deliveries. Returns tracking info, status, and events for each delivery.",
    inputSchema: {
      filter_mode: z
        .enum(["active", "recent"])
        .default("active")
        .describe(
          "Filter mode: 'active' for in-progress deliveries, 'recent' for recently updated.",
        ),
    },
    annotations: { readOnlyHint: true },
  },
  async ({ filter_mode }) => {
    const deliveries = await client.getDeliveries(filter_mode);
    return jsonResult(deliveries);
  },
);

server.registerTool(
  "parcel_add_delivery",
  {
    title: "Add Delivery",
    description:
      "Add a new delivery to track. Use parcel_supported_carriers to find valid carrier codes.",
    inputSchema: {
      tracking_number: z
        .string()
        .min(1)
        .describe("Tracking number for the delivery."),
      carrier_code: z
        .string()
        .min(1)
        .describe(
          "Carrier code (e.g. 'yamato', 'jp', 'ups'). Use parcel_supported_carriers to list valid codes.",
        ),
      description: z
        .string()
        .default("New Shipment")
        .describe("Description for the delivery."),
      language: z
        .string()
        .length(2)
        .default("en")
        .describe("Two-letter language code (ISO 639-1)."),
      send_push_confirmation: z
        .boolean()
        .default(false)
        .describe("Send a push notification confirming the addition."),
    },
    annotations: { destructiveHint: false, idempotentHint: false },
  },
  async (args) => {
    const result = await client.addDelivery({
      trackingNumber: args.tracking_number,
      carrierCode: args.carrier_code,
      description: args.description,
      language: args.language,
      sendPushConfirmation: args.send_push_confirmation,
    });
    return jsonResult(result);
  },
);

const transport = new StdioServerTransport();
await server.connect(transport);
