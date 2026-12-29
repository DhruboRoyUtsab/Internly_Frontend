'use client';

import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { addTags } from '@/lib/tags';
import { chipStyles } from './display';
import { FieldWrapper, describeField, type FieldProps } from './field';

/**
 * List of short texts. Enter, a comma or leaving the field adds one; Backspace in the
 * empty field removes the last one. Use it with React Hook Form's <Controller>.
 */
export function TagInput({
  label,
  hideLabel,
  error,
  hint,
  value,
  onChange,
  onBlur,
  placeholder,
  disabled = false,
}: FieldProps & {
  value: string[];
  onChange: (tags: string[]) => void;
  onBlur?: () => void;
  placeholder?: string;
  disabled?: boolean;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState('');

  const add = (text: string) => {
    const next = addTags(value, text);
    if (next.length !== value.length) onChange(next);
    setDraft('');
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    // Enter also confirms a word in Bangla and other input methods.
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Enter' && draft.trim()) {
      event.preventDefault();
      add(draft);
    } else if (event.key === 'Backspace' && draft === '' && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <FieldWrapper {...{ id, label, hideLabel, error, hint }}>
      <div
        className={cn(
          'flex min-h-14 flex-wrap items-center gap-2 rounded-md border border-line-strong bg-surface px-3 py-2',
          'focus-within:border-primary focus-within:outline-1 focus-within:outline-primary',
          error && 'border-danger outline-1 outline-danger',
          disabled && 'border-line bg-page',
        )}
      >
        {value.map((tag) => (
          <span key={tag} className={chipStyles}>
            <span className="truncate">{tag}</span>
            <button
              type="button"
              disabled={disabled}
              aria-label={`Remove ${tag}`}
              onClick={() => {
                onChange(value.filter((other) => other !== tag));
                input.current?.focus();
              }}
              // Bigger than the icon, so it is easy to tap.
              className="-m-2 grid size-9 shrink-0 place-items-center rounded-full text-ink-2 hover:text-danger"
            >
              <X aria-hidden className="size-3.5" />
            </button>
          </span>
        ))}
        <input
          ref={input}
          {...describeField(id, { error, hint })}
          value={draft}
          disabled={disabled}
          placeholder={placeholder}
          autoComplete="off"
          enterKeyHint="done"
          onChange={(event) => {
            const text = event.target.value;
            if (text.includes(',')) add(text);
            else setDraft(text);
          }}
          onKeyDown={handleKeyDown}
          onBlur={() => {
            add(draft);
            onBlur?.();
          }}
          className="h-9 min-w-28 flex-1 bg-transparent px-1 text-body-s text-ink outline-none placeholder:text-caption"
        />
      </div>
    </FieldWrapper>
  );
}
