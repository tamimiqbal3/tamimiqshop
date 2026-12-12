import React from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { CheckoutModal } from './components/CheckoutModal';
import { ClassroomView } from './components/ClassroomView';
import { ClientsSection } from './components/ClientsSection';
import { ContactPage } from './components/ContactPage';
import { CourseCatalog } from './components/CourseCatalog';
import { CourseDetailView } from './components/CourseDetailView';
import { Footer, ToastContainer } from './components/Footer';
import { LoginPage } from './components/LoginPage';
import { Navbar } from './components/Navbar';
import { PortfolioShowcase, VisualGalleryAndSkills } from './components/PortfolioShowcase';
import { PrivacyPolicyView } from './components/PrivacyPolicyView';
import { ReviewsSection } from './components/ReviewsSection';
import { StudentDashboard } from './components/StudentDashboard';
import { StoreProvider, useStore } from './context/StoreContext';

function AppShell() {
  const { currentView } = useStore();

  if (currentView === 'admin-dashboard') {
    return (
      <>
        <AdminDashboard />
        <ToastContainer />
      </>
    );
  }

  if (currentView === 'classroom') {
    return (
      <>
        <ClassroomView />
        <ToastContainer />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F7FB] dark:bg-[#05070C] text-slate-950 dark:text-white relative overflow-x-hidden flex flex-col transition-colors">
      {/* Subtle Ambient Royal Blue Corner Washes for Genuine Frosted Glass Depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="absolute -top-40 -left-32 w-[620px] h-[620px] rounded-full bg-blue-600/[0.11] dark:bg-blue-600/[0.22] blur-[140px]" />
        <div className="absolute top-[28%] -right-44 w-[560px] h-[560px] rounded-full bg-blue-800/[0.08] dark:bg-blue-500/[0.15] blur-[150px]" />
        <div className="absolute -bottom-36 -right-24 w-[540px] h-[540px] rounded-full bg-slate-900/[0.05] dark:bg-blue-700/[0.18] blur-[140px]" />
      </div>

      <div className="relative z-10 flex-1 flex flex-col">
        <Navbar />

        <main className="flex-1">
          {currentView === 'home' && (
            <>
              <PortfolioShowcase />
              <CourseCatalog mode="both" />
              <VisualGalleryAndSkills />
              <ClientsSection />
            </>
          )}

          {currentView === 'courses' && <CourseCatalog mode="courses" />}

          {currentView === 'products' && <CourseCatalog mode="products" />}

          {currentView === 'course-detail' && <CourseDetailView />}

          {currentView === 'checkout' && <CheckoutModal />}

          {currentView === 'reviews' && <ReviewsSection />}

          {currentView === 'contact' && <ContactPage />}

          {currentView === 'login' && <LoginPage />}

          {currentView === 'student-dashboard' && <StudentDashboard />}

          {currentView === 'privacy-policy' && <PrivacyPolicyView />}
        </main>

        <Footer />
      </div>

      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}
