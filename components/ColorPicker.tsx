import React from 'react';

type Props = {
  colors: string[];
  value: string;
  onChange: (color: string) => void;
};

const ColorPicker: React.FC<Props> = ({ colors, value, onChange }) => (
  <div className="flex gap-2">
    {colors.map(clr => (
      <button
        type="button"
        key={clr}
        className={`w-7 h-7 rounded-full border-2 flex items-center justify-center ${value === clr ? 'border-blue-600' : 'border-gray-200'}`}
        style={{ background: clr }}
        onClick={() => onChange(clr)}
      />
    ))}
  </div>
);
export default ColorPicker;
