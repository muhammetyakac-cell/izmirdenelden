"use client";
import { useState, useRef, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { createListing, uploadImage } from "@/lib/api";
import { CATEGORIES } from "@/lib/categories";
import Image from "next/image";
import { X, Upload, Check, ChevronRight, ChevronLeft, ImagePlus } from "lucide-react";

// ── Steps ──────────────────────────────────────────────────
const STEPS = [
  { id: 1, label: "Bilgiler" },
  { id: 2, label: "Fotoğraflar" },
  { id: 3, label: "Yayınla" },
];

function StepBar({ current }: { current: number }) {
  return (
    <div className="flex items-center gap-0 mb-8">
      {STEPS.map((step, i) => (
        <div key={step.id} className="flex items-center flex-1">
          <div className="flex flex-col items-center gap-1.5">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300"
              style={{
                background: step.id <= current
                  ? "linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)"
                  : "var(--border)",
                color: step.id <= current ? "white" : "var(--text-light)",
                boxShadow: step.id === current ? "0 4px 12px rgba(255,107,53,0.35)" : "none",
              }}
            >
              {step.id < current ? <Check size={16} strokeWidth={3} /> : step.id}
            </div>
            <span
              className="text-xs font-medium"
              style={{ color: step.id <= current ? "var(--primary)" : "var(--text-light)" }}
            >
              {step.label}
            </span>
          </div>
          {i < STEPS.length - 1 && (
            <div
              className="flex-1 h-0.5 mx-2 mb-5 rounded-full transition-all duration-500"
              style={{ background: step.id < current ? "var(--primary)" : "var(--border)" }}
            />
          )}
        </div>
      ))}
    </div>
  );
}

export default function YeniIlanPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuthStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);

  const [step, setStep] = useState(1);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [categorySlug, setCategorySlug] = useState("");
  const [previews, setPreviews] = useState<string[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/giris");
    }
  }, [user, authLoading, router]);

  if (authLoading) {
    return (
      <div className="flex justify-center items-center h-[300px]">
        <p className="text-sm font-semibold" style={{ color: "var(--text-muted)" }}>Yükleniyor...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const addFiles = (newFiles: File[]) => {
    const allowed = newFiles.slice(0, 5 - files.length);
    setFiles((prev) => [...prev, ...allowed]);
    allowed.forEach((f) => {
      const reader = new FileReader();
      reader.onload = (ev) => setPreviews((prev) => [...prev, ev.target?.result as string]);
      reader.readAsDataURL(f);
    });
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    addFiles(Array.from(e.target.files ?? []));
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    addFiles(Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith("image/")));
  }, [files]); // eslint-disable-line react-hooks/exhaustive-deps

  const removeImage = (i: number) => {
    setFiles((prev) => prev.filter((_, idx) => idx !== i));
    setPreviews((prev) => prev.filter((_, idx) => idx !== i));
  };

  const goNext = () => {
    setError("");
    if (step === 1) {
      if (!title.trim()) return setError("İlan başlığı gerekli.");
      if (!description.trim()) return setError("Açıklama gerekli.");
      if (!categorySlug) return setError("Kategori seçmelisiniz.");
    }
    setStep((s) => s + 1);
  };

  const submit = async () => {
    setLoading(true);
    setError("");
    try {
      const imageUrls = await Promise.all(
        files.map((f) => {
          const safeName = f.name.replace(/[^a-zA-Z0-9.\-_]/g, "");
          return uploadImage(f, `listings/${user.id}/${Date.now()}_${safeName}`);
        })
      );
      await createListing({
        title, description,
        price: price === "" ? 0 : Number(price),
        categorySlug, images: imageUrls,
        status: "aktif",
        userId: user.id,
        userName: user.name,
        userPhone: user.phone,
      });
      router.push("/profil");
    } catch (err: any) {
      console.error("İlan oluşturma hatası:", err);
      setError(err?.message || "İlan oluşturulamadı. Lütfen tekrar deneyin veya Supabase Storage ayarlarını (listing-images bucket'ı) kontrol edin.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-4">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold" style={{ color: "var(--text-primary)", letterSpacing: "-0.03em" }}>
          Yeni İlan Ver
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
          Birkaç adımda ilanınızı yayınlayın
        </p>
      </div>

      {/* Step Bar */}
      <StepBar current={step} />

      {/* Card */}
      <div className="rounded-3xl p-6 md:p-8" style={{ background: "var(--card)", border: "1px solid var(--border)", boxShadow: "var(--shadow-md)" }}>

        {/* ── STEP 1: Bilgiler ── */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold mb-2" style={{ color: "var(--text-primary)" }}>İlan Başlığı</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Örn: Samsung Galaxy S23 temiz"
                maxLength={100}
                className="input-base"
              />
              <p className="text-xs mt-1.5" style={{ color: "var(--text-light)" }}>{title.length}/100</p>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2" style={{ color: "var(--text-primary)" }}>Açıklama</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ürününüzü detaylı anlatın: durum, özellikler, neden satıyorsunuz..."
                rows={5}
                className="input-base resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2" style={{ color: "var(--text-primary)" }}>Fiyat</label>
              <div className="relative">
                <input
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  type="number"
                  min="0"
                  placeholder="0"
                  className="input-base pr-10"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold" style={{ color: "var(--text-muted)" }}>₺</span>
              </div>
              {price === "" || price === "0"
                ? <p className="text-xs mt-1.5" style={{ color: "var(--success)" }}>0 girerseniz "Ücretsiz" olarak görünür</p>
                : null
              }
            </div>

            <div>
              <label className="block text-sm font-semibold mb-3" style={{ color: "var(--text-primary)" }}>Kategori</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-64 overflow-y-auto pr-1">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() => setCategorySlug(c.sub[0].slug)}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left transition-all duration-150"
                    style={{
                      border: `1.5px solid ${c.sub.some((s) => s.slug === categorySlug) || c.slug === categorySlug ? "var(--primary)" : "var(--border)"}`,
                      background: c.sub.some((s) => s.slug === categorySlug) || c.slug === categorySlug ? "var(--primary-light)" : "var(--card)",
                    }}
                  >
                    <span className="text-xl leading-none">{c.icon}</span>
                    <span className="text-xs font-medium leading-tight" style={{ color: "var(--text-primary)" }}>
                      {c.name.split(" & ")[0]}
                    </span>
                  </button>
                ))}
              </div>
              {/* Sub-category dropdown if parent selected */}
              {categorySlug && (
                <div className="mt-3">
                  <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-muted)" }}>Alt Kategori</label>
                  <select
                    value={categorySlug}
                    onChange={(e) => setCategorySlug(e.target.value)}
                    className="input-base text-sm"
                  >
                    {CATEGORIES.flatMap((c) =>
                      c.sub.map((s) => (
                        <option key={s.slug} value={s.slug}>{c.icon} {s.name}</option>
                      ))
                    )}
                  </select>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── STEP 2: Fotoğraflar ── */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <p className="text-sm font-semibold mb-1" style={{ color: "var(--text-primary)" }}>Fotoğraf Ekle</p>
              <p className="text-xs mb-4" style={{ color: "var(--text-muted)" }}>
                Maksimum 5 fotoğraf ekleyebilirsiniz. İlk fotoğraf kapak olarak kullanılır.
              </p>

              {/* Drag & Drop Zone */}
              {files.length < 5 && (
                <div
                  ref={dropRef}
                  onClick={() => fileRef.current?.click()}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={onDrop}
                  className="relative flex flex-col items-center justify-center gap-3 rounded-2xl cursor-pointer transition-all duration-200"
                  style={{
                    border: `2px dashed ${dragOver ? "var(--primary)" : "var(--border)"}`,
                    background: dragOver ? "var(--primary-light)" : "var(--surface)",
                    padding: "40px 20px",
                    transform: dragOver ? "scale(1.01)" : "scale(1)",
                  }}
                >
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center"
                    style={{ background: dragOver ? "var(--primary)" : "var(--border)" }}
                  >
                    {dragOver
                      ? <Upload size={24} color="white" />
                      : <ImagePlus size={24} style={{ color: "var(--text-light)" }} />
                    }
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                      {dragOver ? "Bırakın!" : "Fotoğraf sürükleyin veya tıklayın"}
                    </p>
                    <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                      PNG, JPG — maks. {5 - files.length} fotoğraf daha
                    </p>
                  </div>
                </div>
              )}

              <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={onFileChange} />

              {/* Preview Grid */}
              {previews.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mt-4">
                  {previews.map((src, i) => (
                    <div
                      key={i}
                      className="relative aspect-square rounded-xl overflow-hidden group"
                      style={{ border: i === 0 ? "2px solid var(--primary)" : "1.5px solid var(--border)" }}
                    >
                      <Image src={src} alt="" fill className="object-cover" />
                      {i === 0 && (
                        <div className="absolute bottom-0 left-0 right-0 py-1 text-center">
                          <span className="text-[10px] font-bold text-white bg-black/50 px-2 py-0.5 rounded-full">Kapak</span>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => removeImage(i)}
                        className="absolute top-1 right-1 w-6 h-6 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        style={{ background: "rgba(0,0,0,0.7)" }}
                      >
                        <X size={12} color="white" />
                      </button>
                    </div>
                  ))}
                  {files.length < 5 && (
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="aspect-square rounded-xl flex flex-col items-center justify-center gap-1 transition-all duration-200 hover:border-orange-300"
                      style={{ border: "2px dashed var(--border)", color: "var(--text-light)" }}
                    >
                      <span className="text-xl">+</span>
                      <span className="text-[10px]">Ekle</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── STEP 3: Yayınla ── */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="rounded-2xl p-5" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
              <h3 className="text-sm font-bold mb-4" style={{ color: "var(--text-primary)" }}>İlan Özeti</h3>

              {previews[0] && (
                <div className="relative w-full aspect-video rounded-xl overflow-hidden mb-4">
                  <Image src={previews[0]} alt="" fill className="object-cover" />
                </div>
              )}

              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <p className="font-semibold text-sm" style={{ color: "var(--text-primary)" }}>{title || "—"}</p>
                  <p className="font-bold text-sm shrink-0" style={{ color: "var(--primary)" }}>
                    {price === "" || price === "0" ? "Ücretsiz" : `${Number(price).toLocaleString("tr-TR")} ₺`}
                  </p>
                </div>
                <p className="text-xs line-clamp-2" style={{ color: "var(--text-muted)" }}>{description || "—"}</p>
                <div className="flex items-center gap-2 mt-3">
                  <span className="badge badge-primary text-xs">
                    {CATEGORIES.find((c) => c.sub.some((s) => s.slug === categorySlug))?.icon}{" "}
                    {CATEGORIES.flatMap((c) => c.sub).find((s) => s.slug === categorySlug)?.name || "—"}
                  </span>
                  <span className="badge badge-success">{previews.length} fotoğraf</span>
                </div>
              </div>
            </div>

            <div className="rounded-xl p-4 flex items-start gap-3" style={{ background: "var(--success-bg)", border: "1px solid rgba(34,197,94,0.2)" }}>
              <span className="text-lg">✅</span>
              <div>
                <p className="text-sm font-semibold" style={{ color: "#15803d" }}>Her şey hazır!</p>
                <p className="text-xs mt-0.5" style={{ color: "#166534" }}>
                  İlanınız yayınlandıktan sonra profilinizden yönetebilirsiniz.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mt-4 flex items-start gap-2 px-3 py-2.5 rounded-xl text-sm" style={{ background: "var(--error-bg)", color: "var(--error)" }}>
            ⚠️ {error}
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex items-center gap-3 mt-8">
          {step > 1 && (
            <button
              onClick={() => setStep((s) => s - 1)}
              className="btn-secondary flex items-center gap-2"
            >
              <ChevronLeft size={16} /> Geri
            </button>
          )}
          <div className="flex-1" />
          {step < 3 ? (
            <button onClick={goNext} className="btn-primary flex items-center gap-2">
              İleri <ChevronRight size={16} />
            </button>
          ) : (
            <button onClick={submit} disabled={loading} className="btn-primary flex items-center gap-2 px-8">
              {loading
                ? <><span className="spinner" /> Yayınlanıyor...</>
                : <><Check size={16} /> İlanı Yayınla</>
              }
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
