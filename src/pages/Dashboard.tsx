import { useState, useMemo } from 'react';
import { Header } from '../components/Header';
import { useFinTrackStore } from '../store/useFinTrackStore';
import { Plus, ArrowDownRight, PieChart as PieChartIcon, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

import { motion } from 'motion/react';

export function Dashboard() {
  const { balances, transactions, pastCycles, rules } = useFinTrackStore();
  const navigate = useNavigate();
  const [showActionMenu, setShowActionMenu] = useState(false);

  const savedBalance = balances['Saved'] || 0;
  
  // Total Target calculations based on Allocations
  const totalRuleAmount = rules.reduce((acc, r) => acc + r.amount, 0);

  // Cycle calculations
  const currentDeposits = transactions.filter(t => t.type === 'budget').reduce((acc, t) => acc + t.amount, 0);
  const previousDeposits = pastCycles.length > 0 ? pastCycles[0].transactions.filter(t => t.type === 'budget').reduce((acc, t) => acc + t.amount, 0) : 0;
  
  const totalDeposits = currentDeposits + pastCycles.reduce((acc, cycle) => acc + cycle.transactions.filter(t => t.type === 'budget').reduce((sum, t) => sum + t.amount, 0), 0);

  // Pie chart data based on this cycle's budget splits
  const splitTotals: Record<string, number> = {};
  transactions.filter(t => t.type === 'budget').forEach(t => {
    t.splits.forEach(s => {
      splitTotals[s.category] = (splitTotals[s.category] || 0) + s.amount;
    });
  });

  const pieData = Object.entries(splitTotals).map(([name, value]) => ({ name, value })).filter(d => d.value > 0);
  const COLORS = ['#1A1F2C', '#00D1FF', '#22C55E', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#64748B'];

  // Expense sums per category this cycle
  const expenseTotals = useMemo(() => {
    const sums: Record<string, number> = {};
    transactions.filter(t => t.type === 'expense').forEach(t => {
      sums[t.category] = (sums[t.category] || 0) + t.amount;
    });
    return sums;
  }, [transactions]);

  // Dep totals per category this cycle
  const depTotals = useMemo(() => {
    const sums: Record<string, number> = {};
    transactions.filter(t => t.type === 'budget').forEach(t => {
      t.splits.forEach(s => {
        sums[s.category] = (sums[s.category] || 0) + s.amount;
      });
    });
    return sums;
  }, [transactions]);

  return (
    <div className="bg-background text-on-background min-h-screen pb-32">
      <Header />
      <main className="pt-20 px-container-padding max-w-md mx-auto w-full">
        {/* Hero Section */}
        <section className="mb-section-gap">
          <div className="bg-primary-container p-6 rounded-lg text-on-primary-container shadow-[0px_4px_20px_rgba(26,31,44,0.05)] relative overflow-hidden">
            <div className="relative z-10 w-full">
              <div className="flex justify-between items-start mb-1">
                <p className="font-label-caps text-label-caps text-on-primary-container">Current Cycle Budget</p>
                <button 
                  onClick={() => navigate('/deposit')}
                  className="bg-on-primary-container text-primary-container p-1 rounded-full active:scale-95 transition-transform"
                >
                  <Plus size={20} />
                </button>
              </div>
              <h1 className="font-display-currency text-display-currency mb-2">₱{Number(currentDeposits || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}</h1>
              <div className="flex flex-col gap-1 mt-3">
                <p className="font-body-sm text-on-primary-container opacity-80 flex justify-between">
                  <span>Previous Cycle:</span> <span>₱{Number(previousDeposits || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                </p>
                <p className="font-body-sm text-on-primary-container opacity-80 flex justify-between">
                  <span>Total All Time:</span> <span>₱{Number(totalDeposits || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                </p>
              </div>
            </div>
            <div className="absolute -right-12 -top-12 w-48 h-48 bg-primary-fixed-dim/10 rounded-full blur-3xl"></div>
          </div>
        </section>

        {/* Total Targets display */}
        <section className="mb-section-gap">
          <div className="bg-surface-container-lowest p-6 rounded-lg border border-outline-variant/30 shadow-[0px_4px_20px_rgba(26,31,44,0.05)] flex justify-between items-center">
             <div>
                <p className="font-label-caps text-label-caps text-on-surface-variant mb-1 uppercase tracking-wider">Total Targets</p>
                <h2 className="font-display-currency text-xl text-primary">₱{Number(totalRuleAmount || 0).toLocaleString()}</h2>
             </div>
             <div className="text-right">
                <p className="font-label-caps text-label-caps text-secondary mb-1 uppercase tracking-wider">Saved Fund</p>
                <h2 className={cn("font-display-currency text-xl", savedBalance < 0 ? "text-error" : "text-secondary")}>
                  ₱{Number(savedBalance || 0).toLocaleString()}
                </h2>
             </div>
          </div>
        </section>

        {/* Overview section */}
        <section className="mb-section-gap">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-headline-md text-headline-md text-on-surface">Current Budget Cycle</h2>
          </div>
          <div className="bg-surface-container-lowest p-6 rounded-lg border border-outline-variant/30 shadow-[0px_4px_20px_rgba(26,31,44,0.05)]">
            {pieData.length > 0 ? (
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: any) => `₱${Number(value || 0).toLocaleString()}`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
               <p className="text-center font-body-sm text-on-surface-variant py-8">No deposits logged for current cycle.</p>
            )}
            {pieData.length > 0 && currentDeposits > 0 && (
              <div className="flex flex-wrap gap-x-4 gap-y-2 mt-4 justify-center">
                 {pieData.map((entry, idx) => (
                   <div key={idx} className="flex items-center gap-1.5 font-label-caps text-[10px] text-on-surface-variant uppercase">
                     <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                     {entry.name} ({Math.round((entry.value / currentDeposits) * 100)}%)
                   </div>
                 ))}
              </div>
            )}
          </div>
        </section>

        {/* Category Balances */}
        <section className="mb-section-gap">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-headline-md text-headline-md text-on-surface">Category Balances</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {Object.entries(balances).map(([name, balanceVal]) => {
              const balance = balanceVal as number;
              const dep = depTotals[name] || 0;
              const exp = expenseTotals[name] || 0;
              return (
                <div 
                  key={name} 
                  onClick={() => navigate('/log-expense?cat=' + encodeURIComponent(name))}
                  className="col-span-1 bg-surface-container-lowest p-4 rounded-lg border border-outline-variant/30 shadow-sm flex flex-col justify-between cursor-pointer hover:border-primary/50 transition-colors active:scale-95"
                >
                  <p className="font-label-caps text-[10px] text-on-surface-variant uppercase tracking-wider mb-1 truncate">{name}</p>
                  <div>
                    <p className={cn("font-data-mono font-bold text-lg leading-tight", balance < 0 || balance === 0 ? "text-error" : "text-primary")}>
                      ₱{Number(balance || 0).toLocaleString()}
                    </p>
                    <p className="text-[10px] text-on-surface-variant mt-1.5 font-data-mono bg-surface p-1 rounded leading-relaxed">
                      Allocation: ₱{Number(dep).toLocaleString()}<br/>
                      Expense: ₱{Number(exp).toLocaleString()}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-6 bg-surface-container/50 border border-outline-variant/30 rounded-lg p-4 flex gap-3 items-start">
            <Info className="text-primary shrink-0 mt-0.5" size={18} />
            <p className="font-body-sm text-on-surface-variant text-sm leading-relaxed">
              Press any category card above to directly log an expense for it, or use the global <strong className="font-bold text-on-surface">"+"</strong> button to add a general expense.
            </p>
          </div>
        </section>
      </main>
      
      {/* Action Menu pop-up & FAB */}
      {showActionMenu && (
        <div className="fixed inset-0 z-40" onClick={() => setShowActionMenu(false)} />
      )}
      <div className="fixed right-6 bottom-24 z-50 flex flex-col items-end">
        {showActionMenu && (
          <div className="mb-4 bg-surface-container-lowest border border-outline-variant/30 rounded-lg p-2 shadow-xl animate-in fade-in zoom-in-95 duration-100 flex flex-col gap-2 min-w-[220px]">
            <button 
              onClick={() => { setShowActionMenu(false); navigate('/log-expense'); }}
              className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-surface-container flex-1 transition-colors text-left group"
            >
              <div className="w-10 h-10 rounded-full bg-error-container/20 text-error flex items-center justify-center shrink-0 group-hover:bg-error-container/30">
                <ArrowDownRight size={20} />
              </div>
              <div>
                <p className="font-body-md font-bold text-on-surface">Log Expense</p>
              </div>
            </button>
            <button 
              onClick={() => { setShowActionMenu(false); navigate('/add-allocation'); }}
              className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-surface-container flex-1 transition-colors text-left group"
            >
              <div className="w-10 h-10 rounded-full bg-primary-container/20 text-primary flex items-center justify-center shrink-0 group-hover:bg-primary-container/30">
                <PieChartIcon size={20} />
              </div>
              <div>
                <p className="font-body-md font-bold text-on-surface">Add Rule</p>
              </div>
            </button>
          </div>
        )}
        <button 
          onClick={() => setShowActionMenu(!showActionMenu)}
          className={cn(
            "w-14 h-14 bg-primary text-on-primary rounded-full shadow-[0px_8px_30px_rgba(26,31,44,0.10)] flex items-center justify-center transition-transform active:scale-95 duration-100",
            showActionMenu ? "rotate-45" : ""
          )}
        >
          <Plus size={28} />
        </button>
      </div>
    </div>
  );
}
