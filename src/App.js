import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { RequestFormProvider } from './context/RequestFormContext';
import { AuthProvider } from './context/AuthContext';
import { warmupApi } from './api';
import Layout from './components/Layout/Layout';
import Home from './pages/Home/Home';
import Systems from './pages/Systems/Systems';
import Catalog from './pages/Catalog/Catalog';
import About from './pages/About/About';
import Contacts from './pages/Contacts/Contacts';
import Proposal from './pages/Proposal/Proposal';
import Login from './pages/admin/Login';
import CrmPage from './pages/admin/CrmPage';
import ClientPortal from './pages/admin/Portal';

function App() {
  useEffect(() => { warmupApi(); }, []);

  return (
    <BrowserRouter>
      <AuthProvider>
        <RequestFormProvider>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="systems" element={<Systems />} />
              <Route path="catalog" element={<Catalog />} />
              <Route path="proposal" element={<Proposal />} />
              <Route path="about" element={<About />} />
              <Route path="contacts" element={<Contacts />} />
            </Route>
            <Route path="/login" element={<Login />} />
            <Route path="/admin/crm" element={<CrmPage />} />
            <Route path="/portal" element={<ClientPortal />} />
          </Routes>
        </RequestFormProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
