import { useState } from 'react';
import { Header } from '../components/Header';
import { useFinTrackStore } from '../store/useFinTrackStore';
import { useNavigate } from 'react-router-dom';
import { Delete, AlertTriangle } from 'lucide-react';
import { cn } from '../lib/utils';
import { toast } from 'sonner';

export function AddDeposit() {
  const [amountStr, setAmountStr] = useState('0');
  const [errorMsg, setErrorMsg] = useState('');
  const navigate = useNavigate();
  const { addDeposit, balances, transactions } = useFinTrackStore();
  
  const savedBalance = balances['Saved'] || 0;

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const depositsThisMonth = transactions.filter(t => {
    const d = new Date(t.date);
    return t.type === 'budget' && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });

  const remainingDeposits = Math.max(0, 2 - depositsThisMonth.length);
  const canDeposit = remainingDeposits > 0;

  const handleNumpad = (val: string) => {
    if (!canDeposit) return;
    if (val === 'back') {
      setAmountStr(prev => prev.length > 1 ? prev.slice(0, -1) : '0');
    } else if (val === '.') {
      if (!amountStr.includes('.')) setAmountStr(prev => prev + val);
    } else {
      setAmountStr(prev => prev === '0' ? val : prev + val);
    }
  };

  const handleConfirm = () => {
    setErrorMsg('');
    if (!canDeposit) {
      setErrorMsg('You have reached the maximum limit of 2 deposits per month.');
      return;
    }
    const amt = parseFloat(amountStr);
    if (amt <= 0) {
      setErrorMsg('Amount must be greater than 0');
      return;
    }
    
    addDeposit(amt, "Deposit");
    
    setAmountStr('0');
    setErrorMsg('');
    toast.success('Deposit successfully added!');
  };

  return (
    <div className="bg-background text-on-background min-h-screen flex flex-col">
      <Header title="Add Budget" showBack />
      
      <main className="flex-1 mt-16 pb-32 px-container-padding max-w-md mx-auto w-full flex flex-col">
        <div className="mt-8 mb-6 text-center">
            <h2 className="font-headline-md text-on-surface mb-2">Record Salary / Income</h2>
            <p className="font-body-sm text-on-surface-variant">This amount will be automatically split between your target allocations.</p>
        </div>

        <div className="flex flex-col items-center mb-6">
          <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider mb-2">Amount</span>
          <div className={cn("flex items-center gap-1 px-6 py-4 rounded-lg max-w-full overflow-hidden transition-colors focus-within:ring-2 focus-within:ring-primary", canDeposit ? "bg-surface-container-highest" : "bg-surface-container opacity-50")}>
            <span className="font-display-currency text-3xl text-primary opacity-60 shrink-0 mt-1">₱</span>
            <input
              type="number"
              value={amountStr === '0' ? '' : amountStr}
              onChange={(e) => setAmountStr(e.target.value === '' ? '0' : e.target.value)}
              placeholder="0"
              disabled={!canDeposit}
              className="font-display-currency text-4xl text-primary truncate min-w-0 bg-transparent outline-none w-full appearance-none"
            />
          </div>
        </div>

        <div className={cn("mb-6 p-4 rounded-lg flex items-start gap-3", canDeposit ? "bg-surface-container-low border border-outline-variant/30" : "bg-error-container/40 border border-error/20")}>
           <AlertTriangle className={canDeposit ? "text-primary" : "text-error"} size={20} />
           <div>
              <p className={cn("font-body-md font-bold", canDeposit ? "text-on-surface" : "text-error")}>
                Deposit Limits
              </p>
              <p className="text-sm text-on-surface-variant">
                You can only deposit twice a month. You have {remainingDeposits} deposit{remainingDeposits !== 1 ? 's' : ''} remaining this month.
              </p>
           </div>
        </div>

        {savedBalance < 0 && (
          <div className="bg-error-container/40 p-4 rounded-lg mb-6 border border-error/20 flex flex-col gap-1">
            <p className="font-body-md font-bold text-error">Deficit Warning</p>
            <p className="text-sm text-on-surface-variant">Your deficit of ₱{Number(Math.abs(savedBalance || 0)).toLocaleString()} will be automatically deducted from this deposit.</p>
          </div>
        )}

        <div className="grid grid-cols-3 gap-3 mb-auto">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0'].map(num => (
            <button 
              key={num} 
              onClick={() => handleNumpad(num)}
              disabled={!canDeposit}
              className={cn("h-14 rounded-lg flex items-center justify-center font-headline-md text-2xl transition-colors shadow-sm", canDeposit ? "bg-surface-container-lowest text-primary active:bg-surface-container" : "bg-surface-container text-on-surface-variant/30")}
            >
              {num}
            </button>
          ))}
          <button 
            onClick={() => handleNumpad('back')}
            disabled={!canDeposit}
            className={cn("h-14 rounded-lg flex items-center justify-center transition-colors shadow-sm", canDeposit ? "bg-surface-container text-error active:bg-error-container" : "bg-surface-container text-error/30")}
          >
            <Delete size={24} />
          </button>
        </div>

        {errorMsg && <p className="text-error font-body-sm text-center mb-4">{errorMsg}</p>}

        <button 
          onClick={handleConfirm} 
          disabled={!canDeposit}
          className={cn("mt-6 w-full py-4 rounded-lg font-headline-md text-lg transition-transform", canDeposit ? "bg-primary text-on-primary active:scale-95" : "bg-surface-variant text-on-surface-variant opacity-50")}
        >
          {canDeposit ? 'Confirm Deposit' : 'Limit Reached'}
        </button>
      </main>
    </div>
  );
}
