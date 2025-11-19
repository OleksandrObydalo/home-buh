import React, { useState } from 'react';
import CategoryForm from './CategoryForm';

type Props = { open: boolean; onClose: () => void };

const CategoryManagerModal: React.FC<Props> = ({ open, onClose }) => {
  const [showCreate, setShowCreate] = useState(false);
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded shadow-lg min-w-[320px] max-w-md w-full">
        <h2 className="text-xl font-bold mb-4">Manage Categories</h2>
        <button
          className="text-green-700 border rounded px-3 py-1 mb-4 mr-2"
          onClick={() => setShowCreate(true)}
        >
          + New Category
        </button>
        {showCreate && <CategoryForm onDone={() => setShowCreate(false)} />}
        <button className="mt-4 text-blue-600" onClick={onClose}>Close</button>
      </div>
    </div>
  );
};
export default CategoryManagerModal;
