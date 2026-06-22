import { NavLink } from 'react-router-dom';
import './Header.css';

const navItems = [
  { to: '/systems', label: 'Системы' },
  { to: '/catalog', label: 'Оборудование' },
  { to: '/proposal', label: 'КП' },
  { to: '/about', label: 'О нас' },
  { to: '/contacts', label: 'Контакты' },
];

function Header() {
  return (
    <header className="header">
      <div className="header__inner">
        <NavLink to="/" className="header__logo" end>
          <span className="header__logo-accent">S</span>energy
        </NavLink>

        <nav className="header__nav">
          {navItems.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `header__link${isActive ? ' header__link--active' : ''}`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}

export default Header;
