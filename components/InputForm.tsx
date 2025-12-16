import React, { useState, useEffect } from 'react';
import { Transaction, TransactionStatus } from '../types';
import { DEPARTMENT_OPTIONS, STATUS_OPTIONS } from '../constants';

interface InputFormProps {
  onSave: (transaction: Transaction) => Promise<boolean>;
  lastBalance: number;
}

const InputForm: React.FC<InputFormProps> = ({ onSave, lastBalance }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<Partial<Transaction>>({
    date: new Date().toISOString().split('T')[0],
    status: TransactionStatus.WITHDRAW,
    item: '',
    income: 0,
    expense: 0,
    balance: lastBalance,
    person: '',
    department: DEPARTMENT_OPTIONS[0],
    remark: ''
  });

  // Auto-calculate balance when income/expense changes
  useEffect(() => {
    const inc = Number(formData.income) || 0;
    const exp = Number(formData.expense) || 0;
    setFormData(prev => ({
      ...prev,
      balance: lastBalance + inc - exp
    }));
  }, [formData.income, formData.expense, lastBalance]);

  const handleChange = (field: keyof Transaction, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const newTransaction: Transaction = {
      id: Date.now().toString(),
      date: formData.date!,
      status: formData.status!,
      item: formData.item || '',
      income: Number(formData.income) || 0,
      expense: Number(formData.expense) || 0,
      balance: Number(formData.balance) || 0,
      person: formData.person || '',
      department: formData.department!,
      remark: formData.remark || '',
      timestamp: Date.now()
    };

    const success = await onSave(newTransaction);
    if (success) {
      // Reset critical fields but keep date/dept for convenience
      setFormData(prev => ({
        ...prev,
        item: '',
        income: 0,
        expense: 0,
        person: '',
        remark: ''
      }));
      alert('บันทึกข้อมูลเรียบร้อย');
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pb-20">
      <div className="bg-muji-card p-5 rounded-2xl shadow-sm border border-muji-border">
        <h2 className="text-lg font-semibold text-muji-accent mb-4 border-b border-muji-border pb-2">
          ลงรายการใหม่
        </h2>

        {/* Date */}
        <div className="mb-3">
          <label className="block text-sm text-muji-subtext mb-1">วันที่</label>
          <input
            type="date"
            required
            className="w-full bg-muji-bg border border-muji-border rounded-lg p-3 text-muji-text focus:outline-none focus:border-muji-accent"
            value={formData.date}
            onChange={(e) => handleChange('date', e.target.value)}
          />
        </div>

        {/* Status */}
        <div className="mb-3">
          <label className="block text-sm text-muji-subtext mb-1">สถานะ</label>
          <div className="relative">
            <select
              required
              className="w-full bg-muji-bg border border-muji-border rounded-lg p-3 text-muji-text appearance-none focus:outline-none focus:border-muji-accent"
              value={formData.status}
              onChange={(e) => handleChange('status', e.target.value as TransactionStatus)}
            >
              {STATUS_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-muji-text">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
            </div>
          </div>
        </div>

        {/* Item */}
        <div className="mb-3">
          <label className="block text-sm text-muji-subtext mb-1">รายการ</label>
          <input
            type="text"
            required
            placeholder="เช่น ซื้อของเยี่ยมไข้"
            className="w-full bg-muji-bg border border-muji-border rounded-lg p-3 text-muji-text focus:outline-none focus:border-muji-accent"
            value={formData.item}
            onChange={(e) => handleChange('item', e.target.value)}
          />
        </div>

        {/* Financials Grid */}
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className="block text-sm text-muji-subtext mb-1">รับ (บาท)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              className="w-full bg-muji-bg border border-muji-border rounded-lg p-3 text-green-700 font-medium focus:outline-none focus:border-muji-accent"
              value={formData.income || ''}
              onChange={(e) => handleChange('income', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm text-muji-subtext mb-1">จ่าย (บาท)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              className="w-full bg-muji-bg border border-muji-border rounded-lg p-3 text-red-700 font-medium focus:outline-none focus:border-muji-accent"
              value={formData.expense || ''}
              onChange={(e) => handleChange('expense', e.target.value)}
            />
          </div>
        </div>

        {/* Balance (Read only or editable) */}
        <div className="mb-3">
          <label className="block text-sm text-muji-subtext mb-1">คงเหลือ (คำนวณอัตโนมัติ)</label>
          <input
            type="number"
            step="0.01"
            className="w-full bg-gray-100 border border-muji-border rounded-lg p-3 text-muji-text font-bold"
            value={formData.balance}
            onChange={(e) => handleChange('balance', e.target.value)}
          />
        </div>

        {/* Person & Dept Grid */}
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
             <label className="block text-sm text-muji-subtext mb-1">ผู้รับ/จ่าย</label>
             <input
              type="text"
              required
              className="w-full bg-muji-bg border border-muji-border rounded-lg p-3 text-muji-text focus:outline-none focus:border-muji-accent"
              value={formData.person}
              onChange={(e) => handleChange('person', e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm text-muji-subtext mb-1">กลุ่มงาน</label>
            <select
              className="w-full bg-muji-bg border border-muji-border rounded-lg p-3 text-muji-text focus:outline-none focus:border-muji-accent"
              value={formData.department}
              onChange={(e) => handleChange('department', e.target.value)}
            >
              {DEPARTMENT_OPTIONS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>

        {/* Remark */}
        <div className="mb-5">
          <label className="block text-sm text-muji-subtext mb-1">หมายเหตุ</label>
          <textarea
            rows={2}
            className="w-full bg-muji-bg border border-muji-border rounded-lg p-3 text-muji-text focus:outline-none focus:border-muji-accent"
            value={formData.remark}
            onChange={(e) => handleChange('remark', e.target.value)}
          ></textarea>
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`w-full py-4 rounded-xl font-medium text-white shadow-md transition-all ${
            loading ? 'bg-gray-400' : 'bg-muji-accent hover:bg-muji-accentHover'
          }`}
        >
          {loading ? 'กำลังบันทึก...' : 'บันทึกข้อมูล'}
        </button>

      </div>
    </form>
  );
};

export default InputForm;