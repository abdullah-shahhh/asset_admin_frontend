import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus, Users } from 'lucide-react'
import { rolesApi, usersApi, ApiError } from '../lib/api'
import { Badge, Button, Card, DataState, EmptyState, Input, Modal, PageHeader, Select, StatusBadge, Table, TBody, TD, TH, THead, TR, useToast } from '../components/ui'

export function UsersPage() {
  const [modalOpen, setModalOpen] = useState(false)
  const queryClient = useQueryClient()
  const { push } = useToast()

  const users = useQuery({ queryKey: ['platform-users'], queryFn: () => usersApi.list({ limit: 50 }) })
  const roles = useQuery({ queryKey: ['roles'], queryFn: () => rolesApi.list({ limit: 50 }) })

  const list = users.data?.items ?? []

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Platform Users"
        subtitle="Internal staff who manage the platform (superadmin realm)."
        action={
          <Button leftIcon={<Plus size={16} />} onClick={() => setModalOpen(true)}>
            New User
          </Button>
        }
      />

      <Card>
        <DataState isLoading={users.isLoading} error={users.error} onRetry={() => users.refetch()} isEmpty={!list.length} empty={<EmptyState icon={<Users className="h-6 w-6" />} title="No platform users yet" />}>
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
              {list.map((u) => (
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

      <CreateUserModal open={modalOpen} onClose={() => setModalOpen(false)} roles={roles.data?.items ?? []} onDone={() => { setModalOpen(false); queryClient.invalidateQueries({ queryKey: ['platform-users'] }) }} pushToast={push} />
    </div>
  )
}

function CreateUserModal({ open, onClose, onDone, roles, pushToast }: { open: boolean; onClose: () => void; onDone: () => void; roles: { id: string; name: string }[]; pushToast: (m: string, t?: 'success' | 'error' | 'info') => void }) {
  const [firstName, setFirstName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [roleId, setRoleId] = useState('')

  const create = useMutation({
    mutationFn: () => usersApi.create({ firstName, email, password, roleId }),
    onSuccess: () => {
      pushToast('User created', 'success')
      setFirstName('')
      setEmail('')
      setPassword('')
      setRoleId('')
      onDone()
    },
    onError: (err) => pushToast(err instanceof ApiError ? err.message : 'Failed to create user', 'error'),
  })

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New Platform User"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={() => create.mutate()} loading={create.isPending} disabled={!firstName || !email || !password || !roleId}>Create User</Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-3">
        <Input label="First Name" value={firstName} onChange={(e) => setFirstName(e.target.value)} required containerClassName="col-span-2" />
        <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required containerClassName="col-span-2" />
        <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required containerClassName="col-span-2" />
        <Select label="Role" value={roleId} onChange={(e) => setRoleId(e.target.value)} placeholder="Select a role" options={roles.map((r) => ({ value: r.id, label: r.name }))} containerClassName="col-span-2" />
      </div>
    </Modal>
  )
}
