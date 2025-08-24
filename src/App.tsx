import React from 'react';
import ExpenseTracker from './components/ExpenseTracker';

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50">
      <div className="container mx-auto py-8">
        <ExpenseTracker />
      </div>
    </div>
  );
}

export default App;