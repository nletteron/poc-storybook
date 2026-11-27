import { useRef } from 'react';
import type { Framework } from '../core/types';

interface TechnologyTabsProps {
  id: string;
  items: { value: Framework; label: string }[];
  selected: Framework;
  onSelect: (framework: Framework) => void;
}

export function TechnologyTabs({ id, items, selected, onSelect }: TechnologyTabsProps) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  return <div className="dsft-technology-tabs" role="tablist" aria-label="Technologie de l’implémentation" aria-orientation="horizontal">
    {items.map((item, index) => <button
      key={item.value}
      ref={button => { buttons.current[index] = button; }}
      type="button"
      role="tab"
      id={`${id}-tab-${item.value}`}
      aria-controls={`${id}-panel-${item.value}`}
      aria-selected={selected === item.value}
      tabIndex={selected === item.value ? 0 : -1}
      onClick={() => onSelect(item.value)}
      onKeyDown={event => {
        let next: number;
        switch (event.key) {
          case 'ArrowRight': next = (index + 1) % items.length; break;
          case 'ArrowLeft': next = (index - 1 + items.length) % items.length; break;
          case 'Home': next = 0; break;
          case 'End': next = items.length - 1; break;
          default: return;
        }
        event.preventDefault();
        onSelect(items[next].value);
        buttons.current[next]?.focus();
      }}
    >{item.label}</button>)}
  </div>;
}
