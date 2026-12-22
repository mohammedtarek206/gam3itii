import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../api/axios';
import SEO from '../components/SEO';
import {
  FaSearch, FaCalendarAlt, FaArrowLeft, FaArrowRight,
  FaFacebook, FaTwitter, FaWhatsapp, FaLink, FaNewspaper
} from 'react-icons/fa';

export default function NewsPage() {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language === 'en';
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const getLocalized = (field) => {
    if (!field) return '';
    if (typeof field === 'string') return field;
    return isEn && field.en ? field.en : field.ar || field.en || '';
  };

  const fetchNews = async (targetPage = page, targetSearch = search) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: targetPage, limit: 9 });
      if (targetSearch.trim()) params.set('search', targetSearch.trim());
      const { data } = await api.get(`/news?${params.toString()}`);
      setNews(data.data || []);
      setTotalPages(data.totalPages || 1);
    } catch {
      toast.error(t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews(page, search);
  }, [page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (page !== 1) setPage(1);
    else fetchNews(1, search);
  };

  const shareUrl = (id) => `${window.location.origin}/news/${id}`;

  const handleCopyLink = (id) => {
    navigator.clipboard?.writeText(shareUrl(id));
    toast.success(t('news.link_copied'));
  };

  return (
    <div className="fade-in">
      <SEO
        title={t('news.title')}
        description={t('news.subtitle')}
        canonicalUrl="https://benaa-for-all.org/news"
      />
      <div className="page-header">
        <div className="container">
          <h1><FaNewspaper style={{ verticalAlign: 'middle', marginInlineEnd: '0.5rem' }} /> {t('news.title')}</h1>
          <p>{t('news.subtitle')}</p>
        </div>
      </div>

      <div className="container section-sm">
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem', maxWidth: 640, marginInline: 'auto' }}>
          <input
            className="form-control"
            placeholder={t('news.search_placeholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ flex: 1 }}
          />
          <button type="submit" className="btn btn-primary" aria-label={t('common.search')}>
            <FaSearch />
          </button>
        </form>

        {loading ? (
          <div className="spinner" />
        ) : news.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📰</div>
            <h3>{t('news.no_news')}</h3>
          </div>
        ) : (
          <>
            <div className="grid-3">
              {news.map((item, idx) => {
                const title = getLocalized(item.title);
                const summary = getLocalized(item.summary) || getLocalized(item.content);
                const url = shareUrl(item._id);
                return (
                  <motion.article
                    key={item._id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: idx * 0.04 }}
                    whileHover={{ y: -5, boxShadow: '0 16px 38px rgba(27, 122, 62, 0.14)' }}
                    style={{
                      background: '#fff',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid var(--border)',
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column',
                      boxShadow: 'var(--shadow-sm)',
                    }}
                  >
                    <Link to={`/news/${item._id}`} style={{ display: 'block', height: 210, overflow: 'hidden', background: 'linear-gradient(135deg, #1b7a3e, #34d27b)' }}>
                      {item.mainImage ? (
                        <img
                          src={item.mainImage}
                          alt={title}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease' }}
                          onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
                          onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                        />
                      ) : (
                        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3.5rem', color: '#fff', opacity: 0.6 }}>
                          📰
                        </div>
                      )}
                    </Link>

                    <div style={{ padding: '1.4rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', flexGrow: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        <FaCalendarAlt style={{ color: 'var(--primary)' }} />
                        <span>
                          {new Date(item.publishDate || item.createdAt).toLocaleDateString(isEn ? 'en-US' : 'ar-EG', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </span>
                      </div>

                      <h3 style={{ fontSize: '1.12rem', fontWeight: 700, color: 'var(--text-dark)', lineHeight: 1.45, margin: 0 }}>
                        <Link to={`/news/${item._id}`}>{title}</Link>
                      </h3>

                      <p style={{
                        fontSize: '0.9rem',
                        color: 'var(--text-body)',
                        lineHeight: 1.7,
                        margin: 0,
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                      }}>
                        {summary}
                      </p>

                      <div style={{ marginTop: 'auto', paddingTop: '0.75rem', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                        <Link to={`/news/${item._id}`} className="btn btn-outline btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                          {t('news.read_more')} {isEn ? <FaArrowRight /> : <FaArrowLeft />}
                        </Link>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <a
                            href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
                            target="_blank"
                            rel="noreferrer"
                            aria-label="Share on Facebook"
                            style={{ width: 30, height: 30, borderRadius: '50%', background: '#eff6ff', color: '#1877f2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem' }}
                          >
                            <FaFacebook />
                          </a>
                          <a
                            href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`}
                            target="_blank"
                            rel="noreferrer"
                            aria-label="Share on X"
                            style={{ width: 30, height: 30, borderRadius: '50%', background: '#f0f9ff', color: '#1da1f2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem' }}
                          >
                            <FaTwitter />
                          </a>
                          <a
                            href={`https://wa.me/?text=${encodeURIComponent(`${title} - ${url}`)}`}
                            target="_blank"
                            rel="noreferrer"
                            aria-label="Share on WhatsApp"
                            style={{ width: 30, height: 30, borderRadius: '50%', background: '#f0fdf4', color: '#25D366', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem' }}
                          >
                            <FaWhatsapp />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopyLink(item._id)}
                            aria-label={t('news.copy_link')}
                            style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--secondary)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem' }}
                          >
                            <FaLink />
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>

            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.75rem', marginTop: '2.5rem', flexWrap: 'wrap' }}>
                <button
                  className="btn btn-outline btn-sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  {t('news.prev')}
                </button>
                <span style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--text-dark)' }}>
                  {t('news.page')} {page} {t('common.of')} {totalPages}
                </span>
                <button
                  className="btn btn-outline btn-sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  {t('news.next')}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
