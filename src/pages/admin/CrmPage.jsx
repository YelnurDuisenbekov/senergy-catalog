import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { crmApi } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { LEAD_STATUS, OBJECT_TYPE, SYSTEM_TYPE, ACTIVITY_TYPE, leadBadge } from '../../utils/crmLabels';
import { formatDateTime, formatMoney } from '../../utils/format';
import './CrmPage.css';

const ACTIVE = ['NEW', 'CONTACTED', 'QUALIFIED', 'SURVEY'];

export default function CrmPage() {
  const { user, isClient, isCrm, canClaimLeads, logout } = useAuth();
  const [leads, setLeads] = useState([]);
  const [activities, setActivities] = useState([]);
  const [tab, setTab] = useState('leads');
  const [filter, setFilter] = useState('active');
  const [selected, setSelected] = useState(null);
  const [proposal, setProposal] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [l, a] = await Promise.all([crmApi.leads(), crmApi.activities()]);
      setLeads(l);
      setActivities(a);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const filteredLeads = useMemo(() => {
    if (filter === 'active') return leads.filter((l) => ACTIVE.includes(l.status));
    if (filter === 'converted') return leads.filter((l) => l.status === 'CONVERTED');
    return leads.filter((l) => l.status === 'LOST');
  }, [leads, filter]);

  if (isClient) return <Navigate to="/portal" replace />;
  if (!isCrm && !loading) return <Navigate to="/login" replace />;

  const openLead = async (lead) => {
    setSelected(lead);
    setProposal(null);
    if (lead.capacityKw) {
      try {
        const p = await crmApi.getLeadProposal(lead.id);
        setProposal(p);
      } catch {
        setProposal(null);
      }
    }
  };

  const patchLead = async (id, body) => {
    const updated = await crmApi.updateLead(id, body);
    setLeads((prev) => prev.map((l) => (l.id === id ? updated : l)));
    setSelected(updated);
  };

  const claim = async (id) => {
    const updated = await crmApi.claimLead(id);
    setLeads((prev) => prev.map((l) => (l.id === id ? updated : l)));
    setSelected(updated);
  };

  const recalcProposal = async (id) => {
    await crmApi.recalcLeadProposal(id);
    const p = await crmApi.getLeadProposal(id);
    setProposal(p);
    await load();
  };

  return (
    <div className="crm-page">
      <header className="crm-page__header">
        <div>
          <Link to="/" className="crm-page__brand">Senergy</Link>
          <h1>CRM — лиды</h1>
        </div>
        <div className="crm-page__user">
          <span>{user?.fullName}</span>
          <button type="button" className="crm-btn crm-btn--ghost" onClick={logout}>Выйти</button>
        </div>
      </header>

      <div className="crm-page__tabs">
        <button type="button" className={`crm-tab${tab === 'leads' ? ' crm-tab--active' : ''}`} onClick={() => setTab('leads')}>Лиды</button>
        <button type="button" className={`crm-tab${tab === 'tasks' ? ' crm-tab--active' : ''}`} onClick={() => setTab('tasks')}>Задачи</button>
      </div>

      {error && <p className="crm-error">{error}</p>}
      {loading && <p className="crm-muted">Загрузка…</p>}

      {!loading && tab === 'leads' && (
        <div className="crm-layout">
          <aside className="crm-list">
            <div className="crm-filters">
              {['active', 'converted', 'lost'].map((f) => (
                <button key={f} type="button" className={`crm-filter${filter === f ? ' crm-filter--active' : ''}`} onClick={() => setFilter(f)}>
                  {f === 'active' ? 'В работе' : f === 'converted' ? 'Проект' : 'Потерян'}
                </button>
              ))}
            </div>
            {filteredLeads.map((lead) => (
              <button key={lead.id} type="button" className={`crm-list-item${selected?.id === lead.id ? ' crm-list-item--active' : ''}`} onClick={() => openLead(lead)}>
                <strong>{lead.fullName}</strong>
                <span>{lead.phone}</span>
                <span className={leadBadge[lead.status]}>{LEAD_STATUS[lead.status]}</span>
              </button>
            ))}
            {!filteredLeads.length && <p className="crm-muted">Нет лидов</p>}
          </aside>

          <section className="crm-detail">
            {!selected && <p className="crm-muted">Выберите лид</p>}
            {selected && (
              <>
                <h2>{selected.fullName}</h2>
                <p>{selected.phone} · {selected.city || '—'}</p>
                <p>{OBJECT_TYPE[selected.objectType]} · {SYSTEM_TYPE[selected.systemType]} · {selected.capacityKw ? `${selected.capacityKw} кВт` : '—'}</p>
                <p className="crm-muted">Источник: {selected.source} · {formatDateTime(selected.createdAt)}</p>
                {selected.notes && <pre className="crm-notes">{selected.notes}</pre>}

                <div className="crm-actions">
                  <label>
                    Статус
                    <select value={selected.status} onChange={(e) => patchLead(selected.id, { status: e.target.value })} disabled={selected.status === 'CONVERTED'}>
                      {Object.entries(LEAD_STATUS).filter(([k]) => k !== 'CONVERTED').map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                      ))}
                    </select>
                  </label>
                  {canClaimLeads && !selected.assigneeId && (
                    <button type="button" className="crm-btn" onClick={() => claim(selected.id)}>Взять в работу</button>
                  )}
                  <button type="button" className="crm-btn crm-btn--ghost" onClick={() => crmApi.markLeadContact(selected.id).then(openLead.bind(null, selected))}>Отметить контакт</button>
                </div>

                {selected.capacityKw > 0 && (
                  <div className="crm-proposal">
                    <h3>Коммерческое предложение</h3>
                    <p><strong>{formatMoney(selected.proposalAmount || proposal?.proposalAmount || 0)}</strong></p>
                    <button type="button" className="crm-btn crm-btn--ghost" onClick={() => recalcProposal(selected.id)}>Пересчитать КП</button>
                    <ul>
                      {(proposal?.proposalItems || []).map((item) => (
                        <li key={item.id}>{item.name} × {item.quantity} — {formatMoney(item.quantity * item.unitPrice)}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      )}

      {!loading && tab === 'tasks' && (
        <div className="crm-tasks">
          {activities.map((a) => (
            <article key={a.id} className={`crm-task${a.completed ? ' crm-task--done' : ''}`}>
              <strong>{a.title}</strong>
              <span>{ACTIVITY_TYPE[a.type] || a.type}</span>
              <span>{formatDateTime(a.dueDate)}</span>
              {!a.completed && (
                <button type="button" className="crm-btn crm-btn--ghost" onClick={() => crmApi.updateActivity(a.id, { completed: true }).then(load)}>Готово</button>
              )}
            </article>
          ))}
          {!activities.length && <p className="crm-muted">Нет задач</p>}
        </div>
      )}
    </div>
  );
}
