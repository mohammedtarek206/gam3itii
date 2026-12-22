import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  FaPlus, FaEdit, FaTrash, FaEye, FaEyeSlash, FaNewspaper, FaSearch
} from 'react-icons/fa';
import api from '../../api/axios';

const BLANK_NEWS = {
  titleAr: '',
  titleEn: '',
  summaryAr: '',
  summaryEn: '',
  contentAr: '',
  contentEn: '',
  mainImage: '',
  images: '',
  attachments: '',
  publishDate: new Date().toISOString().slice(0, 10),
  status: 'published',
  isHidden: false,
  order: 0,
};

export default function NewsManager() {
  const [newsList, setNewsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [form, setForm] = useState(BLANK_NEWS);

  const fetchNews = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/news?all=true');
      setNewsList(data.data || []);
    } catch {
      toast.error('تعذر تحميل الأخبار');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  const handleOpenAdd = () => {
    setEditItem(null);
    setForm({ ...BLANK_NEWS, publishDate: new Date().toISOString().slice(0, 10) });
    setShowForm(true);
  };

  const handleOpenEdit = (item) => {
    setEditItem(item);
    setForm({
      titleAr: item.title?.ar || '',
      titleEn: item.title?.en || '',
      summaryAr: item.summary?.ar || '',
      summaryEn: item.summary?.en || '',
      contentAr: item.content?.ar || '',
      contentEn: item.content?.en || '',
      mainImage: item.mainImage || '',
      images: (item.images || []).join('\n'),
      attachments: (item.attachments || [])
        .map((a) => (a.label ? `${a.label} | ${a.url}` : a.url))
        .join('\n'),
      publishDate: item.publishDate ? new Date(item.publishDate).toISOString().slice(0, 10) : '',
      status: item.status || 'published',
      isHidden: Boolean(item.isHidden),
      order: item.order || 0,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.titleAr.trim() || !form.contentAr.trim()) {
      toast.error('يرجى إدخال عنوان الخبر وتفاصيله باللغة العربية');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        order: Number(form.order) || 0,
      };
      if (editItem) {
        const { data } = await api.put(`/news/${editItem._id}`, payload);
        setNewsList((prev) => prev.map((n) => (n._id === editItem._id ? data.data : n)));
        toast.success('تم تحديث الخبر بنجاح ✅');
      } else {
        const { data } = await api.post('/news', payload);
        setNewsList((prev) => [data.data, ...prev]);
        toast.success('تم إضافة الخبر بنجاح ✅');
      }
      setShowForm(false);
      setEditItem(null);
      setForm(BLANK_NEWS);
    } catch (err) {
      toast.error(err.response?.data?.message || 'حدث خطأ أثناء حفظ الخبر');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleHidden = async (item) => {
    try {
      const { data } = await api.put(`/news/${item._id}`, { isHidden: !item.isHidden });
      setNewsList((prev) => prev.map((n) => (n._id === item._id ? data.data : n)));
      toast.success(data.data.isHidden ? 'تم إخفاء الخبر' : 'تم إظهار الخبر');
    } catch {
      toast.error('تعذر تحديث حالة الظهور');
    }
  };

  const handleToggleStatus = async (item) => {
    const nextStatus = item.status === 'published' ? 'draft' : 'published';
    try {
      const { data } = await api.put(`/news/${item._id}`, { status: nextStatus });
      setNewsList((prev) => prev.map((n) => (n._id === item._id ? data.data : n)));
      toast.success(nextStatus === 'published' ? 'تم نشر الخبر ✅' : 'تم تحويل الخبر إلى مسودة');
    } catch {
      toast.error('تعذر تحديث حالة النشر');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا الخبر؟')) return;
    try {
      await api.delete(`/news/${id}`);
      setNewsList((prev) => prev.filter((n) => n._id !== id));
      toast.success('تم حذف الخبر');
    } catch {
      toast.error('تعذر حذف الخبر');
    }
  };

  const filtered = newsList.filter((item) => {
    const matchStatus = statusFilter === 'all' || item.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      (item.title?.ar || '').toLowerCase().includes(q) ||
      (item.title?.en || '').toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  return (
    <div className="fade-in">
      <div className="admin-header">
        <h1><FaNewspaper style={{ color: 'var(--primary)', verticalAlign: 'middle', marginInlineEnd: '0.4rem' }} /> إدارة الأخبار</h1>
        <button className="btn btn-primary btn-sm" onClick={handleOpenAdd}>
          <FaPlus /> إضافة خبر جديد
        </button>
      </div>

      {showForm && (
        <div style={{ background: '#fff', borderRadius: 'var(--radius-lg)', padding: '1.75rem', marginBottom: '1.5rem', border: '1px solid var(--border)' }}>
          <h3 style={{ marginBottom: '1.25rem' }}>{editItem ? 'تعديل الخبر' : 'إضافة خبر جديد'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">عنوان الخبر (عربي) *</label>
                <input className="form-control" value={form.titleAr} onChange={(e) => setForm({ ...form, titleAr: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">News Title (English)</label>
                <input className="form-control" value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">وصف مختصر (عربي)</label>
                <textarea className="form-control" rows={2} value={form.summaryAr} onChange={(e) => setForm({ ...form, summaryAr: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Short Summary (English)</label>
                <textarea className="form-control" rows={2} value={form.summaryEn} onChange={(e) => setForm({ ...form, summaryEn: e.target.value })} />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">تفاصيل الخبر (عربي) *</label>
                <textarea className="form-control" rows={5} value={form.contentAr} onChange={(e) => setForm({ ...form, contentAr: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">News Content (English)</label>
                <textarea className="form-control" rows={5} value={form.contentEn} onChange={(e) => setForm({ ...form, contentEn: e.target.value })} />
              </div>
            </div>

            <div className="grid-3">
              <div className="form-group">
                <label className="form-label">تاريخ النشر</label>
                <input className="form-control" type="date" value={form.publishDate} onChange={(e) => setForm({ ...form, publishDate: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">حالة النشر</label>
                <select className="form-control" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="published">منشور</option>
                  <option value="draft">مسودة</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">الترتيب</label>
                <input className="form-control" type="number" value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">رابط الصورة الرئيسية (يدعم Google Drive أو أي رابط مباشر)</label>
              <input className="form-control" placeholder="https://..." value={form.mainImage} onChange={(e) => setForm({ ...form, mainImage: e.target.value })} />
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">صور إضافية (رابط في كل سطر)</label>
                <textarea className="form-control" rows={3} placeholder="https://...\nhttps://..." value={form.images} onChange={(e) => setForm({ ...form, images: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">روابط ومرفقات (عنوان | رابط في كل سطر)</label>
                <textarea className="form-control" rows={3} placeholder="تقرير المبادرة | https://..." value={form.attachments} onChange={(e) => setForm({ ...form, attachments: e.target.value })} />
              </div>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', cursor: 'pointer', fontWeight: 500 }}>
              <input type="checkbox" checked={form.isHidden} onChange={(e) => setForm({ ...form, isHidden: e.target.checked })} /> إخفاء الخبر من الموقع مؤقتاً
            </label>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button className="btn btn-primary" type="submit" disabled={submitting}>
                {submitting ? 'جاري الحفظ...' : editItem ? 'حفظ التعديلات' : 'حفظ الخبر'}
              </button>
              <button className="btn btn-ghost" type="button" onClick={() => setShowForm(false)}>إلغاء</button>
            </div>
          </form>
        </div>
      )}

      {/* Search & Filter */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 220, position: 'relative' }}>
          <input
            className="form-control"
            placeholder="ابحث في الأخبار..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="form-control" style={{ width: 180 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">الكل ({newsList.length})</option>
          <option value="published">منشور</option>
          <option value="draft">مسودة</option>
        </select>
      </div>

      {loading ? (
        <div className="spinner" />
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"><FaSearch /></div>
          <h3>لا توجد أخبار مطابقة</h3>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>العنوان</th>
                <th>تاريخ النشر</th>
                <th>الحالة</th>
                <th>الظهور</th>
                <th>الترتيب</th>
                <th>إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item._id}>
                  <td>
                    <strong>{item.title?.ar}</strong>
                    {item.title?.en && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{item.title.en}</div>}
                  </td>
                  <td style={{ fontSize: '0.85rem' }}>
                    {new Date(item.publishDate || item.createdAt).toLocaleDateString('ar-EG')}
                  </td>
                  <td>
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(item)}
                      className={`badge ${item.status === 'published' ? 'badge-green' : 'badge-orange'}`}
                      style={{ cursor: 'pointer' }}
                      title="انقر لتبديل الحالة"
                    >
                      {item.status === 'published' ? 'منشور' : 'مسودة'}
                    </button>
                  </td>
                  <td>
                    <button
                      type="button"
                      onClick={() => handleToggleHidden(item)}
                      className={`badge ${item.isHidden ? 'badge-red' : 'badge-blue'}`}
                      style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                    >
                      {item.isHidden ? <><FaEyeSlash /> مخفي</> : <><FaEye /> ظاهر</>}
                    </button>
                  </td>
                  <td>{item.order || 0}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => handleOpenEdit(item)} title="تعديل"><FaEdit /></button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(item._id)} title="حذف"><FaTrash /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
