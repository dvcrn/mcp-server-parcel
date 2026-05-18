import { ParcelClient } from "./src/parcel";

const apiKey = process.env.PARCEL_API_KEY;
if (!apiKey) {
  console.error("Missing required env var: PARCEL_API_KEY");
  process.exit(1);
}

const client = new ParcelClient(apiKey);
const [command, ...args] = process.argv.slice(2);

switch (command) {
  case "list": {
    const filterMode = (args[0] ?? "active") as "active" | "recent";
    const deliveries = await client.getDeliveries(filterMode);
    console.log(JSON.stringify(deliveries, null, 2));
    break;
  }

  case "add": {
    const [trackingNumber, carrierCode, ...descParts] = args;
    if (!trackingNumber || !carrierCode) {
      console.error("Usage: add <trackingNumber> <carrierCode> [description]");
      process.exit(1);
    }
    const description = descParts.join(" ") || "New Shipment";
    const result = await client.addDelivery({
      trackingNumber,
      carrierCode,
      description,
      sendPushConfirmation: true,
    });
    console.log(JSON.stringify(result, null, 2));
    break;
  }

  default:
    console.error("Usage: bun run index.ts <list|add> [args...]");
    console.error(
      "  list [active|recent]                          — list deliveries",
    );
    console.error(
      "  add <trackingNumber> <carrierCode> [description] — add a delivery",
    );
    process.exit(1);
}
