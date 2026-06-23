import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { formatKzPhone, PHONE_REGEX } from '../../utils/leadApi';
import './Login.css';

export default function Login() {
  const { user, login, registerClient } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState('login');
  const [loginMode, setLoginMode] = useState('client');
  const [clientPhone, setClientPhone] = useState('+7');
  const [staffLogin, setStaffLogin] = useState('');
  const [password, setPassword] = useState('');
  const [reg, setReg] = useState({ fullName: '', phone: '+7', password: '', company: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const state = location.state || {};
    if (state.mode === 'register') {
      setMode('register');
      setReg((prev) => ({
        ...prev,
        fullName: state.fullName || prev.fullName,
        phone: state.phone?.startsWith('+7') ? state.phone : formatKzPhone(state.phone || '+7'),
      }));
    }
  }, [location.state]);

  if (user) return <Navigate to={user.role === 'CLIENT' ? '/portal' : '/admin/crm'} replace />;

  const submitLogin = async (e) => {
    e.preventDefault();
    setError('');
    if (loginMode === 'client' && !PHONE_REGEX.test(clientPhone)) {
      setError('Введите телефон: +7 XXX XXX XXXX');
      return;
    }
    try {
      setBusy(true);
      const u = await login(loginMode === 'client' ? clientPhone : staffLogin, password);
      navigate(u?.role === 'CLIENT' ? '/portal' : '/admin/crm');
    } catch (err) {
      setError(err.message || 'Не удалось войти');
    } finally {
      setBusy(false);
    }
  };

  const submitRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (!PHONE_REGEX.test(reg.phone || '')) {
      setError('Введите телефон: +7 XXX XXX XXXX');
      return;
    }
    try {
      setBusy(true);
      await registerClient({
        fullName: reg.fullName,
        phone: reg.phone,
        password: reg.password,
        company: reg.company || undefined,
      });
      navigate('/portal');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-page__inner">
        <Link to="/" className="login-page__home">← На сайт</Link>
        <h1>{mode === 'login' ? 'Вход' : 'Регистрация клиента'}</h1>
        <div className="login-tabs">
          <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Вход</button>
          <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>Регистрация</button>
        </div>

        {mode === 'login' ? (
          <form className="login-form" onSubmit={submitLogin}>
            <div className="login-tabs">
              <button type="button" className={loginMode === 'client' ? 'active' : ''} onClick={() => setLoginMode('client')}>Клиент</button>
              <button type="button" className={loginMode === 'staff' ? 'active' : ''} onClick={() => setLoginMode('staff')}>Сотрудник</button>
            </div>
            {loginMode === 'client' ? (
              <input placeholder="Телефон +7 XXX XXX XXXX" value={clientPhone} onChange={(e) => setClientPhone(formatKzPhone(e.target.value))} required />
            ) : (
              <input placeholder="Логин" value={staffLogin} onChange={(e) => setStaffLogin(e.target.value)} required />
            )}
            <input type="password" placeholder="Пароль" value={password} onChange={(e) => setPassword(e.target.value)} required />
            {error && <p className="login-error">{error}</p>}
            <button type="submit" disabled={busy}>{busy ? 'Вход…' : 'Войти'}</button>
            {loginMode === 'staff' && <p className="login-hint">admin / admin123 · menedzher1 / menedzher123</p>}
          </form>
        ) : (
          <form className="login-form" onSubmit={submitRegister}>
            <input placeholder="ФИО" value={reg.fullName} onChange={(e) => setReg({ ...reg, fullName: e.target.value })} required />
            <input placeholder="Телефон" value={reg.phone} onChange={(e) => setReg({ ...reg, phone: formatKzPhone(e.target.value) })} required />
            <input placeholder="Компания (необяз.)" value={reg.company} onChange={(e) => setReg({ ...reg, company: e.target.value })} />
            <input type="password" placeholder="Пароль (мин. 6)" minLength={6} value={reg.password} onChange={(e) => setReg({ ...reg, password: e.target.value })} required />
            {error && <p className="login-error">{error}</p>}
            <button type="submit" disabled={busy}>{busy ? 'Регистрация…' : 'Зарегистрироваться'}</button>
          </form>
        )}
      </div>
    </div>
  );
}
