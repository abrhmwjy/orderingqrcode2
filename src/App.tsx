import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CartProvider } from './lib/cart';
import CustomerPage from './pages/CustomerPage';
import KasirPage from './pages/KasirPage';
import StationPage from './pages/StationPage';
import AdminPage from './pages/AdminPage';
import Toast from './components/Toast';

export default function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<CustomerPage />} />
          <Route path="/kasir" element={<KasirPage />} />
          <Route path="/kitchen" element={<StationPage station="kitchen" />} />
          <Route path="/bar" element={<StationPage station="bar" />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toast />
      </BrowserRouter>
    </CartProvider>
  );
}
