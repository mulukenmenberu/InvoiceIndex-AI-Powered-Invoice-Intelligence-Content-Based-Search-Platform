import React, { useState } from 'react';
import { Search, Filter } from 'lucide-react';

export const SearchConsoleView: React.FC = () => {
  const [query, setQuery] = useState('Compute Instances');
  const [vendorFilter, setVendorFilter] = useState('all');

  const results = [
    {
      id: 'res-1',
      invoiceNumber: 'INV-2026-8842',
      vendor: 'Amazon Web Services (AWS)',
      total: '$1,842.50',
      matchType: 'Line Item Description',
      snippet: 'Amazon EC2 compute instances - US-East (Qty: 4, Total: $940.00)',
      date: '2026-08-15',
    },
    {
      id: 'res-2',
      invoiceNumber: 'GCP-009941',
      vendor: 'Google Cloud EMEA Ltd',
      total: '$3,120.40',
      matchType: 'Product Line Item',
      snippet: 'Google Kubernetes Engine (GKE) Cluster Management & Compute Units',
      date: '2026-06-30',
    },
  ];

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div>
        <h2 className="text-xl font-extrabold text-slate-900">Content-Based Search</h2>
        <p className="text-xs text-slate-500">
          Query across full text, raw descriptions, VAT rates, and line items
        </p>
      </div>

      {/* Search Input Box */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="relative">
          <Search className="w-5 h-5 text-brand-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search across all invoices: '19% VAT', 'Precision i9', 'EC2', 'Annual subscription'..."
            className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:bg-white transition-all"
          />
        </div>

        {/* Quick Filters */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="font-semibold text-slate-500 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" />
            Vendor:
          </span>
          {['all', 'AWS', 'Dell', 'Datadog', 'Google Cloud'].map((v) => (
            <button
              key={v}
              onClick={() => setVendorFilter(v)}
              className={`px-3 py-1 rounded-full border transition-all capitalize ${
                vendorFilter === v
                  ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-brand-300'
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* Results List */}
      <div className="space-y-3">
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          Found {results.length} Matching Documents
        </div>

        {results.map((item) => (
          <div key={item.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-brand-300 transition-colors">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded-full border border-brand-200 inline-block mb-1.5">
                  Matched via {item.matchType}
                </span>
                <h3 className="text-sm font-extrabold text-slate-900">{item.vendor}</h3>
                <span className="text-xs font-mono text-slate-500">{item.invoiceNumber}</span>
              </div>
              <div className="text-right">
                <span className="text-sm font-extrabold text-slate-900 block font-mono">{item.total}</span>
                <span className="text-[11px] text-slate-400">{item.date}</span>
              </div>
            </div>

            <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-700">
              <strong className="text-brand-700">Extracted snippet: </strong>
              {item.snippet}
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
