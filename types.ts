export enum TransactionStatus {
  WITHDRAW = 'เบิก',
  BORROW = 'ยืม',
  RETURN = 'คืน',
  RECEIVE = 'รับยอด',
  DEPOSIT_SAFE = 'เก็บเข้าเซฟ'
}

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  status: TransactionStatus;
  item: string;
  income: number;
  expense: number;
  balance: number;
  person: string;
  department: string;
  remark: string;
  timestamp: number;
}

export interface MonthlySummary {
  totalIncome: number;
  totalExpense: number;
  remaining: number;
  transactionCount: number;
}