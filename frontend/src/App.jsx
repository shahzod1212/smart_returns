import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import SiteFooter from './components/SiteFooter.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import { useAuth } from './auth/AuthContext.jsx';
import { ROLE_HOME } from './utils/constants.js';
import LoginPage from './pages/LoginPage.jsx';
import StorefrontPage from './pages/StorefrontPage.jsx';
import OrdersPage from './pages/OrdersPage.jsx';
import NewReturnPage from './pages/NewReturnPage.jsx';
import ReturnDetailPage from './pages/ReturnDetailPage.jsx';
import ReturnsPage from './pages/ReturnsPage.jsx';
import WarehouseQueuePage from './pages/WarehouseQueuePage.jsx';
import WarehouseInspectPage from './pages/WarehouseInspectPage.jsx';
import WarehouseHistoryPage from './pages/WarehouseHistoryPage.jsx';
import SupportQueuePage from './pages/SupportQueuePage.jsx';
import SupportRulesPage from './pages/SupportRulesPage.jsx';
import WeeklyReportPage from './pages/WeeklyReportPage.jsx';
import ForbiddenPage from './pages/ForbiddenPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f6f5ef]">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}

function HomeRedirect() {
  const { user } = useAuth();
  return <Navigate to={user ? ROLE_HOME[user.role] : '/shop'} replace />;
}

function guard(roles, element) {
  return <ProtectedRoute roles={roles}>{element}</ProtectedRoute>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/shop" element={<StorefrontPage />} />
      <Route element={<Layout />}>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/orders" element={guard(['CUSTOMER'], <OrdersPage />)} />
        <Route path="/returns" element={guard(['CUSTOMER'], <ReturnsPage />)} />
        <Route path="/returns/new/:orderItemId" element={guard(['CUSTOMER'], <NewReturnPage />)} />
        <Route path="/returns/:id" element={guard(['CUSTOMER'], <ReturnDetailPage />)} />
        <Route path="/warehouse/queue" element={guard(['WAREHOUSE'], <WarehouseQueuePage />)} />
        <Route path="/warehouse/returns/:id" element={guard(['WAREHOUSE'], <WarehouseInspectPage />)} />
        <Route path="/warehouse/history" element={guard(['WAREHOUSE'], <WarehouseHistoryPage />)} />
        <Route path="/support/queue" element={guard(['SUPPORT'], <SupportQueuePage />)} />
        <Route path="/support/rules" element={guard(['SUPPORT'], <SupportRulesPage />)} />
        <Route path="/merchandising/report" element={guard(['MERCHANDISING'], <WeeklyReportPage />)} />
        <Route path="/403" element={<ForbiddenPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
