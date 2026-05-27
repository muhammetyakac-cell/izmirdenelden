"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { registerUser } from "@/lib/api";
import { Eye, EyeOff, Mail, Lock, User, ArrowRight } from "lucide-react";

function PasswordStrength({ password }: { password: string }) {
  const checks = [
    password.length >= 6,
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    password.length >= 10,
  ];
  const score = checks.filter(Boolean).length;
  const labels = ["", "Zayıf", "Orta", "İyi", "Güçlü"];
  const colors = ["", "#EF4444", "#F97316", "#EAB308", "#22C55E"];

  if (!password) return null;

  return (
    <div className="mt-2">
      <div className="flex gap-1 mb-1">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="flex-1 h-1 rounded-full transition-all duration-300"
            style={{ background: i <= score ? colors[score] : "var(--border)" }}
          />
        ))}
      </div>
      <p className="text-xs font-medium" style={{ color: colors[score] || "var(--text-light)" }}>
        {labels[score]}
      </p>
    </div>
  );
}

export default function KayitPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) return setError("Şifre en az 6 karakter olmalı.");
    setLoading(true);
    setError("");
    try {
      await registerUser(email, password, name);
      router.push("/");
    } catch (err: unknown) {
      const e = err as { status?: number; message?: string };
      if (e?.status === 429 || e?.message?.toLowerCase().includes("rate limit")) {
        setError("Çok fazla istek gönderildi. Lütfen biraz bekleyin.");
      } else {
        setError(e?.message || "Kayıt başarısız. Lütfen bilgilerinizi kontrol edin.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center py-8">
      <div className="w-full max-w-4xl flex rounded-3xl overflow-hidden" style={{ boxShadow: "var(--shadow-lg)" }}>

        {/* Left Decorative Panel */}
        <div
          className="hidden md:flex flex-col justify-between w-1/2 p-10 relative overflow-hidden"
          style={{ background: "linear-gradient(145deg, #1A3A5C 0%, var(--secondary-mid) 60%, var(--secondary) 100%)" }}
        >
          <div className="float-slow absolute -top-20 -right-20 w-72 h-72 rounded-full opacity-20 pointer-events-none" style={{ background: "var(--primary)", filter: "blur(70px)" }} />
          <div className="float-fast absolute bottom-10 -left-10 w-48 h-48 rounded-full opacity-15 pointer-events-none" style={{ background: "#4A90D9", filter: "blur(50px)", animationDelay: "1s" }} />

          <div className="relative">
            <Link href="/" className="inline-flex items-center gap-2 mb-12">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-base" style={{ background: "rgba(255,107,53,0.8)" }}>İ</div>
              <span className="font-bold text-white text-lg" style={{ letterSpacing: "-0.02em" }}>
                izmir<span style={{ color: "#FF9A6C" }}>den</span>elden
              </span>
            </Link>
            <h2 className="text-3xl font-extrabold text-white mb-4" style={{ letterSpacing: "-0.03em", lineHeight: 1.2 }}>
              Aramıza<br />katılın!
            </h2>
            <p className="text-sm" style={{ color: "rgba(255,255,255,0.6)" }}>
              Ücretsiz hesap oluşturun, hemen ilan vermeye başlayın.
            </p>
          </div>

          <div className="relative space-y-3">
            {["Saniyeler içinde kayıt", "Ücretsiz ilan ver", "Güvenli alışveriş"].map((text) => (
              <div key={text} className="flex items-center gap-2.5">
                <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0" style={{ background: "rgba(255,107,53,0.3)" }}>
                  <ArrowRight size={11} color="#FF9A6C" />
                </div>
                <span className="text-sm font-medium" style={{ color: "rgba(255,255,255,0.8)" }}>{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right — Form */}
        <div className="flex-1 p-8 md:p-10" style={{ background: "var(--card)" }}>
          <div className="max-w-sm mx-auto">
            {/* Mobile logo */}
            <Link href="/" className="flex md:hidden items-center gap-2 mb-8">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm" style={{ background: "linear-gradient(135deg, var(--primary), var(--primary-dark))" }}>İ</div>
              <span className="font-bold" style={{ color: "var(--secondary)", letterSpacing: "-0.02em" }}>izmirdenelden</span>
            </Link>

            <h1 className="text-2xl font-extrabold mb-1" style={{ color: "var(--text-primary)", letterSpacing: "-0.03em" }}>Kayıt Ol</h1>
            <p className="text-sm mb-8" style={{ color: "var(--text-muted)" }}>Ücretsiz hesabını oluştur</p>

            <form onSubmit={submit} className="space-y-4">
              {/* Name */}
              <div className="relative">
                <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "var(--text-light)" }} />
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ad Soyad"
                  required
                  className="input-base pl-10"
                />
              </div>

              {/* Email */}
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "var(--text-light)" }} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="E-posta adresiniz"
                  required
                  className="input-base pl-10"
                />
              </div>

              {/* Password + Strength */}
              <div>
                <div className="relative">
                  <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "var(--text-light)" }} />
                  <input
                    type={showPass ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Şifre (min. 6 karakter)"
                    required
                    className="input-base pl-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2"
                    style={{ color: "var(--text-light)" }}
                  >
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                <PasswordStrength password={password} />
              </div>

              {error && (
                <div className="flex items-start gap-2 px-3 py-2.5 rounded-xl text-sm" style={{ background: "var(--error-bg)", color: "var(--error)" }}>
                  <span className="mt-0.5">⚠️</span> {error}
                </div>
              )}

              <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-sm">
                {loading ? <><span className="spinner" /> Kayıt yapılıyor...</> : "Kayıt Ol"}
              </button>
            </form>

            <p className="text-sm text-center mt-6" style={{ color: "var(--text-muted)" }}>
              Zaten hesabın var mı?{" "}
              <Link href="/giris" className="font-semibold" style={{ color: "var(--primary)" }}>
                Giriş yap
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
