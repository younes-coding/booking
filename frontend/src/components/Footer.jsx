import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, Globe } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Footer() {
  const { isLoggedIn } = useAuth();

  return (
    <footer className="ds-footer">
      <div className="ds-footer-inner">
        <div className="ds-footer-grid">
          <div className="ds-footer-col">
            <h4>Luxury Wedding</h4>
            <p style={{ fontSize: 14, color: 'var(--ab-muted)', lineHeight: 1.7, maxWidth: 290 }}>
              منصّة متخصصة في تأجير أرقى تجهيزات الأعراس والمناسبات بتجربة حجز مباشرة وسلسة.
            </p>
          </div>

          <div className="ds-footer-col">
            <h4>روابط سريعة</h4>
            <ul className="ds-footer-links">
              <li><Link to="/">الصفحة الرئيسية</Link></li>
              <li><Link to="/products">تصفح الكتالوج</Link></li>
              {isLoggedIn ? (
                <li><Link to="/my-bookings">حجوزاتي</Link></li>
              ) : (
                <li><Link to="/login">تسجيل الدخول</Link></li>
              )}
            </ul>
          </div>

          <div className="ds-footer-col">
            <h4>تواصل معنا</h4>
            <ul className="ds-footer-links">
              <li>
                <a href="tel:+213555123456" className="ds-footer-item">
                  <Phone size={15} />
                  <span dir="ltr">+213 555 123-456</span>
                </a>
              </li>
              <li>
                <a href="mailto:info@luxurywedding.com" className="ds-footer-item">
                  <Mail size={15} />
                  <span>info@luxurywedding.com</span>
                </a>
              </li>
              <li>
                <span className="ds-footer-item">
                  <MapPin size={15} />
                  <span>شارع فلاوسن الرمشي - تلمسان</span>
                </span>
              </li>
            </ul>
          </div>

          <div className="ds-footer-col">
            <h4>ساعات العمل</h4>
            <ul className="ds-footer-links">
              <li className="ds-footer-item">
                <Clock size={15} />
                <span>الإثنين - الجمعة: 9:00 ص - 6:00 م</span>
              </li>
              <li className="ds-footer-item">
                <Clock size={15} />
                <span>السبت: 10:00 ص - 4:00 م</span>
              </li>
              <li className="ds-footer-item">
                <Clock size={15} />
                <span>الأحد: بالموعد فقط</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="ds-legal-band">
          <p>© {new Date().getFullYear()} Luxury Wedding · جميع الحقوق محفوظة</p>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
            <Globe size={15} />
            <span>العربية (الجزائر) · DZD</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
