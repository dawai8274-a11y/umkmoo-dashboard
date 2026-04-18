export interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  description: string;
  category: string;
  image_url?: string;
  contract_type?: 'standard' | 'consignment' | 'mudharabah'; // Added for AI context
}

export interface Sale {
  id: string;
  product_id: string;
  quantity: number;
  total_price: number;
  payment_method?: 'cash' | 'qris' | 'transfer';
  created_at: string;
}

export interface AIValidationResult {
  has_limitations: boolean;
  message: string;
  details?: string;
}

export interface StoreInfo {
  name: string;
  location: string;
  contact: string;
  description: string;
  bank_name?: string;
  bank_account_name?: string;
  bank_account_number?: string;
  wallet_name?: string;
  wallet_number?: string;
}
