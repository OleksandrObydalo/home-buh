import React from 'react';

type Props = {
  icons: string[];
  value: string;
  onChange: (icon: string) => void;
};

const IconPicker: React.FC<Props> = ({ icons, value, onChange }) => (
  <div className="flex gap-1">
    {icons.map(ic => (
      <button
        type="button"
        key={ic}
        className={`text-xl px-2 rounded ${value === ic ? 'bg-blue-100' : ''}`}
        onClick={() => onChange(ic)}
      >
        {ic}
      </button>
    ))}
  </div>
);
export default IconPicker;
