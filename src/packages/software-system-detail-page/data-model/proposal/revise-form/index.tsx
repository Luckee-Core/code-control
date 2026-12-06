'use client';

import { useMemo } from 'react';
import { detailPageStyles } from '@/components/detail-page-styles';
import type { ProposalWarning } from '@/model/data-model-proposal';
import { useAppDispatch, useAppSelector } from '@/store';
import { DataModelBuilderActions } from '@/store/builders';
import { reviseDataModelProposalThunk } from '@/store/thunks/data-model-proposals';
import { fixableFindings } from '@/utils/data-model/build-fix-feedback';

const EMPTY: ProposalWarning[] = [];

/** Revise sends the convention findings to fix (checked by default) plus anything typed in the box. */
export const ReviseForm = () => {
  const dispatch = useAppDispatch();
  const feedbackDraft = useAppSelector((state) => state.dataModelBuilder.feedbackDraft);
  const includeFindings = useAppSelector((state) => state.dataModelBuilder.includeFindings);
  const submitStatus = useAppSelector((state) => state.dataModelBuilder.submitStatus);
  const selectedId = useAppSelector((state) => state.dataModelBuilder.selectedProposalId);
  const warnings = useAppSelector((state) =>
    selectedId ? state.dataModelProposals[selectedId]?.warnings ?? EMPTY : EMPTY,
  );
  const findings = useMemo(() => fixableFindings(warnings), [warnings]);
  const errors = useMemo(() => findings.filter((warning) => warning.severity === 'error').length, [findings]);
  const isSubmitting = submitStatus === 'submitting';
  const usesFindings = includeFindings && findings.length > 0;
  const canSubmit = !isSubmitting && (usesFindings || feedbackDraft.trim().length > 0);

  return (
    <section id="data-model-revise-form" className={detailPageStyles.panel}>
      <div className={detailPageStyles.panelHeader}>
        <div>
          <h2 className={detailPageStyles.panelTitle}>Revise</h2>
          <p className={detailPageStyles.panelSubtitle}>
            The AI revises this version into a new one and keeps everything else stable. Renames keep their data.
          </p>
        </div>
      </div>
      <div className={`${detailPageStyles.panelBody} ${styles.body}`}>
        {findings.length > 0 ? (
          <label className={styles.findings}>
            <input
              type="checkbox"
              checked={includeFindings}
              onChange={(event) => dispatch(DataModelBuilderActions.setIncludeFindings(event.target.checked))}
              className={styles.checkbox}
            />
            <span>
              <span className={styles.findingsTitle}>
                Fix the {findings.length} convention finding{findings.length === 1 ? '' : 's'}
              </span>
              <span className={styles.findingsDetail}>
                {errors} error{errors === 1 ? '' : 's'} · {findings.length - errors} warning
                {findings.length - errors === 1 ? '' : 's'}, listed under Convention checks below
              </span>
            </span>
          </label>
        ) : null}
        <textarea
          value={feedbackDraft}
          onChange={(event) => dispatch(DataModelBuilderActions.setFeedbackDraft(event.target.value))}
          placeholder={
            usesFindings
              ? 'Optional: anything else to change, or how to fix a finding (e.g. keep post_queue singular).'
              : 'e.g. Merge faq_categories into faqs as an enum. Add a sources table for where each fact came from.'
          }
          rows={3}
          className={styles.textarea}
        />
        <div className={styles.footer}>
          <button
            type="button"
            onClick={() => void dispatch(reviseDataModelProposalThunk())}
            disabled={!canSubmit}
            className={detailPageStyles.primaryButton}
          >
            {isSubmitting ? 'Starting…' : usesFindings && !feedbackDraft.trim() ? 'Revise to fix findings' : 'Revise'}
          </button>
        </div>
      </div>
    </section>
  );
};

const styles = {
  body: `flex flex-col gap-2`,
  findings: `flex items-start gap-2 text-xs bg-blue-50 border border-blue-200 rounded px-3 py-2 cursor-pointer`,
  checkbox: `mt-0.5 cursor-pointer`,
  findingsTitle: `block font-medium text-gray-900`,
  findingsDetail: `block text-gray-600`,
  textarea: `
    w-full px-2 py-1.5 text-xs text-gray-900 bg-white border border-gray-300 rounded resize-y
    focus:outline-none focus:ring-1 focus:ring-blue-500 leading-relaxed
  `,
  footer: `flex justify-end`,
};
