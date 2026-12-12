import { useId } from 'react';
import { SECTION_COLORS, colorName } from '../lib/colors';

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
  legend?: string;
}

export function ColorPicker({ value, onChange, legend = 'Couleur' }: ColorPickerProps) {
  const name = useId();
  const isCustom = !SECTION_COLORS.some((color) => color.value === value.toLowerCase());

  return (
    <fieldset className="color-picker">
      <legend>
        {legend} <span className="color-picker__name">{colorName(value)}</span>
      </legend>
      <div className="color-picker__swatches">
        {SECTION_COLORS.map((color) => (
          <label key={color.value} className="swatch" title={color.name}>
            <input
              type="radio"
              name={name}
              value={color.value}
              checked={value.toLowerCase() === color.value}
              onChange={() => onChange(color.value)}
            />
            <span className="swatch__dot" style={{ background: color.value }} />
            <span className="visually-hidden">{color.name}</span>
          </label>
        ))}
        <label className="swatch swatch--custom" title="Choisir une autre couleur">
          <input
            type="color"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            aria-label="Choisir une autre couleur"
          />
          <span
            className="swatch__dot"
            data-selected={isCustom}
            style={isCustom ? { background: value } : undefined}
          >
            +
          </span>
        </label>
      </div>
    </fieldset>
  );
}
