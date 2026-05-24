import type { ChangeEvent } from 'react';

interface SearchInputProps {
  placeholder: string;
  value?: string;
  onChange?: (value: string) => void;
}

export function SearchInput({ onChange, placeholder, value }: SearchInputProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange?.(event.target.value);
  }

  return (
    <label className="flex items-center gap-3 rounded-[14px] border border-white/6 bg-white/5 px-4 py-[0.85rem]">
      <span className="text-base text-[var(--text-muted)]">⌕</span>
      <input
        className="min-w-0 flex-1 border-0 bg-transparent font-inherit text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
        onChange={handleChange}
        placeholder={placeholder}
        type="search"
        value={value}
      />
    </label>
  );
}
