import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Allocations } from './pages/Allocations';
import { History } from './pages/History';
import { Investments } from './pages/Investments';
import { LogExpense } from './pages/LogExpense';
import { AddDeposit } from './pages/AddDeposit';
import { AddAllocation } from './pages/AddAllocation';

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-center" />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="allocations" element={<Allocations />} />
          <Route path="history" element={<History />} />
          <Route path="investments" element={<Investments />} />
          <Route path="log-expense" element={<LogExpense />} />
          <Route path="deposit" element={<AddDeposit />} />
          <Route path="add-allocation" element={<AddAllocation />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
