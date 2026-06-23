import { Outlet } from 'react-router-dom';
import Header from '../Header/Header';
import FloatingQuoteButton from '../FloatingQuoteButton';
import './Layout.css';

function Layout() {
  return (
    <div className="layout">
      <Header />
      <main className="layout__main">
        <Outlet />
      </main>
      <FloatingQuoteButton />
    </div>
  );
}

export default Layout;
