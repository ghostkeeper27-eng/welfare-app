import React, { useState, useEffect } from 'react';
import InputForm from './components/InputForm';
import Dashboard from './components/Dashboard';
import SettingsModal from './components/SettingsModal';
import { Transaction } from './types';
import { getTransactions, saveTransaction, getSheetLink } from './services/sheetService';
import { GOOGLE_SHEET_URL } from './constants';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'record' | 'dashboard'>('record');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [currentSheetLink, setCurrentSheetLink] = useState(GOOGLE_SHEET_URL);

  const refreshData = async () => {
    setLoading(true);
    const data = await getTransactions();
    setTransactions(data);
    setLoading(false);
    
    // Update link from settings if available
    const savedLink = getSheetLink();
    if (savedLink) setCurrentSheetLink(savedLink);
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleSave = async (newTransaction: Transaction) => {
    const success = await saveTransaction(newTransaction);
    if (success) {
      await refreshData();
    }
    return success;
  };

  const handleSettingsClose = (updated: boolean) => {
    setShowSettings(false);
    if (updated) {
      refreshData();
    }
  };

  const lastBalance = transactions.length > 0 ? transactions[0].balance : 0;

  return (
    <div className="min-h-screen bg-muji-bg text-muji-text max-w-md mx-auto shadow-2xl overflow-hidden relative">
      
      {/* Header */}
      <header className="bg-white px-6 py-5 shadow-sm sticky top-0 z-10 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-muji-accent">โรงพยาบาลกุสุมาลย์</h1>
          <p className="text-xs text-muji-subtext">ระบบบันทึกเงินสวัสดิการ</p>
        </div>
        <div className="flex gap-2">
          <a 
            href={currentSheetLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs text-green-700 bg-green-50 px-3 py-2 rounded-full hover:bg-green-100 transition-colors"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-2h2v2zm0-4H7v-2h2v2zm0-4H7V7h2v2zm4 8h-2v-2h2v2zm0-4h-2v-2h2v2zm0-4h-2V7h2v2zm4 8h-2v-2h2v2zm0-4h-2v-2h2v2zm0-4h-2V7h2v2z"/>
            </svg>
            Sheet
          </a>
          <button 
            onClick={() => setShowSettings(true)}
            className="p-2 rounded-full hover:bg-stone-100 text-muji-accent transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        </div>
      </header>

      {/* Content Area */}
      <main className="p-4 min-h-[calc(100vh-140px)] overflow-y-auto">
        {loading ? (
          <div className="flex flex-col justify-center items-center h-64 text-muji-accent animate-pulse">
            <svg className="w-8 h-8 mb-2 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span className="text-sm">กำลังโหลดข้อมูล...</span>
          </div>
        ) : (
          <>
            {activeTab === 'record' && (
              <InputForm onSave={handleSave} lastBalance={lastBalance} />
            )}
            {activeTab === 'dashboard' && (
              <Dashboard transactions={transactions} />
            )}
          </>
        )}
      </main>
      
      {/* Settings Modal */}
      {showSettings && <SettingsModal onClose={handleSettingsClose} />}

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 w-full max-w-md bg-white border-t border-muji-border flex justify-around p-2 z-20 pb-safe">
        <button
          onClick={() => setActiveTab('record')}
          className={`flex flex-col items-center p-2 w-full rounded-xl transition-colors ${
            activeTab === 'record' ? 'text-muji-accent bg-stone-50' : 'text-gray-400'
          }`}
        >
          <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          <span className="text-xs font-medium">บันทึกข้อมูล</span>
        </button>

        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center p-2 w-full rounded-xl transition-colors ${
            activeTab === 'dashboard' ? 'text-muji-accent bg-stone-50' : 'text-gray-400'
          }`}
        >
          <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <span className="text-xs font-medium">สรุปยอด</span>
        </button>
      </nav>
    </div>
  );
};

export default App;