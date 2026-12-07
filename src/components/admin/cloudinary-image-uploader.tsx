"use client";

import * as React from "react";
import Image from "next/image";
import {
  Camera,
  ImagePlus,
  ArrowLeft,
  ArrowRight,
  Trash2,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_SIZE_BYTES,
} from "@/lib/constants";
import { Button } from "@/components/ui/button";

export interface UploadedProductImage {
  url: string;
  public_id: string;
  position: number;
}

interface CloudinarySignResponse {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
  error?: string;
}

/**
 * Resize and compress images client-side before uploading to Cloudinary
 * to save mobile 4G bandwidth while keeping crisp boutique quality.
 */
async function compressImageFile(file: File): Promise<Blob> {
  if (typeof window === "undefined") return file;

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDimension = 1600;
      let { width, height } = img;

      if (width > maxDimension || height > maxDimension) {
        const ratio = Math.min(maxDimension / width, maxDimension / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");

      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      const targetMime =
        file.type === "image/png" ? "image/png" : "image/jpeg";
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          resolve(blob.size < file.size ? blob : file);
        },
        targetMime,
        0.86
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Could not read "${file.name}" as an image.`));
    };

    img.src = objectUrl;
  });
}

export function CloudinaryImageUploader({
  images,
  onChange,
}: {
  images: UploadedProductImage[];
  onChange: (next: UploadedProductImage[]) => void;
}) {
  const galleryInputRef = React.useRef<HTMLInputElement>(null);
  const cameraInputRef = React.useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = React.useState(false);

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList);
    if (images.length + files.length > 10) {
      toast.error("Maximum 10 photos allowed per product.");
      return;
    }

    for (const file of files) {
      if (
        !ALLOWED_IMAGE_TYPES.includes(
          file.type as (typeof ALLOWED_IMAGE_TYPES)[number]
        )
      ) {
        toast.error(
          `"${file.name}" must be JPG, PNG, WebP, or AVIF.`
        );
        return;
      }
      if (file.size > MAX_IMAGE_SIZE_BYTES) {
        toast.error(`"${file.name}" exceeds the 5 MB limit.`);
        return;
      }
    }

    setUploading(true);
    try {
      const signRes = await fetch("/api/admin/cloudinary-sign", {
        method: "POST",
      });
      const signData = (await signRes.json()) as CloudinarySignResponse;

      if (!signRes.ok || signData.error) {
        throw new Error(
          signData.error ?? "Failed to authorize Cloudinary upload."
        );
      }

      const newlyUploaded: UploadedProductImage[] = [];

      for (const file of files) {
        const compressedBlob = await compressImageFile(file);
        if (compressedBlob.size > MAX_IMAGE_SIZE_BYTES) {
          throw new Error(`"${file.name}" is still over 5 MB after compression.`);
        }

        const formData = new FormData();
        formData.append("file", compressedBlob, file.name);
        formData.append("api_key", signData.apiKey);
        formData.append("timestamp", String(signData.timestamp));
        formData.append("signature", signData.signature);
        formData.append("folder", signData.folder);

        const uploadRes = await fetch(
          `https://api.cloudinary.com/v1_1/${signData.cloudName}/image/upload`,
          { method: "POST", body: formData }
        );

        const uploadJson = (await uploadRes.json()) as {
          secure_url?: string;
          public_id?: string;
          error?: { message?: string };
        };

        if (!uploadRes.ok || !uploadJson.secure_url || !uploadJson.public_id) {
          throw new Error(
            uploadJson.error?.message ?? `Failed uploading "${file.name}".`
          );
        }

        newlyUploaded.push({
          url: uploadJson.secure_url,
          public_id: uploadJson.public_id,
          position: images.length + newlyUploaded.length,
        });
      }

      const combined = [...images, ...newlyUploaded].map((item, idx) => ({
        ...item,
        position: idx,
      }));
      onChange(combined);
      toast.success(
        `Uploaded ${newlyUploaded.length} ${newlyUploaded.length === 1 ? "photo" : "photos"}.`
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Image upload failed."
      );
    } finally {
      setUploading(false);
      if (galleryInputRef.current) galleryInputRef.current.value = "";
      if (cameraInputRef.current) cameraInputRef.current.value = "";
    }
  };

  const moveImage = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const copy = [...images];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    onChange(copy.map((img, i) => ({ ...img, position: i })));
  };

  const removeImage = (index: number) => {
    const next = images
      .filter((_, i) => i !== index)
      .map((img, i) => ({ ...img, position: i }));
    onChange(next);
  };

  const setAsCover = (index: number) => {
    if (index <= 0 || index >= images.length) return;
    const copy = [...images];
    const [chosen] = copy.splice(index, 1);
    copy.unshift(chosen);
    onChange(copy.map((img, i) => ({ ...img, position: i })));
  };

  return (
    <div className="space-y-4">
      {/* Hidden native inputs for gallery & mobile camera */}
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        multiple
        onChange={(e) => void handleFilesSelected(e.target.files)}
        className="hidden"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={(e) => void handleFilesSelected(e.target.files)}
        className="hidden"
      />

      <div className="flex flex-col gap-2.5 sm:flex-row">
        <Button
          type="button"
          variant="secondary"
          className="flex-1"
          disabled={uploading}
          onClick={() => galleryInputRef.current?.click()}
        >
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ImagePlus className="h-4 w-4" />
          )}
          {uploading ? "Uploading…" : "Choose from Gallery"}
        </Button>

        <Button
          type="button"
          variant="outline"
          className="flex-1"
          disabled={uploading}
          onClick={() => cameraInputRef.current?.click()}
        >
          <Camera className="h-4 w-4" />
          Take Photo
        </Button>
      </div>

      <p className="text-xs text-muted">
        JPG, PNG, WebP, or AVIF up to 5 MB each. Compressed automatically before
        uploading. First photo is the cover image.
      </p>

      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {images.map((img, index) => (
            <div
              key={`${img.public_id}-${index}`}
              className="overflow-hidden rounded-2xl border border-border-soft bg-white shadow-xs"
            >
              <div className="relative aspect-[4/5] bg-cream">
                <Image
                  src={img.url}
                  alt={`Product upload ${index + 1}`}
                  fill
                  sizes="(max-width: 640px) 45vw, 200px"
                  className="object-cover"
                />
                {index === 0 ? (
                  <span className="absolute left-2 top-2 rounded-full bg-plum px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                    Cover
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAsCover(index)}
                    className="absolute left-2 top-2 min-h-8 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-plum shadow-xs backdrop-blur-xs hover:bg-white"
                  >
                    Set cover
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-border-soft px-1.5 py-1">
                <div className="flex items-center">
                  <button
                    type="button"
                    aria-label="Move photo earlier"
                    disabled={index === 0}
                    onClick={() => moveImage(index, -1)}
                    className="inline-flex h-11 w-10 items-center justify-center rounded-full text-plum disabled:opacity-30 hover:bg-lilac"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Move photo later"
                    disabled={index === images.length - 1}
                    onClick={() => moveImage(index, 1)}
                    className="inline-flex h-11 w-10 items-center justify-center rounded-full text-plum disabled:opacity-30 hover:bg-lilac"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  aria-label="Remove photo"
                  onClick={() => removeImage(index)}
                  className="inline-flex h-11 w-10 items-center justify-center rounded-full text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
