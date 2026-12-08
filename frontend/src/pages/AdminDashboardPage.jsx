import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Package,
  CalendarDays,
  Plus,
  Pencil,
  Trash2,
  X,
  Check,
  Search,
  Star,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { resolveImageUrl, secureFetch } from '../utils/api';
import { GoldMotionButton } from '../components/MotionPrimitives';

const EMPTY_FORM = {
  id: null,
  name: '',
  category: '',
  price: '',
  stock: '',
  description: '',
  featured: false,
  features: ['', '', '', ''],
  imageFile: null,
};

export default function AdminDashboardPage() {
  const { isLoggedIn, isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({ total: 0, confirmed: 0, pending: 0, cancelled: 0 });
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [bookingSearch, setBookingSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    if (!authLoading && (!isLoggedIn || !isAdmin)) {
      navigate('/login');
    }
  }, [authLoading, isLoggedIn, isAdmin, navigate]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const loadProducts = async () => {
    const res = await fetch('./api/admin.php?resource=products', { credentials: 'include' });
    const data = await res.json();
    setProducts(data.products || []);
  };

  const loadBookings = async () => {
    const res = await fetch('./api/admin.php?resource=bookings', { credentials: 'include' });
    const data = await res.json();
    setBookings(data.bookings || []);
    setStats(data.stats || { total: 0, confirmed: 0, pending: 0, cancelled: 0 });
  };

  useEffect(() => {
    if (!isAdmin) return;
    setLoading(true);
    Promise.all([loadProducts(), loadBookings()])
      .catch(() => showToast('تعذر جلب بيانات لوحة التحكم'))
      .finally(() => setLoading(false));
  }, [isAdmin]);

  const openAddModal = () => {
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (p) => {
    const feats = [...(p.features || [])];
    while (feats.length < 4) feats.push('');
    setForm({
      id: p.id,
      name: p.name,
      category: p.category,
      price: String(p.price),
      stock: String(p.quantity),
      description: p.description || '',
      featured: p.featured === 1,
      features: feats.slice(0, 4),
      imageFile: null,
    });
    setModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      if (form.id) fd.append('id', String(form.id));
      fd.append('name', form.name);
      fd.append('category', form.category);
      fd.append('price', form.price);
      fd.append('stock', form.stock);
      fd.append('description', form.description);
      if (form.featured) fd.append('featured', '1');
      form.features.forEach((f) => fd.append('features[]', f));
      if (form.imageFile) fd.append('image', form.imageFile);

      const res = await secureFetch('./api/admin.php?action=save_product', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      showToast(data.message || 'تم الحفظ بنجاح');
      setModalOpen(false);
      await loadProducts();
    } catch (err) {
      showToast(err.message || 'حدث خطأ أثناء الحفظ');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (p) => {
    if (!window.confirm(`هل تريد حذف "${p.name}"؟`)) return;
    const res = await secureFetch('./api/admin.php?action=delete_product', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete_product', id: p.id }),
    });
    const data = await res.json();
    if (data.success) {
      showToast('تم حذف المنتج');
      await loadProducts();
    }
  };

  const handleBookingStatus = async (bookingId, newStatus) => {
    const res = await secureFetch('./api/admin.php?action=update_booking_status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update_booking_status', id: bookingId, status: newStatus }),
    });
    const data = await res.json();
    if (data.success) {
      showToast(data.message);
      await loadBookings();
    }
  };

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    return bookings.filter((b) => {
      const matchSearch =
        !q ||
        (b.customer_name || '').toLowerCase().includes(q) ||
        (b.phone || '').includes(q) ||
        (b.product_name || '').toLowerCase().includes(q);
      const matchStatus = statusFilter === 'all' || b.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [bookings, bookingSearch, statusFilter]);

  if (authLoading || loading) {
    return (
      <div className="lw-container" style={{ textAlign: 'center', paddingTop: 150 }}>
        جاري تحميل لوحة التحكم...
      </div>
    );
  }

  return (
    <div className="lw-admin-shell">
      <aside className="lw-admin-sidebar">
        <div
          className="lw-admin-sidebar-head"
          style={{ padding: '6px 12px 16px', borderBottom: '1px solid var(--border-gold)', marginBottom: 8 }}
        >
          <h3 style={{ fontSize: 18, color: 'var(--ink)' }}>لوحة المدير</h3>
          <p style={{ fontSize: 12, color: 'var(--gold-deep)' }}>Luxury Wedding Admin</p>
        </div>

        <button
          type="button"
          onClick={() => setTab('products')}
          className={`lw-admin-nav-btn ${tab === 'products' ? 'active' : ''}`}
        >
          <Package size={18} />
          <span>المنتجات ({products.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('bookings')}
          className={`lw-admin-nav-btn ${tab === 'bookings' ? 'active' : ''}`}
        >
          <CalendarDays size={18} />
          <span>الحجوزات ({stats.total})</span>
        </button>
      </aside>

      <main className="lw-admin-main">
        {tab === 'products' ? (
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 14,
                marginBottom: 24,
              }}
            >
              <div>
                <h1 style={{ fontSize: 28 }}>إدارة المنتجات</h1>
                <p style={{ color: 'var(--muted)', fontSize: 14 }}>إضافة وتعديل وحذف معدات الزفاف</p>
              </div>
              <GoldMotionButton variant="gold" onClick={openAddModal}>
                <Plus size={18} />
                <span>إضافة منتج</span>
              </GoldMotionButton>
            </div>

            <div className="lw-table-wrap">
              <table className="lw-table">
                <thead>
                  <tr>
                    <th>المنتج</th>
                    <th>الفئة</th>
                    <th>السعر</th>
                    <th>المخزون</th>
                    <th>مميز</th>
                    <th>الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td data-label="المنتج">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <img
                            src={resolveImageUrl(p.image)}
                            alt={p.name}
                            style={{
                              width: 48,
                              height: 48,
                              borderRadius: 10,
                              objectFit: 'cover',
                              border: '1px solid var(--border-gold)',
                            }}
                            onError={(e) => {
                              e.currentTarget.src = './images/table.jfif';
                            }}
                          />
                          <strong>{p.name}</strong>
                        </div>
                      </td>
                      <td data-label="الفئة">{p.category}</td>
                      <td data-label="السعر">
                        <strong style={{ color: 'var(--gold-deep)' }}>
                          {Number(p.price).toLocaleString()} DA
                        </strong>
                      </td>
                      <td data-label="المخزون">{p.quantity}</td>
                      <td data-label="مميز">
                        {p.featured === 1 ? (
                          <span className="lw-status-badge lw-status-confirmed">
                            <Star size={12} fill="currentColor" /> مميز
                          </span>
                        ) : (
                          <span style={{ color: 'var(--muted)', fontSize: 13 }}>عادي</span>
                        )}
                      </td>
                      <td data-label="الإجراءات">
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            type="button"
                            onClick={() => openEditModal(p)}
                            className="lw-btn-outline"
                            style={{ padding: '6px 12px', borderRadius: 8 }}
                            title="تعديل"
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p)}
                            className="lw-btn-outline"
                            style={{
                              padding: '6px 12px',
                              borderRadius: 8,
                              borderColor: 'rgba(185,28,28,0.4)',
                              color: '#b91c1c',
                            }}
                            title="حذف"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div>
            <h1 style={{ fontSize: 28, marginBottom: 6 }}>إدارة الحجوزات</h1>
            <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 22 }}>
              متابعة وتحديث حالات حجوزات العملاء
            </p>

            <div className="lw-stats-grid" style={{ marginBottom: 24 }}>
              <div className="lw-stat-box">
                <div className="lw-stat-value">{stats.total}</div>
                <div className="lw-stat-label">إجمالي الحجوزات</div>
              </div>
              <div className="lw-stat-box">
                <div className="lw-stat-value" style={{ WebkitTextFillColor: '#15803d' }}>
                  {stats.confirmed}
                </div>
                <div className="lw-stat-label">المؤكدة</div>
              </div>
              <div className="lw-stat-box">
                <div className="lw-stat-value" style={{ WebkitTextFillColor: '#b45309' }}>
                  {stats.pending}
                </div>
                <div className="lw-stat-label">قيد الانتظار</div>
              </div>
              <div className="lw-stat-box">
                <div className="lw-stat-value" style={{ WebkitTextFillColor: '#b91c1c' }}>
                  {stats.cancelled}
                </div>
                <div className="lw-stat-label">الملغاة</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 18 }}>
              <div className="lw-search-box" style={{ flex: 1, minWidth: 220 }}>
                <Search size={16} className="lw-search-icon" />
                <input
                  type="text"
                  placeholder="ابحث باسم العميل، الهاتف أو المنتج..."
                  value={bookingSearch}
                  onChange={(e) => setBookingSearch(e.target.value)}
                />
              </div>
              <select
                className="lw-select"
                style={{ width: 180 }}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">كل الحالات</option>
                <option value="confirmed">مؤكد</option>
                <option value="pending">قيد الانتظار</option>
                <option value="cancelled">ملغى</option>
              </select>
            </div>

            <div className="lw-table-wrap">
              <table className="lw-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>العميل</th>
                    <th>المنتج</th>
                    <th>الهاتف</th>
                    <th>الفترة</th>
                    <th>الكمية</th>
                    <th>المبلغ</th>
                    <th>الحالة</th>
                    <th>الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map((b) => (
                    <tr key={b.id}>
                      <td data-label="الرقم">#{b.id}</td>
                      <td data-label="العميل"><strong>{b.customer_name}</strong></td>
                      <td data-label="المنتج">{b.product_name || '—'}</td>
                      <td data-label="الهاتف" dir="ltr">{b.phone}</td>
                      <td data-label="الفترة" style={{ fontSize: 12.5 }}>
                        {b.start_date} ← {b.end_date}
                      </td>
                      <td data-label="الكمية">{b.quantity}</td>
                      <td data-label="المبلغ">
                        <strong style={{ color: 'var(--gold-deep)' }}>
                          {Number(b.total_amount).toLocaleString()} DA
                        </strong>
                      </td>
                      <td data-label="الحالة">
                        {b.status === 'confirmed' && (
                          <span className="lw-status-badge lw-status-confirmed">مؤكد</span>
                        )}
                        {b.status === 'pending' && (
                          <span className="lw-status-badge lw-status-pending">انتظار</span>
                        )}
                        {b.status === 'cancelled' && (
                          <span className="lw-status-badge lw-status-cancelled">ملغى</span>
                        )}
                      </td>
                      <td data-label="الإجراءات">
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {b.status !== 'confirmed' && (
                            <button
                              type="button"
                              className="lw-btn-outline"
                              style={{ padding: '5px 10px', fontSize: 12, color: '#15803d', borderColor: '#15803d' }}
                              onClick={() => handleBookingStatus(b.id, 'confirmed')}
                            >
                              تأكيد
                            </button>
                          )}
                          {b.status !== 'cancelled' && (
                            <button
                              type="button"
                              className="lw-btn-outline"
                              style={{ padding: '5px 10px', fontSize: 12, color: '#b91c1c', borderColor: '#b91c1c' }}
                              onClick={() => handleBookingStatus(b.id, 'cancelled')}
                            >
                              إلغاء
                            </button>
                          )}
                          {b.status !== 'pending' && (
                            <button
                              type="button"
                              className="lw-btn-outline"
                              style={{ padding: '5px 10px', fontSize: 12 }}
                              onClick={() => handleBookingStatus(b.id, 'pending')}
                            >
                              انتظار
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Product Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            className="lw-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setModalOpen(false);
            }}
          >
            <motion.div
              className="lw-modal"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.96 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h2 style={{ fontSize: 22 }}>{form.id ? 'تعديل المنتج' : 'إضافة منتج جديد'}</h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)' }}
                >
                  <X size={22} />
                </button>
              </div>

              <form onSubmit={handleSaveProduct}>
                <div className="lw-form-grid">
                  <div className="lw-field">
                    <label>اسم المنتج *</label>
                    <input
                      type="text"
                      className="lw-input"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>
                  <div className="lw-field">
                    <label>الفئة *</label>
                    <select
                      className="lw-select"
                      required
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                    >
                      <option value="">اختر فئة</option>
                      <option value="الخيام">الخيام</option>
                      <option value="الكراسي">الكراسي</option>
                      <option value="الطاولات">الطاولات</option>
                      <option value="الديكورات">الديكورات</option>
                      <option value="الإضاءة">الإضاءة</option>
                      <option value="الأثاث">الأثاث</option>
                    </select>
                  </div>
                </div>

                <div className="lw-form-grid">
                  <div className="lw-field">
                    <label>السعر / اليوم (DA) *</label>
                    <input
                      type="number"
                      className="lw-input"
                      required
                      min="0"
                      step="0.01"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                    />
                  </div>
                  <div className="lw-field">
                    <label>المخزون الكلي *</label>
                    <input
                      type="number"
                      className="lw-input"
                      required
                      min="0"
                      value={form.stock}
                      onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    />
                  </div>
                </div>

                <div className="lw-field">
                  <label style={{ flexDirection: 'row', gap: 8, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    />
                    <span>عرض في المنتجات المميزة ⭐</span>
                  </label>
                </div>

                <div className="lw-field">
                  <label>الوصف</label>
                  <textarea
                    className="lw-textarea"
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>

                <div className="lw-field">
                  <label>المميزات</label>
                  <div className="lw-form-grid">
                    {form.features.map((feat, idx) => (
                      <input
                        key={idx}
                        type="text"
                        className="lw-input"
                        placeholder={`ميزة ${idx + 1}`}
                        value={feat}
                        onChange={(e) => {
                          const next = [...form.features];
                          next[idx] = e.target.value;
                          setForm({ ...form, features: next });
                        }}
                      />
                    ))}
                  </div>
                </div>

                <div className="lw-field">
                  <label>صورة المنتج</label>
                  <input
                    type="file"
                    accept="image/*"
                    className="lw-input"
                    onChange={(e) => setForm({ ...form, imageFile: e.target.files?.[0] || null })}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 18 }}>
                  <button
                    type="button"
                    className="lw-btn-outline"
                    onClick={() => setModalOpen(false)}
                  >
                    إلغاء
                  </button>
                  <GoldMotionButton type="submit" variant="gold" disabled={saving}>
                    {saving ? 'جاري الحفظ...' : form.id ? 'حفظ التعديلات' : 'إضافة المنتج'}
                  </GoldMotionButton>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            className="lw-toast"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
          >
            <Check size={18} color="#C59B27" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
