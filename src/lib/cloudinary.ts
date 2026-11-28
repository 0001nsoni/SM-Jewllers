import crypto from "crypto";
import prisma from "./prisma";

export interface CloudinarySignResponse {
  signature: string;
  timestamp: number;
  apiKey: string;
  cloudName: string;
  folder: string;
}

export interface ImageOptimizationOptions {
  width?: number;
  height?: number;
  crop?: "fill" | "limit" | "fit" | "thumb";
  quality?: "auto" | number;
  format?: "auto" | "webp" | "jpg" | "png";
}

export class CloudinaryService {
  private cloudName: string;
  private apiKey: string;
  private apiSecret: string;

  constructor() {
    this.cloudName = process.env.CLOUDINARY_CLOUD_NAME || "smjewellers-cloud";
    this.apiKey = process.env.CLOUDINARY_API_KEY || "sample_api_key";
    this.apiSecret = process.env.CLOUDINARY_API_SECRET || "sample_api_secret";
  }

  isConfigured(): boolean {
    return !!(
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
    );
  }

  /**
   * Resolve folder path according to strict business directory structure:
   * sm-jewellers/products/artificial/{necklaces,earrings,rings,bracelets}
   * sm-jewellers/products/silver-925/{necklaces,earrings,rings,bracelets}
   */
  static resolveProductFolder(categoryOrIsSilver: boolean | string, categorySlug: string = "general"): string {
    const isSilver = typeof categoryOrIsSilver === "boolean"
      ? categoryOrIsSilver
      : categoryOrIsSilver.includes("silver");

    const department = isSilver ? "silver-925" : "artificial";
    let subfolder = "accessories";

    const clean = categorySlug.toLowerCase();
    if (clean.includes("ring")) subfolder = "rings";
    else if (clean.includes("necklace") || clean.includes("choker") || clean.includes("chain"))
      subfolder = "necklaces";
    else if (clean.includes("earring") || clean.includes("jhumka") || clean.includes("stud"))
      subfolder = "earrings";
    else if (clean.includes("bracelet") || clean.includes("bangle") || clean.includes("kada"))
      subfolder = "bracelets";

    return `sm-jewellers/products/${department}/${subfolder}`;
  }

  resolveProductFolder(isSilver: boolean | string, categorySlug: string = "general"): string {
    return CloudinaryService.resolveProductFolder(isSilver, categorySlug);
  }

  /**
   * Generates a signed upload signature for secure direct browser-to-Cloudinary uploads.
   * CLOUDINARY_API_SECRET never touches the frontend.
   */
  generateSignedUpload(folder: string): CloudinarySignResponse {
    const timestamp = Math.round(new Date().getTime() / 1000);

    // In Cloudinary, parameters must be sorted alphabetically before hashing with secret
    const paramsToSign = `folder=${folder}&timestamp=${timestamp}${this.apiSecret}`;
    const signature = crypto.createHash("sha1").update(paramsToSign).digest("hex");

    return {
      signature,
      timestamp,
      apiKey: this.apiKey,
      cloudName: this.cloudName,
      folder,
    };
  }

  /**
   * Safely deletes an asset from Cloudinary:
   * Checks database to ensure the publicId is not still referenced by other products.
   */
  async safeDeleteAsset(publicId: string): Promise<{ deletedFromCloud: boolean; reason: string }> {
    if (!publicId) {
      return { deletedFromCloud: false, reason: "No publicId provided" };
    }

    // Reference count check
    const usageCount = await prisma.productImage.count({
      where: { publicId },
    });

    if (usageCount > 1) {
      return {
        deletedFromCloud: false,
        reason: `Asset is still referenced by ${usageCount - 1} other record(s). Retained in storage.`,
      };
    }

    if (!this.isConfigured()) {
      return {
        deletedFromCloud: true,
        reason: "Simulated deletion: Cloudinary credentials in test/mock mode",
      };
    }

    try {
      const timestamp = Math.round(new Date().getTime() / 1000);
      const paramsToSign = `public_id=${publicId}&timestamp=${timestamp}${this.apiSecret}`;
      const signature = crypto.createHash("sha1").update(paramsToSign).digest("hex");

      const formData = new URLSearchParams();
      formData.append("public_id", publicId);
      formData.append("timestamp", String(timestamp));
      formData.append("api_key", this.apiKey);
      formData.append("signature", signature);

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${this.cloudName}/image/destroy`,
        {
          method: "POST",
          body: formData,
        }
      );

      const json = await res.json();
      return {
        deletedFromCloud: json.result === "ok",
        reason: json.result || "Asset destroyed",
      };
    } catch (err: any) {
      console.error("Cloudinary destroy error:", err);
      return { deletedFromCloud: false, reason: err.message };
    }
  }

  /**
   * Formats a Cloudinary URL with responsive transformations (WebP, auto quality, width/height)
   */
  getOptimizedUrl(url: string, options: ImageOptimizationOptions = {}): string {
    if (!url || !url.includes("cloudinary.com")) {
      return url;
    }

    const {
      width,
      height,
      crop = "limit",
      quality = "auto",
      format = "auto",
    } = options;

    const transforms: string[] = [`f_${format}`, `q_${quality}`];
    if (width) transforms.push(`w_${width}`);
    if (height) transforms.push(`h_${height}`);
    if (crop) transforms.push(`c_${crop}`);

    const transformStr = transforms.join(",");

    // Insert transform into standard Cloudinary upload URL
    if (url.includes("/upload/")) {
      return url.replace("/upload/", `/upload/${transformStr}/`);
    }

    return url;
  }

  /**
   * Generates a 200x200 crop thumbnail URL
   */
  getThumbnailUrl(url: string): string {
    return this.getOptimizedUrl(url, {
      width: 200,
      height: 200,
      crop: "fill",
      quality: "auto",
      format: "webp",
    });
  }
}

export const cloudinaryService = new CloudinaryService();
