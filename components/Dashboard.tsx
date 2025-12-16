import React, { useState, useMemo } from 'react';
import { Transaction, TransactionStatus } from '../types';
import { STATUS_OPTIONS } from '../constants';
import { analyzeTransactions } from '../services/geminiService';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface DashboardProps {
  transactions: Transaction[];
}

const Dashboard: React.FC<DashboardProps> = ({ transactions }) => {
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;

  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [aiSummary, setAiSummary] = useState<string>("");
  const [loadingAi, setLoadingAi] = useState(false);

  // Filter Data
  const filteredData = useMemo(() => {
    return transactions.filter(t => {
      const d = new Date(t.date);
      return d.getFullYear() === selectedYear && (d.getMonth() + 1) === selectedMonth;
    });
  }, [transactions, selectedYear, selectedMonth]);

  // Calculate Summary
  const summary = useMemo(() => {
    const income = filteredData.reduce((sum, t) => sum + t.income, 0);
    const expense = filteredData.reduce((sum, t) => sum + t.expense, 0);
    // Determine remaining based on the very last transaction of the period (if exists)
    // or calculate manually. Using last transaction balance is safer if user edits balances manually.
    // If no transactions in period, 0 (or strictly should be carry forward, but keeping simple).
    const remaining = filteredData.length > 0 ? filteredData[0].balance : 0; 
    
    return { income, expense, remaining };
  }, [filteredData]);

  const handleAiAnalyze = async () => {
    setLoadingAi(true);
    const monthName = new Date(selectedYear, selectedMonth - 1).toLocaleString('th-TH', { month: 'long' });
    const result = await analyzeTransactions(filteredData, monthName, selectedYear.toString());
    setAiSummary(result);
    setLoadingAi(false);
  };

  const chartData = [
    { name: 'รับ', amount: summary.income },
    { name: 'จ่าย', amount: summary.expense },
  ];

  return (
    <div className="space-y-4 pb-20">
      
      {/* Filters */}
      <div className="bg-muji-card p-4 rounded-2xl shadow-sm border border-muji-border flex gap-3">
        <select 
          className="flex-1 bg-muji-bg p-2 rounded-lg border-none focus:ring-1 focus:ring-muji-accent"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(Number(e.target.value))}
        >
          {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
            <option key={m} value={m}>{new Date(2000, m - 1, 1).toLocaleString('th-TH', { month: 'long' })}</option>
          ))}
        </select>
        <select 
          className="flex-1 bg-muji-bg p-2 rounded-lg border-none focus:ring-1 focus:ring-muji-accent"
          value={selectedYear}
          onChange={(e) => setSelectedYear(Number(e.target.value))}
        >
          {[currentYear, currentYear - 1, currentYear - 2].map(y => (
             <option key={y} value={y}>{y + 543}</option>
          ))}
        </select>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="bg-white p-3 rounded-xl shadow-sm border border-muji-border">
          <p className="text-xs text-muji-subtext mb-1">ยอดรับ</p>
          <p className="text-green-600 font-bold text-lg">{summary.income.toLocaleString()}</p>
        </div>
        <div className="bg-white p-3 rounded-xl shadow-sm border border-muji-border">
          <p className="text-xs text-muji-subtext mb-1">ยอดจ่าย</p>
          <p className="text-red-600 font-bold text-lg">{summary.expense.toLocaleString()}</p>
        </div>
        <div className="bg-muji-accent p-3 rounded-xl shadow-sm border border-muji-accent text-white">
          <p className="text-xs opacity-80 mb-1">คงเหลือ</p>
          <p className="font-bold text-lg">{summary.remaining.toLocaleString()}</p>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-muji-border h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical" margin={{ left: 20 }}>
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" width={30} tick={{fontSize: 12}} />
              <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '8px' }} />
              <Bar dataKey="amount" radius={[0, 4, 4, 0]} barSize={20}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={index === 0 ? '#8FB592' : '#D97D7D'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
      </div>

      {/* AI Analysis */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-muji-border">
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-semibold text-muji-text">วิเคราะห์การเงิน (AI)</h3>
          <button 
            onClick={handleAiAnalyze}
            disabled={loadingAi}
            className="text-xs bg-stone-100 text-stone-600 px-3 py-1 rounded-full hover:bg-stone-200"
          >
            {loadingAi ? 'กำลังคิด...' : 'วิเคราะห์'}
          </button>
        </div>
        {aiSummary ? (
          <div className="text-sm text-gray-600 bg-muji-bg p-3 rounded-lg leading-relaxed whitespace-pre-line">
            {aiSummary}
          </div>
        ) : (
          <p className="text-xs text-gray-400 italic">กดปุ่มวิเคราะห์เพื่อให้ AI สรุปข้อมูลเดือนนี้</p>
        )}
      </div>

      {/* Transaction List */}
      <div>
        <h3 className="text-muji-text font-medium mb-3 ml-1">รายการเคลื่อนไหว ({filteredData.length})</h3>
        <div className="space-y-3">
          {filteredData.length === 0 ? (
            <div className="text-center py-10 text-gray-400">ไม่มีข้อมูลในเดือนนี้</div>
          ) : (
            filteredData.map(t => (
              <div key={t.id} className="bg-white p-4 rounded-xl shadow-sm border border-muji-border flex flex-col gap-2">
                <div className="flex justify-between items-start">
                  <div>
                    <span className={`text-xs px-2 py-0.5 rounded-md ${
                        STATUS_OPTIONS.find(s => s.value === t.status)?.color === 'text-red-600' ? 'bg-red-50 text-red-600' :
                        STATUS_OPTIONS.find(s => s.value === t.status)?.color === 'text-green-600' ? 'bg-green-50 text-green-600' :
                        'bg-gray-100 text-gray-600'
                    }`}>
                      {t.status}
                    </span>
                    <h4 className="font-medium text-muji-text mt-1">{t.item}</h4>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muji-subtext">{new Date(t.date).toLocaleDateString('th-TH', {day:'numeric', month:'short'})}</p>
                    {t.income > 0 && <p className="text-green-600 font-medium">+{t.income.toLocaleString()}</p>}
                    {t.expense > 0 && <p className="text-red-600 font-medium">-{t.expense.toLocaleString()}</p>}
                  </div>
                </div>
                <div className="flex justify-between text-xs text-gray-400 border-t border-gray-100 pt-2">
                   <span>{t.person} ({t.department})</span>
                   <span>คงเหลือ: {t.balance.toLocaleString()}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
};

export default Dashboard;