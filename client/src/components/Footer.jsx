import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FaFacebook, FaTwitter, FaInstagram, FaWhatsapp, FaYoutube } from 'react-icons/fa';

export default function Footer() {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language === 'en';

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="logo">🌿 Benaa For All</div>
            <p>
              {isEn
                ? 'Benaa For All Foundation in Minya — An NGO registered under No. 1627 of 2005, working to achieve comprehensive sustainable development for underprivileged families.'
                : 'جمعية بناء للتنمية بالمنيا — جمعية أهلية مشهرة برقم 1627 لسنة 2005، تعمل على تحقيق التنمية الشاملة للفئات الأكثر احتياجًا من خلال برامج ومبادرات تنموية مستدامة.'}
            </p>
            <div className="footer-social">
              <a href="#" aria-label="Facebook"><FaFacebook /></a>
              <a href="#" aria-label="Twitter"><FaTwitter /></a>
              <a href="#" aria-label="Instagram"><FaInstagram /></a>
              <a href="#" aria-label="WhatsApp"><FaWhatsapp /></a>
              <a href="#" aria-label="YouTube"><FaYoutube /></a>
            </div>
          </div>
          <div className="footer-col">
            <h4>{isEn ? 'Quick Links' : 'روابط سريعة'}</h4>
            <ul>
              <li><Link to="/">{t('nav.home')}</Link></li>
              <li><Link to="/projects">{t('nav.projects')}</Link></li>
              <li><Link to="/news">{t('nav.news')}</Link></li>
              <li><Link to="/volunteer">{t('nav.volunteer')}</Link></li>
              <li><Link to="/careers">{t('nav.jobs')}</Link></li>
              <li><Link to="/contact">{t('nav.contact')}</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>{isEn ? 'Our Pillars' : 'محاور عملنا'}</h4>
            <ul>
              <li><a href="/#about">{isEn ? 'About Us' : 'نبذة عن الجمعية'}</a></li>
              <li><a href="/#vision">{isEn ? 'Vision & Mission' : 'رؤيتنا ورسالتنا'}</a></li>
              <li><a href="/#values">{isEn ? 'Core Values' : 'القيم الحاكمة'}</a></li>
              <li><a href="/#board">{isEn ? 'Board of Directors' : 'مجلس الإدارة'}</a></li>
              <li><a href="/#stats">{isEn ? 'Statistics' : 'إحصائيات وإنجازات'}</a></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>{t('nav.contact')}</h4>
            <ul>
              <li><a href="mailto:info@benaa.eg">info@benaa.eg</a></li>
              <li><a href="tel:+201000000000">01000000000+</a></li>
              <li><a href="#">{isEn ? 'Minya, Egypt' : 'المنيا، جمهورية مصر العربية'}</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Benaa For All Foundation — {isEn ? 'All Rights Reserved' : 'جمعية بناء للتنمية بالمنيا — جميع الحقوق محفوظة'}</p>
        </div>
      </div>
    </footer>
  );
}
