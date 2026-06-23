import { useLocation, useNavigate } from 'react-router-dom';
import './FloatingQuoteButton.css';

export default function FloatingQuoteButton() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const handleClick = (e) => {
    e.preventDefault();
    if (pathname === '/') {
      document.getElementById('quote-form')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    navigate({ pathname: '/', hash: 'quote-form' });
  };

  return (
    <a href="/#quote-form" className="floating-quote-btn" aria-label="Получить КП" onClick={handleClick}>
      <span className="floating-quote-btn__label">Получить КП</span>
    </a>
  );
}
