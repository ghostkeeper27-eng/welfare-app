import React, { useState, useEffect } from 'react';
import { getApiUrl, setApiUrl, getSheetLink, setSheetLink } from '../services/sheetService';

interface SettingsModalProps {
  onClose: (updated: boolean) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ onClose }) => {
  const [apiUrl, setApiUrlState] = useState('');
  const [sheetLink, setSheetLinkState] = useState('');

  useEffect(() => {
    setApiUrlState(getApiUrl());
    setSheetLinkState(getSheetLink());
  }, []);

  const handleSave = () => {
    setApiUrl(apiUrl.trim());
    setSheetLink(sheetLink.trim());
    alert('บันทึกการตั้งค่าเรียบร้อย');
    onClose(true);
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
      <div className="bg-white w-full max-w-sm rounded-2xl p-6 shadow-2xl border border-muji-border">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-muji-accent">ตั้งค่าการเชื่อมต่อ</h3>
          <button onClick={() => onClose(false)} className="text-gray-400 hover:text-gray-600">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-muji-text mb-2">Google Apps Script URL (API)</label>
            <input 
              type="text" 
              value={apiUrl}
              onChange={(e) => setApiUrlState(e.target.value)}
              placeholder="https://script.google.com/macros/s/..."
              className="w-full bg-muji-bg border border-muji-border rounded-xl p-3 text-sm focus:border-muji-accent focus:outline-none focus:ring-1 focus:ring-muji-accent transition-all"
            />
            <p className="text-[10px] text-gray-400 mt-1">
              *ได้จากการ Deploy Apps Script เป็น Web App (เลือก Anyone)
            </p>
          </div>

          <div>
             <label className="block text-sm font-medium text-muji-text mb-2">ลิ้งค์ Google Sheet (สำหรับปุ่มกด)</label>
             <input 
              type="text" 
              value={sheetLink}
              onChange={(e) => setSheetLinkState(e.target.value)}
              placeholder="https://docs.google.com/spreadsheets/d/..."
              className="w-full bg-muji-bg border border-muji-border rounded-xl p-3 text-sm focus:border-muji-accent focus:outline-none focus:ring-1 focus:ring-muji-accent transition-all"
            />
          </div>
        </div>

        <div className="mt-8 flex gap-3">
          <button 
            onClick={() => onClose(false)}
            className="flex-1 py-3 rounded-xl border border-muji-border text-gray-500 hover:bg-gray-50 font-medium text-sm"
          >
            ยกเลิก
          </button>
          <button 
            onClick={handleSave}
            className="flex-1 py-3 rounded-xl bg-muji-accent text-white hover:bg-muji-accentHover font-medium text-sm shadow-sm"
          >
            บันทึก
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;