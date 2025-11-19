import React from 'react';
type Props = { onClick: () => void };

const FloatingActionButton: React.FC<Props> = ({ onClick }) => (
  <button
    onClick={onClick}
    className="fixed bottom-6 right-6 bg-blue-600 text-white rounded-full w-14 h-14 flex items-center justify-center text-3xl shadow-lg z-50 hover:bg-blue-700 transition"
    aria-label="Add Expense"
  >
    +
  </button>
);
export default FloatingActionButton;
