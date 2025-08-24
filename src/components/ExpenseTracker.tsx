import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  DollarSign, 
  Calendar, 
  Tag, 
  TrendingUp, 
  PieChart, 
  Download, 
  Upload,
  Trash2,
  Edit3,
  Save,
  X
} from 'lucide-react';

interface Expense {
  id: string;
  amount: number;
  category: string;
  date: string;
  description: string;
}

interface CategorySummary {
  category: string;
  total: number;
  count: number;
  percentage: number;
}

const ExpenseTracker: React.FC = () => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [viewMode, setViewMode] = useState<'add' | 'summary' | 'list'>('add');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const categories = [
    'Food', 'Transport', 'Entertainment', 'Shopping', 'Bills', 
    'Healthcare', 'Education', 'Travel', 'Other'
  ];

  const categoryColors = {
    'Food': 'bg-red-500',
    'Transport': 'bg-blue-500',
    'Entertainment': 'bg-purple-500',
    'Shopping': 'bg-pink-500',
    'Bills': 'bg-yellow-500',
    'Healthcare': 'bg-green-500',
    'Education': 'bg-indigo-500',
    'Travel': 'bg-orange-500',
    'Other': 'bg-gray-500'
  };

  // Load expenses from localStorage on component mount
  useEffect(() => {
    const savedExpenses = localStorage.getItem('expenses');
    if (savedExpenses) {
      try {
        setExpenses(JSON.parse(savedExpenses));
      } catch (error) {
        console.error('Error loading expenses:', error);
      }
    }
  }, []);

  // Save expenses to localStorage whenever expenses change
  useEffect(() => {
    localStorage.setItem('expenses', JSON.stringify(expenses));
  }, [expenses]);

  // Add new expense
  const addExpense = () => {
    if (!amount || parseFloat(amount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    if (!description.trim()) {
      setError('Please enter a description');
      return;
    }

    const newExpense: Expense = {
      id: Date.now().toString(),
      amount: parseFloat(amount),
      category,
      date,
      description: description.trim()
    };

    setExpenses(prev => [...prev, newExpense]);
    setAmount('');
    setDescription('');
    setError('');
    setSuccess('Expense added successfully!');
    setTimeout(() => setSuccess(''), 3000);
  };

  // Delete expense
  const deleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(expense => expense.id !== id));
    setSuccess('Expense deleted successfully!');
    setTimeout(() => setSuccess(''), 3000);
  };

  // Start editing expense
  const startEdit = (expense: Expense) => {
    setEditingId(expense.id);
    setAmount(expense.amount.toString());
    setCategory(expense.category);
    setDate(expense.date);
    setDescription(expense.description);
  };

  // Save edited expense
  const saveEdit = () => {
    if (!amount || parseFloat(amount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    if (!description.trim()) {
      setError('Please enter a description');
      return;
    }

    setExpenses(prev => prev.map(expense => 
      expense.id === editingId 
        ? { ...expense, amount: parseFloat(amount), category, date, description: description.trim() }
        : expense
    ));

    setEditingId(null);
    setAmount('');
    setDescription('');
    setError('');
    setSuccess('Expense updated successfully!');
    setTimeout(() => setSuccess(''), 3000);
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null);
    setAmount('');
    setDescription('');
    setError('');
  };

  // Calculate category summaries
  const getCategorySummaries = (): CategorySummary[] => {
    const categoryTotals = expenses.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
      return acc;
    }, {} as Record<string, number>);

    const categoryCounts = expenses.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const totalSpending = Object.values(categoryTotals).reduce((sum, amount) => sum + amount, 0);

    return Object.entries(categoryTotals).map(([category, total]) => ({
      category,
      total,
      count: categoryCounts[category],
      percentage: totalSpending > 0 ? (total / totalSpending) * 100 : 0
    })).sort((a, b) => b.total - a.total);
  };

  // Export data as JSON
  const exportData = () => {
    const dataStr = JSON.stringify(expenses, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `expenses_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Import data from JSON file
  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedExpenses = JSON.parse(e.target?.result as string);
        if (Array.isArray(importedExpenses)) {
          setExpenses(importedExpenses);
          setSuccess('Data imported successfully!');
          setTimeout(() => setSuccess(''), 3000);
        } else {
          setError('Invalid file format');
        }
      } catch (error) {
        setError('Error reading file');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const totalSpending = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const categorySummaries = getCategorySummaries();

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-3 mb-4">
          <DollarSign className="text-green-600" size={32} />
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
            Personal Expense Tracker
          </h1>
        </div>
        <p className="text-gray-600 text-lg">
          Track your daily expenses and manage your budget effectively in Indian Rupees
        </p>
      </div>

      {/* Navigation */}
      <div className="flex justify-center mb-8">
        <div className="bg-white rounded-lg shadow-lg p-2 flex gap-2">
          <button
            onClick={() => setViewMode('add')}
            className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 ${
              viewMode === 'add'
                ? 'bg-green-600 text-white shadow-lg'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Plus size={18} />
            Add Expense
          </button>
          <button
            onClick={() => setViewMode('summary')}
            className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 ${
              viewMode === 'summary'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <PieChart size={18} />
            Summary
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 ${
              viewMode === 'list'
                ? 'bg-purple-600 text-white shadow-lg'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <TrendingUp size={18} />
            All Expenses
          </button>
        </div>
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-green-600 font-medium">{success}</p>
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600 font-medium">{error}</p>
        </div>
      )}

      {/* Add Expense View */}
      {viewMode === 'add' && (
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-2xl mx-auto">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
            <Plus className="text-green-600" size={24} />
            Add New Expense
          </h2>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Amount (₹)
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <div className="relative">
                <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent appearance-none"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What did you spend on?"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
          </div>

          <button
            onClick={addExpense}
            className="w-full mt-6 bg-gradient-to-r from-green-600 to-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:from-green-700 hover:to-blue-700 transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            Add Expense
          </button>
        </div>
      )}

      {/* Summary View */}
      {viewMode === 'summary' && (
        <div className="space-y-8">
          {/* Total Spending Card */}
          <div className="bg-gradient-to-r from-green-500 to-blue-500 rounded-xl shadow-lg p-8 text-white text-center">
            <h2 className="text-2xl font-semibold mb-2">Total Spending</h2>
            <p className="text-4xl font-bold">₹{totalSpending.toFixed(2)}</p>
            <p className="text-green-100 mt-2">{expenses.length} total expenses</p>
          </div>

          {/* Category Breakdown */}
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h3 className="text-2xl font-semibold text-gray-800 mb-6">Spending by Category</h3>
            
            {categorySummaries.length > 0 ? (
              <div className="space-y-4">
                {categorySummaries.map((summary) => (
                  <div key={summary.category} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`w-4 h-4 rounded-full ${categoryColors[summary.category as keyof typeof categoryColors]}`}></div>
                      <div>
                        <p className="font-medium text-gray-800">{summary.category}</p>
                        <p className="text-sm text-gray-600">{summary.count} expenses</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-800">₹{summary.total.toFixed(2)}</p>
                      <p className="text-sm text-gray-600">{summary.percentage.toFixed(1)}%</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <PieChart size={48} className="mx-auto mb-4 opacity-50" />
                <p className="text-lg">No expenses recorded yet</p>
                <p className="text-sm">Add some expenses to see your spending summary</p>
              </div>
            )}
          </div>

          {/* Data Management */}
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h3 className="text-2xl font-semibold text-gray-800 mb-6">Data Management</h3>
            <div className="flex gap-4">
              <button
                onClick={exportData}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Download size={18} />
                Export Data
              </button>
              <label className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors cursor-pointer">
                <Upload size={18} />
                Import Data
                <input
                  type="file"
                  accept=".json"
                  onChange={importData}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* All Expenses View */}
      {viewMode === 'list' && (
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h3 className="text-2xl font-semibold text-gray-800 mb-6">All Expenses</h3>
          
          {expenses.length > 0 ? (
            <div className="space-y-4">
              {expenses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((expense) => (
                <div key={expense.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  {editingId === expense.id ? (
                    <div className="flex-1 grid grid-cols-4 gap-4 items-center">
                      <input
                        type="number"
                        step="0.01"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                      />
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                      >
                        {categories.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                      <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                      />
                      <input
                        type="text"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  ) : (
                    <div className="flex-1 grid grid-cols-4 gap-4 items-center">
                      <div className="font-semibold text-green-600">₹{expense.amount.toFixed(2)}</div>
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${categoryColors[expense.category as keyof typeof categoryColors]}`}></div>
                        {expense.category}
                      </div>
                      <div className="text-gray-600">{expense.date}</div>
                      <div className="text-gray-800">{expense.description}</div>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-2 ml-4">
                    {editingId === expense.id ? (
                      <>
                        <button
                          onClick={saveEdit}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                        >
                          <Save size={16} />
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
                        >
                          <X size={16} />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => startEdit(expense)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Edit3 size={16} />
                        </button>
                        <button
                          onClick={() => deleteExpense(expense.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <TrendingUp size={48} className="mx-auto mb-4 opacity-50" />
              <p className="text-lg">No expenses recorded yet</p>
              <p className="text-sm">Start by adding your first expense</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ExpenseTracker;