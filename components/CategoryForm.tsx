import React, { useState } from 'react';
import IconPicker from './IconPicker';
import ColorPicker from './ColorPicker';

type Props = { onDone: () => void };

const defaultIcons = ["🍔", "🚗", "💳", "🎮", "🏠", "☕️", "🍕"];
const defaultColors = ["#F59E0B", "#3B82F6", "#8B5CF6", "#EC4899", "#10B981", "#EF4444"];

const CategoryForm: React.FC<Props> = ({ onDone }) => {
  const [name, setName] = useState("");
  const [icon, setIcon] = useState(defaultIcons[0]);
  const [color, setColor] = useState(defaultColors[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // simulate saving category
    onDone();
  };
  return (
    <form className="mb-2" onSubmit={handleSubmit}>
      <div className="mb-2">
        <label className="block text-sm mb-1">Name*</label>
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          className="w-full border px-2 py-1 rounded"
          required
        />
      </div>
      <div className="mb-2">
        <label className="block text-sm mb-1">Icon</label>
        <IconPicker icons={defaultIcons} value={icon} onChange={setIcon} />
      </div>
      <div className="mb-3">
        <label className="block text-sm mb-1">Color</label>
        <ColorPicker colors={defaultColors} value={color} onChange={setColor} />
      </div>
      <button type="submit" className="text-white bg-blue-600 px-4 py-1 rounded">Create</button>
    </form>
  );
};

export default CategoryForm;
