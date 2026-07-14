import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Building2, Plus } from 'lucide-react'
import { organizationsApi, ApiError } from '../lib/api'
import { Badge, Button, Card, DataState, EmptyState, Input, Modal, PageHeader, StatusBadge, Table, TBody, TD, TH, THead, TR, useToast } from '../components/ui'
import { ROUTES } from '../lib/routes'

export function OrganizationsPage() {
  const [modalOpen, setModalOpen] = useState(false)
  const queryClient = useQueryClient()
  const { push } = useToast()

  const query = useQuery({ queryKey: ['organizations'], queryFn: () => organizationsApi.list({ limit: 50 }) })
  const orgs = query.data?.items ?? []

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Organizations"
        subtitle="Clients (cities, utilities, contractors) — each gets a dedicated, fully isolated tenant database."
        action={
          <Button leftIcon={<Plus size={16} />} onClick={() => setModalOpen(true)}>
            New Organization
          </Button>
        }
      />

      <Card>
        <DataState
          isLoading={query.isLoading}
          error={query.error}
          onRetry={() => query.refetch()}
          isEmpty={!orgs.length}
          empty={<EmptyState icon={<Building2 className="h-6 w-6" />} title="No organizations yet" description="Create one to provision its tenant database and admin account." action={<Button leftIcon={<Plus size={16} />} onClick={() => setModalOpen(true)}>New Organization</Button>} />}
        >
          <Table>
            <THead>
              <TR>
                <TH>Name</TH>
                <TH>Slug</TH>
                <TH>Status</TH>
                <TH>Provisioned</TH>
                <TH>Created</TH>
              </TR>
            </THead>
            <TBody>
              {orgs.map((org) => (
                <TR key={org.id}>
                  <TD>
                    <Link to={ROUTES.organizationDetail(org.id)} className="font-semibold text-primary-700 hover:underline">
                      {org.name}
                    </Link>
                  </TD>
                  <TD className="text-muted">{org.slug}</TD>
                  <TD>
                    <StatusBadge status={org.status} />
                  </TD>
                  <TD>{org.isProvisioned ? <Badge tone="success">Yes</Badge> : <Badge tone="neutral">No</Badge>}</TD>
                  <TD className="text-muted">{new Date(org.createdAt).toLocaleDateString()}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </DataState>
      </Card>

      <CreateOrganizationModal open={modalOpen} onClose={() => setModalOpen(false)} onDone={() => { setModalOpen(false); queryClient.invalidateQueries({ queryKey: ['organizations'] }) }} pushToast={push} />
    </div>
  )
}

function CreateOrganizationModal({ open, onClose, onDone, pushToast }: { open: boolean; onClose: () => void; onDone: () => void; pushToast: (m: string, t?: 'success' | 'error' | 'info') => void }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [adminFirstName, setAdminFirstName] = useState('')
  const [adminEmail, setAdminEmail] = useState('')
  const [adminPassword, setAdminPassword] = useState('')

  const create = useMutation({
    mutationFn: () => organizationsApi.create({ name, email: email || undefined, adminUser: { firstName: adminFirstName, email: adminEmail, password: adminPassword } }),
    onSuccess: () => {
      pushToast('Organization created and provisioned', 'success')
      setName('')
      setEmail('')
      setAdminFirstName('')
      setAdminEmail('')
      setAdminPassword('')
      onDone()
    },
    onError: (err) => pushToast(err instanceof ApiError ? err.message : 'Failed to create organization', 'error'),
  })

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New Organization"
      subtitle="Creates the organization record and immediately provisions its dedicated tenant database, plus an Org Admin account."
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={() => create.mutate()} loading={create.isPending} disabled={!name || !adminFirstName || !adminEmail || !adminPassword}>Create & Provision</Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-3">
        <Input label="Organization Name" value={name} onChange={(e) => setName(e.target.value)} required />
        <Input label="Organization Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input label="Admin First Name" value={adminFirstName} onChange={(e) => setAdminFirstName(e.target.value)} required />
        <Input label="Admin Email" type="email" value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} required />
        <Input label="Admin Password" type="password" value={adminPassword} onChange={(e) => setAdminPassword(e.target.value)} required containerClassName="col-span-2" />
      </div>
    </Modal>
  )
}
