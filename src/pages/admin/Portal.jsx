import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { portalApi } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { LEAD_STATUS, OBJECT_TYPE, SYSTEM_TYPE } from '../../utils/crmLabels';
import { formatDateTime, formatMoney } from '../../utils/format';
import './Portal.css';

export default function ClientPortal() {
  const { user, isClient, logout } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    portalApi.dashboard().then(setData).catch((e) => setError(e.message));
  }, []);

  if (!isClient) return <Navigate to="/admin/crm" replace />;

  return (
    <div className="portal-page">
      <header className="portal-page__header">
        <div>
          <Link to="/" className="portal-page__brand">Senergy</Link>
          <h1>Мои заявки</h1>
          <p>{user?.fullName}</p>
        </div>
        <button type="button" onClick={logout}>Выйти</button>
      </header>
      {error && <p className="portal-error">{error}</p>}
      {!data && !error && <p>Загрузка…</p>}
      {data && (
        <div className="portal-grid">
          {data.leads?.map((lead) => (
            <article key={lead.id} className="portal-card">
              <h2>{lead.fullName || user.fullName}</h2>
              <p>{LEAD_STATUS[lead.status]} · {formatDateTime(lead.createdAt)}</p>
              <p>{OBJECT_TYPE[lead.objectType]} · {SYSTEM_TYPE[lead.systemType]}</p>
              {lead.capacityKw && <p>{lead.capacityKw} кВт</p>}
              {lead.proposalAmount > 0 && <p><strong>{formatMoney(lead.proposalAmount)}</strong></p>}
            </article>
          ))}
          {!data.leads?.length && <p>Заявок пока нет. Оставьте заявку на сайте с вашим телефоном.</p>}
        </div>
      )}
    </div>
  );
}
