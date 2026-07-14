import { api } from './client'
import type { Module, Organization, OrganizationOverview, OrgProject, OrgNetworkAsset, OrgTeamUser } from './types'

export interface OrganizationListParams {
  page?: number
  limit?: number
  status?: string
  search?: string
}

export interface CreateOrganizationPayload {
  name: string
  slug?: string
  email?: string
  contactName?: string
  contactPhone?: string
  address?: string
  country?: string
  timezone?: string
  adminUser: {
    firstName: string
    lastName?: string
    email: string
    password: string
    phone?: string
  }
}

export const organizationsApi = {
  list: (params: OrganizationListParams = {}) => api.list<Organization>('/v1/admin/organizations', { params }),
  get: (id: string) => api.get<OrganizationOverview>(`/v1/admin/organizations/${id}`),
  create: (payload: CreateOrganizationPayload) => api.post<Organization>('/v1/admin/organizations', payload),
  update: (id: string, payload: Partial<CreateOrganizationPayload>) =>
    api.patch<Organization>(`/v1/admin/organizations/${id}`, payload),
  suspend: (id: string, reason?: string) => api.post<Organization>(`/v1/admin/organizations/${id}/suspend`, { reason }),
  restore: (id: string) => api.post<Organization>(`/v1/admin/organizations/${id}/restore`, {}),

  modules: (id: string) => api.get<Module[]>(`/v1/admin/organizations/${id}/modules`),
  enableModule: (id: string, moduleId: string) => api.post(`/v1/admin/organizations/${id}/modules/${moduleId}`),
  disableModule: (id: string, moduleId: string) => api.del(`/v1/admin/organizations/${id}/modules/${moduleId}`),

  projects: (id: string, params: OrganizationListParams = {}) =>
    api.list<OrgProject>(`/v1/admin/organizations/${id}/projects`, { params }),
  networkAssets: (id: string, params: OrganizationListParams = {}) =>
    api.list<OrgNetworkAsset>(`/v1/admin/organizations/${id}/network-assets`, { params }),
  users: (id: string, params: OrganizationListParams = {}) =>
    api.list<OrgTeamUser>(`/v1/admin/organizations/${id}/users`, { params }),
}
