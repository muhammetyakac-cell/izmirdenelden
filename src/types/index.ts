export type ListingStatus = "aktif" | "satildi" | "pasif";

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  createdAt: number;
}

export interface Listing {
  id: string;
  title: string;
  description: string;
  price: number;
  images: string[];
  categorySlug: string;
  status: ListingStatus;
  userId: string;
  userName: string;
  userPhone?: string;
  createdAt: number;
}

export interface Category {
  name: string;
  slug: string;
  icon: string;
  sub: { name: string; slug: string }[];
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  listingId?: string;
  content: string;
  createdAt: number;
  isRead: boolean;
  senderName?: string;
  receiverName?: string;
  listingTitle?: string;
}
