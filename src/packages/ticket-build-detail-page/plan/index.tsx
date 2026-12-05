'use client';

import { useEffect, useMemo } from 'react';
import { detailPageStyles } from '@/components/detail-page-styles';
import { formFieldStyles } from '@/components/form-field-styles';
import { TICKET_BUILD_CODE_PLAN_SECTION_COLUMNS } from '@/model/ticket-build-code-plan';
import type { TicketBuildCodePlanSectionColumn } from '@/model/ticket-build-code-plan';
import { TicketBuildBuilderActions, useAppDispatch, useAppSelector } from '@/store';
import { getTicketBuildCodePlanReposByCodePlanIdThunk } from '@/store/thunks/ticket-build-code-plans';
import { RepoPlanCard } from './repo-plan';

const SECTION_HEADINGS: Record<TicketBuildCodePlanSectionColumn, string> = {
  context_md: 'Context',
  flow_md: 'Flow',
  folder_tree_md: 'Folder tree',
  database_md: 'Database',
  models_md: 'Models',
  storage_operations_md: 'Storage operations',
  api_contracts_md: 'API contracts',
  web_state_md: 'Web state',
  ai_prompts_md: 'AI prompts',
  implementation_order_md: 'Implementation order',
  verification_md: 'Verification',
  out_of_scope_md: 'Out of scope',
};

/**
 * The code plan (ADR 013): version picker, summary, every section, then one card per repo with its
 * file plan, include toggle and PR status. Plans change only through Revise. Builds planned before
 * code plans show their old contract and repo plans read-only.
 */
export const TicketBuildPlan = () => {
  const dispatch = useAppDispatch();
  const build = useAppSelector((state) => state.currentTicketBuild);
  const ticketBuildRepos = useAppSelector((state) => state.ticketBuildRepos);
  const ticketBuildCodePlans = useAppSelector((state) => state.ticketBuildCodePlans);
  const ticketBuildCodePlanRepos = useAppSelector((state) => state.ticketBuildCodePlanRepos);
  const ticketBuildBuilder = useAppSelector((state) => state.ticketBuildBuilder);

  const plans = useMemo(
    () => Object.values(ticketBuildCodePlans).filter((plan) => plan.ticket_build_id === build.id).sort((a, b) => b.version - a.version),
    [build.id, ticketBuildCodePlans],
  );
  const plan = useMemo(
    () => plans.find((row) => row.id === ticketBuildBuilder.selectedCodePlanId) ?? plans[0] ?? null,
    [plans, ticketBuildBuilder.selectedCodePlanId],
  );
  const repos = useMemo(
    () => Object.values(ticketBuildRepos).filter((repo) => repo.ticket_build_id === build.id).sort((a, b) => a.position - b.position),
    [build.id, ticketBuildRepos],
  );
  const planRepoByRepoId = useMemo(() => {
    const map = new Map<string, (typeof ticketBuildCodePlanRepos)[string]>();
    if (!plan) return map;
    Object.values(ticketBuildCodePlanRepos)
      .filter((row) => row.ticket_build_code_plan_id === plan.id)
      .forEach((row) => map.set(row.ticket_build_repo_id, row));
    return map;
  }, [plan, ticketBuildCodePlanRepos]);
  const revisedFrom = useMemo(
    () => (plan?.revised_from_code_plan_id ? plans.find((row) => row.id === plan.revised_from_code_plan_id) ?? null : null),
    [plan, plans],
  );

  const planId = plan?.id ?? null;
  const planStatus = plan?.status ?? null;
  useEffect(() => {
    if (planId && planStatus === 'ready') void dispatch(getTicketBuildCodePlanReposByCodePlanIdThunk(planId));
  }, [dispatch, planId, planStatus]);

  const editable = build.status === 'plan_ready';

  if (!plan) {
    if (!build.contract_text) {
      return (
        <section className={detailPageStyles.panel}>
          <div className={detailPageStyles.panelBody}>
            <p className={styles.muted}>
              {build.status === 'planning' ? 'Reading each repo and writing the code plan… this takes a few minutes.' : 'No code plan yet.'}
            </p>
          </div>
        </section>
      );
    }
    // Planned before code plans (ADR 013): read-only legacy view.
    return (
      <section className={detailPageStyles.panel}>
        <div className={detailPageStyles.panelHeader}>
          <h2 className={detailPageStyles.panelTitle}>Plan (before code plans)</h2>
          <span className={styles.hint}>Revise to write a full code plan.</span>
        </div>
        <div className={`${detailPageStyles.panelBody} ${styles.body}`}>
          {build.summary ? <p className={styles.summary}>{build.summary}</p> : null}
          <pre className={styles.text}>{build.contract_text}</pre>
          {repos.map((repo) => (
            <div key={repo.id} className={styles.legacyRepo}>
              <p className={styles.sectionTitle}>
                {repo.repo_full_name} ({repo.role})
              </p>
              <pre className={styles.text}>{repo.plan_text || '—'}</pre>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className={detailPageStyles.panel}>
      <div className={detailPageStyles.panelHeader}>
        <h2 className={detailPageStyles.panelTitle}>Code plan</h2>
        <select
          aria-label="Plan version"
          className={`${formFieldStyles.select} ${styles.versionSelect}`}
          value={plan.id}
          onChange={(event) => dispatch(TicketBuildBuilderActions.setSelectedCodePlanId(event.target.value))}
        >
          {plans.map((row) => (
            <option key={row.id} value={row.id}>
              v{row.version} · {row.status}
              {row.revised_from_code_plan_id ? ' · revised' : ''}
            </option>
          ))}
        </select>
      </div>
      <div className={`${detailPageStyles.panelBody} ${styles.body}`}>
        {revisedFrom ? (
          <p className={styles.muted}>
            Revised from v{revisedFrom.version}: “{plan.feedback}”
          </p>
        ) : null}
        {plan.status === 'planning' ? <p className={styles.muted}>Writing this version… this takes a few minutes.</p> : null}
        {plan.status === 'failed' ? <p className={styles.error}>{plan.error ?? 'This version failed.'}</p> : null}
        {plan.status === 'ready' ? (
          <>
            {plan.summary ? <p className={styles.summary}>{plan.summary}</p> : null}
            {plan.missing_roles_note ? <p className={styles.note}>{plan.missing_roles_note}</p> : null}
            {TICKET_BUILD_CODE_PLAN_SECTION_COLUMNS.filter((column) => plan[column] && plan[column] !== 'None.').map((column) => (
              <div key={column} className={styles.section}>
                <p className={styles.sectionTitle}>{SECTION_HEADINGS[column]}</p>
                <pre className={styles.text}>{plan[column]}</pre>
              </div>
            ))}
            <div className={styles.repos}>
              {repos.map((repo) => (
                <RepoPlanCard key={repo.id} repo={repo} planRepo={planRepoByRepoId.get(repo.id) ?? null} editable={editable} />
              ))}
            </div>
            <p className={styles.muted}>
              {plan.model} · {plan.input_tokens.toLocaleString()} in / {plan.output_tokens.toLocaleString()} out
            </p>
          </>
        ) : null}
      </div>
    </section>
  );
};

const styles = {
  body: `flex flex-col gap-4`,
  summary: `text-sm text-gray-900`,
  note: `text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded px-3 py-2`,
  hint: `text-xs text-gray-500`,
  muted: `text-xs text-gray-500`,
  error: `text-xs text-red-700 bg-red-50 border border-red-200 rounded px-2 py-1 whitespace-pre-wrap`,
  versionSelect: `w-auto text-xs`,
  section: `flex flex-col gap-1`,
  sectionTitle: `text-xs font-semibold text-gray-900`,
  text: `whitespace-pre-wrap break-words font-mono text-xs text-gray-800 bg-gray-50 border border-gray-200 rounded p-3`,
  legacyRepo: `flex flex-col gap-1`,
  repos: `flex flex-col gap-3`,
};
