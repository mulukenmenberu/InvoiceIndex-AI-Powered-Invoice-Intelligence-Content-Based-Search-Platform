import React from 'react';
import { UploadCloud, BrainCircuit, SearchCheck } from 'lucide-react';

export const HowItWorks: React.FC = () => {
  const steps = [
    {
      step: '01',
      icon: UploadCloud,
      title: 'Upload Invoices Seamlessly',
      description: 'Drag and drop single invoices or batch uploads in PDF, PNG, or JPG formats. Encrypted instantly to private S3 storage.',
      badge: 'Multi-Format Support',
    },
    {
      step: '02',
      icon: BrainCircuit,
      title: 'AI Extracts Structured Intelligence',
      description: 'Amazon Bedrock multi-modal models analyze the document layout, reading vendors, taxes, line items, and totals with 99.8% precision.',
      badge: 'Zero OCR Templates',
    },
    {
      step: '03',
      icon: SearchCheck,
      title: 'Search Across Entire Content',
      description: 'Ask natural questions or query specific parts, descriptions, or vendors. Get exact matching snippets and confidence metrics immediately.',
      badge: 'Instant Retrieval',
    },
  ];

  return (
    <section id="how-it-works" className="py-24 relative bg-slate-50/70 border-y border-slate-200/60">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-100/70 text-brand-800 text-xs font-semibold mb-3">
            <span>Simple 3-Step Flow</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            How InvoiceLens Works
          </h2>
          <p className="mt-3 text-slate-600 text-sm sm:text-base">
            From raw, messy documents to queryable financial intelligence in under three seconds.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {steps.map((item, index) => {
            const Icon = item.icon;
            return (
              <div 
                key={index} 
                className="relative bg-white rounded-3xl p-8 border border-slate-200 shadow-sm hover:shadow-lg transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-3xl font-extrabold text-slate-200 group-hover:text-brand-300 font-mono">
                      {item.step}
                    </span>
                    <span className="text-[11px] font-bold text-brand-700 bg-brand-50 px-2.5 py-1 rounded-full border border-brand-200">
                      {item.badge}
                    </span>
                  </div>

                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 to-brand-400 text-white flex items-center justify-center mb-5 shadow-md shadow-brand-500/20">
                    <Icon className="w-6 h-6" />
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 mb-2">
                    {item.title}
                  </h3>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.description}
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
