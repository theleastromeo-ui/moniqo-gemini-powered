import { useState } from 'react';
import { Header } from '../components/Header';
import { useFinTrackStore } from '../store/useFinTrackStore';
import { CheckCircle, AlertTriangle, Edit2, Trash2, Check, Download, Plus, Info } from 'lucide-react';
import { cn } from '../lib/utils';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

export function Allocations() {
  const { rules, transactions, balances, deleteRule, updateRule, addTransfer, completeCycle, toggleRuleComplete } = useFinTrackStore();
  const navigate = useNavigate();
  
  const savedBalance = balances['Saved'] || 0;

  const [editingRule, setEditingRule] = useState<{ id: string, name: string, currentAmount: number } | null>(null);
  const [editAmountStr, setEditAmountStr] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [cycleConfirmOpen, setCycleConfirmOpen] = useState(false);
  const [ruleCompleteConfirmId, setRuleCompleteConfirmId] = useState<string | null>(null);
  const [editOverdraftDetails, setEditOverdraftDetails] = useState<{ newTarget: number, difference: number } | null>(null);
  const [editError, setEditError] = useState('');

  const handleDelete = (id: string, name: string) => {
    const hasExpenses = transactions.some(t => t.type === 'expense' && t.category === name);
    if (hasExpenses) {
      return;
    }
    setDeleteConfirmId(id);
  };

  const confirmDelete = () => {
    if (deleteConfirmId) {
      deleteRule(deleteConfirmId);
      setDeleteConfirmId(null);
    }
  };

  const handleEditConfirm = () => {
    if (!editingRule) return;
    setEditError('');
    const newTarget = parseFloat(editAmountStr);
    if (isNaN(newTarget) || newTarget <= 0) {
      setEditError('Please enter a valid amount.');
      return;
    }
    
    const difference = newTarget - editingRule.currentAmount;
    
    if (difference > 0) {
      if (savedBalance < difference) {
         setEditOverdraftDetails({ newTarget, difference });
         return;
      }
      addTransfer('Saved', editingRule.name, difference, `Increased budget offset`);
    } else if (difference < 0) {
      addTransfer(editingRule.name, 'Saved', Math.abs(difference), `Decreased budget offset`);
    }

    updateRule(editingRule.id, { amount: newTarget });
    setEditingRule(null);
  };

  const confirmEditOverdraft = () => {
    if (!editingRule || !editOverdraftDetails) return;
    addTransfer('Saved', editingRule.name, editOverdraftDetails.difference, `Increased budget offset`);
    updateRule(editingRule.id, { amount: editOverdraftDetails.newTarget });
    setEditingRule(null);
    setEditOverdraftDetails(null);
  };

  const downloadSummary = () => {
    const summary = {
      dateComplete: new Date().toISOString(),
      finalBalances: balances,
      rules: rules,
      transactions: transactions
    };
    
    const blob = new Blob([JSON.stringify(summary, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", url);
    dlAnchorElem.setAttribute("download", `budget_summary_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(dlAnchorElem);
    dlAnchorElem.click();
    document.body.removeChild(dlAnchorElem);
    URL.revokeObjectURL(url);
    toast.success('Summary downloaded successfully!');
  };

  const handleCompleteCycle = () => {
    setCycleConfirmOpen(true);
  };

  const confirmCycleAndDownload = () => {
    downloadSummary();
    completeCycle();
    setCycleConfirmOpen(false);
    toast.success('Budget cycle completed and summary downloaded!');
  };

  return (
    <div className="bg-background text-on-background min-h-screen pb-32">
      <Header />
      <main className="pt-20 px-container-padding max-w-md mx-auto">

        {/* Complete Cycle */}
        <section className="mb-section-gap">
          <div className="bg-primary-container/30 border border-primary/20 p-4 rounded-lg flex flex-col gap-3 shadow-sm">
             <div className="flex gap-3 items-start">
                <Info className="text-primary shrink-0 mt-0.5" size={20} />
                <div>
                   <p className="font-headline-md text-sm text-primary mb-0.5">Complete Budget Cycle?</p>
                   <p className="text-xs text-on-primary-container/80 leading-snug">
                     End cycle, save summary, and reset balances.
                   </p>
                </div>
             </div>
             <button 
               onClick={handleCompleteCycle}
               className="flex items-center justify-center gap-2 bg-primary text-on-primary py-2.5 rounded-lg font-bold text-sm hover:bg-primary/90 active:scale-95 transition-all"
             >
               <Download size={16} /> Complete and Download Summary
             </button>
          </div>
        </section>

        {/* Allocation List */}
        <section className="mb-section-gap">
          <div className="flex justify-between items-center mb-4">
             <h3 className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-widest">Active Rules Details</h3>
          </div>
          <div className="space-y-3">
            {rules.length === 0 ? (
              <div className="text-center py-10 bg-surface-container-lowest border border-outline-variant/30 rounded-xl shadow-sm">
                 <p className="text-body-lg text-on-surface mb-2 font-semibold">No rules yet</p>
                 <p className="text-body-sm text-on-surface-variant mb-6 px-4">Create your first allocation rule to start budgeting for specific categories.</p>
                 <button 
                   onClick={() => navigate('/add-allocation')} 
                   className="inline-flex items-center gap-2 bg-primary text-on-primary px-6 py-3 rounded-full font-bold active:scale-95 transition-transform shadow-sm"
                 >
                   <Plus size={18} /> Add Allocation Rule
                 </button>
              </div>
            ) : rules.map(a => {
              const currentBalance = balances[a.name] || 0;
              const hasExpenses = transactions.some(t => t.type === 'expense' && t.category === a.name);
              const isAutoCompleted = currentBalance <= 0 && hasExpenses;
              const isDone = isAutoCompleted || a.isCompleted;
              
              return (
                <div key={a.id} className={cn("p-4 rounded-lg shadow-[0px_4px_20px_rgba(26,31,44,0.05)] border flex flex-col gap-3 relative transition-colors", isDone ? "bg-surface-container/50 border-transparent opacity-75" : "bg-surface-container-lowest border-outline-variant/20")}>
                  <div className="flex justify-between items-start">
                    <div>
                      <p className={cn("font-body-lg font-semibold leading-tight", isDone ? "text-on-surface line-through" : "text-primary")}>{a.name}</p>
                      <p className="text-xs text-on-surface-variant font-data-mono mt-1">Target: ₱{Number(a.amount || 0).toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                      {isDone ? (
                        <div className="flex items-center gap-1 text-success text-xs font-bold uppercase tracking-widest">
                          <CheckCircle size={14} /> {a.isCompleted ? 'Done' : 'Completed'}
                        </div>
                      ) : (
                        <p className={cn("font-data-mono font-bold", currentBalance < 0 ? "text-error" : "text-primary")}>
                          Bal: ₱{Number(currentBalance || 0).toLocaleString()}
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex gap-2 border-t border-outline-variant/20 pt-3 flex-wrap">
                    {!isDone && (
                      <button 
                        onClick={() => {
                          setRuleCompleteConfirmId(a.id);
                        }}
                        className="flex-1 whitespace-nowrap min-w-[80px] flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-bold active:scale-95 transition-transform bg-secondary-container text-on-secondary-container"
                      >
                        <Check size={16}/> Complete
                      </button>
                    )}
                    {!hasExpenses && !isDone && (
                       <>
                          <button 
                            onClick={() => {
                              setEditingRule({ id: a.id, name: a.name, currentAmount: a.amount });
                              setEditAmountStr(a.amount.toString());
                            }}
                            className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-primary-container text-on-primary-container rounded-lg text-sm font-bold active:scale-95 transition-transform"
                          >
                            <Edit2 size={16} /> Edit
                          </button>
                          <button 
                            onClick={() => handleDelete(a.id, a.name)}
                            className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-error-container text-error rounded-lg text-sm font-bold active:scale-95 transition-transform"
                          >
                            <Trash2 size={16} /> Delete
                          </button>
                       </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-6 bg-surface-container/50 border border-outline-variant/30 rounded-lg p-4 flex gap-3 items-start">
            <Info className="text-primary shrink-0 mt-0.5" size={18} />
            <p className="font-body-sm text-on-surface-variant text-sm leading-relaxed">
              To create a new allocation rule, use the global <strong className="font-bold text-on-surface">"+"</strong> action button in the bottom right corner of the dashboard screen.
            </p>
          </div>
        </section>
      </main>

      {/* Delete Confirm Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
           <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-lg p-6 shadow-xl w-full max-w-sm">
              <h3 className="font-headline-md text-error mb-2">Delete Rule?</h3>
              <p className="text-sm text-on-surface-variant mb-6">Are you sure you want to permanently delete this allocation rule? This action cannot be undone.</p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setDeleteConfirmId(null)}
                  className="flex-1 py-3 text-on-surface-variant font-bold bg-surface-container hover:bg-surface-container-high rounded-lg"
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmDelete}
                  className="flex-1 py-3 text-on-error font-bold bg-error hover:bg-error/90 rounded-lg"
                >
                  Delete
                </button>
              </div>
           </div>
        </div>
      )}

      {/* Complete Cycle Confirm Modal */}
      {cycleConfirmOpen && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
           <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-lg p-6 shadow-xl w-full max-w-sm">
              <h3 className="font-headline-md text-primary mb-2">Complete Budget Cycle?</h3>
              <p className="text-sm text-on-surface-variant mb-6">This action will end your current budget cycle, reset all balances, but keep your rules. Do you wish to continue and download your summary?</p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setCycleConfirmOpen(false)}
                  className="flex-1 py-3 text-on-surface-variant font-bold bg-surface-container hover:bg-surface-container-high rounded-lg"
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmCycleAndDownload}
                  className="flex-1 py-3 text-on-primary font-bold bg-primary hover:bg-primary/90 rounded-lg"
                >
                  Confirm
                </button>
              </div>
           </div>
        </div>
      )}

      {/* Rule Complete Confirm Modal */}
      {ruleCompleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
           <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-lg p-6 shadow-xl w-full max-w-sm">
              <h3 className="font-headline-md text-primary mb-2">Mark Complete?</h3>
              <p className="text-sm text-on-surface-variant mb-6">Are you sure you want to mark this complete? This action cannot be undone.</p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setRuleCompleteConfirmId(null)}
                  className="flex-1 py-3 text-on-surface-variant font-bold bg-surface-container hover:bg-surface-container-high rounded-lg"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    toggleRuleComplete(ruleCompleteConfirmId);
                    setRuleCompleteConfirmId(null);
                    toast.success('Rule marked as complete!');
                  }}
                  className="flex-1 py-3 text-on-primary font-bold bg-primary hover:bg-primary/90 rounded-lg"
                >
                  Confirm
                </button>
              </div>
           </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingRule && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
           <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-lg p-6 shadow-xl w-full max-w-sm">
              <h3 className="font-headline-md text-on-surface mb-2">Edit {editingRule.name} target</h3>
              
              {!editOverdraftDetails ? (
                <>
                  <p className="text-xs text-on-surface-variant mb-6">Changing the target will immediately update the budget offset against your Saved pool.</p>
                  
                  <div className="mb-6">
                    <input 
                      type="number"
                      value={editAmountStr}
                      onChange={e => setEditAmountStr(e.target.value)}
                      className="w-full bg-surface-container p-4 rounded-lg font-data-mono text-xl text-primary outline-none focus:ring-2 focus:ring-primary"
                      autoFocus
                    />
                    {editError && <p className="text-error text-xs mt-2">{editError}</p>}
                  </div>

                  <div className="flex gap-3">
                    <button 
                      onClick={() => { setEditingRule(null); setEditError(''); }}
                      className="flex-1 py-3 text-on-surface-variant font-bold bg-surface-container hover:bg-surface-container-high rounded-lg"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={handleEditConfirm}
                      className="flex-1 py-3 text-on-primary font-bold bg-primary hover:bg-primary/90 rounded-lg"
                    >
                      Confirm
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="bg-error-container/20 p-4 rounded-lg mb-6 border border-error/30 flex flex-col gap-2 relative">
                    <AlertTriangle className="text-error" size={20} />
                    <p className="text-sm text-on-surface-variant">
                      <strong className="text-error">Insufficient Saved funds</strong><br/>
                      To cover this increase, changes will cause the Saved bucket to go into deficit. 
                      Do you want to continue?
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <button 
                      onClick={() => setEditOverdraftDetails(null)}
                      className="flex-1 py-3 text-on-surface-variant font-bold bg-surface-container hover:bg-surface-container-high rounded-lg"
                    >
                      Back
                    </button>
                    <button 
                      onClick={confirmEditOverdraft}
                      className="flex-1 py-3 text-on-error font-bold bg-error hover:bg-error/90 rounded-lg"
                    >
                      Use Deficit
                    </button>
                  </div>
                </>
              )}
           </div>
        </div>
      )}
    </div>
  );
}
