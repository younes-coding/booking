import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail,
  Lock,
  User,
  Phone,
  Eye,
  EyeOff,
  Heart,
  Calendar,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { GoldMotionButton } from '../components/MotionPrimitives';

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
      if (redirect) {
        navigate(redirect);
      } else {
        navigate(isAdmin ? '/admin' : '/');
      }
    }
  }, [isLoggedIn, isAdmin, redirect, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedUser = await login(loginEmail, loginPass);
      if (redirect) {
        navigate(redirect);
      } else {
        navigate(loggedUser.role === 'admin' ? '/admin' : '/');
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
    <div className="lw-auth-page">
      <motion.div
        className="lw-auth-shell"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
      >
        {/* Architectural Ivory & Gold Side Panel */}
        <div className="lw-auth-panel">
          <motion.div
            style={{
              width: 58,
              height: 58,
              borderRadius: 18,
              background: 'var(--gold-gradient)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              boxShadow: 'var(--shadow-gold)',
              marginBottom: 22,
            }}
            animate={{ rotate: [0, 4, -4, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Heart size={26} fill="#fff" />
          </motion.div>

          <h2 style={{ fontSize: 34, lineHeight: 1.15, marginBottom: 14, color: 'var(--ink)' }}>
            Luxury
            <br />
            <span style={{ color: 'var(--gold-deep)' }}>Wedding</span>
          </h2>

          <div style={{ width: 54, height: 2, background: 'var(--gold-gradient)', marginBottom: 16 }} />

          <p style={{ color: 'var(--ink-soft)', fontSize: 15, lineHeight: 1.8, marginBottom: 26 }}>
            انضم إلينا واجعل زفافك تجربة استثنائية لا تُنسى مع أفخم معدات وتجهيزات الأفراح.
          </p>

          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <li style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, fontWeight: 600 }}>
              <Heart size={16} color="#967113" />
              <span>احجز معدات زفافك بسهولة فائقة</span>
            </li>
            <li style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, fontWeight: 600 }}>
              <Calendar size={16} color="#967113" />
              <span>تتبع حجوزاتك في الوقت الفعلي</span>
            </li>
            <li style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, fontWeight: 600 }}>
              <ShieldCheck size={16} color="#967113" />
              <span>بيانات آمنة ومحمية بالكامل</span>
            </li>
          </ul>
        </div>

        {/* Form Side */}
        <div className="lw-auth-form-side">
          <div style={{ marginBottom: 22 }}>
            <h2 style={{ fontSize: 26, marginBottom: 6 }}>
              {mode === 'login' ? 'مرحباً بعودتك' : 'إنشاء حساب جديد'}
            </h2>
            <p style={{ color: 'var(--muted)', fontSize: 14 }}>
              {mode === 'login'
                ? 'سجّل دخولك للوصول إلى حجوزاتك'
                : 'انضم إلينا وابدأ تخطيط زفافك المثالي'}
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 8,
              padding: 5,
              borderRadius: 14,
              background: 'var(--bg-champagne)',
              border: '1px solid var(--border-gold)',
              marginBottom: 22,
            }}
          >
            {[
              { key: 'login', label: 'تسجيل الدخول' },
              { key: 'register', label: 'إنشاء حساب' },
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
                    position: 'relative',
                    border: 'none',
                    background: 'transparent',
                    padding: '10px 14px',
                    borderRadius: 10,
                    fontWeight: 700,
                    fontSize: 14,
                    cursor: 'pointer',
                    color: active ? 'var(--ink)' : 'var(--ink-soft)',
                    zIndex: 1,
                  }}
                >
                  {active && (
                    <motion.span
                      layoutId="authTabIndicator"
                      style={{
                        position: 'absolute',
                        inset: 0,
                        borderRadius: 10,
                        background: 'var(--gold-gradient)',
                        boxShadow: 'var(--shadow-gold)',
                        zIndex: -1,
                      }}
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    />
                  )}
                  {tab.label}
                </button>
              );
            })}
          </div>

          {error && (
            <div className="lw-alert lw-alert-error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <AnimatePresence mode="wait">
            {mode === 'login' ? (
              <motion.form
                key="login"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.25 }}
                onSubmit={handleLogin}
              >
                <div className="lw-field">
                  <label>
                    <Mail size={14} color="#C59B27" /> البريد الإلكتروني *
                  </label>
                  <input
                    type="email"
                    className="lw-input"
                    required
                    placeholder="example@email.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                  />
                </div>

                <div className="lw-field">
                  <label>
                    <Lock size={14} color="#C59B27" /> كلمة المرور *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showPass ? 'text' : 'password'}
                      className="lw-input"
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
                        color: 'var(--muted)',
                      }}
                    >
                      {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                <GoldMotionButton
                  type="submit"
                  variant="gold"
                  disabled={submitting}
                  style={{ width: '100%', padding: 14, fontSize: 15, marginTop: 6 }}
                >
                  {submitting ? 'جاري الدخول...' : 'تسجيل الدخول'}
                </GoldMotionButton>
              </motion.form>
            ) : (
              <motion.form
                key="register"
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 16 }}
                transition={{ duration: 0.25 }}
                onSubmit={handleRegister}
              >
                <div className="lw-form-grid">
                  <div className="lw-field">
                    <label>
                      <User size={14} color="#C59B27" /> الاسم الأول *
                    </label>
                    <input
                      type="text"
                      className="lw-input"
                      required
                      placeholder="محمد"
                      value={regForm.first_name}
                      onChange={(e) => setRegForm({ ...regForm, first_name: e.target.value })}
                    />
                  </div>
                  <div className="lw-field">
                    <label>
                      <User size={14} color="#C59B27" /> اسم العائلة *
                    </label>
                    <input
                      type="text"
                      className="lw-input"
                      required
                      placeholder="أحمد"
                      value={regForm.last_name}
                      onChange={(e) => setRegForm({ ...regForm, last_name: e.target.value })}
                    />
                  </div>
                </div>

                <div className="lw-field">
                  <label>
                    <Mail size={14} color="#C59B27" /> البريد الإلكتروني *
                  </label>
                  <input
                    type="email"
                    className="lw-input"
                    required
                    placeholder="example@email.com"
                    value={regForm.email}
                    onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                  />
                </div>

                <div className="lw-field">
                  <label>
                    <Phone size={14} color="#C59B27" /> رقم الهاتف
                  </label>
                  <input
                    type="tel"
                    className="lw-input"
                    placeholder="+213 555 000-000"
                    value={regForm.phone}
                    onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                  />
                </div>

                <div className="lw-form-grid">
                  <div className="lw-field">
                    <label>كلمة المرور *</label>
                    <input
                      type={showPass ? 'text' : 'password'}
                      className="lw-input"
                      required
                      placeholder="8 أحرف على الأقل"
                      value={regForm.password}
                      onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                    />
                  </div>
                  <div className="lw-field">
                    <label>تأكيد كلمة المرور *</label>
                    <input
                      type={showPass ? 'text' : 'password'}
                      className="lw-input"
                      required
                      placeholder="أعد الكتابة"
                      value={regForm.password_confirm}
                      onChange={(e) =>
                        setRegForm({ ...regForm, password_confirm: e.target.value })
                      }
                    />
                  </div>
                </div>

                <GoldMotionButton
                  type="submit"
                  variant="gold"
                  disabled={submitting}
                  style={{ width: '100%', padding: 14, fontSize: 15, marginTop: 6 }}
                >
                  {submitting ? 'جاري الإنشاء...' : 'إنشاء الحساب'}
                </GoldMotionButton>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
