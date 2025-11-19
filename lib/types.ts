export type Category = {
  id: string;
  name: string;
  icon: string;
  color: string;
  is_archived?: boolean;
  sort_order?: number;
};

export type Expense = {
  id: string;
  date: string; // ISO
  amount_uah: number;
  amount_usd: number;
  exchange_rate: number;
  category_id: string;
  description?: string;
  tags?: string[];
  is_essential?: boolean;
  created_at: string;
};
