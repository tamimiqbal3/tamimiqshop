import React, { useId, useState } from 'react';
import { Image as ImageIcon, Loader2, Trash2, Upload } from 'lucide-react';
import { processImageFile } from '../utils/imageUpload';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  helperText?: string;
  maxWidth?: number;
  maxHeight?: number;
  preserveTransparency?: boolean;
  previewClassName?: string;
  allowClear?: boolean;
  clearLabel?: string;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  placeholder = 'Or paste an image URL (https://...)',
  helperText,
  maxWidth = 1280,
  maxHeight = 960,
  preserveTransparency = false,
  previewClassName = 'w-24 h-16 object-cover rounded-xl',
  allowClear = false,
  clearLabel = 'Remove',
}: ImageUploadFieldProps) {
  const inputId = useId();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError(null);
    setUploading(true);
    try {
      const processed = await processImageFile(file, {
        maxWidth,
        maxHeight,
        preserveTransparency,
      });
      onChange(processed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process image file.');
    } finally {
      setUploading(false);
    }
  };

  const isDataUrl = value.startsWith('data:image/');

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={inputId}
          className="block text-xs font-medium text-slate-700 dark:text-slate-300"
        >
          {label}
        </label>
        {allowClear && value && (
          <button
            type="button"
            onClick={() => {
              onChange('');
              setError(null);
            }}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
          >
            <Trash2 className="w-3 h-3" />
            {clearLabel}
          </button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <label
          htmlFor={inputId}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-semibold shrink-0 transition-colors cursor-pointer"
        >
          {uploading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Upload className="w-3.5 h-3.5" />
          )}
          {uploading ? 'Processing...' : 'Upload Image File'}
          <input
            id={inputId}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>

        <input
          type="text"
          value={isDataUrl ? '' : value}
          onChange={(e) => {
            setError(null);
            onChange(e.target.value);
          }}
          placeholder={isDataUrl ? 'Uploaded image ready (paste URL to replace)' : placeholder}
          className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-white/15 text-xs font-mono text-slate-950 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-600 dark:focus:border-blue-400"
        />
      </div>

      {value ? (
        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10">
          <img
            src={value}
            alt={label}
            referrerPolicy="no-referrer"
            className={`${previewClassName} border border-slate-200 dark:border-white/10 shrink-0`}
          />
          <div className="min-w-0 flex-1 text-[11px] text-slate-500 dark:text-slate-400">
            <div className="font-semibold text-slate-800 dark:text-slate-200">
              {isDataUrl ? 'Uploaded Image File Active' : 'Linked Image Active'}
            </div>
            {helperText && <div className="mt-0.5 truncate">{helperText}</div>}
          </div>
        </div>
      ) : (
        helperText && (
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            <ImageIcon className="w-3.5 h-3.5 shrink-0" />
            <span>{helperText}</span>
          </div>
        )
      )}

      {error && (
        <p className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">{error}</p>
      )}
    </div>
  );
}
