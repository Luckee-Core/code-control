import type { ProposalWarning } from '@/model/data-model-proposal';

/**
 * Findings the AI can fix by changing the tables. Import notes (`import_*`) only describe what the
 * model files could not record, so they are left out.
 */
export const fixableFindings = (warnings: ProposalWarning[]): ProposalWarning[] =>
  warnings.filter((warning) => !warning.convention_key.startsWith('import_'));

/** Revise feedback that asks the AI to fix convention findings (errors first). */
export const buildFixFeedback = (warnings: ProposalWarning[]): string => {
  const sorted = [...fixableFindings(warnings)].sort((a, b) =>
    a.severity === b.severity ? 0 : a.severity === 'error' ? -1 : 1,
  );
  if (sorted.length === 0) return '';
  const lines = sorted.map((warning) => `- ${warning.table}${warning.column ? `.${warning.column}` : ''}: ${warning.message}`);
  return [
    'Fix these convention findings. When you rename a table or column, keep its data by setting renamed_from to the delivered name.',
    ...lines,
  ].join('\n');
};
