"use client";

// Reusable image upload field (upload only, no URL typing).
// The file goes to our server, which uploads it to ImgBB and
// returns the hosted URL. We store that URL in the form state,
// but the user only ever picks a file and sees a preview.
import { ImagePlus, Loader2, X } from "lucide-react";
import { useState } from "react";
import { toastError, toastSuccess } from "@/components/ui";
import { api, apiError } from "@/lib/api";

interface ImageUploadProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  // Register page has no login yet, so it uses the public route.
  publicUpload?: boolean;
  previewClassName?: string;
}

const MAX_SIZE_MB = 5;

export default function ImageUpload({
  label,
  value,
  onChange,
  publicUpload = false,
  previewClassName = "h-32 w-full rounded-2xl object-cover",
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);

  async function handleFile(file: File) {
    if (!file.type.startsWith("image/")) {
      return toastError("Please choose an image file");
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      return toastError(`Image must be smaller than ${MAX_SIZE_MB}MB`);
    }
    setUploading(true);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const endpoint = publicUpload ? "/upload/public-image" : "/upload/image";
      const { data } = await api.post(endpoint, { image: base64 });
      onChange(data.url);
      toastSuccess("Image uploaded");
    } catch (error) {
      toastError(apiError(error, "Image upload failed. Please try again."));
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="text-sm font-semibold">
      {label}
      {value ? (
        <div className="relative mt-1">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt={label} className={previewClassName} />
          <button
            type="button"
            aria-label="Remove image"
            onClick={() => onChange("")}
            className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-red-600 shadow"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-green-300 bg-green-50 px-4 py-6 text-green-700">
          {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
          {uploading ? "Uploading..." : "Click to upload image"}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            disabled={uploading}
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
        </label>
      )}
    </div>
  );
}
