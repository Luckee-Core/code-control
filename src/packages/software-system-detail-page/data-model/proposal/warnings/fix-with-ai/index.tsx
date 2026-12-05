'use client';

import type { ProposalWarning } from '@/model/data-model-proposal';
import { useAppDispatch } from '@/store';
import { DataModelBuilderActions } from '@/store/builders';
import { buildFixFeedback } from '@/utils/data-model/build-fix-feedback';

type FixWithAiProps = { warnings: ProposalWarning[] };

/** Puts the findings into the Revise box (nothing runs until Revise is pressed) and scrolls to it. */
export const FixWithAi = ({ warnings }: FixWithAiProps) => {
  const dispatch = useAppDispatch();
  const fill = () => {
    dispatch(DataModelBuilderActions.setFeedbackDraft(buildFixFeedback(warnings)));
    document.getElementById('data-model-revise-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  return (
    <button type="button" onClick={fill} className={styles.button}>
      Fix with AI
    </button>
  );
};

const styles = {
  button: `shrink-0 text-xs font-medium text-blue-700 border border-blue-200 bg-blue-50 hover:bg-blue-100 rounded px-2.5 py-1 cursor-pointer`,
};
