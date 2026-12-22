import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, AlertCircle, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { isLoggedIn, isAdmin, login, register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '';

  const [mode, setMode] = useState('login');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');

  const [regForm, setRegForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    password: '',
    password_confirm: '',
  });

  useEffect(() => {
    if (isLoggedIn) {
      if (isAdmin) {
        navigate('/admin');
      } else {
        navigate(redirect || '/');
      }
    }
  }, [isLoggedIn, isAdmin, redirect, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedUser = await login(loginEmail, loginPass);
      if (loggedUser.role === 'admin') {
        navigate('/admin');
      } else {
        navigate(redirect || '/');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(regForm);
      navigate(redirect || '/');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ds-auth-wrap">
      <div className="ds-auth-card">
        <div style={{ textAlign: 'center', marginBottom: 22 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: 'var(--ab-primary)',
              color: '#fff',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 12,
            }}
          >
            <Heart size={20} fill="currentColor" />
          </div>
          <h1 style={{ fontSize: 23, fontWeight: 700, marginBottom: 4 }}>
            {mode === 'login' ? 'مرحباً بك في Luxury Wedding' : 'إنشاء حساب جديد'}
          </h1>
          <p style={{ fontSize: 14, color: 'var(--ab-muted)' }}>
            {mode === 'login'
              ? 'سجّل دخولك لإتمام حجوزاتك ومتابعتها'
              : 'أنشئ حسابك في ثوانٍ وابدأ التخطيط لحفلك'}
          </p>
        </div>

        {/* Segmented Tabs */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 6,
            padding: 4,
            borderRadius: 'var(--r-sm)',
            background: 'var(--ab-surface-soft)',
            border: '1px solid var(--ab-hairline-soft)',
            marginBottom: 22,
          }}
        >
          {[
            { key: 'login', label: 'تسجيل الدخول' },
            { key: 'register', label: 'حساب جديد' },
          ].map((tab) => {
            const active = mode === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setMode(tab.key);
                  setError('');
                }}
                style={{
                  border: 'none',
                  borderRadius: 6,
                  padding: '9px 12px',
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: 'pointer',
                  background: active ? '#fff' : 'transparent',
                  color: active ? 'var(--ab-ink)' : 'var(--ab-muted)',
                  boxShadow: active ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {error && (
          <div className="ds-alert ds-alert-error">
            <AlertCircle size={17} />
            <span>{error}</span>
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLogin}>
            <div className="ds-field">
              <label>البريد الإلكتروني *</label>
              <input
                type="email"
                className="ds-input"
                required
                placeholder="example@email.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
              />
            </div>

            <div className="ds-field">
              <label>كلمة المرور *</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPass ? 'text' : 'password'}
                  className="ds-input"
                  required
                  placeholder="••••••••"
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--ab-muted)',
                  }}
                >
                  {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="ds-btn-primary"
              style={{ width: '100%', marginTop: 6 }}
              disabled={submitting}
            >
              {submitting ? 'جاري الدخول...' : 'متابعة'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister}>
            <div className="ds-form-grid">
              <div className="ds-field">
                <label>الاسم الأول *</label>
                <input
                  type="text"
                  className="ds-input"
                  required
                  placeholder="محمد"
                  value={regForm.first_name}
                  onChange={(e) => setRegForm({ ...regForm, first_name: e.target.value })}
                />
              </div>
              <div className="ds-field">
                <label>اسم العائلة *</label>
                <input
                  type="text"
                  className="ds-input"
                  required
                  placeholder="أحمد"
                  value={regForm.last_name}
                  onChange={(e) => setRegForm({ ...regForm, last_name: e.target.value })}
                />
              </div>
            </div>

            <div className="ds-field">
              <label>البريد الإلكتروني *</label>
              <input
                type="email"
                className="ds-input"
                required
                placeholder="example@email.com"
                value={regForm.email}
                onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
              />
            </div>

            <div className="ds-field">
              <label>رقم الهاتف</label>
              <input
                type="tel"
                className="ds-input"
                placeholder="+213 555 000-000"
                value={regForm.phone}
                onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
              />
            </div>

            <div className="ds-form-grid">
              <div className="ds-field">
                <label>كلمة المرور *</label>
                <input
                  type={showPass ? 'text' : 'password'}
                  className="ds-input"
                  required
                  placeholder="8 أحرف على الأقل"
                  value={regForm.password}
                  onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                />
              </div>
              <div className="ds-field">
                <label>تأكيد كلمة المرور *</label>
                <input
                  type={showPass ? 'text' : 'password'}
                  className="ds-input"
                  required
                  placeholder="أعد الكتابة"
                  value={regForm.password_confirm}
                  onChange={(e) =>
                    setRegForm({ ...regForm, password_confirm: e.target.value })
                  }
                />
              </div>
            </div>

            <button
              type="submit"
              className="ds-btn-primary"
              style={{ width: '100%', marginTop: 6 }}
              disabled={submitting}
            >
              {submitting ? 'جاري الإنشاء...' : 'إنشاء الحساب'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
