import { useState } from 'react';

const MAX_AREAS = 10;

export default function LocalityPicker({ areas, selectedIds, onChange, error }) {
  const [search, setSearch] = useState('');
  const text = search.trim().toLowerCase();

  const selected = areas.filter((area) => selectedIds.includes(area.id));
  const matches = areas.filter(
    (area) => !selectedIds.includes(area.id) && area.name.toLowerCase().includes(text),
  );
  const shown = text ? matches : matches.slice(0, 5);
  const full = selectedIds.length >= MAX_AREAS;

  return (
    <div className="space-y-3">
      <input
        type="search"
        aria-label="Search localities"
        placeholder="Search localities"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        onKeyDown={(event) => event.key === 'Enter' && event.preventDefault()}
        className="h-12 w-full rounded-2xl bg-field px-4"
      />

      <p className="text-sm font-semibold">Selected Localities ({selected.length})</p>
      <div className="flex flex-wrap gap-2">
        {selected.map((area) => (
          <button
            key={area.id}
            type="button"
            aria-label={`Remove ${area.name}`}
            onClick={() => onChange(selectedIds.filter((id) => id !== area.id))}
            className="min-h-11 rounded-full bg-primary-100 px-4 text-sm font-semibold text-primary-700"
          >
            {area.name} ×
          </button>
        ))}
      </div>

      <p className="text-sm font-semibold">Suggested areas:</p>
      <div className="flex flex-wrap gap-2">
        {shown.map((area) => (
          <button
            key={area.id}
            type="button"
            disabled={full}
            onClick={() => onChange([...selectedIds, area.id])}
            className="min-h-11 rounded-full bg-field px-4 text-sm disabled:opacity-50"
          >
            + {area.name}
          </button>
        ))}
      </div>

      {error && <p className="text-sm font-medium text-danger">{error}</p>}
    </div>
  );
}