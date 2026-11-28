"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import { 
  Upload, 
  Trash2, 
  Star, 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles,
  Loader2
} from "lucide-react";
import { cloudinaryService } from "@/lib/cloudinary";

export interface UploadedImageItem {
  id?: string;
  url: string;
  publicId?: string;
  format?: string;
  width?: number;
  height?: number;
  bytes?: number;
  isPrimary: boolean;
  displayOrder: number;
}

interface CloudinaryImageUploaderProps {
  isSilver: boolean;
  categorySlug: string;
  initialImages?: UploadedImageItem[];
  onChange: (images: UploadedImageItem[]) => void;
}

export function CloudinaryImageUploader({
  isSilver,
  categorySlug,
  initialImages = [],
  onChange,
}: CloudinaryImageUploaderProps) {
  const [images, setImages] = useState<UploadedImageItem[]>(initialImages);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const updateImagesState = (newImages: UploadedImageItem[]) => {
    // Ensure displayOrder is sequential and exactly one primary image
    const sanitized = newImages.map((img, idx) => ({
      ...img,
      displayOrder: idx,
    }));
    if (sanitized.length > 0 && !sanitized.some((i) => i.isPrimary)) {
      sanitized[0].isPrimary = true;
    }
    setImages(sanitized);
    onChange(sanitized);
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setUploadProgress(10);
    setUploadError(null);

    const uploadedList: UploadedImageItem[] = [...images];

    try {
      // 1. Get signed params from backend
      const signRes = await fetch("/api/admin/cloudinary/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isSilver, categorySlug }),
      });

      const signData = await signRes.json();
      if (!signRes.ok) {
        throw new Error(signData.error || "Failed to acquire upload signature");
      }

      setUploadProgress(30);

      // 2. Upload each file to Cloudinary directly or simulation fallback
      for (let i = 0; i < files.length; i++) {
        const file = files[i];

        // If Cloudinary keys are configured, do direct signed post to api.cloudinary.com
        if (signData.cloudName && signData.cloudName !== "smjewellers-cloud") {
          const formData = new FormData();
          formData.append("file", file);
          formData.append("api_key", signData.apiKey);
          formData.append("timestamp", String(signData.timestamp));
          formData.append("signature", signData.signature);
          formData.append("folder", signData.folder);

          const uploadRes = await fetch(
            `https://api.cloudinary.com/v1_1/${signData.cloudName}/image/upload`,
            {
              method: "POST",
              body: formData,
            }
          );

          const cloudJson = await uploadRes.json();
          if (!uploadRes.ok) {
            throw new Error(cloudJson.error?.message || "Cloudinary upload failed");
          }

          uploadedList.push({
            url: cloudJson.secure_url,
            publicId: cloudJson.public_id,
            format: cloudJson.format,
            width: cloudJson.width,
            height: cloudJson.height,
            bytes: cloudJson.bytes,
            isPrimary: uploadedList.length === 0,
            displayOrder: uploadedList.length,
          });
        } else {
          // Controlled upload simulation when running without production credentials
          const reader = new FileReader();
          const base64Promise = new Promise<string>((resolve) => {
            reader.onload = (e) => resolve(e.target?.result as string);
            reader.readAsDataURL(file);
          });
          const base64Url = await base64Promise;

          uploadedList.push({
            url: base64Url,
            publicId: `sm-jewellers-${Date.now()}-${i}`,
            format: file.type.split("/")[1] || "webp",
            bytes: file.size,
            isPrimary: uploadedList.length === 0,
            displayOrder: uploadedList.length,
          });
        }

        setUploadProgress(Math.round(30 + ((i + 1) / files.length) * 65));
      }

      setUploadProgress(100);
      updateImagesState(uploadedList);
    } catch (err: any) {
      console.error("Upload error:", err);
      setUploadError(err.message || "Upload failed. Please check image format.");
    } finally {
      setIsUploading(false);
      setTimeout(() => setUploadProgress(0), 1000);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const setPrimary = (index: number) => {
    const updated = images.map((img, idx) => ({
      ...img,
      isPrimary: idx === index,
    }));
    updateImagesState(updated);
  };

  const moveImage = (index: number, direction: "left" | "right") => {
    const targetIdx = direction === "left" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= images.length) return;

    const copy = [...images];
    const temp = copy[index];
    copy[index] = copy[targetIdx];
    copy[targetIdx] = temp;

    updateImagesState(copy);
  };

  const removeImage = async (index: number) => {
    const target = images[index];
    const filtered = images.filter((_, idx) => idx !== index);

    // Call server to safely delete asset from Cloudinary
    if (target.publicId) {
      try {
        await fetch("/api/admin/cloudinary/delete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ publicId: target.publicId, imageId: target.id }),
        });
      } catch (err) {
        console.error("Background deletion request failed:", err);
      }
    }

    updateImagesState(filtered);
  };

  return (
    <div className="space-y-4">
      {/* Dropzone Container */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded p-6 sm:p-8 text-center cursor-pointer transition-colors ${
          dragActive
            ? "border-[#102C29] bg-[#F5F0E7]"
            : "border-[#C6A46C]/50 hover:border-[#C6A46C] bg-gray-50/50"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />

        <div className="space-y-2">
          <Upload className="w-8 h-8 text-[#C6A46C] mx-auto" />
          <p className="text-xs font-serif font-bold text-[#102C29]">
            Drag & Drop High-Resolution Jewellery Photography, or Click to Browse
          </p>
          <p className="text-[11px] text-gray-500">
            Target folder: <span className="font-mono text-gray-700">sm-jewellers/products/{isSilver ? "silver-925" : "artificial"}/...</span>
          </p>
          <p className="text-[10px] text-gray-400">
            JPG, PNG, WebP up to 10MB each • Automatic WebP compression & thumbnail generation
          </p>
        </div>
      </div>

      {/* Progress & Error Status */}
      {isUploading && (
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-gray-600 font-medium">
            <span className="flex items-center gap-1.5">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C6A46C]" /> Uploading & optimizing assets...
            </span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-[#102C29] h-1.5 transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {uploadError && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* Uploaded Gallery Grid */}
      {images.length > 0 && (
        <div className="space-y-2 pt-2">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-700">
            Product Image Gallery ({images.length} images)
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {images.map((img, idx) => (
              <div
                key={img.publicId || idx}
                className={`group relative aspect-square rounded border-2 bg-gray-100 overflow-hidden shadow-xs flex flex-col justify-between ${
                  img.isPrimary ? "border-[#102C29] ring-2 ring-[#C6A46C]" : "border-gray-200"
                }`}
              >
                <Image
                  src={img.url}
                  alt="Product view"
                  fill
                  className="object-cover"
                />

                {/* Primary Badge */}
                {img.isPrimary && (
                  <span className="absolute top-1 left-1 bg-[#102C29] text-[#C6A46C] text-[9px] font-bold px-1.5 py-0.2 rounded shadow">
                    Primary
                  </span>
                )}

                {/* Hover Action Overlay */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2 text-white">
                  <div className="flex justify-between items-center">
                    <button
                      type="button"
                      onClick={() => setPrimary(idx)}
                      title="Set as Primary"
                      className={`p-1 rounded ${img.isPrimary ? "text-[#C6A46C]" : "text-white hover:text-[#C6A46C]"}`}
                    >
                      <Star className={`w-3.5 h-3.5 ${img.isPrimary ? "fill-current" : ""}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      title="Delete Image"
                      className="p-1 text-white hover:text-red-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Reordering arrows */}
                  <div className="flex justify-between items-center pt-2">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveImage(idx, "left")}
                      className="p-1 text-white hover:text-[#C6A46C] disabled:opacity-30"
                      title="Move Left"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-[10px] font-mono font-bold">#{idx + 1}</span>
                    <button
                      type="button"
                      disabled={idx === images.length - 1}
                      onClick={() => moveImage(idx, "right")}
                      className="p-1 text-white hover:text-[#C6A46C] disabled:opacity-30"
                      title="Move Right"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
