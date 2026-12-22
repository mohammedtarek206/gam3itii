import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../api/axios';
import SEO from '../components/SEO';
import {
  FaArrowLeft, FaArrowRight, FaCheckCircle, FaTasks, FaGraduationCap, FaClipboardCheck
} from 'react-icons/fa';

export default function JobDetailPage() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const isEn = i18n.language === 'en';
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);

  const TYPE_LABELS = {
    fulltime: t('jobs.fulltime'),
    parttime: t('jobs.parttime'),
    volunteer: t('jobs.volunteer'),
    remote: t('jobs.remote')
  };

  useEffect(() => {
    api.get(`/jobs/${id}`).then(({ data }) => setJob(data.data)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="spinner" style={{ marginTop: '5rem' }} />;
  if (!job) return <div style={{ textAlign: 'center', padding: '5rem' }}>{t('jobs.no_jobs')}</div>;

  const title = isEn && job.titleEn ? job.titleEn : job.title;
  const location = isEn && job.locationEn ? job.locationEn : job.location;
  const description = isEn && job.descriptionEn ? job.descriptionEn : job.description;
  const requirements = (isEn && job.requirementsEn?.length ? job.requirementsEn : job.requirements) || [];
  const qualifications = (isEn && job.qualificationsEn?.length ? job.qualificationsEn : job.qualifications) || [];
  const conditions = (isEn && job.conditionsEn?.length ? job.conditionsEn : job.conditions) || [];
  const tasks = (isEn && job.tasksEn?.length ? job.tasksEn : job.tasks) || [];

  return (
    <div className="fade-in">
      <SEO title={`${title} - ${t('jobs.title')}`} description={description} />
      <div className="page-header">
        <div className="container">
          <h1>💼 {title}</h1>
          <p>{TYPE_LABELS[job.type]} • {location}</p>
        </div>
      </div>

      <div className="container section-sm">
        <Link to="/careers" className="btn btn-ghost btn-sm" style={{ marginBottom: '1.5rem', display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
          {isEn ? <FaArrowLeft /> : <FaArrowRight />} {t('jobs.back_to_jobs')}
        </Link>

        <div className="grid-detail-layout" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', alignItems: 'start' }}>
          <div style={{ gridColumn: 'span 2' }}>
            <div style={{ background: '#fff', borderRadius: 'var(--radius-lg)', padding: '2rem', border: '1px solid var(--border)', marginBottom: '1.5rem' }}>
              <h3 style={{ marginBottom: '1rem' }}>📌 {t('jobs.about_job')}</h3>
              <p style={{ lineHeight: 1.85, color: 'var(--text-body)', whiteSpace: 'pre-line' }}>{description}</p>
            </div>

            {conditions.length > 0 && (
              <div style={{ background: '#fff', borderRadius: 'var(--radius-lg)', padding: '2rem', border: '1px solid var(--border)', marginBottom: '1.5rem' }}>
                <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <FaClipboardCheck style={{ color: 'var(--primary)' }} /> {t('jobs.conditions')}
                </h3>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {conditions.map((c, i) => (
                    <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', fontSize: '0.93rem' }}>
                      <span style={{ color: 'var(--primary)', marginTop: '0.1rem', flexShrink: 0 }}>✓</span> {c}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {qualifications.length > 0 && (
              <div style={{ background: '#fff', borderRadius: 'var(--radius-lg)', padding: '2rem', border: '1px solid var(--border)', marginBottom: '1.5rem' }}>
                <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <FaGraduationCap style={{ color: 'var(--primary)' }} /> {t('jobs.qualifications')}
                </h3>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {qualifications.map((q, i) => (
                    <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', fontSize: '0.93rem' }}>
                      <span style={{ color: 'var(--primary)', marginTop: '0.1rem', flexShrink: 0 }}>✓</span> {q}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {requirements.length > 0 && (
              <div style={{ background: '#fff', borderRadius: 'var(--radius-lg)', padding: '2rem', border: '1px solid var(--border)', marginBottom: '1.5rem' }}>
                <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <FaCheckCircle style={{ color: 'var(--primary)' }} /> {t('jobs.requirements')}
                </h3>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {requirements.map((r, i) => (
                    <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', fontSize: '0.93rem' }}>
                      <span style={{ color: 'var(--primary)', marginTop: '0.1rem', flexShrink: 0 }}>✓</span> {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {tasks.length > 0 && (
              <div style={{ background: '#fff', borderRadius: 'var(--radius-lg)', padding: '2rem', border: '1px solid var(--border)' }}>
                <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <FaTasks style={{ color: 'var(--primary)' }} /> {t('jobs.tasks')}
                </h3>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {tasks.map((task, i) => (
                    <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', fontSize: '0.93rem' }}>
                      <span style={{ color: 'var(--accent)', marginTop: '0.1rem', flexShrink: 0 }}>◆</span> {task}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div style={{ position: 'sticky', top: '90px' }}>
            <div style={{ background: '#fff', borderRadius: 'var(--radius-lg)', padding: '1.75rem', boxShadow: 'var(--shadow-md)', border: '1px solid var(--border)', marginBottom: '1rem' }}>
              <h3 style={{ marginBottom: '1.25rem' }}>{t('jobs.job_info')}</h3>
              {[
                { label: isEn ? 'Type' : 'النوع', value: TYPE_LABELS[job.type], icon: '💼' },
                { label: t('jobs.location'), value: location, icon: '📍' },
                { label: t('jobs.salary'), value: job.salary || (isEn ? 'Negotiable' : 'غير محدد'), icon: '💰' },
                {
                  label: t('jobs.deadline'),
                  value: job.deadline ? new Date(job.deadline).toLocaleDateString(isEn ? 'en-US' : 'ar-EG') : (isEn ? 'Open' : 'مفتوح'),
                  icon: '📅'
                },
                { label: isEn ? 'Applicants' : 'عدد المتقدمين', value: `${job.applicantCount || 0} ${t('jobs.applicants')}`, icon: '👥' },
              ].map((item, i, arr) => (
                <div key={i} style={{ display: 'flex', gap: '0.75rem', padding: '0.75rem 0', borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none', alignItems: 'center' }}>
                  <span style={{ fontSize: '1.1rem' }}>{item.icon}</span>
                  <div>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{item.label}</p>
                    <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link to={`/careers/${id}/apply`} className="btn btn-primary btn-block btn-lg">
              📋 {t('jobs.apply')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
