import { api } from './client'
import type { AuditLog } from './types'

export const auditLogsApi = {
  list: (params: { page?: number; limit?: number; organizationId?: string } = {}) =>
    api.list<AuditLog>('/v1/admin/audit-logs', { params }),
}
