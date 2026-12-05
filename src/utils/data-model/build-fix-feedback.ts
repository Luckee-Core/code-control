import type { ProposalWarning } from '@/model/data-model-proposal';

/** Revise feedback that asks the AI to fix convention findings (errors first). */
export const buildFixFeedback = (warnings: ProposalWarning[]): string => {
  const sorted = [...warnings].sort((a, b) => (a.severity === b.severity ? 0 : a.severity === 'error' ? -1 : 1));
  const lines = sorted.map((warning) => `- ${warning.table}${warning.column ? `.${warning.column}` : ''}: ${warning.message}`);
  return [
    'Fix these convention findings. When you rename a table or column, keep its data by setting renamed_from to the delivered name.',
    ...lines,
  ].join('\n');
};
