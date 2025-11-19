import React, { useState, useEffect } from 'react';
import { PlusCircle, TrendingUp, DollarSign, AlertTriangle, Calendar, Tag, Edit2, Trash2, Check, X } from 'lucide-react';

// Утилиты
const formatUSD = (amount) => `$${Number(amount).toFixed(2)}`;
const formatUAH = (amount) => `${Number(amount).toFixed(0)}₴`;
const getCurrentMonth = () => new Date().toISOString().slice(0, 7);

// Дефолтные категории
const DEFAULT_CATEGORIES = [
  { id: 'food', name: 'Еда', icon: '🍔', color: '#F59E0B' },
  { id: 'transport', name: 'Транспорт', icon: '🚗', color: '#3B82F6' },
  { id: 'entertainment', name: 'Развлечения', icon: '🎮', color: '#8B5CF6' },
  { id: 'subscriptions', name: 'Подписки', icon: '💳', color: '#EC4899' },
  { id: 'housing', name: 'Жилье', icon: '🏠', color: '#10B981' },
  { id: 'other', name: 'Другое', icon: '📦', color: '#6B7280' }
];

const ExpenseTracker = () => {
  // State
  const [expenses, setExpenses] = useState([]);
  const [categories] = useState(DEFAULT_CATEGORIES);
  const [exchangeRate, setExchangeRate] = useState(40.0);
  const [monthlyBudget, setMonthlyBudget] = useState(1000);
  const [categoryBudgets, setCategoryBudgets] = useState({
    food: 300,
    transport: 100,
    subscriptions: 50,
    entertainment: 200,
    housing: 250,
    other: 100
  });
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [currentView, setCurrentView] = useState('dashboard');
  
  // Form state
  const [formData, setFormData] = useState({
    amountUAH: '',
    category: 'food',
    date: new Date().toISOString().slice(0, 10),
    description: '',
    isEssential: false
  });

  // Загрузка данных из storage
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const expensesData = await window.storage.get('expenses');
      const budgetData = await window.storage.get('budget-settings');
      const rateData = await window.storage.get('exchange-rate');
      
      if (expensesData) setExpenses(JSON.parse(expensesData.value));
      if (budgetData) {
        const budget = JSON.parse(budgetData.value);
        setMonthlyBudget(budget.monthly);
        setCategoryBudgets(budget.categories);
      }
      if (rateData) setExchangeRate(JSON.parse(rateData.value));
    } catch (error) {
      console.log('Первый запуск приложения');
    }
  };

  const saveData = async (newExpenses) => {
    try {
      await window.storage.set('expenses', JSON.stringify(newExpenses));
    } catch (error) {
      console.error('Ошибка сохранения:', error);
    }
  };

  const saveBudgetSettings = async () => {
    try {
      await window.storage.set('budget-settings', JSON.stringify({
        monthly: monthlyBudget,
        categories: categoryBudgets
      }));
    } catch (error) {
      console.error('Ошибка сохранения бюджета:', error);
    }
  };

  // Расчеты
  const currentMonth = getCurrentMonth();
  const currentMonthExpenses = expenses.filter(e => e.date.startsWith(currentMonth));
  
  const totalSpentUSD = currentMonthExpenses.reduce((sum, e) => sum + e.amountUSD, 0);
  const remainingBudget = monthlyBudget - totalSpentUSD;
  const budgetProgress = (totalSpentUSD / monthlyBudget) * 100;

  const categoryStats = categories.map(cat => {
    const spent = currentMonthExpenses
      .filter(e => e.category === cat.id)
      .reduce((sum, e) => sum + e.amountUSD, 0);
    const budget = categoryBudgets[cat.id] || 0;
    const progress = budget > 0 ? (spent / budget) * 100 : 0;
    
    return { ...cat, spent, budget, progress };
  }).sort((a, b) => b.spent - a.spent);

  const topCategories = categoryStats.slice(0, 3);

  // Handlers
  const handleAddExpense = () => {
    const amountUSD = parseFloat(formData.amountUAH) / exchangeRate;
    
    const newExpense = {
      id: Date.now().toString(),
      amountUAH: parseFloat(formData.amountUAH),
      amountUSD: parseFloat(amountUSD.toFixed(2)),
      exchangeRate,
      category: formData.category,
      date: formData.date,
      description: formData.description,
      isEssential: formData.isEssential,
      createdAt: new Date().toISOString()
    };

    const newExpenses = [newExpense, ...expenses];
    setExpenses(newExpenses);
    saveData(newExpenses);
    
    setShowAddModal(false);
    resetForm();
  };

  const handleEditExpense = () => {
    const amountUSD = parseFloat(formData.amountUAH) / exchangeRate;
    
    const updatedExpenses = expenses.map(e => 
      e.id === editingExpense.id 
        ? {
            ...e,
            amountUAH: parseFloat(formData.amountUAH),
            amountUSD: parseFloat(amountUSD.toFixed(2)),
            exchangeRate,
            category: formData.category,
            date: formData.date,
            description: formData.description,
            isEssential: formData.isEssential
          }
        : e
    );
    
    setExpenses(updatedExpenses);
    saveData(updatedExpenses);
    setEditingExpense(null);
    resetForm();
  };

  const handleDeleteExpense = (id) => {
    const newExpenses = expenses.filter(e => e.id !== id);
    setExpenses(newExpenses);
    saveData(newExpenses);
  };

  const resetForm = () => {
    setFormData({
      amountUAH: '',
      category: 'food',
      date: new Date().toISOString().slice(0, 10),
      description: '',
      isEssential: false
    });
  };

  const startEdit = (expense) => {
    setEditingExpense(expense);
    setFormData({
      amountUAH: expense.amountUAH.toString(),
      category: expense.category,
      date: expense.date,
      description: expense.description || '',
      isEssential: expense.isEssential
    });
  };

  // Компоненты
  const ExpenseForm = () => {
    const calculatedUSD = formData.amountUAH ? (parseFloat(formData.amountUAH) / exchangeRate).toFixed(2) : '0.00';
    
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
          <h2 className="text-xl font-bold mb-4">
            {editingExpense ? '✏️ Редактировать расход' : '✏️ Добавить расход'}
          </h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Сумма (UAH) *</label>
              <input
                type="number"
                value={formData.amountUAH}
                onChange={(e) => setFormData({...formData, amountUAH: e.target.value})}
                className="w-full border rounded px-3 py-2"
                placeholder="500"
                autoFocus
              />
              <p className="text-sm text-gray-600 mt-1">
                ≈ ${calculatedUSD} USD (курс {exchangeRate})
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Категория *</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
                className="w-full border rounded px-3 py-2"
              >
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>
                    {cat.icon} {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Дата</label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
                className="w-full border rounded px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Описание</label>
              <input
                type="text"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                className="w-full border rounded px-3 py-2"
                placeholder="Обед в Veterano"
              />
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                checked={formData.isEssential}
                onChange={(e) => setFormData({...formData, isEssential: e.target.checked})}
                className="mr-2"
              />
              <label className="text-sm">Необходимые расходы</label>
            </div>
          </div>

          <div className="flex gap-2 mt-6">
            <button
              onClick={() => {
                editingExpense ? setEditingExpense(null) : setShowAddModal(false);
                resetForm();
              }}
              className="flex-1 px-4 py-2 border rounded hover:bg-gray-50"
            >
              Отмена
            </button>
            <button
              onClick={editingExpense ? handleEditExpense : handleAddExpense}
              disabled={!formData.amountUAH || parseFloat(formData.amountUAH) <= 0}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-300"
            >
              {editingExpense ? 'Сохранить' : 'Добавить'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const Dashboard = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold">💰 Бюджет на месяц</h2>
          <span className="text-sm text-gray-600">{currentMonth}</span>
        </div>
        
        <div className="mb-2">
          <div className="flex justify-between items-baseline">
            <span className="text-3xl font-bold">{formatUSD(totalSpentUSD)}</span>
            <span className="text-gray-600">/ {formatUSD(monthlyBudget)}</span>
          </div>
          <p className={`text-sm ${remainingBudget >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {remainingBudget >= 0 ? `${formatUSD(remainingBudget)} осталось` : `Превышен на ${formatUSD(Math.abs(remainingBudget))}`}
          </p>
        </div>
        
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className={`h-3 rounded-full transition-all ${
              budgetProgress >= 100 ? 'bg-red-500' : 
              budgetProgress >= 80 ? 'bg-yellow-500' : 
              'bg-green-500'
            }`}
            style={{ width: `${Math.min(budgetProgress, 100)}%` }}
          />
        </div>
        <p className="text-xs text-gray-600 mt-1">{budgetProgress.toFixed(0)}% использовано</p>
      </div>

      {budgetProgress >= 80 && (
        <div className={`rounded-lg shadow p-4 ${budgetProgress >= 100 ? 'bg-red-50' : 'bg-yellow-50'}`}>
          <div className="flex items-start gap-2">
            <AlertTriangle className={`mt-0.5 ${budgetProgress >= 100 ? 'text-red-600' : 'text-yellow-600'}`} size={20} />
            <div>
              <h3 className="font-semibold">
                {budgetProgress >= 100 ? '⚠️ Бюджет превышен!' : '⚠️ Предупреждение о бюджете'}
              </h3>
              <p className="text-sm text-gray-700">
                {budgetProgress >= 100 
                  ? `Вы превысили месячный бюджет на ${formatUSD(Math.abs(remainingBudget))}`
                  : `Вы использовали ${budgetProgress.toFixed(0)}% месячного бюджета`}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold mb-4">📊 Топ-3 категории</h2>
        <div className="space-y-3">
          {topCategories.map(cat => (
            <div key={cat.id}>
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm">
                  {cat.icon} {cat.name}
                </span>
                <span className="text-sm font-semibold">
                  {formatUSD(cat.spent)} / {formatUSD(cat.budget)}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="h-2 rounded-full"
                  style={{
                    width: `${Math.min(cat.progress, 100)}%`,
                    backgroundColor: cat.progress >= 100 ? '#EF4444' : cat.progress >= 80 ? '#F59E0B' : cat.color
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold mb-4">Последние расходы</h2>
        <div className="space-y-2">
          {currentMonthExpenses.slice(0, 5).map(expense => {
            const cat = categories.find(c => c.id === expense.category);
            return (
              <div key={expense.id} className="flex justify-between items-center py-2 border-b last:border-0">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{cat?.icon}</span>
                  <div>
                    <p className="text-sm font-medium">{cat?.name}</p>
                    <p className="text-xs text-gray-600">{expense.date}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{formatUAH(expense.amountUAH)}</p>
                  <p className="text-xs text-gray-600">{formatUSD(expense.amountUSD)}</p>
                </div>
              </div>
            );
          })}
        </div>
        {currentMonthExpenses.length > 5 && (
          <button
            onClick={() => setCurrentView('expenses')}
            className="w-full mt-3 text-sm text-blue-600 hover:underline"
          >
            Посмотреть все ({currentMonthExpenses.length})
          </button>
        )}
      </div>
    </div>
  );

  const ExpensesList = () => (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b">
        <h2 className="text-xl font-bold">Все расходы</h2>
        <p className="text-sm text-gray-600">Всего за {currentMonth}: {currentMonthExpenses.length} расходов</p>
      </div>
      
      <div className="divide-y">
        {currentMonthExpenses.map(expense => {
          const cat = categories.find(c => c.id === expense.category);
          return (
            <div key={expense.id} className="p-4 hover:bg-gray-50 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{cat?.icon}</span>
                <div>
                  <p className="font-medium">{cat?.name}</p>
                  {expense.description && (
                    <p className="text-sm text-gray-600">{expense.description}</p>
                  )}
                  <p className="text-xs text-gray-500">{expense.date}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="font-bold">{formatUAH(expense.amountUAH)}</p>
                  <p className="text-sm text-gray-600">{formatUSD(expense.amountUSD)}</p>
                </div>
                
                <div className="flex gap-1">
                  <button
                    onClick={() => startEdit(expense)}
                    className="p-2 hover:bg-blue-50 rounded"
                  >
                    <Edit2 size={16} className="text-blue-600" />
                  </button>
                  <button
                    onClick={() => handleDeleteExpense(expense.id)}
                    className="p-2 hover:bg-red-50 rounded"
                  >
                    <Trash2 size={16} className="text-red-600" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        
        {currentMonthExpenses.length === 0 && (
          <div className="p-12 text-center text-gray-500">
            <p>Нет расходов за этот месяц</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="mt-4 text-blue-600 hover:underline"
            >
              Добавить первый расход
            </button>
          </div>
        )}
      </div>
    </div>
  );

  const BudgetSettings = () => (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-bold mb-6">💰 Настройки бюджета</h2>
      
      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">Месячный бюджет (USD)</label>
        <input
          type="number"
          value={monthlyBudget}
          onChange={(e) => setMonthlyBudget(parseFloat(e.target.value) || 0)}
          className="w-full border rounded px-3 py-2"
        />
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">Курс UAH → USD</label>
        <input
          type="number"
          value={exchangeRate}
          onChange={(e) => setExchangeRate(parseFloat(e.target.value) || 1)}
          className="w-full border rounded px-3 py-2"
          step="0.01"
        />
      </div>

      <h3 className="font-semibold mb-3">Лимиты по категориям</h3>
      <div className="space-y-3">
        {categories.map(cat => (
          <div key={cat.id} className="flex items-center gap-3">
            <span className="text-xl">{cat.icon}</span>
            <label className="flex-1 text-sm">{cat.name}</label>
            <input
              type="number"
              value={categoryBudgets[cat.id] || 0}
              onChange={(e) => setCategoryBudgets({
                ...categoryBudgets,
                [cat.id]: parseFloat(e.target.value) || 0
              })}
              className="w-24 border rounded px-2 py-1 text-sm"
            />
            <span className="text-sm text-gray-600">USD</span>
          </div>
        ))}
      </div>

      <button
        onClick={saveBudgetSettings}
        className="w-full mt-6 bg-green-600 text-white py-2 rounded hover:bg-green-700"
      >
        Сохранить настройки
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">💰 Expense Tracker</h1>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            <PlusCircle size={20} />
            Добавить расход
          </button>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex gap-1">
            {['dashboard', 'expenses', 'budget'].map(view => (
              <button
                key={view}
                onClick={() => setCurrentView(view)}
                className={`px-4 py-3 text-sm font-medium border-b-2 ${
                  currentView === view
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                {view === 'dashboard' && '🏠 Dashboard'}
                {view === 'expenses' && '📝 Расходы'}
                {view === 'budget' && '⚙️ Бюджет'}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        {currentView === 'dashboard' && <Dashboard />}
        {currentView === 'expenses' && <ExpensesList />}
        {currentView === 'budget' && <BudgetSettings />}
      </main>

      {/* Modals */}
      {(showAddModal || editingExpense) && <ExpenseForm />}

      {/* FAB для мобильных */}
      <button
        onClick={() => setShowAddModal(true)}
        className="fixed bottom-6 right-6 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 lg:hidden"
      >
        <PlusCircle size={24} />
      </button>
    </div>
  );
};

export default ExpenseTracker;