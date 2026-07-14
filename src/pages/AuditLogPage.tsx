import { useQuery } from '@tanstack/react-query'
import { ScrollText } from 'lucide-react'
import { auditLogsApi } from '../lib/api'
import { Badge, Card, DataState, EmptyState, PageHeader, Table, TBody, TD, TH, THead, TR } from '../components/ui'

export function AuditLogPage() {
  const query = useQuery({ queryKey: ['audit-logs'], queryFn: () => auditLogsApi.list({ limit: 100 }) })
  const logs = query.data?.items ?? []

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Audit Log" subtitle="Cross-realm record of who did what — provisioning, approvals, module changes, logins." />

      <Card>
        <DataState isLoading={query.isLoading} error={query.error} onRetry={() => query.refetch()} isEmpty={!logs.length} empty={<EmptyState icon={<ScrollText className="h-6 w-6" />} title="No activity yet" />}>
          <Table>
            <THead>
              <TR>
                <TH>Action</TH>
                <TH>Entity</TH>
                <TH>Realm</TH>
                <TH>When</TH>
              </TR>
            </THead>
            <TBody>
              {logs.map((log) => (
                <TR key={log.id}>
                  <TD className="font-semibold text-ink">{log.action}</TD>
                  <TD className="text-muted">
                    {log.entity} {log.entityId ? `#${log.entityId.slice(0, 8)}` : ''}
                  </TD>
                  <TD>
                    <Badge tone="neutral">{log.actorRealm ?? '—'}</Badge>
                  </TD>
                  <TD className="text-muted">{new Date(log.createdAt).toLocaleString()}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </DataState>
      </Card>
    </div>
  )
}
