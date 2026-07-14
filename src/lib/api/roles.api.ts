import { api } from './client'
import type { Role } from './types'

export interface RolePayload {
  name: string
  description?: string
  permissionKeys?: string[]
}

export const rolesApi = {
  listPermissions: () => api.get<Record<string, { key: string; group: string; label: string }[]>>('/v1/admin/roles/permissions'),
  list: (params: { page?: number; limit?: number } = {}) => api.list<Role>('/v1/admin/roles', { params }),
  get: (id: string) => api.get<Role>(`/v1/admin/roles/${id}`),
  create: (payload: RolePayload) => api.post<Role>('/v1/admin/roles', payload),
  update: (id: string, payload: Partial<RolePayload & { isActive: boolean }>) =>
    api.patch<Role>(`/v1/admin/roles/${id}`, payload),
  remove: (id: string) => api.del<null>(`/v1/admin/roles/${id}`),
}
