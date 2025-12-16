import { Transaction } from '../types';

const STORAGE_KEY = 'kusumal_welfare_data';
const API_URL_KEY = 'kusumal_api_url';
const SHEET_LINK_KEY = 'kusumal_sheet_link';

// URL ที่คุณระบุมา (ฝังไว้เป็นค่าเริ่มต้นให้เลย)
const DEFAULT_API_URL = 'https://script.google.com/macros/s/AKfycbxu6Z21EKi9gecu9LS5MTNid1gifwnnznnqbdY1rWIQ6hNhE82sl8bGzjgmpVIQBXE8jw/exec';

export const getApiUrl = () => localStorage.getItem(API_URL_KEY) || DEFAULT_API_URL;
export const setApiUrl = (url: string) => localStorage.setItem(API_URL_KEY, url);

export const getSheetLink = () => localStorage.getItem(SHEET_LINK_KEY) || '';
export const setSheetLink = (url: string) => localStorage.setItem(SHEET_LINK_KEY, url);

export const saveTransaction = async (transaction: Transaction): Promise<boolean> => {
  try {
    // 1. Always Save to Local Storage (Instant & Offline support)
    const existingDataStr = localStorage.getItem(STORAGE_KEY);
    const existingData: Transaction[] = existingDataStr ? JSON.parse(existingDataStr) : [];
    const newData = [transaction, ...existingData];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));

    // 2. Try sending to Cloud (Google Sheet) if URL is configured
    const apiUrl = getApiUrl();
    if (apiUrl) {
      try {
        // Use text/plain to avoid CORS preflight issues in some environments with GAS
        await fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'add', data: transaction })
        });
      } catch (cloudError) {
        console.warn("Cloud save failed (Offline?), but saved locally.", cloudError);
        // We still return true because local save succeeded
      }
    } else {
      // Simulate delay only if using local storage purely to give UI feedback
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    
    return true;
  } catch (error) {
    console.error("Error saving transaction", error);
    return false;
  }
};

export const getTransactions = async (): Promise<Transaction[]> => {
  try {
    const apiUrl = getApiUrl();
    
    // 1. Try fetching from Cloud
    if (apiUrl) {
      try {
        const response = await fetch(`${apiUrl}?action=get`);
        const result = await response.json();
        if (result.data && Array.isArray(result.data)) {
          // Sync cloud data to local cache
          // Ensure we sort by date descending just in case
          const sortedData = result.data.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
          localStorage.setItem(STORAGE_KEY, JSON.stringify(sortedData));
          return sortedData;
        }
      } catch (cloudError) {
        console.warn("Cloud fetch failed, falling back to local.", cloudError);
      }
    }

    // 2. Fallback to Local Storage
    const dataStr = localStorage.getItem(STORAGE_KEY);
    const data: Transaction[] = dataStr ? JSON.parse(dataStr) : [];
    return data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  } catch (error) {
    console.error("Error fetching transactions", error);
    return [];
  }
};