import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../api/axios';
import SEO from '../components/SEO';
import {
  FaHandsHelping, FaHeart, FaUsers, FaAward,
  FaCheckCircle, FaMapMarkerAlt, FaPaperPlane
} from 'react-icons/fa';

export default function VolunteerPage() {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language === 'en';
  const formRef = useRef(null);

  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [selectedProjectId, setSelectedProjectId] = useState('general');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    nationalId: '',
    email: '',
    phone: '',
    governorate: '',
    city: '',
    age: '',
    education: '',
    profession: '',
    skills: '',
    motivation: '',
    availableDays: [],
    cvFile: '',
  });

  const getLocalized = (field) => {
    if (!field) return '';
    if (typeof field === 'string') return field;
    return isEn && field.en ? field.en : field.ar || field.en || '';
  };

  useEffect(() => {
    api
      .get('/projects?type=current')
      .then(({ data }) => setProjects(data.data || []))
      .catch(() => {})
      .finally(() => setLoadingProjects(false));
  }, []);

  const governorates = isEn ? [
    'Minya', 'Cairo', 'Giza', 'Alexandria', 'Asyut', 'Sohag', 'Qena', 'Aswan', 'Luxor',
    'Beni Suef', 'Fayoum', 'Monufia', 'Gharbia', 'Dakahlia', 'Sharqia', 'Kafr El Sheikh',
    'Damietta', 'Port Said', 'Ismailia', 'Suez', 'North Sinai', 'South Sinai',
    'Beheira', 'Matrouh', 'New Valley', 'Red Sea', 'Other'
  ] : [
    'المنيا', 'القاهرة', 'الجيزة', 'الإسكندرية', 'أسيوط', 'سوهاج', 'قنا', 'أسوان', 'الأقصر',
    'بني سويف', 'الفيوم', 'المنوفية', 'الغربية', 'الدقهلية', 'الشرقية', 'كفر الشيخ',
    'دمياط', 'بورسعيد', 'الإسماعيلية', 'السويس', 'شمال سيناء', 'جنوب سيناء',
    'البحيرة', 'مرسى مطروح', 'الوادي الجديد', 'البحر الأحمر', 'أخرى'
  ];

  const educationLevels = isEn ? [
    'Below Preparatory', 'Preparatory', 'Secondary', 'Technical Diploma', 'Bachelor', 'License',
    'Master', 'PhD', 'Other'
  ] : [
    'أقل من الإعدادية', 'إعدادية', 'ثانوية', 'دبلوم فني', 'بكالوريوس', 'ليسانس',
    'ماجستير', 'دكتوراه', 'أخرى'
  ];

  const days = [
    { key: 'saturday', label: isEn ? 'Saturday' : 'السبت' },
    { key: 'sunday', label: isEn ? 'Sunday' : 'الأحد' },
    { key: 'monday', label: isEn ? 'Monday' : 'الإثنين' },
    { key: 'tuesday', label: isEn ? 'Tuesday' : 'الثلاثاء' },
    { key: 'wednesday', label: isEn ? 'Wednesday' : 'الأربعاء' },
    { key: 'thursday', label: isEn ? 'Thursday' : 'الخميس' },
    { key: 'friday', label: isEn ? 'Friday' : 'الجمعة' },
  ];

  const toggleDay = (day) => {
    setForm((f) => ({
      ...f,
      availableDays: f.availableDays.includes(day)
        ? f.availableDays.filter((d) => d !== day)
        : [...f.availableDays, day],
    }));
  };

  const scrollToForm = (projId = 'general') => {
    setSelectedProjectId(projId);
    setSubmitted(false);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const required = ['fullName', 'email', 'phone', 'governorate', 'city', 'age', 'education', 'motivation'];
    for (const field of required) {
      if (!form[field]) {
        toast.error(isEn ? 'Please fill out all required fields (*)' : 'يرجى ملء جميع الحقول المطلوبة (*)');
        return;
      }
    }
    setSubmitting(true);
    try {
      const selectedProj = projects.find((p) => p._id === selectedProjectId);
      await api.post('/volunteers', {
        ...form,
        projectId: selectedProjectId,
        opportunityTitle: selectedProj ? getLocalized(selectedProj.title) : t('volunteer_page.general_volunteer'),
      });
      setSubmitted(true);
      toast.success(t('volunteer.success'));
      setForm({
        fullName: '', nationalId: '', email: '', phone: '',
        governorate: '', city: '', age: '', education: '',
        profession: '', skills: '', motivation: '',
        availableDays: [], cvFile: '',
      });
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fade-in">
      <SEO
        title={t('volunteer_page.title')}
        description={t('volunteer_page.subtitle')}
        canonicalUrl="https://benaa-for-all.org/volunteer"
      />

      {/* Header */}
      <div className="page-header">
        <div className="container">
          <h1><FaHandsHelping style={{ verticalAlign: 'middle', marginInlineEnd: '0.5rem' }} /> {t('volunteer_page.title')}</h1>
          <p>{t('volunteer_page.subtitle')}</p>
        </div>
      </div>

      {/* Intro & Importance */}
      <div className="container section-sm">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            background: 'linear-gradient(135deg, #f0faf4 0%, #ffffff 100%)',
            border: '1px solid var(--accent-light)',
            borderRadius: 'var(--radius-lg)',
            padding: '2.25rem',
            marginBottom: '3rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
            alignItems: 'flex-start'
          }}
        >
          <h2 style={{ color: 'var(--primary-dark)', margin: 0 }}>{t('volunteer_page.intro_title')}</h2>
          <p style={{ fontSize: '1.02rem', color: 'var(--text-body)', lineHeight: 1.85, margin: 0 }}>
            {t('volunteer_page.intro_desc')}
          </p>
          <button type="button" className="btn btn-primary" onClick={() => scrollToForm('general')}>
            <FaHandsHelping /> {t('volunteer_page.apply_now')}
          </button>
        </motion.div>

        {/* Importance Cards */}
        <h2 style={{ textAlign: 'center', marginBottom: '1.75rem', color: 'var(--text-dark)' }}>
          {t('volunteer_page.importance_title')}
        </h2>
        <div className="grid-3" style={{ marginBottom: '3.5rem' }}>
          {[
            { icon: <FaHeart />, title: t('volunteer_page.importance_1_title'), desc: t('volunteer_page.importance_1_desc'), color: '#1b7a3e', bg: '#f0faf4' },
            { icon: <FaAward />, title: t('volunteer_page.importance_2_title'), desc: t('volunteer_page.importance_2_desc'), color: '#d97706', bg: '#fffbeb' },
            { icon: <FaUsers />, title: t('volunteer_page.importance_3_title'), desc: t('volunteer_page.importance_3_desc'), color: '#2563eb', bg: '#eff6ff' },
          ].map((item, i) => (
            <div key={i} style={{ background: '#fff', borderRadius: 'var(--radius-lg)', padding: '1.75rem', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ width: 48, height: 48, borderRadius: '50%', background: item.bg, color: item.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', marginBottom: '1rem' }}>
                {item.icon}
              </div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>{item.title}</h3>
              <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)', lineHeight: 1.7, margin: 0 }}>{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Projects Needing Volunteers */}
        <div style={{ marginBottom: '3.5rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h2 style={{ color: 'var(--text-dark)', marginBottom: '0.4rem' }}>{t('volunteer_page.opportunities_title')}</h2>
            <p style={{ color: 'var(--text-muted)' }}>{t('volunteer_page.opportunities_sub')}</p>
          </div>

          {loadingProjects ? (
            <div className="spinner" />
          ) : (
            <div className="grid-3">
              {projects.map((p) => (
                <div key={p._id} style={{ background: '#fff', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: 'var(--shadow-sm)' }}>
                  <div style={{ height: 170, background: 'linear-gradient(135deg, #1b7a3e, #34d27b)', overflow: 'hidden' }}>
                    {p.mainImage ? (
                      <img src={p.mainImage} alt={getLocalized(p.title)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem', opacity: 0.4 }}>🌿</div>
                    )}
                  </div>
                  <div style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '0.65rem', flexGrow: 1 }}>
                    <h3 style={{ fontSize: '1.08rem', margin: 0 }}>{getLocalized(p.title)}</h3>
                    {p.location && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        <FaMapMarkerAlt style={{ color: 'var(--primary)' }} /> {p.location}
                      </span>
                    )}
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-body)', lineHeight: 1.65, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', margin: 0 }}>
                      {getLocalized(p.description)}
                    </p>
                    <button
                      type="button"
                      onClick={() => scrollToForm(p._id)}
                      className="btn btn-primary btn-sm"
                      style={{ marginTop: 'auto', justifyContent: 'center' }}
                    >
                      <FaHandsHelping /> {t('volunteer_page.apply_now')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Integrated Volunteer Application Form */}
        <div ref={formRef} style={{ background: '#fff', borderRadius: 'var(--radius-lg)', padding: '2.25rem', boxShadow: 'var(--shadow-md)', border: '1px solid var(--border)', maxWidth: 820, margin: '0 auto' }}>
          <h2 style={{ marginBottom: '0.35rem', textAlign: 'center', color: 'var(--primary-dark)' }}>
            {t('volunteer_page.form_title')}
          </h2>
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', marginBottom: '2rem', fontSize: '0.92rem' }}>
            {t('volunteer_page.form_sub')}
          </p>

          {submitted ? (
            <div style={{ textAlign: 'center', padding: '2.5rem 1rem' }}>
              <FaCheckCircle style={{ fontSize: '3.5rem', color: '#16a34a', marginBottom: '1rem' }} />
              <h3 style={{ marginBottom: '0.5rem' }}>{t('volunteer.success')}</h3>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setSubmitted(false)} style={{ marginTop: '1rem' }}>
                {t('volunteer_page.apply_now')}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">{t('volunteer_page.select_project')}</label>
                <select
                  className="form-control"
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                >
                  <option value="general">{t('volunteer_page.general_volunteer')}</option>
                  {projects.map((p) => (
                    <option key={p._id} value={p._id}>
                      {getLocalized(p.title)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">{t('volunteer.full_name')}</label>
                  <input className="form-control" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">{t('volunteer.national_id')}</label>
                  <input className="form-control" value={form.nationalId} onChange={(e) => setForm({ ...form, nationalId: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">{t('volunteer.email')}</label>
                  <input className="form-control" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">{t('volunteer.phone')}</label>
                  <input className="form-control" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">{t('volunteer.governorate')}</label>
                  <select className="form-control" value={form.governorate} onChange={(e) => setForm({ ...form, governorate: e.target.value })} required>
                    <option value="">--</option>
                    {governorates.map((g) => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">{t('volunteer.city')}</label>
                  <input className="form-control" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">{t('volunteer.age')}</label>
                  <input className="form-control" type="number" min="15" max="80" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">{t('volunteer.education')}</label>
                  <select className="form-control" value={form.education} onChange={(e) => setForm({ ...form, education: e.target.value })} required>
                    <option value="">--</option>
                    {educationLevels.map((ed) => <option key={ed} value={ed}>{ed}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">{t('volunteer.profession')}</label>
                  <input className="form-control" value={form.profession} onChange={(e) => setForm({ ...form, profession: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">{t('volunteer.skills')}</label>
                  <input className="form-control" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">{t('volunteer.days')}</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {days.map((d) => {
                    const active = form.availableDays.includes(d.key);
                    return (
                      <button
                        type="button"
                        key={d.key}
                        onClick={() => toggleDay(d.key)}
                        style={{
                          padding: '0.45rem 0.9rem',
                          borderRadius: 999,
                          border: `1.5px solid ${active ? 'var(--primary)' : 'var(--border)'}`,
                          background: active ? 'var(--primary)' : '#fff',
                          color: active ? '#fff' : 'var(--text-body)',
                          fontWeight: 600,
                          fontSize: '0.85rem'
                        }}
                      >
                        {d.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">{t('volunteer.motivation')}</label>
                <textarea className="form-control" rows={4} value={form.motivation} onChange={(e) => setForm({ ...form, motivation: e.target.value })} required />
              </div>

              <div className="form-group">
                <label className="form-label">{t('volunteer.cv')}</label>
                <input className="form-control" placeholder="https://drive.google.com/..." value={form.cvFile} onChange={(e) => setForm({ ...form, cvFile: e.target.value })} />
              </div>

              <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={submitting}>
                {submitting ? t('common.loading') : <><FaPaperPlane /> {t('volunteer.submit')}</>}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
