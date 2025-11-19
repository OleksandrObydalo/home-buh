import React, { useState } from 'react';
import Dashboard from '../components/Dashboard';
import ExpenseList from '../components/ExpenseList';
import AddExpenseModal from '../components/AddExpenseModal';
import CategoryManagerModal from '../components/CategoryManagerModal';
import FloatingActionButton from '../components/FloatingActionButton';

export default function Home() {
  const [isAddExpenseOpen, setAddExpenseOpen] = useState(false);
  const [isCategoryManagerOpen, setCategoryManagerOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="py-4 px-6 bg-white shadow flex items-center justify-between">
        <h1 className="text-xl font-bold">Home Accounting App</h1>
        <button
          className="text-blue-600 hover:underline ml-4"
          onClick={() => setCategoryManagerOpen(true)}
        >
          Manage Categories
        </button>
      </header>
      <main className="flex-1 w-full max-w-3xl mx-auto p-4">
        <Dashboard />
        <ExpenseList />
      </main>
      <FloatingActionButton onClick={() => setAddExpenseOpen(true)} />
      <AddExpenseModal open={isAddExpenseOpen} onClose={() => setAddExpenseOpen(false)} />
      <CategoryManagerModal open={isCategoryManagerOpen} onClose={() => setCategoryManagerOpen(false)} />
    </div>
  );
}
