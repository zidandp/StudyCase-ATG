export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProductListResponse {
  data: Product[];
  meta: {
    total: number;
    categories: string[];
  };
}

export interface ProductFormPayload {
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  image_url: string | null;
}

export interface CartItem {
  productId: number;
  name: string;
  price: number;
  category: string;
  stock: number;
  image_url: string | null;
  quantity: number;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number | null;
  product_name: string;
  product_image_url: string | null;
  unit_price: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: number;
  order_number: string;
  customer_name: string;
  customer_email: string | null;
  notes: string | null;
  total_items: number;
  total_amount: number;
  status: string;
  created_at: string;
  updated_at: string;
  items: OrderItem[];
}

export interface CheckoutPayload {
  customer_name?: string;
  customer_email?: string;
  notes?: string;
  items: Array<{
    product_id: number;
    quantity: number;
  }>;
}

export interface ApiValidationErrors {
  [field: string]: string[];
}
