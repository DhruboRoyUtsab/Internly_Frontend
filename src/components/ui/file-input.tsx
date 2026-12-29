'use client';

import { useId, useRef, useState } from 'react';
import { FileText, Upload, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { formatBytes } from '@/lib/format';
import { IconTile } from './display';
import { FieldWrapper, describeField, type FieldProps } from './field';

/**
 * Picks one file by click, keyboard or drag and drop.
 * Check the file in `onChange`; `accept` only filters the picker and is easy to get around.
 */
export function FileInput({
  label,
  hideLabel,
  error,
  hint,
  file,
  onChange,
  accept,
  rules,
  disabled = false,
}: FieldProps & {
  file: File | null;
  onChange: (file: File | null) => void;
  accept?: string;
  /** Short text under the prompt, e.g. "PDF, up to 5 MB". */
  rules: string;
  disabled?: boolean;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  return (
    <FieldWrapper {...{ id, label, hideLabel, error, hint }}>
      <div
        onDragOver={(event) => {
          // Without this the browser opens the dropped file and leaves the page.
          event.preventDefault();
          setDragging(!disabled);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          const dropped = event.dataTransfer.files[0];
          if (dropped && !disabled) onChange(dropped);
        }}
        className={cn(
          'relative rounded-md border border-line-strong bg-surface',
          'has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-primary',
          !file && 'border-dashed',
          !file && !disabled && 'hover:bg-page',
          error && 'border-danger',
          dragging && 'border-primary bg-primary-tint',
          disabled && 'bg-page',
        )}
      >
        <input
          ref={input}
          {...describeField(id, { error, hint })}
          type="file"
          accept={accept}
          disabled={disabled}
          // With a file chosen, the "Remove" button is the only thing to reach.
          tabIndex={file ? -1 : undefined}
          onChange={(event) => {
            const picked = event.target.files?.[0];
            // Lets the same file be picked again after it was removed or refused.
            event.target.value = '';
            if (picked) onChange(picked);
          }}
          className="sr-only"
        />
        {file ? (
          <div className="flex items-center gap-4 p-4">
            <IconTile icon={FileText} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-body-s font-semibold">{file.name}</p>
              <p className="text-note text-caption">{formatBytes(file.size)}</p>
            </div>
            <button
              type="button"
              disabled={disabled}
              aria-label={`Remove ${file.name}`}
              onClick={() => {
                onChange(null);
                input.current?.focus();
              }}
              className="grid size-10 shrink-0 place-items-center rounded-sm text-ink-2 hover:bg-page hover:text-danger disabled:opacity-60"
            >
              <X aria-hidden className="size-4" />
            </button>
          </div>
        ) : (
          <label
            htmlFor={id}
            className={cn(
              'flex items-center gap-4 p-4',
              disabled ? 'cursor-not-allowed' : 'cursor-pointer',
            )}
          >
            <IconTile icon={Upload} />
            <span className="flex min-w-0 flex-col">
              <span className="text-body-s font-semibold text-primary">
                Choose a file or drop it here
              </span>
              <span className="text-note text-caption">{rules}</span>
            </span>
          </label>
        )}
      </div>
    </FieldWrapper>
  );
}
