import { ISilverPriceProvider, SilverRateData } from "./interface";

/**
 * Nebula Metals Silver Price Provider implementation
 * API Doc: https://metals.nebulaapi.com/docs/silver_price
 * Endpoint: GET https://workspace.nebulaapi.com/silver_price?city=Jaipur
 * Header: x-api-key: YOUR_API_KEY
 */
export class NebulaMetalsProvider implements ISilverPriceProvider {
  name = "nebula-metals";

  async fetchLiveRate(city: string = "Jaipur"): Promise<SilverRateData> {
    const apiKey = process.env.SILVER_PRICE_API_KEY;
    const url = `https://workspace.nebulaapi.com/silver_price?city=${encodeURIComponent(city)}`;

    if (!apiKey) {
      console.warn("[SilverPricing] SILVER_PRICE_API_KEY is not configured. Using fallback base market rate.");
      return this.getFallbackRate(city, "API key not configured");
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000); // 8-second timeout

      const response = await fetch(url, {
        method: "GET",
        headers: {
          "x-api-key": apiKey,
          "Accept": "application/json",
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Nebula Metals API HTTP error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();

      // Validate and parse verified response fields
      // Schema expected:
      // {
      //   city: "Jaipur",
      //   purity: 999,
      //   price_per_gram: 92.50, // or base_price_per_gram
      //   price_per_kg: 92500,
      //   gst_percent: 3,
      //   gst_amount: 2.775,
      //   total_price_per_gram: 95.275,
      //   timestamp: "2025-05-18T10:00:00Z"
      // }
      const rawBaseRate = Number(data.base_price_per_gram || data.price_per_gram || data.rate_per_gram || 0);
      const rawKg = Number(data.price_per_kg || data.rate_per_kg || (rawBaseRate * 1000));
      const rawGstPercent = Number(data.gst_percent ?? 3);
      const rawGstAmount = Number(data.gst_amount ?? (rawBaseRate * (rawGstPercent / 100)));
      const rawTotalWithGst = Number(data.total_price_per_gram || (rawBaseRate + rawGstAmount));

      if (rawBaseRate <= 0) {
        throw new Error("Invalid price returned from Nebula Metals API");
      }

      return {
        city: data.city || city,
        provider: this.name,
        purity: Number(data.purity || 999),
        baseRatePerGram: rawBaseRate,
        ratePerKg: rawKg,
        gstRate: rawGstPercent / 100,
        gstAmount: rawGstAmount,
        ratePerGramWithGst: rawTotalWithGst,
        sourceTimestamp: data.timestamp ? new Date(data.timestamp) : new Date(),
        fetchedAt: new Date(),
        responseMetadata: data,
      };
    } catch (err: any) {
      console.error("[SilverPricing] Error fetching from Nebula Metals:", err.message);
      return this.getFallbackRate(city, err.message);
    }
  }

  public getFallbackRate(city: string, reason?: string): SilverRateData {
    // Current typical market silver base price for Jaipur (₹92.00 / gram for 999 purity)
    const fallbackBase = 92.0;
    const gstRate = 0.03;
    const gstAmount = fallbackBase * gstRate;

    return {
      city,
      provider: "fallback-default",
      purity: 999,
      baseRatePerGram: fallbackBase,
      ratePerKg: fallbackBase * 1000,
      gstRate: gstRate,
      gstAmount: gstAmount,
      ratePerGramWithGst: fallbackBase + gstAmount,
      sourceTimestamp: new Date(),
      fetchedAt: new Date(),
      responseMetadata: {
        isFallback: true,
        reason: reason || "Market baseline fallback",
      },
    };
  }
}
