import React from 'react';

type Props = { open: boolean; onClose: () => void };

const AddExpenseModal: React.FC<Props> = ({ open, onClose }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded shadow-lg min-w-[320px]">
        <h2 className="text-xl font-bold mb-4">Add Expense</h2>
        <button className="mt-4 text-blue-600" onClick={onClose}>Close</button>
      </div>
    </div>
  );
};
export default AddExpenseModal;
