const API_BASE = "https://api.parcel.app/external";

export interface DeliveryEvent {
  event: string;
  date: string;
  location?: string;
  additional?: string;
}

export interface Delivery {
  carrier_code: string;
  description: string;
  status_code: number;
  tracking_number: string;
  events: DeliveryEvent[];
  extra_information?: string;
  date_expected?: string;
  date_expected_end?: string;
  timestamp_expected?: number;
  timestamp_expected_end?: number;
}

export interface AddDeliveryResult {
  success: boolean;
  error_message?: string;
}

export interface Carrier {
  code: string;
  name: string;
}

export class ParcelClient {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async getSupportedCarriers(): Promise<Carrier[]> {
    const response = await fetch(`${API_BASE}/supported_carriers.json`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = (await response.json()) as Record<string, string>;
    return Object.entries(data).map(([code, name]) => ({ code, name }));
  }

  async getDeliveries(
    filterMode: "active" | "recent" = "active",
  ): Promise<Delivery[]> {
    const url = `${API_BASE}/deliveries/?filter_mode=${encodeURIComponent(filterMode)}`;
    const response = await fetch(url, {
      headers: { "api-key": this.apiKey },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = (await response.json()) as {
      success: boolean;
      error_message?: string;
      deliveries: Delivery[];
    };

    if (!data.success) {
      throw new Error(`API error: ${data.error_message ?? "Unknown error"}`);
    }

    return data.deliveries;
  }

  async addDelivery(opts: {
    trackingNumber: string;
    carrierCode: string;
    description: string;
    language?: string;
    sendPushConfirmation?: boolean;
  }): Promise<AddDeliveryResult> {
    const response = await fetch(`${API_BASE}/add-delivery/`, {
      method: "POST",
      headers: {
        "api-key": this.apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        tracking_number: opts.trackingNumber,
        carrier_code: opts.carrierCode,
        description: opts.description,
        language: opts.language ?? "en",
        send_push_confirmation: opts.sendPushConfirmation ?? false,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return (await response.json()) as AddDeliveryResult;
  }
}
