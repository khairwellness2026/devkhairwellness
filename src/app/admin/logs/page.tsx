import Link from 'next/link';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';
import { requireAdmin } from '@/lib/auth/admin';
import { getServiceRoleClient } from '@/lib/supabase/service-role';
import { History, Filter, ChevronLeft, ChevronRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 50;

interface LogsPageProps {
  searchParams: Promise<{
    action?: string;
    entity?: string;
    page?: string;
  }>;
}

function buildLogsUrl(params: { action?: string; entity?: string; page?: number }): string {
  const qs = new URLSearchParams();
  if (params.action) qs.set('action', params.action);
  if (params.entity) qs.set('entity', params.entity);
  if (params.page && params.page > 1) qs.set('page', String(params.page));
  const str = qs.toString();
  return str ? `/admin/logs?${str}` : '/admin/logs';
}

export default async function AdminLogsPage({ searchParams }: LogsPageProps) {
  const session = await requireAdmin(['SUPER_ADMIN', 'ADMIN']);
  const sp = await searchParams;

  const actionFilter = (sp.action || '').trim().slice(0, 80);
  const entityFilter = (sp.entity || '').trim().slice(0, 80);
  const parsedPage = Number.parseInt(sp.page || '1', 10);
  const currentPage = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const offset = (currentPage - 1) * PAGE_SIZE;

  let logs: any[] = [];
  let totalCount = 0;

  const client = getServiceRoleClient();
  if (client) {
    let query = client
      .from('admin_activity_logs')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false });

    if (actionFilter) {
      query = query.ilike('action', `%${actionFilter}%`);
    }
    if (entityFilter) {
      query = query.ilike('entity_type', `%${entityFilter}%`);
    }

    const { data, count } = await query.range(offset, offset + PAGE_SIZE - 1);
    if (data) logs = data;
    if (typeof count === 'number') totalCount = count;
  }

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const hasPrev = currentPage > 1;
  const hasNext = currentPage < totalPages;
  const rangeStart = totalCount === 0 ? 0 : offset + 1;
  const rangeEnd = Math.min(offset + logs.length, totalCount);

  return (
    <div className="flex flex-col lg:flex-row w-full min-h-screen bg-gray-50">
      <AdminSidebar userRole={session.role} userEmail={session.email} />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
          title="Administrative Audit Trail & Activity Logs"
          subtitle="Immutable record of content updates, appointment updates, and authentication events"
        />

        <div className="p-4 sm:p-6 lg:p-8 w-full max-w-5xl space-y-6">
          <form
            method="GET"
            action="/admin/logs"
            className="bg-white rounded-3xl p-4 border border-gray-200 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
          >
            <div className="flex-1">
              <label
                htmlFor="logs-action-filter"
                className="block text-[11px] font-semibold text-gray-600 mb-1"
              >
                Filter by Action
              </label>
              <input
                id="logs-action-filter"
                type="text"
                name="action"
                defaultValue={actionFilter}
                placeholder="e.g. LOGIN_FAILED, UPDATE_DEPARTMENT, DELETE"
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
              />
            </div>

            <div className="flex-1">
              <label
                htmlFor="logs-entity-filter"
                className="block text-[11px] font-semibold text-gray-600 mb-1"
              >
                Filter by Entity Type
              </label>
              <input
                id="logs-entity-filter"
                type="text"
                name="entity"
                defaultValue={entityFilter}
                placeholder="e.g. auth, appointment, department, profile"
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-gray-200 focus:border-khair-gold outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-khair-deepForest hover:bg-khair-darkGreen rounded-xl cursor-pointer"
              >
                <Filter className="w-3.5 h-3.5" />
                <span>Apply</span>
              </button>
              {(actionFilter || entityFilter) && (
                <Link
                  href="/admin/logs"
                  className="px-3.5 py-2 text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl"
                >
                  Clear
                </Link>
              )}
            </div>
          </form>

          <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-khair-botanical" />
                <h3 className="font-serif text-lg font-bold text-khair-deepForest">
                  Recorded Administrative Operations
                </h3>
              </div>
              <span className="text-[11px] text-gray-500 font-medium">
                {totalCount > 0
                  ? `Showing ${rangeStart}–${rangeEnd} of ${totalCount} (Page ${currentPage} of ${totalPages})`
                  : '0 matching records'}
              </span>
            </div>

            {logs.length > 0 ? (
              <div className="divide-y divide-gray-100">
                {logs.map((log) => {
                  const hasMetadata =
                    log.metadata &&
                    typeof log.metadata === 'object' &&
                    Object.keys(log.metadata).length > 0;
                  const isAlertAction =
                    log.action === 'LOGIN_FAILED' || String(log.action).startsWith('DELETE_');

                  return (
                    <div key={log.id} className="py-3.5 space-y-2 text-xs">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-gray-800">
                              {log.user_email || 'Administrator'}
                            </span>
                            <span
                              className={`font-mono text-[10px] font-semibold px-2 py-0.5 rounded ${
                                isAlertAction
                                  ? 'bg-red-50 text-red-700 border border-red-200'
                                  : 'bg-gray-100 text-gray-700'
                              }`}
                            >
                              {log.action}
                            </span>
                          </div>
                          <p className="text-gray-500 break-all">
                            <span className="font-medium text-gray-600">{log.entity_type}</span>
                            {log.entity_id ? `: ${log.entity_id}` : ''}
                          </p>
                        </div>
                        <span className="text-[11px] text-gray-400 flex-shrink-0">
                          {new Date(log.created_at).toLocaleString()}
                        </span>
                      </div>

                      {hasMetadata && (
                        <details className="group">
                          <summary className="text-[11px] font-semibold text-khair-botanical hover:underline cursor-pointer select-none w-fit">
                            View metadata
                          </summary>
                          <pre className="mt-2 p-3 rounded-xl bg-gray-50 border border-gray-200 text-[11px] font-mono text-gray-700 overflow-x-auto leading-relaxed">
                            {JSON.stringify(log.metadata, null, 2)}
                          </pre>
                        </details>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-gray-400">
                {actionFilter || entityFilter
                  ? 'No audit log entries match the active filters.'
                  : 'No activity logs recorded yet. Administrative actions will appear here automatically.'}
              </div>
            )}

            {totalPages > 1 && (
              <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-xs">
                {hasPrev ? (
                  <Link
                    href={buildLogsUrl({
                      action: actionFilter || undefined,
                      entity: entityFilter || undefined,
                      page: currentPage - 1,
                    })}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 font-semibold text-khair-deepForest bg-khair-warmIvory hover:bg-khair-softBeige rounded-xl border border-khair-gold/30"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Previous</span>
                  </Link>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-2 font-semibold text-gray-300 bg-gray-50 rounded-xl border border-gray-100">
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Previous</span>
                  </span>
                )}

                <span className="text-gray-500 font-medium">
                  Page {currentPage} of {totalPages}
                </span>

                {hasNext ? (
                  <Link
                    href={buildLogsUrl({
                      action: actionFilter || undefined,
                      entity: entityFilter || undefined,
                      page: currentPage + 1,
                    })}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 font-semibold text-khair-deepForest bg-khair-warmIvory hover:bg-khair-softBeige rounded-xl border border-khair-gold/30"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-2 font-semibold text-gray-300 bg-gray-50 rounded-xl border border-gray-100">
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
