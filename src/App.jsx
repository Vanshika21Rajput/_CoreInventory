/**
 * @module App
 * @description Root application component. Sets up routing with React.lazy for code-splitting,
 * wraps the app in AuthProvider, InventoryProvider, and ToastProvider.
 */
import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { InventoryProvider } from './context/InventoryContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './components/Layout/AppLayout';

// Lazy-loaded page components for code-splitting
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const ProductList = lazy(() => import('./pages/Products/ProductList'));
const ProductForm = lazy(() => import('./pages/Products/ProductForm'));
const ReceiptList = lazy(() => import('./pages/Operations/ReceiptList'));
const ReceiptForm = lazy(() => import('./pages/Operations/ReceiptForm'));
const DeliveryList = lazy(() => import('./pages/Operations/DeliveryList'));
const DeliveryForm = lazy(() => import('./pages/Operations/DeliveryForm'));
const TransferList = lazy(() => import('./pages/Operations/TransferList'));
const TransferForm = lazy(() => import('./pages/Operations/TransferForm'));
const AllOperations = lazy(() => import('./pages/Operations/AllOperations'));
const AdjustmentList = lazy(() => import('./pages/Operations/AdjustmentList'));
const AdjustmentForm = lazy(() => import('./pages/Operations/AdjustmentForm'));
const MoveHistory = lazy(() => import('./pages/Operations/MoveHistory'));
const Warehouses = lazy(() => import('./pages/Settings/Warehouses'));
const Profile = lazy(() => import('./pages/Profile'));

/** Loading spinner shown while lazy components load */
function PageLoader() {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      height: '50vh', color: 'var(--text-muted)',
    }}>
      <div style={{
        width: 36, height: 36, border: '3px solid var(--border-color)',
        borderTopColor: 'var(--accent-primary)', borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Auth routes (no layout) */}
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />

              {/* Protected app routes with sidebar layout */}
              <Route
                element={
                  <ProtectedRoute>
                    <InventoryProvider>
                      <AppLayout />
                    </InventoryProvider>
                  </ProtectedRoute>
                }
              >
                <Route path="/dashboard" element={<Dashboard />} />

                {/* Products */}
                <Route path="/products" element={<ProductList />} />
                <Route path="/products/new" element={<ProductForm />} />
                <Route path="/products/:id" element={<ProductForm />} />
                <Route path="/products/:id/:action" element={<ProductForm />} />

                {/* Receipts & Operations */}
                <Route path="/operations" element={<AllOperations />} />
                <Route path="/receipts" element={<ReceiptList />} />
                <Route path="/receipts/new" element={<ReceiptForm />} />
                <Route path="/receipts/:id" element={<ReceiptForm />} />

                {/* Deliveries */}
                <Route path="/deliveries" element={<DeliveryList />} />
                <Route path="/deliveries/new" element={<DeliveryForm />} />
                <Route path="/deliveries/:id" element={<DeliveryForm />} />

                {/* Transfers */}
                <Route path="/transfers" element={<TransferList />} />
                <Route path="/transfers/new" element={<TransferForm />} />
                <Route path="/transfers/:id" element={<TransferForm />} />

                {/* Adjustments */}
                <Route path="/adjustments" element={<AdjustmentList />} />
                <Route path="/adjustments/new" element={<AdjustmentForm />} />

                {/* Move History */}
                <Route path="/move-history" element={<MoveHistory />} />

                {/* Settings */}
                <Route path="/settings/warehouses" element={<Warehouses />} />

                {/* Profile */}
                <Route path="/profile" element={<Profile />} />
              </Route>

              {/* Fallback redirect */}
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </Suspense>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
