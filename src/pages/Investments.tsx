import { Header } from '../components/Header';
import { TrendingUp, PieChart, ArrowUpRight } from 'lucide-react';

export function Investments() {
  return (
    <div className="bg-background text-on-background min-h-screen pb-32">
      <Header title="Investments" />
      <main className="pt-20 px-container-padding max-w-md mx-auto w-full">
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-6">
            <TrendingUp size={40} />
          </div>
          <h2 className="font-headline-md text-2xl mb-2 text-on-background">Portfolio Coming Soon</h2>
          <p className="text-on-surface-variant max-w-xs">
            We are working on integrating with major exchanges to track your stock and crypto holdings automatically.
          </p>
        </div>

        <section className="space-y-4">
           <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/30 flex items-center gap-4 opacity-70">
              <div className="p-3 bg-primary-container text-primary rounded-xl">
                 <PieChart size={24} />
              </div>
              <div className="flex-1 text-left">
                 <p className="text-sm font-bold opacity-50">Crypto Allocation</p>
                 <p className="text-xs text-on-surface-variant">Integration placeholder</p>
              </div>
              <ArrowUpRight size={20} className="text-on-surface-variant/30" />
           </div>
           
           <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/30 flex items-center gap-4 opacity-70">
              <div className="p-3 bg-secondary-container text-secondary rounded-xl">
                 <TrendingUp size={24} />
              </div>
              <div className="flex-1 text-left">
                 <p className="text-sm font-bold opacity-50">Stock Market</p>
                 <p className="text-xs text-on-surface-variant">Integration placeholder</p>
              </div>
              <ArrowUpRight size={20} className="text-on-surface-variant/30" />
           </div>
        </section>
      </main>
    </div>
  );
}
