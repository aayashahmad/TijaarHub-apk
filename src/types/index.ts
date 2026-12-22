export type UserRole = "visitor" | "owner" | "staff" | "admin";

export interface User {
  id: number;
  email: string;
  full_name: string;
  phone?: string;
  role: UserRole;
  is_active: boolean;
  avatar_url?: string;
  created_at: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  icon?: string;
}

export interface BusinessListItem {
  id: number;
  name: string;
  slug: string;
  tagline?: string;
  category?: Category;
  is_verified: boolean;
  is_featured: boolean;
  avg_rating?: number;
  review_count: number;
  logo_url?: string;
  cover_image_url?: string;
}

export interface Business extends BusinessListItem {
  description?: string;
  year_established?: number;
  employee_count?: string;
  gst_number?: string;
  status: string;
  photos: string[];
  location?: {
    address?: string;
    area?: string;
    city: string;
    district: string;
    state: string;
    pincode?: string;
    latitude?: number;
    longitude?: number;
  };
  contacts: Array<{
    id: number;
    type: "phone" | "whatsapp" | "email" | "website";
    value: string;
    label?: string;
    is_primary: boolean;
  }>;
  products: Array<{
    id: number;
    name: string;
    description?: string;
    unit?: string;
    min_order?: string;
    photos: string[];
  }>;
  created_at: string;
}

export interface Review {
  id: number;
  business_id: number;
  rating: number;
  title?: string;
  body?: string;
  reviewer_name?: string;
  status: string;
  response_body?: string;
  created_at: string;
}

export interface Enquiry {
  id: number;
  business_id: number;
  type: string;
  status: string;
  sender_name: string;
  sender_email?: string;
  sender_phone?: string;
  subject?: string;
  message: string;
  response?: string;
  created_at: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  per_page: number;
  pages: number;
}
