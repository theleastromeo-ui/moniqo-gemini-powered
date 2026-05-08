import { Header } from '../components/Header';
import { useFinTrackStore } from '../store/useFinTrackStore';
import { ArrowDownRight, ArrowUpRight, ChevronRight, Download, Search, Filter, RefreshCcw } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '../lib/utils';
import { useState } from 'react';
import { toast } from 'sonner';

export function History() {
  const { transactions } = useFinTrackStore();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  
  const [filterType, setFilterType] = useState<'all' | 'expense' | 'budget' | 'transfer'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const toggleExpand = (id: string, type: string) => {
    if (type !== 'budget') return;
    setExpandedId(prev => prev === id ? null : id);
  };

  const filteredTransactions = transactions.filter(t => {
    if (filterType !== 'all' && t.type !== filterType) return false;
    if (searchQuery) {
       const q = searchQuery.toLowerCase();
       if (!t.title.toLowerCase().includes(q)) {
         if (t.type === 'expense' && !t.category.toLowerCase().includes(q)) return false;
         if (t.type === 'transfer' && !t.fromCategory.toLowerCase().includes(q) && !t.toCategory.toLowerCase().includes(q)) return false;
         if (t.type === 'budget') return false;
       }
    }
    return true;
  });

  const handleExport = () => {
    const headers = ['Date', 'Type', 'Title', 'Amount', 'Category/Details'];
    const rows = filteredTransactions.map(t => {
      const date = format(new Date(t.date), 'yyyy-MM-dd HH:mm:ss');
      let details = '';
      if (t.type === 'budget') details = 'Deposit (' + t.splits.map(s => `${s.category}: ${s.amount}`).join(' | ') + ')';
      else if (t.type === 'expense') details = t.category;
      else if (t.type === 'transfer') details = `${t.fromCategory} -> ${t.toCategory}`;
      
      return [
        date, 
        t.type, 
        `"${t.title.replace(/"/g, '""')}"`, 
        t.amount.toString(), 
        `"${details.replace(/"/g, '""')}"`
      ].join(',');
    });
    const csvStr = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvStr], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fintrack-export-${format(new Date(), 'yyyyMMdd-HHmmss')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('History exported successfully!');
  };

  return (
    <div className="bg-background text-on-background min-h-screen pb-32">
      <Header />
      <main className="px-container-padding pt-20 max-w-md mx-auto">
        <div className="mb-section-gap flex justify-between items-end">
          <div>
            <h1 className="font-headline-md text-headline-md text-on-surface">History</h1>
            <p className="font-body-sm text-body-sm text-on-surface-variant">Review all your movements.</p>
          </div>
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 bg-primary-container text-on-primary text-sm px-3 py-2 rounded-lg font-bold active:scale-95 transition-transform"
          >
            <Download size={16} /> Export
          </button>
        </div>

        <div className="mb-6 space-y-3">
          <div className="flex bg-surface-container-lowest border border-outline-variant/30 rounded-lg p-2 items-center gap-2">
            <Search size={20} className="text-on-surface-variant ml-2" />
            <input 
              type="text" 
              placeholder="Search history..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none outline-none flex-1 font-body-sm text-on-surface placeholder:text-on-surface-variant"
            />
          </div>
          <div className="flex gap-2 bg-surface-container p-1 rounded-lg overflow-x-auto">
            {(['all', 'budget', 'expense', 'transfer'] as const).map(type => (
              <button 
                key={type}
                onClick={() => setFilterType(type)}
                className={cn(
                  "flex-none px-3 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors",
                  filterType === type ? "bg-surface-container-lowest text-primary shadow-sm" : "text-on-surface-variant hover:bg-surface-container-high"
                )}
              >
                {type === 'budget' ? 'Deposit' : type}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-stack-gap">
          {filteredTransactions.length === 0 ? (
            <div className="text-center bg-surface-container-lowest p-8 rounded-lg border border-outline-variant/30 text-on-surface-variant">
              No logs matched your criteria.
            </div>
          ) : filteredTransactions.map(t => (
            <div key={t.id} onClick={() => toggleExpand(t.id, t.type)} className={cn("bg-surface-container-lowest rounded-lg border border-outline-variant/30 shadow-[0px_4px_20px_rgba(26,31,44,0.05)] transition-all", t.type === 'budget' ? "cursor-pointer" : "")}>
              <div className="p-4 flex items-center gap-4">
                <div className={cn(
                  "w-12 h-12 shrink-0 rounded-lg flex items-center justify-center",
                  t.type === 'expense' ? 'bg-error-container/20 text-error' : 
                  t.type === 'transfer' ? 'bg-secondary-container/20 text-secondary' :
                  'bg-primary-container/20 text-primary'
                )}>
                  {t.type === 'expense' ? <ArrowDownRight size={24} /> : 
                   t.type === 'transfer' ? <RefreshCcw size={20} /> :
                   <ArrowUpRight size={24} />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start gap-2">
                    <h4 className="font-body-lg font-semibold text-on-surface leading-tight truncate">{t.title}</h4>
                    <span className={cn("font-data-mono text-[15px] font-bold whitespace-nowrap", t.type === 'expense' ? 'text-error' : t.type === 'transfer' ? 'text-secondary' : 'text-primary')}>
                      {t.type === 'expense' ? '-' : t.type === 'transfer' ? '~' : '+'}₱{Number(t.amount || 0).toLocaleString(undefined, {minimumFractionDigits:2})}
                    </span>
                  </div>
                  <div className="flex justify-between items-center mt-1">
                    <span className="font-label-caps text-[10px] uppercase text-on-surface-variant px-2 py-0.5 bg-surface-container rounded truncate max-w-[150px]">
                      {t.type === 'expense' ? t.category : 
                       t.type === 'transfer' ? `${t.fromCategory} → ${t.toCategory}` :
                       'Deposit'}
                    </span>
                    <span className="text-[11px] text-on-surface-variant whitespace-nowrap flex items-center gap-1">
                      {format(new Date(t.date), 'MMM dd, h:mm a')}
                      {t.type === 'budget' && <ChevronRight size={14} className={cn("transition-transform", expandedId === t.id ? "rotate-90" : "")} />}
                    </span>
                  </div>
                </div>
              </div>
              
              {t.type === 'budget' && expandedId === t.id && (
                <div className="px-4 pb-4 pt-1 bg-surface-container-lowest border-t border-outline-variant/10">
                  <p className="text-[10px] font-label-caps uppercase text-on-surface-variant mb-2">Automated Splits applied</p>
                  <div className="space-y-1">
                    {t.splits.map((s, idx) => (
                      <div key={idx} className="flex justify-between text-sm">
                        <span className="text-on-surface-variant">{s.category}</span>
                        <span className="font-data-mono text-primary font-medium">+₱{Number(s.amount || 0).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
