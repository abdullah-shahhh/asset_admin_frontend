export const ROUTES = {
  login: '/login',
  dashboard: '/',
  organizations: '/organizations',
  organizationDetail: (id: string) => `/organizations/${id}`,
  users: '/users',
  roles: '/roles',
  auditLog: '/audit-log',
} as const
