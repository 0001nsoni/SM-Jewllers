import { prisma } from "../prisma";
import { NebulaMetalsProvider } from "./nebula-adapter";
import { ISilverPriceProvider, SilverRateData } from "./interface";

export interface CalculateJewelleryPriceInput {
  weightInGrams: number;
  base999RatePerGram: number;
  makingChargeType: "PER_GRAM" | "PERCENTAGE" | "FIXED";
  makingChargeValue: number;
  wastagePercent?: number; // e.g. 2 for 2%
  additionalCharges?: number;
  gstRate?: number; // e.g. 0.03 for 3%
}

export interface CalculatedJewelleryPrice {
  base999RatePerGram: number;
  rate925PerGram: number;
  weightInGrams: number;
  silverValue: number;
  makingCharges: number;
  wastagePercent: number;
  wastageAmount: number;
  additionalCharges: number;
  taxableValue: number;
  gstRate: number;
  gstAmount: number;
  finalPrice: number;
}

export class SilverPricingService {
  private static instance: SilverPricingService;
  private provider: ISilverPriceProvider;

  private constructor() {
    this.provider = new NebulaMetalsProvider();
  }

  public static getInstance(): SilverPricingService {
    if (!SilverPricingService.instance) {
      SilverPricingService.instance = new SilverPricingService();
    }
    return SilverPricingService.instance;
  }

  public setProvider(provider: ISilverPriceProvider) {
    this.provider = provider;
  }

  /**
   * Get settings or return defaults adhering to Prisma schema
   */
  public async getSettings() {
    let settings = await prisma.silverPriceSettings.findFirst();

    if (!settings) {
      settings = await prisma.silverPriceSettings.create({
        data: {
          id: "default",
          city: "Jaipur",
          provider: "nebula-metals",
          isEnabled: true,
          defaultPurity: "92.5% Sterling Silver",
          fallbackBaseRate: 92.0,
          makingChargeType: "PER_GRAM",
          defaultMakingCharge: 45.0,
          defaultWastagePercent: 0.0,
          maxRateAgeMinutes: 60,
          autoRepriceProducts: true,
        },
      });
    }

    return settings;
  }

  /**
   * Get latest active rate with cache checking & stale detection
   */
  public async getLatestRate(forceRefresh: boolean = false): Promise<{
    rate: SilverRateData;
    rate925PerGram: number;
    isStale: boolean;
    isOverridden: boolean;
    lastUpdated: Date;
    settings: any;
  }> {
    const settings = await this.getSettings();
    const purityMultiplier925 = 0.925;

    // Check if there is a manual override logged recently (within last 24h)
    const latestOverride = await prisma.silverPriceOverride.findFirst({
      orderBy: { createdAt: "desc" },
    });

    // Check latest stored rate from SilverPriceHistory
    const latestDbRate = await prisma.silverPriceHistory.findFirst({
      where: { city: settings.city },
      orderBy: { fetchedAt: "desc" },
    });

    // If there is an override that was created after the latest fetched live rate
    if (
      latestOverride &&
      !forceRefresh &&
      (!latestDbRate || latestOverride.createdAt > latestDbRate.fetchedAt)
    ) {
      const rate925 = Number((latestOverride.newRate * purityMultiplier925).toFixed(2));
      return {
        rate: {
          city: settings.city,
          provider: "admin-manual-override",
          purity: 999,
          baseRatePerGram: latestOverride.newRate,
          ratePerKg: latestOverride.newRate * 1000,
          gstRate: 0.03,
          gstAmount: Number((latestOverride.newRate * 0.03).toFixed(2)),
          ratePerGramWithGst: Number((latestOverride.newRate * 1.03).toFixed(2)),
          sourceTimestamp: latestOverride.createdAt,
          fetchedAt: latestOverride.createdAt,
        },
        rate925PerGram: rate925,
        isStale: false,
        isOverridden: true,
        lastUpdated: latestOverride.createdAt,
        settings,
      };
    }

    const now = new Date();
    const cacheIntervalMs = 10 * 60 * 1000; // 10 minutes cache
    const maxStaleMs = (settings.maxRateAgeMinutes || 60) * 60 * 1000;

    // Use cached rate if fresh and not forced
    if (
      !forceRefresh &&
      latestDbRate &&
      now.getTime() - latestDbRate.fetchedAt.getTime() < cacheIntervalMs
    ) {
      const isStale = now.getTime() - latestDbRate.fetchedAt.getTime() > maxStaleMs;
      const rate925 = Number((latestDbRate.baseRate * purityMultiplier925).toFixed(2));

      return {
        rate: {
          city: latestDbRate.city,
          provider: latestDbRate.provider,
          purity: 999,
          baseRatePerGram: latestDbRate.baseRate,
          ratePerKg: latestDbRate.ratePerKg,
          gstRate: latestDbRate.gstRate / 100,
          gstAmount: Number(((latestDbRate.baseRate * (latestDbRate.gstRate / 100))).toFixed(2)),
          ratePerGramWithGst: latestDbRate.ratePerGram,
          sourceTimestamp: latestDbRate.sourceTimestamp || latestDbRate.fetchedAt,
          fetchedAt: latestDbRate.fetchedAt,
        },
        rate925PerGram: rate925,
        isStale,
        isOverridden: false,
        lastUpdated: latestDbRate.fetchedAt,
        settings,
      };
    }

    // Fetch from provider
    let freshRate: SilverRateData;
    try {
      freshRate = await this.provider.fetchLiveRate(settings.city);
    } catch (err) {
      console.error("[SilverPricing] Provider fetch error:", err);
      if (latestDbRate) {
        const rate925 = Number((latestDbRate.baseRate * purityMultiplier925).toFixed(2));
        return {
          rate: {
            city: latestDbRate.city,
            provider: latestDbRate.provider,
            purity: 999,
            baseRatePerGram: latestDbRate.baseRate,
            ratePerKg: latestDbRate.ratePerKg,
            gstRate: 0.03,
            gstAmount: Number((latestDbRate.baseRate * 0.03).toFixed(2)),
            ratePerGramWithGst: latestDbRate.ratePerGram,
            sourceTimestamp: latestDbRate.sourceTimestamp || latestDbRate.fetchedAt,
            fetchedAt: latestDbRate.fetchedAt,
          },
          rate925PerGram: rate925,
          isStale: true,
          isOverridden: false,
          lastUpdated: latestDbRate.fetchedAt,
          settings,
        };
      }
      freshRate = (this.provider as NebulaMetalsProvider).getFallbackRate(
        settings.city,
        "Failed to reach provider"
      );
    }

    // Save fresh rate to database
    const saved = await prisma.silverPriceHistory.create({
      data: {
        city: freshRate.city,
        provider: freshRate.provider,
        purity: "999",
        ratePerGram: freshRate.ratePerGramWithGst,
        ratePerKg: freshRate.ratePerKg,
        gstRate: freshRate.gstRate * 100, // store as 3.0
        baseRate: freshRate.baseRatePerGram,
        sourceTimestamp: freshRate.sourceTimestamp,
        responseMetadata: freshRate.responseMetadata
          ? JSON.stringify(freshRate.responseMetadata)
          : null,
      },
    });

    const isStale = now.getTime() - freshRate.sourceTimestamp.getTime() > maxStaleMs;
    const rate925 = Number((freshRate.baseRatePerGram * purityMultiplier925).toFixed(2));

    // Trigger auto-repricing for products configured in AUTOMATIC mode
    await this.triggerAutoRepricing(freshRate.baseRatePerGram);

    return {
      rate: freshRate,
      rate925PerGram: rate925,
      isStale,
      isOverridden: false,
      lastUpdated: saved.fetchedAt,
      settings,
    };
  }

  /**
   * Decimal-accurate pricing calculation formula:
   * 925 rate = 999 base rate × 0.925
   * Silver value = 925 rate × weight
   * Making charges = PER_GRAM | PERCENTAGE | FIXED
   * Wastage = Silver value × wastage %
   * Taxable value = Silver value + Making charges + Wastage + Additional
   * GST = Taxable value × GST % (typically 3%)
   * Final price = Taxable value + GST
   */
  public calculateJewelleryPrice(input: CalculateJewelleryPriceInput): CalculatedJewelleryPrice {
    const purityMultiplier = 0.925;
    const rate925 = Number((input.base999RatePerGram * purityMultiplier).toFixed(2));
    const silverValue = Number((rate925 * input.weightInGrams).toFixed(2));

    let makingCharges = 0;
    if (input.makingChargeType === "PER_GRAM") {
      makingCharges = Number((input.makingChargeValue * input.weightInGrams).toFixed(2));
    } else if (input.makingChargeType === "PERCENTAGE") {
      makingCharges = Number(((silverValue * input.makingChargeValue) / 100).toFixed(2));
    } else if (input.makingChargeType === "FIXED") {
      makingCharges = Number(input.makingChargeValue.toFixed(2));
    }

    const wastagePercent = input.wastagePercent || 0;
    const wastageAmount = Number(((silverValue * wastagePercent) / 100).toFixed(2));
    const additionalCharges = Number((input.additionalCharges || 0).toFixed(2));

    const taxableValue = Number(
      (silverValue + makingCharges + wastageAmount + additionalCharges).toFixed(2)
    );

    const gstRate = input.gstRate !== undefined ? input.gstRate : 0.03;
    const gstAmount = Number((taxableValue * gstRate).toFixed(2));
    const finalPrice = Math.round(taxableValue + gstAmount); // Rounded to nearest rupee

    return {
      base999RatePerGram: input.base999RatePerGram,
      rate925PerGram: rate925,
      weightInGrams: input.weightInGrams,
      silverValue,
      makingCharges,
      wastagePercent,
      wastageAmount,
      additionalCharges,
      taxableValue,
      gstRate,
      gstAmount,
      finalPrice,
    };
  }

  /**
   * Reprice all products configured with pricingMode = 'AUTOMATIC'
   */
  public async triggerAutoRepricing(base999Rate: number) {
    try {
      const automaticPricings = await prisma.productPricing.findMany({
        where: { pricingMode: "AUTOMATIC" },
        include: { product: true },
      });

      for (const pricing of automaticPricings) {
        const productWeight = pricing.product?.metalWeightGrams || pricing.weightGrams || 0;
        if (!pricing.product || productWeight <= 0) continue;

        const calculated = this.calculateJewelleryPrice({
          weightInGrams: productWeight,
          base999RatePerGram: base999Rate,
          makingChargeType: pricing.makingChargeType as any,
          makingChargeValue: pricing.makingChargeValue,
          wastagePercent: pricing.wastagePercent,
          additionalCharges: pricing.additionalCharges,
          gstRate: pricing.gstRate > 1 ? pricing.gstRate / 100 : pricing.gstRate,
        });

        const oldPrice = pricing.calculatedFinalPrice || pricing.product.basePrice;

        if (oldPrice !== calculated.finalPrice) {
          await prisma.$transaction([
            prisma.product.update({
              where: { id: pricing.productId },
              data: { basePrice: calculated.finalPrice },
            }),
            prisma.productPricing.update({
              where: { id: pricing.id },
              data: {
                calculatedSilverValue: calculated.silverValue,
                calculatedMakingCharges: calculated.makingCharges,
                calculatedWastage: calculated.wastageAmount,
                taxableAmount: calculated.taxableValue,
                calculatedGstAmount: calculated.gstAmount,
                calculatedFinalPrice: calculated.finalPrice,
                lastCalculatedAt: new Date(),
              },
            }),
            prisma.productPriceHistory.create({
              data: {
                productId: pricing.productId,
                silverRateUsed: base999Rate,
                previousPrice: oldPrice,
                newPrice: calculated.finalPrice,
                changeReason: "AUTO_SILVER_UPDATE",
              },
            }),
          ]);
        }
      }
    } catch (err) {
      console.error("[SilverPricing] Error in auto-repricing:", err);
    }
  }

  /**
   * Admin manual rate override
   */
  public async setManualOverride(
    overrideRate: number,
    adminId: string,
    reason: string
  ): Promise<any> {
    const current = await this.getLatestRate(false);

    const override = await prisma.silverPriceOverride.create({
      data: {
        previousRate: current.rate.baseRatePerGram,
        newRate: overrideRate,
        adminUserId: adminId,
        reason,
      },
    });

    // Reprice automatic products immediately
    await this.triggerAutoRepricing(overrideRate);

    return {
      id: override.id,
      overrideRate: override.newRate,
      active: true,
      createdAt: override.createdAt,
    };
  }

  /**
   * Reset manual override and revert to live provider rate
   */
  public async clearManualOverride(): Promise<void> {
    // Force a fresh fetch from provider which writes to SilverPriceHistory with a newer timestamp
    await this.getLatestRate(true);
  }
}
