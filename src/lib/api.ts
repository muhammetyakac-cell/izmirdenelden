import { supabase } from "./supabase";
import { Listing, User, Message } from "@/types";

// Auth
export async function registerUser(email: string, password: string, name: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name: name,
      }
    }
  });
  if (error) throw error;
  
  if (data.user) {
    // ignoreDuplicates: false yaparak AuthProvider veya veritabanı tetikleyicisi
    // kaydı daha önce oluşturmuşsa ismi doğru değerle güncelliyoruz.
    const { error: upsertError } = await supabase.from("users").upsert(
      { id: data.user.id, name, email, created_at: Date.now() },
      { onConflict: "id", ignoreDuplicates: false }
    );
    if (upsertError) throw upsertError;
  }
  return data.user;
}

export async function loginUser(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

export async function loginWithGoogle() {
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origin}/auth/callback` },
  });
  if (error) throw error;
}

export async function logoutUser() {
  await supabase.auth.signOut();
}

export async function getUser(uid: string): Promise<User | null> {
  const { data, error } = await supabase.from("users").select("*").eq("id", uid).maybeSingle();
  if (error) {
    console.error("getUser error:", error);
    return null;
  }
  if (!data) return null;
  return {
    id: data.id,
    name: data.name,
    email: data.email,
    phone: data.phone ?? undefined,
    avatar: data.avatar ?? undefined,
    createdAt: data.created_at ?? Date.now(),
  };
}

export async function updateUser(uid: string, data: Partial<User>) {
  const patch: Record<string, any> = {};
  if (data.name !== undefined) patch.name = data.name;
  if (data.email !== undefined) patch.email = data.email;
  if (data.phone !== undefined) patch.phone = data.phone;
  if (data.avatar !== undefined) patch.avatar = data.avatar;

  const { error } = await supabase.from("users").update(patch).eq("id", uid);
  if (error) {
    console.error("updateUser database error:", error);
    throw error;
  }
}

// Listings
export async function createListing(data: Omit<Listing, "id" | "createdAt">) {
  const { data: row, error } = await supabase.from("listings").insert({
    title: data.title,
    description: data.description,
    price: data.price,
    images: data.images,
    category_slug: data.categorySlug,
    status: data.status,
    user_id: data.userId,
    user_name: data.userName,
    user_phone: data.userPhone ?? null,
    created_at: Date.now(),
  }).select("id").single();
  if (error) throw error;
  return row.id as string;
}

export async function getListing(id: string): Promise<Listing | null> {
  const { data } = await supabase.from("listings").select("*").eq("id", id).single();
  if (!data) return null;
  return rowToListing(data);
}

export async function updateListing(id: string, data: Partial<Listing>) {
  const patch: Record<string, unknown> = {};
  if (data.title !== undefined) patch.title = data.title;
  if (data.description !== undefined) patch.description = data.description;
  if (data.price !== undefined) patch.price = data.price;
  if (data.images !== undefined) patch.images = data.images;
  if (data.categorySlug !== undefined) patch.category_slug = data.categorySlug;
  if (data.status !== undefined) patch.status = data.status;
  if (data.userPhone !== undefined) patch.user_phone = data.userPhone;
  await supabase.from("listings").update(patch).eq("id", id);
}

export async function deleteListing(id: string) {
  await supabase.from("listings").delete().eq("id", id);
}

export async function getListings(opts: {
  categorySlug?: string;
  userId?: string;
  lim?: number;
}): Promise<Listing[]> {
  let q = supabase
    .from("listings")
    .select("*")
    .eq("status", "aktif")
    .order("created_at", { ascending: false })
    .limit(opts.lim ?? 24);

  if (opts.categorySlug) q = q.eq("category_slug", opts.categorySlug);
  if (opts.userId) q = q.eq("user_id", opts.userId);

  const { data } = await q;
  return (data ?? []).map(rowToListing);
}

// Storage
export async function uploadImage(file: File, path: string): Promise<string> {
  const { error } = await supabase.storage.from("listing-images").upload(path, file);
  if (error) {
    console.error("Storage upload error details:", error);
    throw error;
  }
  const { data } = supabase.storage.from("listing-images").getPublicUrl(path);
  return data.publicUrl;
}

export async function deleteImage(path: string) {
  await supabase.storage.from("listing-images").remove([path]);
}

// Helper
function rowToListing(row: Record<string, unknown>): Listing {
  return {
    id: row.id as string,
    title: row.title as string,
    description: row.description as string,
    price: row.price as number,
    images: (row.images as string[]) ?? [],
    categorySlug: row.category_slug as string,
    status: row.status as Listing["status"],
    userId: row.user_id as string,
    userName: row.user_name as string,
    userPhone: row.user_phone as string | undefined,
    createdAt: row.created_at as number,
  };
}

// ─── CHAT / MESSAGING API ────────────────────────────────
export async function sendMessage(senderId: string, receiverId: string, content: string, listingId?: string) {
  const { data, error } = await supabase.from("messages").insert({
    sender_id: senderId,
    receiver_id: receiverId,
    content: content,
    listing_id: listingId || null,
    created_at: Date.now(),
    is_read: false
  }).select("*").single();
  if (error) {
    console.error("sendMessage error:", error);
    throw error;
  }
  return data;
}

export async function getMessages(userId: string, otherUserId: string, listingId?: string): Promise<Message[]> {
  let q = supabase
    .from("messages")
    .select("*, sender:users!sender_id(name), receiver:users!receiver_id(name), listing:listings(title)")
    .or(`and(sender_id.eq.${userId},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${userId})`)
    .order("created_at", { ascending: true });

  if (listingId) {
    q = q.eq("listing_id", listingId);
  }

  const { data, error } = await q;
  if (error) {
    console.error("getMessages error details:", error.message, error.details, error.hint);
    return [];
  }

  return (data ?? []).map((row: any) => ({
    id: row.id,
    senderId: row.sender_id,
    receiverId: row.receiver_id,
    listingId: row.listing_id || undefined,
    content: row.content,
    createdAt: row.created_at,
    isRead: row.is_read,
    senderName: row.sender?.name,
    receiverName: row.receiver?.name,
    listingTitle: row.listing?.title,
  }));
}

export async function getConversations(userId: string): Promise<any[]> {
  const { data, error } = await supabase
    .from("messages")
    .select("*, sender:users!sender_id(id, name), receiver:users!receiver_id(id, name), listing:listings(id, title, price)")
    .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("getConversations error details:", error.message, error.details, error.hint);
    return [];
  }

  const list = data ?? [];
  const groups: Record<string, any> = {};

  for (const row of list) {
    const otherUser = row.sender_id === userId ? row.receiver : row.sender;
    if (!otherUser) continue;
    
    // Group conversations by (otherUser.id + listing_id) to separate chats for different listings
    const key = `${otherUser.id}_${row.listing_id || ""}`;
    if (!groups[key]) {
      groups[key] = {
        otherUser: {
          id: otherUser.id,
          name: otherUser.name,
        },
        listing: row.listing ? {
          id: row.listing.id,
          title: row.listing.title,
          price: row.listing.price,
        } : null,
        lastMessage: {
          content: row.content,
          createdAt: row.created_at,
          senderId: row.sender_id,
          isRead: row.is_read,
        },
        unreadCount: 0,
      };
    }

    if (row.receiver_id === userId && !row.is_read) {
      groups[key].unreadCount += 1;
    }
  }

  return Object.values(groups);
}

export async function markMessagesAsRead(receiverId: string, senderId: string, listingId?: string) {
  let q = supabase
    .from("messages")
    .update({ is_read: true })
    .eq("receiver_id", receiverId)
    .eq("sender_id", senderId)
    .eq("is_read", false);

  if (listingId) {
    q = q.eq("listing_id", listingId);
  }

  const { error } = await q;
  if (error) {
    console.error("markMessagesAsRead error:", error);
  }
}
