import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Footer() {
  const { isLoggedIn, isAdmin } = useAuth();

  return (
    <footer className="lw-footer">
      <div className="lw-footer-grid">
        <div>
          <div className="lw-brand" style={{ marginBottom: 16 }}>
            <div className="lw-logo-box">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                <path d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z" />
              </svg>
            </div>
            <div className="lw-brand-text">
              <h2>Luxury Wedding</h2>
              <p>نجعل الأحلام حقيقة</p>
            </div>
          </div>
          <p style={{ color: 'var(--muted)', fontSize: 14, maxWidth: 310, lineHeight: 1.8 }}>
            نقدم تجارب زفاف لا تُنسى بمعدات تأجير فاخرة، تصاميم بيضاء وذهبية راقية، وخدمة احترافية استثنائية.
          </p>
        </div>

        <div className="lw-footer-col">
          <h4>روابط سريعة</h4>
          <ul className="lw-footer-links">
            <li><Link to="/">الصفحة الرئيسية</Link></li>
            <li><Link to="/products">المنتجات</Link></li>
            {isLoggedIn ? (
              <>
                <li><Link to="/my-bookings">حجوزاتي</Link></li>
                {isAdmin && <li><Link to="/admin">لوحة التحكم</Link></li>}
              </>
            ) : (
              <li><Link to="/login">تسجيل الدخول</Link></li>
            )}
          </ul>
        </div>

        <div className="lw-footer-col">
          <h4>تواصل معنا</h4>
          <div className="lw-footer-links">
            <a href="tel:+213555123456" className="lw-footer-item">
              <Phone size={15} color="#C59B27" />
              <span dir="ltr">+213 555 123-456</span>
            </a>
            <a href="mailto:info@luxurywedding.com" className="lw-footer-item">
              <Mail size={15} color="#C59B27" />
              <span>info@luxurywedding.com</span>
            </a>
            <div className="lw-footer-item">
              <MapPin size={15} color="#C59B27" />
              <span>شارع فلاوسن الرمشي - تلمسان</span>
            </div>
          </div>
        </div>

        <div className="lw-footer-col">
          <h4>ساعات العمل</h4>
          <div className="lw-footer-links">
            <div className="lw-footer-item">
              <Clock size={15} color="#C59B27" />
              <span>الإثنين - الجمعة: 9:00 ص - 6:00 م</span>
            </div>
            <div className="lw-footer-item">
              <Clock size={15} color="#C59B27" />
              <span>السبت: 10:00 ص - 4:00 م</span>
            </div>
            <div className="lw-footer-item">
              <Clock size={15} color="#C59B27" />
              <span>الأحد: بالموعد فقط</span>
            </div>
          </div>
        </div>
      </div>

      <div className="lw-footer-bottom">
        <p>© {new Date().getFullYear()} Luxury Wedding. جميع الحقوق محفوظة.</p>
      </div>
    </footer>
  );
}
