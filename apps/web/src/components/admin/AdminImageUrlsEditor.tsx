"use client";

import { useRef, useState } from "react";
import { apiForm } from "@/lib/api";
import { mediaUrl } from "@/lib/media";

type Props = {
  images: string[];
  onChange: (next: string[]) => void;
  disabled?: boolean;
};

export function AdminImageUrlsEditor({ images, onChange, disabled }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [pasteUrl, setPasteUrl] = useState("");

  async function onPickFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files?.length || disabled) return;
    const next: string[] = [];
    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.append("file", file);
      const r = await apiForm<{ url: string | null }>("/admin/upload", fd);
      if (r.url) next.push(r.url);
    }
    onChange([...images, ...next]);
    e.target.value = "";
  }

  function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= images.length) return;
    const copy = [...images];
    [copy[i], copy[j]] = [copy[j], copy[i]];
    onChange(copy);
  }

  function addPastedUrl() {
    const u = pasteUrl.trim();
    if (!u) return;
    onChange([...images, u]);
    setPasteUrl("");
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          multiple
          className="hidden"
          disabled={disabled}
          onChange={(e) => void onPickFiles(e)}
        />
        <button
          type="button"
          disabled={disabled}
          onClick={() => fileRef.current?.click()}
          className="rounded-full bg-[color:var(--primary)] px-4 py-2 text-sm text-[color:var(--on-primary)] disabled:opacity-50"
        >
          Upload images
        </button>
        <div className="flex min-w-[200px] flex-1 gap-2">
          <input
            value={pasteUrl}
            onChange={(e) => setPasteUrl(e.target.value)}
            placeholder="Or paste image URL (/uploads/… or /stitch/…)"
            className="flex-1 rounded-lg border border-[color:var(--outline-variant)]/40 bg-white px-3 py-2 text-sm"
            disabled={disabled}
          />
          <button
            type="button"
            disabled={disabled || !pasteUrl.trim()}
            onClick={addPastedUrl}
            className="rounded-lg border border-[color:var(--outline-variant)]/40 px-3 py-2 text-sm"
          >
            Add URL
          </button>
        </div>
      </div>
      {images.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((url, i) => (
            <li
              key={`${url}-${i}`}
              className="overflow-hidden rounded-xl border border-[color:var(--outline-variant)]/30 bg-[color:var(--surface-lowest)]"
            >
              <div className="relative aspect-[4/5] bg-[color:var(--surface-container-low)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={mediaUrl(url)} alt="" className="h-full w-full object-cover" />
              </div>
              <div className="flex flex-col gap-1 p-2">
                <p className="truncate break-all font-mono text-[10px] text-[color:var(--on-surface-muted)]">
                  {url}
                </p>
                <div className="flex flex-wrap gap-1">
                  <button
                    type="button"
                    disabled={disabled || i === 0}
                    onClick={() => move(i, -1)}
                    className="rounded border px-2 py-0.5 text-xs"
                  >
                    Up
                  </button>
                  <button
                    type="button"
                    disabled={disabled || i === images.length - 1}
                    onClick={() => move(i, 1)}
                    className="rounded border px-2 py-0.5 text-xs"
                  >
                    Down
                  </button>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onChange(images.filter((_, j) => j !== i))}
                    className="rounded border border-red-200 px-2 py-0.5 text-xs text-red-700"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-[color:var(--on-surface-muted)]">No images yet.</p>
      )}
    </div>
  );
}
