import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ThemeProvider } from './context/ThemeContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { SplashPreloader } from './components/SplashPreloader';
import { AdminManagementModal } from './components/AdminManagementModal';
import { AuthView } from './views/AuthView';
import { DashboardView } from './views/DashboardView';
import { InvoiceView } from './views/InvoiceView';
import { InventoryView } from './views/InventoryView';

const MainApplication = () => {
  const {
    isAuthenticated,
    isLoading,
    isAdmin,
    user,
    justAuthenticated,
    clearJustAuthenticated
  } = useAuth();

  const getDefaultTab = () => {
    if (isAdmin) return 'dashboard';
    if (user?.role === 'inventory_manager') return 'inventory';
    return 'invoice';
  };

  const [activeTab, setActiveTab] = useState(getDefaultTab);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [viewInvoiceId, setViewInvoiceId] = useState(null);
  const [openCreateInvoice, setOpenCreateInvoice] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);

  // Strict role-based isolation:
  // - Storekeepers (inventory_manager) ONLY have inventory view (NO invoice or dashboard access)
  // - Cashiers (staff) ONLY have invoice view (their sales terminal)
  useEffect(() => {
    if (!isLoading && isAuthenticated && !isAdmin) {
      if (user?.role === 'inventory_manager') {
        if (activeTab !== 'inventory') {
          setActiveTab('inventory');
        }
      } else if (user?.role === 'staff') {
        if (activeTab !== 'invoice') {
          setActiveTab('invoice');
        }
      }
    }
  }, [isLoading, isAuthenticated, isAdmin, user, activeTab]);

  if (!isAuthenticated) {
    return <AuthView />;
  }

  const handleNewInvoice = () => {
    setActiveTab('invoice');
    setOpenCreateInvoice(true);
  };

  const handleNewProduct = () => {
    setActiveTab('inventory');
  };

  const handleViewInvoiceFromDashboard = (invId) => {
    setViewInvoiceId(invId);
    setActiveTab('invoice');
  };

  return (
    <>
      {/* Post-Sign-In Welcome Transition Animation */}
      {justAuthenticated && (
        <SplashPreloader user={user} onFinish={clearJustAuthenticated} />
      )}

      <div className="app-layout">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setActiveTab(tab);
            setMobileSidebarOpen(false);
          }}
          collapsed={sidebarCollapsed}
          setCollapsed={setSidebarCollapsed}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        <div className="app-main">
          <Header
            activeTab={activeTab}
            onNewInvoice={handleNewInvoice}
            onNewProduct={handleNewProduct}
            onOpenAdminModal={() => setShowAdminModal(true)}
            onToggleMobileSidebar={() => setMobileSidebarOpen((prev) => !prev)}
          />

          <AdminManagementModal
            isOpen={showAdminModal}
            onClose={() => setShowAdminModal(false)}
          />

          <main className="content-viewport">
            <div style={{ display: activeTab === 'dashboard' ? 'block' : 'none' }}>
              <DashboardView
                onNewInvoice={handleNewInvoice}
                onNewProduct={handleNewProduct}
                onViewInvoice={handleViewInvoiceFromDashboard}
              />
            </div>

            <div style={{ display: activeTab === 'invoice' ? 'block' : 'none' }}>
              <InvoiceView
                viewInvoiceId={viewInvoiceId}
                onClearViewInvoiceId={() => setViewInvoiceId(null)}
                autoOpenCreator={openCreateInvoice}
                onResetAutoOpen={() => setOpenCreateInvoice(false)}
              />
            </div>

            <div style={{ display: activeTab === 'inventory' ? 'block' : 'none' }}>
              <InventoryView />
            </div>
          </main>
        </div>
      </div>
    </>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <MainApplication />
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
