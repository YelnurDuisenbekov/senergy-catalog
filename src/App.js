import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { RequestFormProvider } from './context/RequestFormContext';
import Layout from './components/Layout/Layout';
import Home from './pages/Home/Home';
import Systems from './pages/Systems/Systems';
import Catalog from './pages/Catalog/Catalog';
import About from './pages/About/About';
import Contacts from './pages/Contacts/Contacts';
import Proposal from './pages/Proposal/Proposal';

function App() {
  return (
    <BrowserRouter>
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
        </Routes>
      </RequestFormProvider>
    </BrowserRouter>
  );
}

export default App;
