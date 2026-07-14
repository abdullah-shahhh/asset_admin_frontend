import { api } from './client'
import type { Module } from './types'

export const modulesApi = {
  list: () => api.get<Module[]>('/v1/admin/modules'),
}
