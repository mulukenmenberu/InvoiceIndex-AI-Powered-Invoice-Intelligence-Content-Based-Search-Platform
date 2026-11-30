import React from 'react';
import { 
  FileText, 
  Search, 
  UploadCloud, 
  CheckCircle2, 
  DollarSign, 
  ArrowRight
} from 'lucide-react';

interface OverviewViewProps {
  onNavigateInvoices: () => void;
  onNavigateSearch: () => void;
  onOpenUpload: () => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  onNavigateInvoices,
  onNavigateSearch,
  onOpenUpload,
}) => {
  const stats = [
    { label: 'Total Invoices', value: '1,284', change: '+14% this month', icon: FileText, color: 'text-brand-600', bg: 'bg-brand-50' },
    { label: 'Total Value Indexed', value: '$418,290', change: 'Across 48 vendors', icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Extraction Accuracy', value: '99.8%', change: 'Amazon Bedrock AI', icon: CheckCircle2, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Search Index Tokens', value: '62,490', change: 'Line-items & taxes', icon: Search, color: 'text-purple-600', bg: 'bg-purple-50' },
  ];

  const recentInvoices = [
    { id: '1', vendor: 'Amazon Web Services', invoiceNumber: 'INV-2024-8842', date: '2024-08-15', total: '$1,842.50', status: 'processed' },
    { id: '2', vendor: 'Dell Technologies Enterprise', invoiceNumber: 'INV-990231', date: '2024-07-22', total: '$8,450.00', status: 'processed' },
    { id: '3', vendor: 'Datadog Observability Corp', invoiceNumber: 'DD-55102', date: '2024-07-31', total: '$620.00', status: 'processed' },
    { id: '4', vendor: 'Google Cloud EMEA Ltd', invoiceNumber: 'GCP-009941', date: '2024-06-30', total: '$3,120.40', status: 'processed' },
  ];

  return (
    <div className="space-y-6">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-brand-900 via-brand-800 to-indigo-950 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-lg">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-brand-600/20 to-transparent pointer-events-none" />
        <div className="relative z-10 max-w-xl">
          <span className="text-xs font-bold text-brand-300 uppercase tracking-wider mb-2 block">
            Workspace Intelligence
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome to InvoiceIndex
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-brand-100/90 leading-relaxed">
            Your document indexing pipeline is operating normally. Upload PDF or image invoices to trigger zero-template extraction and full-content search.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              onClick={onOpenUpload}
              className="px-4 py-2 rounded-xl bg-white text-brand-900 text-xs font-bold shadow hover:bg-brand-50 transition-colors flex items-center gap-1.5"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              <span>Upload New Invoice</span>
            </button>
            <button
              onClick={onNavigateSearch}
              className="px-4 py-2 rounded-xl bg-brand-800/80 text-white text-xs font-semibold border border-brand-700/80 hover:bg-brand-700/80 transition-colors flex items-center gap-1.5"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Query Line Items</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, idx) => {
          const Icon = s.icon;
          return (
            <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-500">{s.label}</span>
                <div className={`w-8 h-8 rounded-xl ${s.bg} ${s.color} flex items-center justify-center`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-extrabold text-slate-900">{s.value}</div>
              <div className="text-[11px] font-medium text-slate-400 mt-1">{s.change}</div>
            </div>
          );
        })}
      </div>

      {/* Recent Activity Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Recent Invoice Ingests</h3>
            <p className="text-xs text-slate-400">Processed by Amazon Bedrock extraction pipeline</p>
          </div>
          <button
            onClick={onNavigateInvoices}
            className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
              <tr>
                <th className="p-3.5">Vendor</th>
                <th className="p-3.5">Invoice Number</th>
                <th className="p-3.5">Date</th>
                <th className="p-3.5 text-right">Amount</th>
                <th className="p-3.5 text-center">AI Extraction</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentInvoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50/60">
                  <td className="p-3.5 font-bold text-slate-800">{inv.vendor}</td>
                  <td className="p-3.5 font-mono text-slate-600">{inv.invoiceNumber}</td>
                  <td className="p-3.5 text-slate-500">{inv.date}</td>
                  <td className="p-3.5 text-right font-mono font-bold text-slate-900">{inv.total}</td>
                  <td className="p-3.5 text-center">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3" />
                      Extracted
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
