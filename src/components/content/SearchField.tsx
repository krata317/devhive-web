import { Search, X } from 'lucide-react';
import { IconButton } from '@/components/ui/Button';

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
  busy?: boolean;
}

/**
 * A single search control for the content tabs. Built on the shared field styles so it matches
 * every other input, with the clear action reusing the icon button.
 */
export function SearchField({ value, onChange, placeholder, label, busy }: SearchFieldProps) {
  return (
    <div className="relative">
      <Search
        size={15}
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-subtle"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={label}
        aria-busy={busy || undefined}
        className="field h-11 w-full pl-10 pr-10 text-[13.5px] [&::-webkit-search-cancel-button]:appearance-none"
      />
      {value ? (
        <span className="absolute right-1.5 top-1/2 -translate-y-1/2">
          <IconButton label="Clear search" size="sm" onClick={() => onChange('')}>
            <X size={14} />
          </IconButton>
        </span>
      ) : null}
    </div>
  );
}
