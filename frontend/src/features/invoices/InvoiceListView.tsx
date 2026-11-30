import React, { useState } from 'react';
import { 
  Search, 
  UploadCloud, 
  Trash2 
} from 'lucide-react';
import { InvoiceRecord } from '../../types';

interface InvoiceListViewProps {
  onOpenUpload: () => void;
}

const MOCK_INVOICES: InvoiceRecord[] = [
  {
    id: 'inv-01',
    invoiceNumber: 'INV-2024-8842',
    vendorName: 'Amazon Web Services (AWS)',
    issueDate: '2024-08-15',
    dueDate: '2024-09-15',
    currency: 'USD',
    subtotal: 1474.00,
    taxAmount: 368.50,
    totalAmount: 1842.50,
    status: 'processed',
    confidenceScore: 99.6,
    fileKey: 'invoices/2024/08/aws-august.pdf',
    lineItems: [
      { id: 'li-1', description: 'Amazon EC2 compute instances - US-East', quantity: 4, unitPrice: 235.00, amount: 940.00 },
      { id: 'li-2', description: 'Amazon S3 Standard Storage & Data Transfer', quantity: 1, unitPrice: 534.00, amount: 534.00 },
    ],
  },
  {
    id: 'inv-02',
    invoiceNumber: 'INV-990231',
    vendorName: 'Dell Technologies Enterprise',
    issueDate: '2024-07-22',
    dueDate: '2024-08-22',
    currency: 'USD',
    subtotal: 6844.50,
    taxAmount: 1605.50,
    totalAmount: 8450.00,
    status: 'processed',
    confidenceScore: 99.8,
    fileKey: 'invoices/2024/07/dell-workstations.pdf',
    lineItems: [
      { id: 'li-3', description: 'Dell Precision 5680 Workstation i9 64GB', quantity: 2, unitPrice: 3600.00, amount: 7200.00 },
      { id: 'li-4', description: 'Extended 3-Year ProSupport Plus Warranty', quantity: 2, unitPrice: 625.00, amount: 1250.00 },
    ],
  },
  {
    id: 'inv-03',
    invoiceNumber: 'DD-55102',
    vendorName: 'Datadog Observability Corp',
    issueDate: '2024-07-31',
    dueDate: '2024-08-31',
    currency: 'USD',
    subtotal: 620.00,
    taxAmount: 0.00,
    totalAmount: 620.00,
    status: 'processed',
    confidenceScore: 98.9,
    fileKey: 'invoices/2024/07/datadog-apm.pdf',
    lineItems: [
      { id: 'li-5', description: 'Infrastructure Pro Host Units', quantity: 25, unitPrice: 15.00, amount: 375.00 },
      { id: 'li-6', description: 'APM & Continuous Profiler Ingest', quantity: 1, unitPrice: 245.00, amount: 245.00 },
    ],
  },
  {
    id: 'inv-04',
    invoiceNumber: 'GCP-009941',
    vendorName: 'Google Cloud EMEA Ltd',
    issueDate: '2024-06-30',
    dueDate: '2024-07-30',
    currency: 'USD',
    subtotal: 2600.33,
    taxAmount: 520.07,
    totalAmount: 3120.40,
    status: 'processed',
    confidenceScore: 99.2,
    fileKey: 'invoices/2024/06/google-cloud.pdf',
    lineItems: [
      { id: 'li-7', description: 'Google Kubernetes Engine (GKE) Cluster Management', quantity: 1, unitPrice: 1420.00, amount: 1420.00 },
      { id: 'li-8', description: 'BigQuery Analysis & Storage Units', quantity: 1, unitPrice: 1180.33, amount: 1180.33 },
    ],
  },
];

export const InvoiceListView: React.FC<InvoiceListViewProps> = ({ onOpenUpload }) => {
  const [invoices, setInvoices] = useState<InvoiceRecord[]>(MOCK_INVOICES);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceRecord | null>(null);

  const filtered = invoices.filter((inv) =>
    inv.vendorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = (id: string) => {
    setInvoices(invoices.filter((i) => i.id !== id));
    if (selectedInvoice?.id === id) {
      setSelectedInvoice(null);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Invoices</h2>
          <p className="text-xs text-slate-500">Manage and inspect AI-extracted invoices</p>
        </div>
        <button
          onClick={onOpenUpload}
          className="px-4 py-2.5 rounded-xl bg-brand-600 text-white text-xs font-bold shadow-md shadow-brand-500/30 hover:bg-brand-700 transition-colors flex items-center gap-2 self-start sm:self-auto"
        >
          <UploadCloud className="w-4 h-4" />
          <span>Upload Invoices</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200 flex flex-col sm:flex-row gap-3 items-center justify-between shadow-sm">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter by vendor or invoice number..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:bg-white"
          />
        </div>

        <div className="text-xs font-semibold text-slate-500">
          Showing {filtered.length} of {invoices.length} invoices
        </div>
      </div>

      {/* Table & Detail Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Table Column */}
        <div className={`${selectedInvoice ? 'lg:col-span-7' : 'lg:col-span-12'} bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                <tr>
                  <th className="p-3.5">Vendor</th>
                  <th className="p-3.5">Invoice #</th>
                  <th className="p-3.5">Date</th>
                  <th className="p-3.5 text-right">Total</th>
                  <th className="p-3.5 text-center">Confidence</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((inv) => (
                  <tr 
                    key={inv.id} 
                    onClick={() => setSelectedInvoice(inv)}
                    className={`cursor-pointer transition-colors ${
                      selectedInvoice?.id === inv.id ? 'bg-brand-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="p-3.5 font-bold text-slate-800">{inv.vendorName}</td>
                    <td className="p-3.5 font-mono text-slate-600">{inv.invoiceNumber}</td>
                    <td className="p-3.5 text-slate-500">{inv.issueDate}</td>
                    <td className="p-3.5 text-right font-mono font-bold text-slate-900">
                      ${inv.totalAmount.toFixed(2)}
                    </td>
                    <td className="p-3.5 text-center">
                      <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        {inv.confidenceScore}%
                      </span>
                    </td>
                    <td className="p-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => handleDelete(inv.id)}
                        title="Delete invoice"
                        className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Selected Invoice Detail Pane */}
        {selectedInvoice && (
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">{selectedInvoice.vendorName}</h3>
                <span className="text-[11px] font-mono text-slate-500">{selectedInvoice.invoiceNumber}</span>
              </div>
              <button
                onClick={() => setSelectedInvoice(null)}
                className="text-xs font-semibold text-slate-400 hover:text-slate-700"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 bg-slate-50 rounded-xl">
                <span className="text-[10px] text-slate-400 font-semibold block">DATE</span>
                <span className="font-bold text-slate-800">{selectedInvoice.issueDate}</span>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-xl">
                <span className="text-[10px] text-slate-400 font-semibold block">TOTAL AMOUNT</span>
                <span className="font-extrabold text-brand-700 font-mono">${selectedInvoice.totalAmount.toFixed(2)}</span>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-xl">
                <span className="text-[10px] text-slate-400 font-semibold block">SUBTOTAL</span>
                <span className="font-mono text-slate-700">${selectedInvoice.subtotal.toFixed(2)}</span>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-xl">
                <span className="text-[10px] text-slate-400 font-semibold block">TAX</span>
                <span className="font-mono text-slate-700">${selectedInvoice.taxAmount.toFixed(2)}</span>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-700 mb-2">Extracted Line Items</h4>
              <div className="space-y-2">
                {selectedInvoice.lineItems.map((item) => (
                  <div key={item.id} className="p-2.5 rounded-xl border border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-semibold text-slate-800">{item.description}</p>
                      <span className="text-[10px] text-slate-400">Qty: {item.quantity} × ${item.unitPrice.toFixed(2)}</span>
                    </div>
                    <span className="font-mono font-bold text-slate-900">${item.amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
};
