import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import Navbar from './components/Navbar';
import NotificationBanner from './components/NotificationBanner';
import PrivateRoute from './components/PrivateRoute';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Tableaudebord';
import TransactionList from './components/TransactionList';
import TransactionForm from './components/TransactionForm';
import Categories from './components/Categories';
import Budgets from './components/Budgets';

function Shell() {
  const { user } = useAuth();
  return (
    <div className={user ? 'app-shell' : ''}>
      <Navbar />
      <div className="app-main">
        <NotificationBanner />
        <main className="container">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/transactions" element={<PrivateRoute><TransactionList /></PrivateRoute>} />
            <Route path="/ajouter" element={<PrivateRoute><TransactionForm /></PrivateRoute>} />
            <Route path="/modifier/:id" element={<PrivateRoute><TransactionForm /></PrivateRoute>} />
            <Route path="/categories" element={<PrivateRoute><Categories /></PrivateRoute>} />
            <Route path="/budgets" element={<PrivateRoute><Budgets /></PrivateRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        {user && <footer className="footer">Gestion Budgétaire · Projet Programmation Web Dynamique · FSA Agadir</footer>}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Shell />
      </AuthProvider>
    </BrowserRouter>
  );
}
