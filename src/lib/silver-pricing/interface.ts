export interface SilverRateData {
  city: string;
  provider: string;
  purity: number; // 999
  baseRatePerGram: number; // excluding GST
  ratePerKg: number;
  gstRate: number; // e.g. 0.03 (3%)
  gstAmount: number;
  ratePerGramWithGst: number;
  sourceTimestamp: Date;
  fetchedAt: Date;
  responseMetadata?: Record<string, any>;
}

export interface ISilverPriceProvider {
  name: string;
  fetchLiveRate(city: string): Promise<SilverRateData>;
}
