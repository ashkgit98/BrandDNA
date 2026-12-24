import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate, RouterProvider, useSearchParams } from 'react-router-dom';
import { WorkspaceSkeleton } from '@/components/mono/WorkspaceSkeleton';
import { SessionProvider, useSession, type Role } from '@/state/session';
import { LoginScreen } from '@/screens/LoginScreen';
import { OfflineErrorScreen } from '@/screens/OfflineErrorScreen';
import { RouteError } from '@/screens/RouteError';

const AppFrame = lazy(() => import('@/components/mono/AppFrame').then(m => ({ default: m.AppFrame })));
const AlertsPage = lazy(() => import('@/screens/AlertsPage').then(m => ({ default: m.AlertsPage })));
const AuditLedger = lazy(() => import('@/screens/AuditLedger').then(m => ({ default: m.AuditLedger })));
const BrandManagerAssets = lazy(() => import('@/screens/BrandManagerAssets').then(m => ({ default: m.BrandManagerAssets })));
const BrandManagerDashboard = lazy(() => import('@/screens/BrandManagerDashboard').then(m => ({ default: m.BrandManagerDashboard })));
const BrandManagerUploads = lazy(() => import('@/screens/BrandManagerUploads').then(m => ({ default: m.BrandManagerUploads })));
const BrandWorkspaces = lazy(() => import('@/screens/BrandWorkspaces').then(m => ({ default: m.BrandWorkspaces })));
const GuidelinesHub = lazy(() => import('@/screens/GuidelinesHub').then(m => ({ default: m.GuidelinesHub })));
const HomeDashboard = lazy(() => import('@/screens/HomeDashboard').then(m => ({ default: m.HomeDashboard })));
const LogoGuidelines = lazy(() => import('@/screens/LogoGuidelines').then(m => ({ default: m.LogoGuidelines })));
const DesignSystem = lazy(() => import('@/screens/DesignSystem').then(m => ({ default: m.DesignSystem })));
const ReviewerQueue = lazy(() => import('@/screens/ReviewerQueue').then(m => ({ default: m.ReviewerQueue })));
const ReviewStudio = lazy(() => import('@/screens/ReviewStudio').then(m => ({ default: m.ReviewStudio })));
const SettingsPage = lazy(() => import('@/screens/SettingsPage').then(m => ({ default: m.SettingsPage })));
const SubmissionsPage = lazy(() => import('@/screens/SubmissionsPage').then(m => ({ default: m.SubmissionsPage })));
const UsersPage = lazy(() => import('@/screens/UsersPage').then(m => ({ default: m.UsersPage })));
const AdminInvitationsPage = lazy(() => import('@/screens/AdminInvitationsPage').then(m => ({ default: m.AdminInvitationsPage })));

/** `/dashboard?role=` → Creator Dashboard, Reviewer Dashboard, Platform Dashboard (admin), or Brand Manager Dashboard. */
function Dashboard() {
  const [params] = useSearchParams();
  const { persona } = useSession();
  const param = params.get('role');
  const view: Role =
    param === 'creator' || param === 'admin' || param === 'brand_manager'
      ? param
      : persona.role;
  if (view === 'brand_manager') return <BrandManagerDashboard />;
  return <HomeDashboard key={view} view={view} />;
}

function GuidelinesRoute() {
  return <GuidelinesHub />;
}

const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/login" replace /> },
  { path: '/login', element: <LoginScreen />, errorElement: <RouteError /> },
  { path: '/404', element: <OfflineErrorScreen forced404={true} /> },
  { path: '/offline', element: <OfflineErrorScreen forcedOffline={true} /> },
  {
    element: (
      <Suspense fallback={<WorkspaceSkeleton />}>
        <AppFrame />
      </Suspense>
    ),
    errorElement: <RouteError />,
    children: [
      { path: '/dashboard', element: <Dashboard /> },
      { path: '/dashboard/content', element: <SubmissionsPage scope="mine" /> },
      { path: '/dashboard/queue', element: <ReviewerQueue /> },
      { path: '/brand-manager/assets', element: <BrandManagerAssets /> },
      { path: '/brand-manager/uploads', element: <BrandManagerUploads /> },
      { path: '/reviews/:id', element: <ReviewStudio /> },
      { path: '/submissions', element: <SubmissionsPage scope="all" /> },
      { path: '/brands', element: <BrandWorkspaces /> },
      { path: '/alerts', element: <AlertsPage /> },
      { path: '/notifications', element: <AlertsPage /> },
      { path: '/admin/users', element: <UsersPage /> },
      { path: '/admin/invitations', element: <AdminInvitationsPage /> },
      { path: '/audit', element: <AuditLedger /> },
      { path: '/guidelines', element: <GuidelinesRoute /> },
      { path: '/settings', element: <SettingsPage /> },
      // Dev reference for the logo system — intentionally not in the navigation.
      { path: '/brand', element: <LogoGuidelines /> },
      // Dev reference for tokens + status components — intentionally not in the navigation.
      { path: '/design-system', element: <DesignSystem /> }
    ]
  },
  { path: '*', element: <OfflineErrorScreen forced404={true} /> }
]);

export function App() {
  return (
    <SessionProvider>
      <RouterProvider router={router} />
    </SessionProvider>
  );
}
