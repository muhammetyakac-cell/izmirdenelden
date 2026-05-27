"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getListing, updateListing } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { Listing } from "@/types";
import { CATEGORIES } from "@/lib/categories";

export default function DuzenlePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuthStore();
  const [listing, setListing] = useState<Listing | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [categorySlug, setCategorySlug] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getListing(id).then((l) => {
      if (!l) return;
      setListing(l);
      setTitle(l.title);
      setDescription(l.description);
      setPrice(String(l.price));
      setCategorySlug(l.categorySlug);
    });
  }, [id]);

  if (!listing) return <p className="text-center py-20 text-gray-400">Yükleniyor...</p>;
  if (user?.id !== listing.userId) return <p className="text-center py-20 text-red-400">Yetkisiz.</p>;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await updateListing(id, { title, description, price: Number(price), categorySlug });
      router.push(`/ilan/${id}`);
    } catch {
      setError("Güncelleme başarısız.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white rounded-xl border p-6">
      <h1 className="text-xl font-bold mb-6">İlanı Düzenle</h1>
      <form onSubmit={submit} className="space-y-4">
        <input value={title} onChange={(e) => setTitle(e.target.value)}
          placeholder="Başlık" required
          className="w-full border rounded px-3 py-2 text-sm outline-none focus:border-blue-400" />
        <textarea value={description} onChange={(e) => setDescription(e.target.value)}
          placeholder="Açıklama" required rows={4}
          className="w-full border rounded px-3 py-2 text-sm outline-none focus:border-blue-400 resize-none" />
        <input value={price} onChange={(e) => setPrice(e.target.value)}
          type="number" min="0" placeholder="Fiyat (₺)"
          className="w-full border rounded px-3 py-2 text-sm outline-none focus:border-blue-400" />
        <select value={categorySlug} onChange={(e) => setCategorySlug(e.target.value)}
          className="w-full border rounded px-3 py-2 text-sm outline-none focus:border-blue-400">
          {CATEGORIES.map((c) => (
            <optgroup key={c.slug} label={`${c.icon} ${c.name}`}>
              {c.sub.map((s) => (
                <option key={s.slug} value={s.slug}>{s.name}</option>
              ))}
            </optgroup>
          ))}
        </select>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <button type="submit" disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded font-medium disabled:opacity-50">
          {loading ? "Kaydediliyor..." : "Kaydet"}
        </button>
      </form>
    </div>
  );
}
