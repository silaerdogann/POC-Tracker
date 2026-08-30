import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import "./LoginPage.css";

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("E-posta ve şifre zorunludur.");
      return;
    }

    setSubmitting(true);
    try {
      await login(email, password);
      navigate("/dashboard");
    } catch {
      setError("E-posta veya şifre hatalı.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-page__box">
        <div className="login-page__header">
          <div className="login-page__logo">P</div>
          <h1 className="login-page__title">POC Tracker</h1>
          <p className="login-page__subtitle">Devam eden POC süreçlerini takip et</p>
        </div>

        <form onSubmit={handleSubmit} className="login-page__form">
          <label className="login-page__label">E-posta</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ad.soyad@sirket.com"
            className="login-page__input"
          />

          <label className="login-page__label">Şifre</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="login-page__input"
          />

          {error && <p className="login-page__error">{error}</p>}

          <button type="submit" className="login-page__submit" disabled={submitting}>
            {submitting ? "Giriş yapılıyor..." : "Giriş yap"}
          </button>
        </form>
      </div>
    </div>
  );
}