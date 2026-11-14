// API values stay unchanged; labels are translated only when rendered.
export const REPORT_STATUSES = ['PENDING', 'APPROVED', 'REVISION_REQUIRED', 'REJECTED', 'HIDDEN'] as const;
export const REPORT_ACTIONS = ['APPROVE', 'REJECT', 'REQUEST_REVISION', 'SUSPEND'] as const;
export const ACTION_LABELS: Record<string, string> = {
  APPROVE: 'Approved', REJECT: 'Rejected', REQUEST_REVISION: 'Revision requested', SUSPEND: 'Hidden',
};
export interface AdminReport {
  period: { days: number; start: string; endExclusive: string; timeZone: string };
  listingCounts: Record<string, number>;
  actionCounts: Record<string, number>;
  daily: Array<{ date: string; total: number }>;
  activity: Array<{
    id: string; action: string; reason: string | null; createdAt: string;
    moderatorName: string | null;
    listing: { id: string; title: string; reference: string; status: string };
  }>;
  totalActions: number;
  limit: number;
  offset: number;
}
