import { api } from './client'
import type { PlatformUser } from './types'

export interface CreateUserPayload {
  firstName: string
  lastName?: string
  email: string
  password: string
  phone?: string
  roleId: string
}

export type UpdateUserPayload = Partial<Omit<CreateUserPayload, 'password'>>

export const usersApi = {
  list: (params: { page?: number; limit?: number; status?: string; roleId?: string } = {}) =>
    api.list<PlatformUser>('/v1/admin/users', { params }),
  get: (id: string) => api.get<PlatformUser>(`/v1/admin/users/${id}`),
  create: (payload: CreateUserPayload) => api.post<PlatformUser>('/v1/admin/users', payload),
  update: (id: string, payload: UpdateUserPayload) => api.patch<PlatformUser>(`/v1/admin/users/${id}`, payload),
  setStatus: (id: string, status: 'active' | 'suspended') =>
    api.patch<PlatformUser>(`/v1/admin/users/${id}/status`, { status }),
  remove: (id: string) => api.del<null>(`/v1/admin/users/${id}`),
}
