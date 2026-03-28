"use client";

import { useRef } from "react";
import { apiForm } from "@/lib/api";
import { mediaUrl } from "@/lib/media";

export function AdminCategoryImageField({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (url: string) => void;
  disabled?: boolean;
}) {
  const fileRef = useRef<HTMLInputElement>(null);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || disabled) return;
    const fd = new FormData();
    fd.append("file", file);
    const r = await apiForm<{ url: string | null }>("/admin/upload", fd);
    if (r.url) onChange(r.url);
    e.target.value = "";
  }

  return (
    <div className="space-y-2">
      {value ? (
        <div className="relative h-24 w-24 overflow-hidden rounded-lg border border-[color:var(--outline-variant)]/30">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={mediaUrl(value)} alt="" className="h-full w-full object-cover" />
        </div>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          className="hidden"
          disabled={disabled}
          onChange={(e) => void onFile(e)}
        />
        <button
          type="button"
          disabled={disabled}
          onClick={() => fileRef.current?.click()}
          className="rounded-lg border border-[color:var(--outline-variant)]/40 bg-white px-3 py-1.5 text-xs"
        >
          Upload
        </button>
        <input
          className="min-w-[200px] flex-1 rounded-lg border border-[color:var(--outline-variant)]/40 bg-white px-3 py-1.5 text-xs"
          placeholder="Image URL"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
        />
        {value ? (
          <button
            type="button"
            className="text-xs text-red-700"
            disabled={disabled}
            onClick={() => onChange("")}
          >
            Clear
          </button>
        ) : null}
      </div>
    </div>
  );
}
