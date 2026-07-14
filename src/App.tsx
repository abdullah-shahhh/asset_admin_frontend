import { Navigate, Route, Routes } from 'react-router-dom'
import { RequireAuth } from './auth/RequireAuth'
import { AppShell } from './components/layout/AppShell'
import { LoginPage } from './pages/LoginPage'
import { OrganizationsPage } from './pages/OrganizationsPage'
import { OrganizationDetailPage } from './pages/OrganizationDetailPage'
import { UsersPage } from './pages/UsersPage'
import { RolesPage } from './pages/RolesPage'
import { AuditLogPage } from './pages/AuditLogPage'
import { ROUTES } from './lib/routes'

export default function App() {
  return (
    <Routes>
      <Route path={ROUTES.login} element={<LoginPage />} />
      <Route
        element={
          <RequireAuth>
            <AppShell />
          </RequireAuth>
        }
      >
        <Route path={ROUTES.dashboard} element={<Navigate to={ROUTES.organizations} replace />} />
        <Route path={ROUTES.organizations} element={<OrganizationsPage />} />
        <Route path="/organizations/:id" element={<OrganizationDetailPage />} />
        <Route path={ROUTES.users} element={<UsersPage />} />
        <Route path={ROUTES.roles} element={<RolesPage />} />
        <Route path={ROUTES.auditLog} element={<AuditLogPage />} />
      </Route>
      <Route path="*" element={<Navigate to={ROUTES.dashboard} replace />} />
    </Routes>
  )
}
