import { useState } from 'react';
import { Header } from '../components/Header';
import { useFinTrackStore } from '../store/useFinTrackStore';
import { useNavigate } from 'react-router-dom';
import { Delete } from 'lucide-react';
import { cn } from '../lib/utils';
import { toast } from 'sonner';

export function AddAllocation() {
  const [amountStr, setAmountStr] = useState('0');
  const [name, setName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const navigate = useNavigate();
  const { addRule, rules } = useFinTrackStore();
  
  const handleNumpad = (val: string) => {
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
    const val = parseFloat(amountStr);
    const trimmedName = name.trim();
    if (!trimmedName) {
      setErrorMsg('Please enter an allocation name.');
      return;
    }
    if (val <= 0) {
      setErrorMsg('Amount must be greater than 0');
      return;
    }
    if (trimmedName.toLowerCase() === 'saved') {
      setErrorMsg('Cannot use reserved category "Saved".');
      return;
    }
    if (rules.some(r => r.name.toLowerCase() === trimmedName.toLowerCase())) {
      setErrorMsg('This allocation category already exists.');
      return;
    }

    addRule({
      name: trimmedName,
      amount: val,
    });
    
    // Reset form for next allocation
    setAmountStr('0');
    setName('');
    setErrorMsg('');
    toast.success('Allocation successfully added!');
  };

  return (
    <div className="bg-background text-on-background min-h-screen flex flex-col">
      <Header title="Add Rule" showBack />
      
      <main className="flex-1 mt-16 pb-32 px-container-padding max-w-md mx-auto w-full flex flex-col">
        <div className="mt-8 flex flex-col items-center mb-6">
          <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider mb-2">Category Target Amount</span>
          <div className="flex items-center gap-1 bg-surface-container-highest px-6 py-4 rounded-lg max-w-full overflow-hidden focus-within:ring-2 focus-within:ring-primary">
            <span className="font-display-currency text-3xl text-primary opacity-60 shrink-0 mt-1">₱</span>
            <input
              type="number"
              value={amountStr === '0' ? '' : amountStr}
              onChange={(e) => setAmountStr(e.target.value === '' ? '0' : e.target.value)}
              placeholder="0"
              className="font-display-currency text-4xl text-primary truncate min-w-0 bg-transparent outline-none w-full appearance-none"
            />
          </div>
        </div>

        <div className="space-y-3 mb-6">
          <input
            type="text"
            placeholder="Category Name (e.g. Rent, Groceries)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-surface-container-lowest p-4 rounded-lg border border-outline-variant/30 font-body-lg text-on-surface focus:outline-none focus:border-primary placeholder:text-on-surface-variant/50"
          />
        </div>

        <div className="grid grid-cols-3 gap-3 mb-auto">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0'].map(num => (
            <button 
              key={num} 
              onClick={() => handleNumpad(num)}
              className="h-14 rounded-lg bg-surface-container-lowest flex items-center justify-center font-headline-md text-2xl text-primary active:bg-surface-container transition-colors shadow-sm"
            >
              {num}
            </button>
          ))}
          <button 
            onClick={() => handleNumpad('back')}
            className="h-14 rounded-lg bg-surface-container flex items-center justify-center text-error active:bg-error-container transition-colors shadow-sm"
          >
            <Delete size={24} />
          </button>
        </div>

        {errorMsg && <p className="text-error font-body-sm text-center mb-4">{errorMsg}</p>}

        <button 
          onClick={handleConfirm} 
          className="mt-6 w-full bg-primary-container text-on-primary py-4 rounded-lg font-headline-md text-lg active:scale-95 transition-transform"
        >
          Confirm Target Amount
        </button>
      </main>
    </div>
  );
}
