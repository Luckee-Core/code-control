'use client';

import { useRouter } from 'next/navigation';
import type { DataModelChangeView } from '@/api/data-model-changes';
import { MODEL_CHANGE_RUN_DETAIL_PAGE_PATH } from '@/config/routes';
import { useAppDispatch } from '@/store';
import { openAgentRunThunk } from '@/store/thunks/agent-runs';

type RowProps = { target: DataModelChangeView['repos'][number] };

const BASE = 'inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide border whitespace-nowrap';

/** Where one repo's change stands: the agent working, waiting for review, PR open, merged. */
const stateOf = ({ repo, delivery, run }: RowProps['target']): { label: string; className: string } => {
  if (!repo) return { label: 'No repo', className: `${BASE} bg-gray-50 text-gray-400 border-gray-200` };
  if (delivery?.status === 'merged') return { label: 'Merged', className: `${BASE} bg-green-50 text-green-700 border-green-200` };
  if (delivery?.status === 'opened') return { label: 'PR open', className: `${BASE} bg-blue-50 text-blue-700 border-blue-200` };
  if (!delivery || !run) return { label: 'Not started', className: `${BASE} bg-gray-50 text-gray-600 border-gray-300` };
  if (run.status === 'running' || run.status === 'draft') return { label: 'Working', className: `${BASE} bg-blue-50 text-blue-700 border-blue-200 animate-pulse` };
  if (run.status === 'needs_review') return { label: 'Review', className: `${BASE} bg-amber-50 text-amber-800 border-amber-200` };
  if (run.status === 'no_change') return { label: 'No change', className: `${BASE} bg-gray-50 text-gray-500 border-gray-200` };
  if (run.status === 'failed') return { label: 'Failed', className: `${BASE} bg-red-50 text-red-700 border-red-200` };
  if (run.status === 'rejected' || delivery.status === 'closed') return { label: 'Rejected', className: `${BASE} bg-red-50 text-red-700 border-red-200` };
  return { label: run.status.replace('_', ' '), className: `${BASE} bg-gray-50 text-gray-600 border-gray-300` };
};

export const Row = ({ target }: RowProps) => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const state = stateOf(target);
  const { run, delivery, repo } = target;
  const open = () => {
    if (!run) return;
    void dispatch(openAgentRunThunk(run));
    router.push(MODEL_CHANGE_RUN_DETAIL_PAGE_PATH);
  };
  return (
    <tr className={styles.row}>
      <td className={styles.cell}>
        <div className={styles.repo}>{repo?.name ?? '—'}</div>
        <div className={styles.role}>{target.role}</div>
      </td>
      <td className={styles.cell}>
        <span className={state.className}>{state.label}</span>
        {run?.status === 'failed' && run.error ? <div className={styles.error}>{run.error}</div> : null}
      </td>
      <td className={styles.cell}>
        {run ? (
          <button type="button" onClick={open} className={styles.link}>
            {run.status === 'needs_review' ? 'Review changes' : 'Open run'}
            {run.version > 1 ? ` (v${run.version})` : ''}
          </button>
        ) : (
          '—'
        )}
      </td>
      <td className={styles.cell}>
        {delivery?.pr_number ? (
          <a href={delivery.pr_url} target="_blank" rel="noopener noreferrer" className={styles.link}>
            #{delivery.pr_number}
          </a>
        ) : (
          '—'
        )}
      </td>
    </tr>
  );
};

const styles = {
  row: `border-b border-gray-200 last:border-b-0 align-top`,
  cell: `px-3 py-2`,
  repo: `text-gray-900 truncate`,
  role: `text-[10px] text-gray-500 uppercase tracking-wide`,
  link: `text-blue-600 hover:underline cursor-pointer`,
  error: `mt-1 text-[11px] text-red-700 break-words`,
};
