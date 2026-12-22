import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import api from '../api/axios';
import SEO from '../components/SEO';
import {
  FaCalendarAlt, FaArrowLeft, FaArrowRight, FaFacebook,
  FaTwitter, FaWhatsapp, FaLink, FaPaperclip, FaImages
} from 'react-icons/fa';

export default function NewsDetailPage() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const isEn = i18n.language === 'en';
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);

  const getLocalized = (field) => {
    if (!field) return '';
    if (typeof field === 'string') return field;
    return isEn && field.en ? field.en : field.ar || field.en || '';
  };

  useEffect(() => {
    setLoading(true);
    api
      .get(`/news/${id}`)
      .then(({ data }) => setItem(data.data))
      .catch(() => setItem(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="spinner" style={{ marginTop: '6rem' }} />;
  if (!item) {
    return (
      <div className="container section-sm" style={{ textAlign: 'center', padding: '6rem 1rem' }}>
        <h2>{t('news.no_news')}</h2>
        <Link to="/news" className="btn btn-primary" style={{ marginTop: '1rem' }}>
          {t('news.back')}
        </Link>
      </div>
    );
  }

  const title = getLocalized(item.title);
  const summary = getLocalized(item.summary);
  const content = getLocalized(item.content);
  const url = `${window.location.origin}/news/${item._id}`;

  const copyLink = () => {
    navigator.clipboard?.writeText(url);
    toast.success(t('news.link_copied'));
  };

  return (
    <div className="fade-in">
      <SEO
        title={title}
        description={summary || content.slice(0, 150)}
        canonicalUrl={`https://benaa-for-all.org/news/${item._id}`}
      />
      <div className="page-header">
        <div className="container">
          <h1>{title}</h1>
          <p style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
            <FaCalendarAlt />
            {t('news.published_on')}:{' '}
            {new Date(item.publishDate || item.createdAt).toLocaleDateString(isEn ? 'en-US' : 'ar-EG', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </p>
        </div>
      </div>

      <div className="container section-sm" style={{ maxWidth: 900 }}>
        <Link to="/news" className="btn btn-ghost btn-sm" style={{ marginBottom: '1.5rem', display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
          {isEn ? <FaArrowLeft /> : <FaArrowRight />} {t('news.back')}
        </Link>

        <article style={{ background: '#fff', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
          {item.mainImage && (
            <div style={{ maxHeight: 460, overflow: 'hidden', background: '#f3f4f6' }}>
              <img src={item.mainImage} alt={title} style={{ width: '100%', height: '100%', maxHeight: 460, objectFit: 'cover' }} />
            </div>
          )}

          <div style={{ padding: '2rem' }}>
            {summary && (
              <p style={{ fontSize: '1.08rem', fontWeight: 600, color: 'var(--primary-dark)', background: 'var(--secondary)', padding: '1rem 1.25rem', borderRadius: 'var(--radius)', marginBottom: '1.5rem', lineHeight: 1.7 }}>
                {summary}
              </p>
            )}

            <div style={{ fontSize: '1rem', lineHeight: 1.95, color: 'var(--text-body)', whiteSpace: 'pre-line', marginBottom: '2rem' }}>
              {content}
            </div>

            {item.images?.length > 0 && (
              <div style={{ marginBottom: '2rem' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', fontSize: '1.1rem' }}>
                  <FaImages style={{ color: 'var(--primary)' }} /> {t('news.gallery')}
                </h3>
                <div className="grid-3" style={{ gap: '1rem' }}>
                  {item.images.map((img, i) => (
                    <a key={i} href={img} target="_blank" rel="noreferrer" style={{ borderRadius: 'var(--radius)', overflow: 'hidden', border: '1px solid var(--border)', height: 180, display: 'block' }}>
                      <img src={img} alt={`${title} ${i + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {item.attachments?.length > 0 && (
              <div style={{ marginBottom: '2rem', padding: '1.25rem', background: 'var(--bg)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem', fontSize: '1.05rem' }}>
                  <FaPaperclip style={{ color: 'var(--primary)' }} /> {t('news.attachments')}
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                  {item.attachments.map((att, i) => (
                    <a
                      key={i}
                      href={att.url}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: 'var(--primary)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'underline' }}
                    >
                      <FaLink /> {att.label || att.url}
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Social Share */}
            <div style={{ paddingTop: '1.25rem', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
              <span style={{ fontWeight: 700, color: 'var(--text-dark)' }}>{t('news.share')}:</span>
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-sm"
                  style={{ background: '#1877f2', color: '#fff', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                >
                  <FaFacebook /> Facebook
                </a>
                <a
                  href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-sm"
                  style={{ background: '#1da1f2', color: '#fff', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                >
                  <FaTwitter /> X
                </a>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`${title} - ${url}`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-sm"
                  style={{ background: '#25D366', color: '#fff', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                >
                  <FaWhatsapp /> WhatsApp
                </a>
                <button type="button" onClick={copyLink} className="btn btn-outline btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <FaLink /> {t('news.copy_link')}
                </button>
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
