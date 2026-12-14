"use client";

import { useState } from "react";
import Swal from "sweetalert2";
import { Icon } from "./ui";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
];

export default function ProductImageUploader({ images, onChange, disabled = false }) {
  const [uploadingIndex, setUploadingIndex] = useState(null);

  function updateImage(index, value) {
    const next = [...images];
    next[index] = value;
    onChange(next);
  }

  function addImage() {
    onChange([...images, ""]);
  }

  function removeImage(index) {
    if (images.length <= 1) return;
    onChange(images.filter((_, i) => i !== index));
  }

  async function uploadImage(index, event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!ACCEPTED_TYPES.includes(file.type)) {
      Swal.fire(
        "Unsupported image",
        "Use a JPG, PNG, WebP, GIF or AVIF image.",
        "warning",
      );
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      Swal.fire("Image too large", "Images must be 5 MB or smaller.", "warning");
      return;
    }

    setUploadingIndex(index);

    try {
      const body = new FormData();
      body.append("file", file);

      const res = await fetch("/api/upload", { method: "POST", body });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Upload failed");
      }

      updateImage(index, data.data.url);
    } catch (err) {
      Swal.fire("Upload failed", err.message || "Please try again.", "error");
    } finally {
      setUploadingIndex(null);
    }
  }

  return (
    <div className="mt-4 space-y-2.5">
      {images.map((url, index) => {
        const busy = uploadingIndex === index;
        const inputId = `product-image-upload-${index}`;

        return (
          <div key={index} className="flex items-center gap-2">
            <div className="relative flex-1">
              <Icon
                name="image"
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              />
              <input
                type="url"
                className="input pl-10"
                value={url}
                onChange={(e) => updateImage(index, e.target.value)}
                placeholder="Upload a file or paste an image URL"
                disabled={disabled || busy}
              />
            </div>

            <label
              htmlFor={inputId}
              title="Choose an image from your PC"
              className={`btn-secondary shrink-0 px-3 py-2.5 ${
                disabled || busy
                  ? "cursor-not-allowed opacity-60"
                  : "cursor-pointer"
              }`}
            >
              <input
                id={inputId}
                type="file"
                accept={ACCEPTED_TYPES.join(",")}
                className="hidden"
                onChange={(e) => uploadImage(index, e)}
                disabled={disabled || busy}
              />
              {busy ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600" />
              ) : (
                <Icon name="upload" className="h-4 w-4" />
              )}
              <span>{busy ? "Uploading" : "Upload"}</span>
            </label>

            {images.length > 1 && (
              <button
                type="button"
                onClick={() => removeImage(index)}
                className="icon-btn-danger"
                aria-label="Remove image"
                title="Remove"
                disabled={disabled || busy}
              >
                <Icon name="x" className="h-4 w-4" />
              </button>
            )}
          </div>
        );
      })}

      <button
        type="button"
        onClick={addImage}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 px-3 py-2.5 text-sm font-medium text-slate-500 transition hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
        disabled={disabled}
      >
        <Icon name="plus" className="h-4 w-4" />
        Add another image
      </button>

      <p className="text-[11px] text-slate-400">
        Click Upload to choose a file from your PC. Images are saved to Cloudinary;
        the first one becomes the cover.
      </p>
    </div>
  );
}
