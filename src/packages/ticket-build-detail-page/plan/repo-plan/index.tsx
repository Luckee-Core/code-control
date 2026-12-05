'use client';

import { useAppDispatch } from '@/store';
import { updateTicketBuildRepoThunk } from '@/store/thunks/ticket-builds';
import type { TicketBuildCodePlanRepo } from '@/model/ticket-build-code-plan-repo';
import type { TicketBuildRepo } from '@/model/ticket-build-repo';
import { REPO_STATUS } from '../../status-badges';

type RepoPlanCardProps = {
  repo: TicketBuildRepo;
  /** This repo's file plan in the shown code plan version (null while it loads). */
  planRepo: TicketBuildCodePlanRepo | null;
  editable: boolean;
};

/** One repo in the code plan: role, include toggle, PR status, its file list and verification (ADR 013). */
export const RepoPlanCard = (props: RepoPlanCardProps) => {
  const { repo, planRepo, editable } = props;
  const dispatch = useAppDispatch();
  const badge = REPO_STATUS[repo.status];
  const changes = planRepo?.changes_needed ?? false;

  return (
    <div className={repo.included && changes ? styles.card : styles.cardMuted}>
      <div className={styles.header}>
        <span className={styles.role}>{repo.role}</span>
        <span className={styles.name}>{repo.repo_full_name}</span>
        <span className={badge.className}>{badge.label}</span>
        {repo.pr_url ? (
          <a href={repo.pr_url} target="_blank" rel="noopener noreferrer" className={styles.link}>
            Pull request{repo.pr_number ? ` #${repo.pr_number}` : ''}
          </a>
        ) : null}
        {editable ? (
          <label className={styles.toggle}>
            <input
              type="checkbox"
              checked={repo.included}
              onChange={(event) => void dispatch(updateTicketBuildRepoThunk(repo.id, event.target.checked))}
            />
            Include
          </label>
        ) : null}
      </div>
      {repo.error ? <p className={styles.error}>{repo.error}</p> : null}
      {planRepo ? (
        <>
          <pre className={styles.text}>{planRepo.files_md}</pre>
          {planRepo.verification_md ? (
            <>
              <p className={styles.label}>Verification</p>
              <pre className={styles.text}>{planRepo.verification_md}</pre>
            </>
          ) : null}
        </>
      ) : (
        <p className={styles.muted}>{repo.included ? 'Loading the file plan…' : 'Excluded from this build.'}</p>
      )}
    </div>
  );
};

const styles = {
  card: `flex flex-col gap-2 border border-gray-200 rounded p-3`,
  cardMuted: `flex flex-col gap-2 border border-gray-200 rounded p-3 bg-gray-50 opacity-75`,
  header: `flex flex-wrap items-center gap-2`,
  role: `inline-flex px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide bg-indigo-50 text-indigo-700 border border-indigo-200`,
  name: `text-xs font-medium text-gray-900`,
  link: `text-xs font-medium text-blue-700 hover:underline`,
  toggle: `ml-auto flex items-center gap-1 text-xs text-gray-700 cursor-pointer`,
  error: `text-xs text-red-700 bg-red-50 border border-red-200 rounded px-2 py-1 whitespace-pre-wrap`,
  label: `text-xs font-semibold text-gray-700`,
  muted: `text-xs text-gray-500`,
  text: `whitespace-pre-wrap break-words font-mono text-xs text-gray-800 bg-gray-50 border border-gray-200 rounded p-3`,
};
