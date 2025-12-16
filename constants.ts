import { TransactionStatus } from './types';

export const DEPARTMENT_OPTIONS = [
  'บริหาร',
  'การพยาบาล',
  'เภสัชกรรม',
  'ชันสูตร',
  'รังสีวิทยา',
  'เวชปฏิบัติ',
  'อื่นๆ'
];

export const STATUS_OPTIONS = [
  { value: TransactionStatus.WITHDRAW, label: 'เบิกจ่าย', color: 'text-red-600' },
  { value: TransactionStatus.BORROW, label: 'ยืมเงิน', color: 'text-orange-500' },
  { value: TransactionStatus.RETURN, label: 'คืนเงิน', color: 'text-green-600' },
  { value: TransactionStatus.RECEIVE, label: 'รับยอด', color: 'text-blue-600' },
  { value: TransactionStatus.DEPOSIT_SAFE, label: 'เก็บเข้าเซฟ', color: 'text-gray-600' },
];

// ใส่ลิ้งค์ Google Sheet ที่ต้องการที่นี่
export const GOOGLE_SHEET_URL = 'https://docs.google.com/spreadsheets';