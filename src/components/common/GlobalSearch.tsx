import React, { useState, useEffect } from 'react';
import { Search, X, User, Building2, CheckSquare, DollarSign, Sparkles } from 'lucide-react';
import { CRMService } from '../../services/crmService';
import { Customer, Property, Task, Transaction } from '../../types';

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (view: string, itemId?: string) => void;
}

export const GlobalSearch: React.FC<GlobalSearchProps> = ({ isOpen, onClose, onNavigate }) => {
  const [query, setQuery] = useState('');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    if (isOpen) {
      setCustomers(CRMService.getCustomers());
      setProperties(CRMService.getProperties());
      setTasks(CRMService.getTasks());
      setTransactions(CRMService.getTransactions());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const q = query.toLowerCase().trim();

  const filteredCustomers = q
    ? customers.filter(c => c.name.toLowerCase().includes(q) || c.phone.includes(q) || c.locationPreference.toLowerCase().includes(q))
    : [];

  const filteredProperties = q
    ? properties.filter(p => p.title.toLowerCase().includes(q) || p.code.toLowerCase().includes(q) || p.address.toLowerCase().includes(q) || p.ownerName.toLowerCase().includes(q))
    : [];

  const filteredTasks = q
    ? tasks.filter(t => t.title.toLowerCase().includes(q) || (t.customerName && t.customerName.toLowerCase().includes(q)))
    : [];

  const filteredTransactions = q
    ? transactions.filter(tr => tr.customerName.toLowerCase().includes(q) || tr.propertyTitle.toLowerCase().includes(q))
    : [];

  const hasResults = filteredCustomers.length > 0 || filteredProperties.length > 0 || filteredTasks.length > 0 || filteredTransactions.length > 0;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-start justify-center pt-16 px-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-150">
        <div className="p-4 border-b border-slate-100 flex items-center gap-3">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="Tìm tên khách, SĐT, mã BĐS, địa chỉ, công việc..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full text-base font-medium text-slate-800 placeholder-slate-400 focus:outline-none bg-transparent"
          />
          {query && (
            <button onClick={() => setQuery('')} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
              <X className="w-4 h-4" />
            </button>
          )}
          <button onClick={onClose} className="px-3 py-1.5 text-xs font-medium text-slate-500 bg-slate-100 hover:bg-slate-200 rounded-lg transition">
            Đóng ESC
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-4">
          {!query && (
            <div className="text-center py-8 text-slate-400 text-sm">
              <Sparkles className="w-8 h-8 mx-auto mb-2 text-indigo-400" />
              Gõ từ khóa để tìm kiếm toàn bộ hệ thống RealEstateOS...
            </div>
          )}

          {query && !hasResults && (
            <div className="text-center py-8 text-slate-500 text-sm">
              Không tìm thấy kết quả nào phù hợp với "<span className="font-semibold">{query}</span>"
            </div>
          )}

          {/* Customers */}
          {filteredCustomers.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" /> Khách hàng ({filteredCustomers.length})
              </div>
              <div className="space-y-1">
                {filteredCustomers.map(c => (
                  <div
                    key={c.id}
                    onClick={() => {
                      onNavigate('customers', c.id);
                      onClose();
                    }}
                    className="p-2.5 hover:bg-slate-50 rounded-xl cursor-pointer transition flex items-center justify-between group"
                  >
                    <div>
                      <div className="font-semibold text-slate-800 text-sm group-hover:text-emerald-600">{c.name}</div>
                      <div className="text-xs text-slate-500">{c.phone} • Nhu cầu: {c.propertyType} {c.locationPreference}</div>
                    </div>
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      {(c.budgetMax / 1000000000).toFixed(1)} Tỷ
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Properties */}
          {filteredProperties.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" /> Bất động sản ({filteredProperties.length})
              </div>
              <div className="space-y-1">
                {filteredProperties.map(p => (
                  <div
                    key={p.id}
                    onClick={() => {
                      onNavigate('properties', p.id);
                      onClose();
                    }}
                    className="p-2.5 hover:bg-slate-50 rounded-xl cursor-pointer transition flex items-center justify-between group"
                  >
                    <div>
                      <div className="font-semibold text-slate-800 text-sm group-hover:text-emerald-600 flex items-center gap-2">
                        <span className="text-xs px-1.5 py-0.5 font-mono bg-indigo-50 text-indigo-700 rounded font-bold">{p.code}</span>
                        {p.title}
                      </div>
                      <div className="text-xs text-slate-500">{p.address} • Chủ: {p.ownerName} ({p.ownerPhone})</div>
                    </div>
                    <span className="text-xs font-bold text-emerald-600">
                      {(p.price / 1000000000).toFixed(2)} Tỷ
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tasks */}
          {filteredTasks.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <CheckSquare className="w-3.5 h-3.5" /> Công việc ({filteredTasks.length})
              </div>
              <div className="space-y-1">
                {filteredTasks.map(t => (
                  <div
                    key={t.id}
                    onClick={() => {
                      onNavigate('tasks', t.id);
                      onClose();
                    }}
                    className="p-2.5 hover:bg-slate-50 rounded-xl cursor-pointer transition flex items-center justify-between group"
                  >
                    <div className="text-sm text-slate-800 group-hover:text-emerald-600 font-medium">
                      {t.title}
                    </div>
                    <span className="text-xs text-slate-400">{t.dueDate}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Transactions */}
          {filteredTransactions.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5" /> Giao dịch ({filteredTransactions.length})
              </div>
              <div className="space-y-1">
                {filteredTransactions.map(tr => (
                  <div
                    key={tr.id}
                    onClick={() => {
                      onNavigate('transactions', tr.id);
                      onClose();
                    }}
                    className="p-2.5 hover:bg-slate-50 rounded-xl cursor-pointer transition flex items-center justify-between group"
                  >
                    <div>
                      <div className="font-semibold text-slate-800 text-sm group-hover:text-emerald-600">{tr.customerName} - {tr.propertyTitle}</div>
                      <div className="text-xs text-slate-500">Giá trị: {(tr.dealValue / 1000000000).toFixed(2)} Tỷ • Hoa hồng: {(tr.netProfit / 1000000).toFixed(0)}Tr</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
