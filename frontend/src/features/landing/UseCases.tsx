import React from 'react';
import { Landmark, FileSpreadsheet, ShieldAlert, Receipt } from 'lucide-react';

export const UseCases: React.FC = () => {
  const cases = [
    {
      icon: Receipt,
      title: 'Accounts Payable Automation',
      description: 'Stop typing invoice data manually into ERPs. Extract vendor IDs, due dates, line items, and totals in seconds with automated duplicate detection.',
      stat: '90% faster',
      statLabel: 'processing speed',
    },
    {
      icon: ShieldAlert,
      title: 'Audit & Compliance Readiness',
      description: 'Find any historical invoice from 3 years ago instantly by typing line item serial numbers, warranty terms, or subcontractor names.',
      stat: '100%',
      statLabel: 'searchable audit trail',
    },
    {
      icon: FileSpreadsheet,
      title: 'Spend & Procurement Analytics',
      description: 'Compare item-level prices across different vendors and quarters. Detect pricing changes on identical cloud instances or office supplies.',
      stat: '15-20%',
      statLabel: 'average cost visibility',
    },
    {
      icon: Landmark,
      title: 'Cross-Border VAT & Tax Reconciliation',
      description: 'Extract multi-rate VATs, MwSt, and reverse charges effortlessly, ensuring compliance across international business entities.',
      stat: '0 errors',
      statLabel: 'manual tax typos',
    },
  ];

  return (
    <section className="py-24 relative bg-slate-50/70 border-t border-slate-200/60">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-100/70 text-brand-800 text-xs font-semibold mb-3">
            <span>Enterprise Impact</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Built for Every Financial Workflow
          </h2>
          <p className="mt-3 text-slate-600 text-sm sm:text-base">
            From fast-growing startups to multinational enterprises managing thousands of monthly invoices.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {cases.map((c, i) => {
            const Icon = c.icon;
            return (
              <div 
                key={i} 
                className="bg-white rounded-3xl p-8 border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center">
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="text-right">
                      <span className="text-lg font-extrabold text-brand-600 block">{c.stat}</span>
                      <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">{c.statLabel}</span>
                    </div>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 mb-2">
                    {c.title}
                  </h3>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    {c.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
