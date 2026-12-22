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

  const [productSearch, setProductSearch] = useState('');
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

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        (p.name || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q)
    );
  }, [products, productSearch]);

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

  const totalRevenue = useMemo(
    () =>
      bookings
        .filter((b) => b.status === 'confirmed')
        .reduce((sum, b) => sum + Number(b.total_amount || 0), 0),
    [bookings]
  );

  if (authLoading || loading) {
    return (
      <div className="ds-container" style={{ textAlign: 'center', paddingTop: 96 }}>
        <p style={{ color: 'var(--vc-mute)', fontWeight: 600 }}>جاري تحميل لوحة الإدارة...</p>
      </div>
    );
  }

  return (
    <div className="vc-admin-shell">
      {/* Vercel Workspace Sidebar */}
      <aside className="vc-sidebar">
        <div className="vc-sidebar-label">إدارة المنصّة</div>

        <button
          type="button"
          onClick={() => setTab('products')}
          className={`vc-nav-item ${tab === 'products' ? 'active' : ''}`}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <Package size={17} />
            <span>المنتجات</span>
          </span>
          <span className="vc-nav-count tabular-nums">{products.length}</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('bookings')}
          className={`vc-nav-item ${tab === 'bookings' ? 'active' : ''}`}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <CalendarDays size={17} />
            <span>الحجوزات</span>
          </span>
          <span className="vc-nav-count tabular-nums">{stats.total}</span>
        </button>
      </aside>

      {/* Main Content */}
      <main className="vc-main">
        {/* Summary KPI Strip */}
        <div className="vc-kpi-grid">
          <div className="vc-kpi-card">
            <div className="vc-kpi-label">إجمالي المنتجات</div>
            <div className="vc-kpi-value">{products.length}</div>
          </div>
          <div className="vc-kpi-card">
            <div className="vc-kpi-label">الحجوزات المؤكدة</div>
            <div className="vc-kpi-value" style={{ color: 'var(--vc-mint-ink)' }}>
              {stats.confirmed}
            </div>
          </div>
          <div className="vc-kpi-card">
            <div className="vc-kpi-label">قيد الانتظار</div>
            <div className="vc-kpi-value" style={{ color: 'var(--vc-yellow-ink)' }}>
              {stats.pending}
            </div>
          </div>
          <div className="vc-kpi-card">
            <div className="vc-kpi-label">إيرادات المؤكدة</div>
            <div className="vc-kpi-value">{totalRevenue.toLocaleString()} DA</div>
          </div>
        </div>

        {tab === 'products' ? (
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
                marginBottom: 18,
              }}
            >
              <div>
                <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--vc-ink)' }}>
                  إدارة المنتجات
                </h1>
                <p style={{ fontSize: 13.5, color: 'var(--vc-mute)' }}>
                  إضافة وتعديل وحذف تجهيزات الزفاف في المخزون
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <div style={{ position: 'relative', minWidth: 220 }}>
                  <Search
                    size={15}
                    color="#666666"
                    style={{
                      position: 'absolute',
                      right: 12,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      pointerEvents: 'none',
                    }}
                  />
                  <input
                    type="text"
                    className="ds-input"
                    style={{ minHeight: 38, padding: '6px 34px 6px 12px', fontSize: 13.5 }}
                    placeholder="بحث عن منتج..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                  />
                </div>
                <button type="button" className="vc-btn-primary" onClick={openAddModal}>
                  <Plus size={16} />
                  <span>إضافة منتج</span>
                </button>
              </div>
            </div>

            <div className="vc-table-card">
              <table className="vc-table">
                <thead>
                  <tr>
                    <th>المنتج</th>
                    <th>الفئة</th>
                    <th>السعر</th>
                    <th>المخزون</th>
                    <th>الحالة</th>
                    <th>الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((p) => (
                    <tr key={p.id}>
                      <td data-label="المنتج">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <img
                            src={resolveImageUrl(p.image)}
                            alt={p.name}
                            style={{
                              width: 44,
                              height: 44,
                              borderRadius: 8,
                              objectFit: 'cover',
                              border: '1px solid var(--vc-hairline)',
                            }}
                            onError={(e) => {
                              e.currentTarget.src = './images/table.jfif';
                            }}
                          />
                          <strong>{p.name}</strong>
                        </div>
                      </td>
                      <td data-label="الفئة">
                        <span className="nt-pill nt-pill-neutral">{p.category}</span>
                      </td>
                      <td data-label="السعر" className="tabular-nums">
                        <strong>{Number(p.price).toLocaleString()} DA</strong>
                      </td>
                      <td data-label="المخزون" className="tabular-nums">{p.quantity}</td>
                      <td data-label="الحالة">
                        {p.featured === 1 ? (
                          <span className="nt-pill nt-pill-confirmed">
                            <Star size={11} fill="currentColor" /> مميز
                          </span>
                        ) : (
                          <span className="nt-pill nt-pill-neutral">عادي</span>
                        )}
                      </td>
                      <td data-label="الإجراءات">
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            type="button"
                            onClick={() => openEditModal(p)}
                            className="ds-btn-outline-subtle"
                            style={{ height: 34, padding: '0 10px' }}
                            title="تعديل"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p)}
                            className="ds-btn-outline-subtle"
                            style={{
                              height: 34,
                              padding: '0 10px',
                              color: 'var(--vc-rose-ink)',
                              borderColor: 'rgba(159, 18, 57, 0.25)',
                            }}
                            title="حذف"
                          >
                            <Trash2 size={14} />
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
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
                marginBottom: 18,
              }}
            >
              <div>
                <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--vc-ink)' }}>
                  إدارة الحجوزات
                </h1>
                <p style={{ fontSize: 13.5, color: 'var(--vc-mute)' }}>
                  مراجعة طلبات الزبائن وتحديث حالات التأكيد
                </p>
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <div style={{ position: 'relative', minWidth: 220 }}>
                  <Search
                    size={15}
                    color="#666666"
                    style={{
                      position: 'absolute',
                      right: 12,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      pointerEvents: 'none',
                    }}
                  />
                  <input
                    type="text"
                    className="ds-input"
                    style={{ minHeight: 38, padding: '6px 34px 6px 12px', fontSize: 13.5 }}
                    placeholder="ابحث بالاسم، الهاتف، المنتج..."
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                  />
                </div>
                <select
                  className="ds-select"
                  style={{ minHeight: 38, width: 150, padding: '6px 12px', fontSize: 13.5 }}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">كل الحالات</option>
                  <option value="confirmed">مؤكد</option>
                  <option value="pending">قيد الانتظار</option>
                  <option value="cancelled">ملغى</option>
                </select>
              </div>
            </div>

            <div className="vc-table-card">
              <table className="vc-table">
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
                      <td data-label="الرقم" className="tabular-nums">#{b.id}</td>
                      <td data-label="العميل"><strong>{b.customer_name}</strong></td>
                      <td data-label="المنتج">{b.product_name || '—'}</td>
                      <td data-label="الهاتف" dir="ltr" className="tabular-nums">{b.phone}</td>
                      <td data-label="الفترة" className="tabular-nums" style={{ fontSize: 12.5 }}>
                        {b.start_date} ← {b.end_date}
                      </td>
                      <td data-label="الكمية" className="tabular-nums">{b.quantity}</td>
                      <td data-label="المبلغ" className="tabular-nums">
                        <strong>{Number(b.total_amount).toLocaleString()} DA</strong>
                      </td>
                      <td data-label="الحالة">
                        {b.status === 'confirmed' && (
                          <span className="nt-pill nt-pill-confirmed">مؤكد</span>
                        )}
                        {b.status === 'pending' && (
                          <span className="nt-pill nt-pill-pending">انتظار</span>
                        )}
                        {b.status === 'cancelled' && (
                          <span className="nt-pill nt-pill-cancelled">ملغى</span>
                        )}
                      </td>
                      <td data-label="الإجراءات">
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {b.status !== 'confirmed' && (
                            <button
                              type="button"
                              className="ds-btn-outline-subtle"
                              style={{ height: 30, padding: '0 10px', fontSize: 12, color: 'var(--vc-mint-ink)' }}
                              onClick={() => handleBookingStatus(b.id, 'confirmed')}
                            >
                              تأكيد
                            </button>
                          )}
                          {b.status !== 'cancelled' && (
                            <button
                              type="button"
                              className="ds-btn-outline-subtle"
                              style={{ height: 30, padding: '0 10px', fontSize: 12, color: 'var(--vc-rose-ink)' }}
                              onClick={() => handleBookingStatus(b.id, 'cancelled')}
                            >
                              إلغاء
                            </button>
                          )}
                          {b.status !== 'pending' && (
                            <button
                              type="button"
                              className="ds-btn-outline-subtle"
                              style={{ height: 30, padding: '0 10px', fontSize: 12 }}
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

      {/* Product Add/Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            className="ds-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setModalOpen(false);
            }}
          >
            <motion.div
              className="ds-modal"
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 18,
                  paddingBottom: 12,
                  borderBottom: '1px solid var(--vc-hairline)',
                }}
              >
                <h2 style={{ fontSize: 18, fontWeight: 700 }}>
                  {form.id ? 'تعديل المنتج' : 'إضافة منتج جديد'}
                </h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--vc-mute)' }}
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSaveProduct}>
                <div className="ds-form-grid">
                  <div className="ds-field">
                    <label>اسم المنتج *</label>
                    <input
                      type="text"
                      className="ds-input"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>
                  <div className="ds-field">
                    <label>الفئة *</label>
                    <select
                      className="ds-select"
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

                <div className="ds-form-grid">
                  <div className="ds-field">
                    <label>السعر / اليوم (DA) *</label>
                    <input
                      type="number"
                      className="ds-input"
                      required
                      min="0"
                      step="0.01"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                    />
                  </div>
                  <div className="ds-field">
                    <label>المخزون الكلي *</label>
                    <input
                      type="number"
                      className="ds-input"
                      required
                      min="0"
                      value={form.stock}
                      onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    />
                  </div>
                </div>

                <div className="ds-field">
                  <label style={{ flexDirection: 'row', gap: 8, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    />
                    <span>عرض في المنتجات المميزة</span>
                  </label>
                </div>

                <div className="ds-field">
                  <label>الوصف</label>
                  <textarea
                    className="ds-textarea"
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>

                <div className="ds-field">
                  <label>المميزات</label>
                  <div className="ds-form-grid">
                    {form.features.map((feat, idx) => (
                      <input
                        key={idx}
                        type="text"
                        className="ds-input"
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

                <div className="ds-field">
                  <label>صورة المنتج</label>
                  <input
                    type="file"
                    accept="image/*"
                    className="ds-input"
                    onChange={(e) => setForm({ ...form, imageFile: e.target.files?.[0] || null })}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
                  <button
                    type="button"
                    className="ds-btn-outline-subtle"
                    onClick={() => setModalOpen(false)}
                  >
                    إلغاء
                  </button>
                  <button type="submit" className="vc-btn-primary" disabled={saving}>
                    {saving ? 'جاري الحفظ...' : form.id ? 'حفظ التعديلات' : 'إضافة المنتج'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            className="ds-toast"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
          >
            <Check size={16} />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
