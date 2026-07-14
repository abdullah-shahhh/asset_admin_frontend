import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Ban, FolderKanban, MapPinned, PlayCircle, Puzzle, Users2 } from 'lucide-react'
import { modulesApi, organizationsApi, ApiError } from '../lib/api'
import { Badge, Button, Card, ConfirmDialog, DataState, EmptyState, StatCard, StatusBadge, Table, TBody, TD, TH, THead, TR, Tabs, useToast, type TabItem } from '../components/ui'
import { ROUTES } from '../lib/routes'

export function OrganizationDetailPage() {
  const { id = '' } = useParams()
  const [tab, setTab] = useState('overview')
  const [confirmAction, setConfirmAction] = useState<'suspend' | 'restore' | null>(null)
  const queryClient = useQueryClient()
  const { push } = useToast()

  const overview = useQuery({ queryKey: ['organizations', id], queryFn: () => organizationsApi.get(id) })
  const enabledModules = useQuery({ queryKey: ['organizations', id, 'modules'], queryFn: () => organizationsApi.modules(id) })
  const allModules = useQuery({ queryKey: ['modules'], queryFn: modulesApi.list })
  const projects = useQuery({ queryKey: ['organizations', id, 'projects'], queryFn: () => organizationsApi.projects(id), enabled: tab === 'projects' || tab === 'overview' })
  const assets = useQuery({ queryKey: ['organizations', id, 'assets'], queryFn: () => organizationsApi.networkAssets(id), enabled: tab === 'assets' })
  const users = useQuery({ queryKey: ['organizations', id, 'users'], queryFn: () => organizationsApi.users(id), enabled: tab === 'users' })

  const invalidateOrg = () => queryClient.invalidateQueries({ queryKey: ['organizations', id] })

  const enableModule = useMutation({
    mutationFn: (moduleId: string) => organizationsApi.enableModule(id, moduleId),
    onSuccess: () => {
      push('Module enabled', 'success')
      queryClient.invalidateQueries({ queryKey: ['organizations', id, 'modules'] })
    },
  })
  const disableModule = useMutation({
    mutationFn: (moduleId: string) => organizationsApi.disableModule(id, moduleId),
    onSuccess: () => {
      push('Module disabled', 'success')
      queryClient.invalidateQueries({ queryKey: ['organizations', id, 'modules'] })
    },
  })
  const suspend = useMutation({
    mutationFn: () => organizationsApi.suspend(id),
    onSuccess: () => {
      push('Organization suspended', 'success')
      invalidateOrg()
      setConfirmAction(null)
    },
    onError: (err) => push(err instanceof ApiError ? err.message : 'Failed to suspend', 'error'),
  })
  const restore = useMutation({
    mutationFn: () => organizationsApi.restore(id),
    onSuccess: () => {
      push('Organization restored', 'success')
      invalidateOrg()
      setConfirmAction(null)
    },
    onError: (err) => push(err instanceof ApiError ? err.message : 'Failed to restore', 'error'),
  })

  if (overview.isLoading || !overview.data) {
    return (
      <DataState isLoading={overview.isLoading} error={overview.error}>
        <></>
      </DataState>
    )
  }

  const { organization, usage } = overview.data
  const enabledIds = new Set((enabledModules.data ?? []).map((m) => m.id))

  const tabs: TabItem[] = [
    { key: 'overview', label: 'Overview' },
    { key: 'projects', label: 'Projects', count: usage.projects },
    { key: 'assets', label: 'Network Assets', count: usage.networkAssets },
    { key: 'users', label: 'Users', count: usage.users },
  ]

  return (
    <div className="flex flex-col gap-5">
      <Link to={ROUTES.organizations} className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-700">
        <ArrowLeft size={15} />
        Organizations
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-ink">{organization.name}</h1>
            <StatusBadge status={organization.status} />
          </div>
          <p className="mt-1 text-sm text-muted">
            {organization.slug} · {organization.isProvisioned ? 'Tenant database provisioned' : 'Not yet provisioned'}
          </p>
        </div>
        <div className="flex gap-2">
          {organization.status === 'active' ? (
            <Button variant="outline" leftIcon={<Ban size={16} />} onClick={() => setConfirmAction('suspend')}>
              Suspend
            </Button>
          ) : organization.status === 'suspended' ? (
            <Button leftIcon={<PlayCircle size={16} />} onClick={() => setConfirmAction('restore')}>
              Restore
            </Button>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <StatCard title="Projects" value={usage.projects} icon={<FolderKanban size={18} />} tone="primary" />
        <StatCard title="Network Assets" value={usage.networkAssets} icon={<MapPinned size={18} />} tone="blue" />
        <StatCard title="Users" value={usage.users} icon={<Users2 size={18} />} tone="violet" />
      </div>

      <Tabs tabs={tabs} active={tab} onChange={setTab} />

      {tab === 'overview' && (
        <div className="grid grid-cols-2 gap-5">
          <Card className="p-5">
            <div className="mb-3 text-sm font-bold text-slate-800">Details</div>
            <dl className="grid grid-cols-2 gap-y-2 text-sm">
              <dt className="text-muted">Email</dt>
              <dd className="text-ink">{organization.email ?? '—'}</dd>
              <dt className="text-muted">Contact</dt>
              <dd className="text-ink">{organization.contactName ?? '—'}</dd>
              <dt className="text-muted">Country</dt>
              <dd className="text-ink">{organization.country ?? '—'}</dd>
              <dt className="text-muted">Timezone</dt>
              <dd className="text-ink">{organization.timezone}</dd>
              <dt className="text-muted">Created</dt>
              <dd className="text-ink">{new Date(organization.createdAt).toLocaleDateString()}</dd>
            </dl>
          </Card>

          <Card className="p-5">
            <div className="mb-1 flex items-center gap-2 text-sm font-bold text-slate-800">
              <Puzzle size={16} />
              Modules
            </div>
            <p className="mb-3 text-xs text-muted">Enable or disable asset-domain modules for this organization.</p>
            <div className="flex flex-col gap-2">
              {allModules.data?.map((m) => {
                const enabled = enabledIds.has(m.id)
                return (
                  <div key={m.id} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2">
                    <div>
                      <div className="text-sm font-medium text-ink">{m.name}</div>
                      <div className="text-xs text-muted">{m.description}</div>
                    </div>
                    {enabled ? (
                      <Button size="sm" variant="outline" onClick={() => disableModule.mutate(m.id)} disabled={disableModule.isPending}>
                        Disable
                      </Button>
                    ) : (
                      <Button size="sm" onClick={() => enableModule.mutate(m.id)} disabled={enableModule.isPending}>
                        Enable
                      </Button>
                    )}
                  </div>
                )
              })}
            </div>
          </Card>
        </div>
      )}

      {tab === 'projects' && (
        <Card>
          <DataState
            isLoading={projects.isLoading}
            error={projects.error}
            onRetry={() => projects.refetch()}
            isEmpty={!projects.data?.items.length}
            empty={<EmptyState icon={<FolderKanban className="h-6 w-6" />} title="No projects" />}
          >
            <Table>
              <THead>
                <TR>
                  <TH>Name</TH>
                  <TH>Status</TH>
                  <TH>Created</TH>
                </TR>
              </THead>
              <TBody>
                {projects.data?.items.map((p) => (
                  <TR key={p.id}>
                    <TD className="font-semibold text-ink">{p.name}</TD>
                    <TD>
                      <Badge tone={p.status === 'active' ? 'success' : 'neutral'}>{p.status}</Badge>
                    </TD>
                    <TD className="text-muted">{new Date(p.createdAt).toLocaleDateString()}</TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </DataState>
        </Card>
      )}

      {tab === 'assets' && (
        <Card>
          <DataState
            isLoading={assets.isLoading}
            error={assets.error}
            onRetry={() => assets.refetch()}
            isEmpty={!assets.data?.items.length}
            empty={<EmptyState icon={<MapPinned className="h-6 w-6" />} title="No network assets" />}
          >
            <Table>
              <THead>
                <TR>
                  <TH>Asset Type</TH>
                  <TH>Project</TH>
                  <TH>Geometry</TH>
                  <TH>Status</TH>
                  <TH>Created</TH>
                </TR>
              </THead>
              <TBody>
                {assets.data?.items.map((a) => (
                  <TR key={a.id}>
                    <TD className="font-semibold capitalize text-ink">{a.assetType.replace(/_/g, ' ')}</TD>
                    <TD className="text-muted">{a.project?.name ?? '—'}</TD>
                    <TD className="text-muted">{a.geometryType}</TD>
                    <TD>
                      <StatusBadge status={a.status} />
                    </TD>
                    <TD className="text-muted">{new Date(a.createdAt).toLocaleDateString()}</TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </DataState>
        </Card>
      )}

      {tab === 'users' && (
        <Card>
          <DataState
            isLoading={users.isLoading}
            error={users.error}
            onRetry={() => users.refetch()}
            isEmpty={!users.data?.items.length}
            empty={<EmptyState icon={<Users2 className="h-6 w-6" />} title="No users" />}
          >
            <Table>
              <THead>
                <TR>
                  <TH>Name</TH>
                  <TH>Email</TH>
                  <TH>Role</TH>
                  <TH>Status</TH>
                </TR>
              </THead>
              <TBody>
                {users.data?.items.map((u) => (
                  <TR key={u.id}>
                    <TD className="font-semibold text-ink">
                      {u.firstName} {u.lastName}
                    </TD>
                    <TD>{u.email}</TD>
                    <TD>
                      <Badge tone={u.role?.isSuperAdmin ? 'primary' : 'neutral'}>{u.role?.name}</Badge>
                    </TD>
                    <TD>
                      <StatusBadge status={u.status} />
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </DataState>
        </Card>
      )}

      <ConfirmDialog
        open={!!confirmAction}
        title={confirmAction === 'suspend' ? 'Suspend organization' : 'Restore organization'}
        message={confirmAction === 'suspend' ? 'All of its users will be unable to sign in until restored.' : 'This organization will become active again.'}
        danger={confirmAction === 'suspend'}
        loading={suspend.isPending || restore.isPending}
        confirmLabel={confirmAction === 'suspend' ? 'Suspend' : 'Restore'}
        onClose={() => setConfirmAction(null)}
        onConfirm={() => (confirmAction === 'suspend' ? suspend.mutate() : restore.mutate())}
      />
    </div>
  )
}
