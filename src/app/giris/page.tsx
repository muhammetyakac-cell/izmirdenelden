"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { loginUser, loginWithGoogle } from "@/lib/api";
import { Eye, EyeOff, Mail, Lock, ArrowRight } from "lucide-react";

export default function GirisPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await loginUser(email, password);
      router.push("/");
    } catch (err: unknown) {
      const e = err as { status?: number; message?: string };
      if (e?.status === 429 || e?.message?.toLowerCase().includes("rate limit")) {
        setError("Çok fazla istek gönderildi. Lütfen bekleyin.");
      } else {
        setError("E-posta veya şifre hatalı.");
      }
    } finally {
      setLoading(false);
    }
  };

  const google = async () => {
    setGoogleLoading(true);
    try {
      await loginWithGoogle();
    } catch {
      setError("Google ile giriş başarısız.");
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center py-8">
      <div className="w-full max-w-4xl flex rounded-3xl overflow-hidden" style={{ boxShadow: "var(--shadow-lg)" }}>

        {/* Left Panel — Decorative (desktop only) */}
        <div
          className="hidden md:flex flex-col justify-between w-1/2 p-10 relative overflow-hidden"
          style={{ background: "linear-gradient(145deg, var(--secondary) 0%, var(--secondary-mid) 60%, #1A3A5C 100%)" }}
        >
          {/* Blobs */}
          <div className="float-slow absolute -top-20 -left-20 w-72 h-72 rounded-full opacity-20 pointer-events-none" style={{ background: "var(--primary)", filter: "blur(70px)" }} />
          <div className="float-fast absolute bottom-0 right-0 w-48 h-48 rounded-full opacity-15 pointer-events-none" style={{ background: "#4A90D9", filter: "blur(50px)" }} />

          <div className="relative">
            <Link href="/" className="inline-flex items-center gap-2 mb-12">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-base" style={{ background: "rgba(255,107,53,0.8)" }}>İ</div>
              <span className="font-bold text-white text-lg" style={{ letterSpacing: "-0.02em" }}>
                izmir<span style={{ color: "#FF9A6C" }}>den</span>elden
              </span>
            </Link>
            <h2 className="text-3xl font-extrabold text-white mb-4" style={{ letterSpacing: "-0.03em", lineHeight: 1.2 }}>
              Tekrar<br />hoş geldiniz!
            </h2>
            <p className="text-sm" style={{ color: "rgba(255,255,255,0.6)" }}>
              İzmir&apos;in en büyük elden satış platformuna giriş yapın.
            </p>
          </div>

          <div className="relative space-y-3">
            {["Kargosuz alışveriş", "Komisyon yok", "İzmir'e özel"].map((text) => (
              <div key={text} className="flex items-center gap-2.5">
                <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0" style={{ background: "rgba(255,107,53,0.3)" }}>
                  <ArrowRight size={11} color="#FF9A6C" />
                </div>
                <span className="text-sm font-medium" style={{ color: "rgba(255,255,255,0.8)" }}>{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Panel — Form */}
        <div className="flex-1 p-8 md:p-10" style={{ background: "var(--card)" }}>
          <div className="max-w-sm mx-auto">
            {/* Mobile logo */}
            <Link href="/" className="flex md:hidden items-center gap-2 mb-8">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm" style={{ background: "linear-gradient(135deg, var(--primary), var(--primary-dark))" }}>İ</div>
              <span className="font-bold" style={{ color: "var(--secondary)", letterSpacing: "-0.02em" }}>izmirdenelden</span>
            </Link>

            <h1 className="text-2xl font-extrabold mb-1" style={{ color: "var(--text-primary)", letterSpacing: "-0.03em" }}>Giriş Yap</h1>
            <p className="text-sm mb-8" style={{ color: "var(--text-muted)" }}>Hesabınıza erişin</p>

            {/* Google Button */}
            <button
              onClick={google}
              disabled={googleLoading}
              className="w-full flex items-center justify-center gap-3 py-3 px-4 mb-6 rounded-xl font-medium text-sm transition-all duration-200 hover:bg-gray-50 active:scale-98 disabled:opacity-60"
              style={{ border: "1.5px solid var(--border)", color: "var(--text-primary)", background: "var(--card)" }}
            >
              {googleLoading ? (
                <span className="spinner" style={{ borderTopColor: "var(--text-primary)", borderColor: "var(--border)" }} />
              ) : (
                <svg width="18" height="18" viewBox="0 0 18 18">
                  <path fill="#4285F4" d="M16.51 8H8.98v3h4.3c-.18 1-.74 1.48-1.6 2.04v2.01h2.6a7.8 7.8 0 0 0 2.38-5.88c0-.57-.05-.66-.15-1.18z"/>
                  <path fill="#34A853" d="M8.98 17c2.16 0 3.97-.72 5.3-1.94l-2.6-2a4.8 4.8 0 0 1-7.18-2.54H1.83v2.07A8 8 0 0 0 8.98 17z"/>
                  <path fill="#FBBC05" d="M4.5 10.52a4.8 4.8 0 0 1 0-3.04V5.41H1.83a8 8 0 0 0 0 7.18l2.67-2.07z"/>
                  <path fill="#EA4335" d="M8.98 4.18c1.17 0 2.23.4 3.06 1.2l2.3-2.3A8 8 0 0 0 1.83 5.4L4.5 7.49a4.77 4.77 0 0 1 4.48-3.3z"/>
                </svg>
              )}
              Google ile Giriş Yap
            </button>

            {/* Divider */}
            <div className="flex items-center gap-3 mb-6">
              <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
              <span className="text-xs font-medium" style={{ color: "var(--text-light)" }}>veya</span>
              <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
            </div>

            {/* Form */}
            <form onSubmit={submit} className="space-y-4">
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

              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "var(--text-light)" }} />
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Şifreniz"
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

              {error && (
                <div className="flex items-start gap-2 px-3 py-2.5 rounded-xl text-sm" style={{ background: "var(--error-bg)", color: "var(--error)" }}>
                  <span className="mt-0.5">⚠️</span> {error}
                </div>
              )}

              <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-sm">
                {loading ? <><span className="spinner" /> Giriş yapılıyor...</> : "Giriş Yap"}
              </button>
            </form>

            <p className="text-sm text-center mt-6" style={{ color: "var(--text-muted)" }}>
              Hesabın yok mu?{" "}
              <Link href="/kayit" className="font-semibold" style={{ color: "var(--primary)" }}>
                Kayıt ol
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
