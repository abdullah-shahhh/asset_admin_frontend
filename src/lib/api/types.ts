export interface Organization {
  id: string
  name: string
  slug: string
  dbName: string
  email: string | null
  contactName: string | null
  contactPhone: string | null
  address: string | null
  country: string | null
  timezone: string
  status: 'pending' | 'active' | 'suspended' | 'deleted'
  isProvisioned: boolean
  suspendedAt: string | null
  suspendReason: string | null
  organizationModules?: { moduleId: string; module: Module }[]
  createdAt: string
}

export interface OrganizationOverview {
  organization: Organization
  usage: { projects: number; networkAssets: number; users: number }
}

export interface Module {
  id: string
  key: string
  name: string
  description: string | null
  isActive: boolean
}

export interface Role {
  id: string
  name: string
  slug: string
  description: string | null
  isSystem: boolean
  isSuperAdmin: boolean
  isActive: boolean
  permissions?: { id: string; key: string; group: string; label: string | null }[]
}

export interface PlatformUser {
  id: string
  roleId: string
  firstName: string
  lastName: string | null
  email: string
  phone: string | null
  status: 'pending' | 'active' | 'suspended' | 'deleted'
  role?: { id: string; name: string; slug: string; isSuperAdmin: boolean }
  createdAt: string
}

export interface OrgProject {
  id: string
  name: string
  description: string | null
  status: 'active' | 'completed' | 'archived'
  createdAt: string
}

export interface OrgNetworkAsset {
  id: string
  projectId: string
  moduleId: string
  assetType: string
  geometryType: 'Point' | 'LineString'
  status: 'pending' | 'approved' | 'rejected'
  attributes: Record<string, unknown>
  createdAt: string
  project?: { id: string; name: string }
}

export interface OrgTeamUser {
  id: string
  firstName: string
  lastName: string | null
  email: string
  phone: string | null
  status: 'pending' | 'active' | 'suspended' | 'deleted'
  isSelfRegistered?: boolean
  role?: { id: string; name: string; slug: string; isSuperAdmin: boolean }
  createdAt: string
}

export interface AuditLog {
  id: string
  organizationId: string | null
  actorId: string | null
  actorRealm: string | null
  action: string
  entity: string | null
  entityId: string | null
  metadata: Record<string, unknown> | null
  createdAt: string
}
