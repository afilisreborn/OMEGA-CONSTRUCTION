import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import ProtectedRoute from './ProtectedRoute';

import HomePage from '../pages/public/HomePage';
import AboutPage from '../pages/public/AboutPage';
import ServicesPage from '../pages/public/ServicesPage';
import MaterialsPage from '../pages/public/MaterialsPage';
import MaterialDetailsPage from '../pages/public/MaterialDetailsPage';
import ProjectsPage from '../pages/public/ProjectsPage';
import ProjectDetailsPage from '../pages/public/ProjectDetailsPage';
import ContactPage from '../pages/public/ContactPage';
import LoginPage from '../pages/auth/LoginPage';

import DashboardOverviewPage from '../pages/dashboard/DashboardOverviewPage';
import InventoryPage from '../pages/dashboard/InventoryPage';
import OrdersPage from '../pages/dashboard/OrdersPage';
import NewOrderPage from '../pages/dashboard/NewOrderPage';
import SuppliersPage from '../pages/dashboard/SuppliersPage';
import ProjectsManagePage from '../pages/dashboard/ProjectsManagePage';
import CustomersPage from '../pages/dashboard/CustomersPage';
import ReportsPage from '../pages/dashboard/ReportsPage';
import MessagesPage from '../pages/dashboard/MessagesPage';

function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center">
      <div className="text-6xl font-extrabold font-mono">404</div>
      <h1 className="text-xl font-bold uppercase tracking-widest mt-3">Page Not Found</h1>
      <p className="text-sm text-neutral-500 mt-2">
        The requested route does not exist on Omega Construction.
      </p>
      <Link
        to="/"
        className="mt-6 px-5 py-2.5 bg-black text-white text-xs font-bold uppercase tracking-widest"
      >
        Return Home
      </Link>
    </div>
  );
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Website */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/materials" element={<MaterialsPage />} />
          <Route path="/materials/:id" element={<MaterialDetailsPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:id" element={<ProjectDetailsPage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Route>

        {/* Auth */}
        <Route path="/login" element={<LoginPage />} />

        {/* Protected Management Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardOverviewPage />} />
          <Route
            path="inventory"
            element={
              <ProtectedRoute allowedRoles={['admin', 'staff']}>
                <InventoryPage />
              </ProtectedRoute>
            }
          />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="new-order" element={<NewOrderPage />} />
          <Route
            path="suppliers"
            element={
              <ProtectedRoute allowedRoles={['admin', 'staff']}>
                <SuppliersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="projects"
            element={
              <ProtectedRoute allowedRoles={['admin', 'staff']}>
                <ProjectsManagePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="customers"
            element={
              <ProtectedRoute allowedRoles={['admin', 'staff']}>
                <CustomersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="reports"
            element={
              <ProtectedRoute allowedRoles={['admin', 'staff']}>
                <ReportsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="messages"
            element={
              <ProtectedRoute allowedRoles={['admin', 'staff']}>
                <MessagesPage />
              </ProtectedRoute>
            }
          />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
