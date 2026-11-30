import React from 'react';
import { 
  Search, 
  Cpu, 
  ShieldCheck, 
  Zap, 
  FileSpreadsheet
} from 'lucide-react';

export const FeaturesGrid: React.FC = () => {
  const features = [
    {
      icon: Search,
      tag: 'Core Innovation',
      title: 'Full-Content Deep Search',
      description: 'Search beyond headers. Query any line item, SKU, serial number, terms, notes, or VAT breakdown in milliseconds across thousands of invoices.',
      gradient: 'from-brand-500/10 to-indigo-500/5',
      colSpan: 'lg:col-span-7',
    },
    {
      icon: Cpu,
      tag: 'Amazon Bedrock AI',
      title: 'Zero-Template Extraction',
      description: 'Adapts dynamically to any invoice format, multi-column layout, or handwriting without rigid regex templates.',
      gradient: 'from-purple-500/10 to-brand-500/5',
      colSpan: 'lg:col-span-5',
    },
    {
      icon: FileSpreadsheet,
      tag: 'Granular Data',
      title: 'Line Item & Tax Breakdown',
      description: 'Isolate line-item quantities, unit prices, discounts, sub-totals, and regional tax rates (VAT, GST, Sales Tax) automatically.',
      gradient: 'from-blue-500/10 to-brand-500/5',
      colSpan: 'lg:col-span-5',
    },
    {
      icon: ShieldCheck,
      tag: 'Enterprise Security',
      title: 'Private & Compliant Storage',
      description: 'Documents are encrypted at rest with AWS S3 KMS and private IAM role access. No external third-party training on your financial records.',
      gradient: 'from-emerald-500/10 to-brand-500/5',
      colSpan: 'lg:col-span-7',
    },
  ];

  return (
    <section id="features" className="py-24 relative bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-xs font-semibold mb-3">
            <Zap className="w-3.5 h-3.5" />
            <span>Built for Modern Finance</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Engineered for Precision & Speed
          </h2>
          <p className="mt-3 text-slate-600 text-sm sm:text-base">
            Everything your finance, auditing, and procurement teams need to eliminate manual data entry and find invoices instantly.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div
                key={idx}
                className={`relative rounded-3xl p-7 sm:p-8 bg-gradient-to-br ${feature.gradient} bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-brand-300 transition-all duration-300 group ${feature.colSpan}`}
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-brand-600/10 text-brand-600 flex items-center justify-center group-hover:bg-brand-600 group-hover:text-white transition-colors duration-200 shadow-sm">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-[11px] font-bold text-slate-500 bg-slate-100/90 px-3 py-1 rounded-full border border-slate-200/60">
                    {feature.tag}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-slate-900 group-hover:text-brand-700 transition-colors">
                  {feature.title}
                </h3>
                <p className="mt-2.5 text-slate-600 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
