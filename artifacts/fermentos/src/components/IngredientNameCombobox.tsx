import { useEffect, useId, useState } from "react";
import { Input } from "@/components/ui/input";

export interface IngredientSuggestion {
  name: string;
  type: string;
  unit: string;
  /** Hops only, when the inventory lot has one. */
  alphaAcid?: number | null;
}

interface Props {
  value: string;
  onChange: (v: string) => void;
  onSelect: (item: IngredientSuggestion) => void;
  suggestions: IngredientSuggestion[];
  className?: string;
  placeholder?: string;
}

export function IngredientNameCombobox({
  value,
  onChange,
  onSelect,
  suggestions,
  className,
  placeholder = "Ingredient name",
}: Props) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const listId = useId();

  const lower = value.toLowerCase();
  const seen = new Set<string>();
  const filtered = suggestions
    .filter((s) => {
      const key = s.name.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return key.includes(lower);
    })
    .slice(0, 8);

  const showList = open && filtered.length > 0;
  const activeItem = showList && active >= 0 && active < filtered.length ? active : -1;
  const optionId = (i: number) => `${listId}-opt-${i}`;

  useEffect(() => {
    if (activeItem < 0) return;
    document.getElementById(optionId(activeItem))?.scrollIntoView({ block: "nearest" });
  }, [activeItem]);

  const choose = (item: IngredientSuggestion) => {
    onSelect(item);
    setOpen(false);
    setActive(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (filtered.length === 0) return;
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      if (!showList) {
        setOpen(true);
        setActive(step === 1 ? 0 : filtered.length - 1);
        return;
      }
      setActive((cur) => {
        if (cur < 0) return step === 1 ? 0 : filtered.length - 1;
        return (cur + step + filtered.length) % filtered.length;
      });
    } else if (e.key === "Enter") {
      if (activeItem < 0) return;
      e.preventDefault();
      choose(filtered[activeItem]!);
    } else if (e.key === "Escape" && showList) {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      setActive(-1);
    }
  };

  return (
    <div className={`relative${className ? ` ${className}` : ""}`}>
      <Input
        className="text-sm w-full"
        placeholder={placeholder}
        value={value}
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={activeItem >= 0 ? optionId(activeItem) : undefined}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => {
          setOpen(true);
          setActive(-1);
        }}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={handleKeyDown}
      />
      {showList && (
        <div
          id={listId}
          role="listbox"
          className="absolute z-50 top-full left-0 right-0 mt-0.5 bg-popover border border-border rounded-md shadow-md max-h-52 overflow-y-auto"
        >
          {filtered.map((item, i) => (
            <div
              key={item.name}
              id={optionId(i)}
              role="option"
              aria-selected={i === activeItem}
              className={`w-full flex items-center justify-between px-3 py-2 text-sm text-left gap-3 cursor-pointer ${
                i === activeItem ? "bg-accent" : ""
              }`}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => {
                e.preventDefault();
                choose(item);
              }}
            >
              <span className="truncate">{item.name}</span>
              <span className="text-xs text-muted-foreground shrink-0">
                {item.type.replace("_", " ")} · {item.unit}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
