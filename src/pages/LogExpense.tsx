import { useState, useEffect } from 'react';
import { Header } from '../components/Header';
import { useFinTrackStore } from '../store/useFinTrackStore';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronDown, Delete, AlertTriangle } from 'lucide-react';
import { cn } from '../lib/utils';
import { toast } from 'sonner';

export function LogExpense() {
  const [searchParams] = useSearchParams();
  const catParam = searchParams.get('cat');
  
  const { addExpense, addTransfer, rules, balances } = useFinTrackStore();
  const [amountStr, setAmountStr] = useState('0');
  const [title, setTitle] = useState('');
  const navigate = useNavigate();

  const [selectedCategory, setSelectedCategory] = useState(catParam || (rules.length > 0 ? rules[0].name : 'Saved'));

  useEffect(() => {
    if (catParam) {
      setSelectedCategory(catParam);
    }
  }, [catParam]);

  const allCategories = Array.from(new Set(['Saved', ...rules.map(r => r.name)]));

  const selectedBalance = balances[selectedCategory] || 0;
  const numAmount = parseFloat(amountStr) || 0;
  const isExcess = selectedCategory !== 'Saved' && numAmount > selectedBalance;

  const [errorMsg, setErrorMsg] = useState('');
  const [showExcessConfirm, setShowExcessConfirm] = useState(false);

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
    const amt = parseFloat(amountStr);
    if (amt <= 0) {
      setErrorMsg('Amount must be greater than 0');
      return;
    }
    const displayTitle = title.trim() !== '' ? title.trim() : 'New Expense';
    
    if (isExcess && !showExcessConfirm) {
      setShowExcessConfirm(true);
      return;
    }

    if (isExcess && showExcessConfirm) {
      const excessAmt = amt - Math.max(0, selectedBalance);
      // Transfer missing amount from Saved to Bucket to cover the deficit
      // This way the bucket reaches exactly 0 when the expense is logged
      if (excessAmt > 0) {
         addTransfer('Saved', selectedCategory, excessAmt, `Auto-cover deficit for ${displayTitle}`);
      }
    }

    addExpense(amt, selectedCategory, displayTitle);
    
    // Check if bucket is now completed
    const newBalance = selectedBalance - amt;
    if (selectedCategory !== 'Saved' && newBalance <= 0) {
      toast.info(`${selectedCategory} bucket has been completed!`);
    }
    
    // Reset form for next expense
    setAmountStr('0');
    setTitle('');
    setShowExcessConfirm(false);
    setErrorMsg('');
    toast.success('Expense successfully added!');
  };

  return (
    <div className="bg-background text-on-background min-h-screen flex flex-col">
      <Header title="Log Expense" showBack />
      
      <main className="flex-1 mt-16 pb-32 px-container-padding max-w-md mx-auto w-full flex flex-col">
        <div className="mt-8 flex flex-col items-center mb-6">
          <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider mb-2">Amount</span>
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
            placeholder="Description (Optional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-surface-container-lowest p-4 rounded-lg border border-outline-variant/30 font-body-lg text-on-surface focus:outline-none focus:border-primary placeholder:text-on-surface-variant/50"
          />

          <div className={cn("bg-surface-container-lowest p-4 rounded-lg border border-outline-variant/30 relative", Boolean(catParam) && "opacity-80")}>
            <label className="font-label-caps text-[10px] text-on-surface-variant block mb-1 uppercase">Draw from bucket</label>
            <div className="flex items-center justify-between">
              <select 
                value={selectedCategory} 
                onChange={(e) => setSelectedCategory(e.target.value)}
                disabled={Boolean(catParam)}
                className="w-full bg-transparent font-body-lg font-semibold text-on-surface focus:outline-none appearance-none z-10 block pr-8 disabled:opacity-100 disabled:text-on-surface"
              >
                {allCategories.map(cat => (
                  <option key={cat} value={cat} disabled={cat === 'Saved' && !catParam}>
                    {cat} (Bal: ₱{(balances[cat] || 0).toLocaleString()})
                  </option>
                ))}
              </select>
              {!catParam && <ChevronDown size={20} className="text-on-surface-variant absolute right-4 pointer-events-none" />}
            </div>
          </div>
        </div>

        {isExcess && (
          <div className="bg-warning-container/30 border border-warning/30 p-3 rounded-lg flex items-center gap-3 mb-6">
            <AlertTriangle className="text-warning shrink-0" size={18} />
            <p className="text-sm font-body-sm text-on-surface">
              Amount exceeds the <span className="font-bold">{selectedCategory}</span> bucket balance. 
              Excess will be deducted from your <span className="font-bold">Saved bucket</span>.
            </p>
          </div>
        )}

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
          className="mt-6 w-full bg-secondary text-on-secondary py-4 rounded-lg font-headline-md text-lg active:scale-95 transition-transform"
        >
          Confirm Payment
        </button>
      </main>

      {/* Excess Confirm Modal */}
      {showExcessConfirm && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
           <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-lg p-6 shadow-xl w-full max-w-sm">
              <h3 className="font-headline-md text-warning mb-2">Bucket Deficit</h3>
              <p className="text-sm text-on-surface-variant mb-6">
                This expense exceeds your <span className="font-bold">{selectedCategory}</span> bucket by ₱{(parseFloat(amountStr) - Math.max(0, selectedBalance)).toLocaleString()}. <br/><br/>
                The excess will be deducted from your <span className="font-bold text-primary">Saved bucket</span>. Do you want to continue?
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setShowExcessConfirm(false)}
                  className="flex-1 py-3 text-on-surface-variant font-bold bg-surface-container hover:bg-surface-container-high rounded-lg"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleConfirm}
                  className="flex-1 py-3 text-on-warning font-bold bg-warning-container hover:bg-warning-container/80 rounded-lg"
                >
                  Pay & Deduct
                </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}
