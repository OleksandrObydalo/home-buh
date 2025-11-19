import { Category, Expense } from './types';

const CATEGORIES_KEY = 'categories';
const EXPENSES_KEY = 'expenses';

export async function getCategories(): Promise<Category[]> {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(CATEGORIES_KEY);
  return raw ? JSON.parse(raw) : [];
}

export async function saveCategory(category: Category): Promise<void> {
  const all = await getCategories();
  all.push(category);
  localStorage.setItem(CATEGORIES_KEY, JSON.stringify(all));
}

export async function getExpenses(): Promise<Expense[]> {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(EXPENSES_KEY);
  return raw ? JSON.parse(raw) : [];
}

export async function saveExpense(expense: Expense): Promise<void> {
  const all = await getExpenses();
  all.push(expense);
  localStorage.setItem(EXPENSES_KEY, JSON.stringify(all));
}
