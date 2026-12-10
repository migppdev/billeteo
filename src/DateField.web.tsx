import { createElement } from 'react';
import { color } from './ui';

export default function DateField({ value, onChange }: { value: string; onChange: (date: string) => void }) {
  return createElement('input', {
    type: 'date', 'aria-label': 'Fecha del viaje', value, required: true,
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => { if (event.target.value) onChange(event.target.value); },
    style: { background: color.white, border: `1px solid ${color.line}`, borderRadius: 11, color: color.ink,
      minHeight: 48, padding: '0 12px', font: 'inherit', fontSize: 16, boxSizing: 'border-box', width: '100%' },
  });
}
