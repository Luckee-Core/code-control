import { openTemplateUpdate } from '@/api/template-updates';
import { TemplateUpdateBuilderActions } from '../../builders';
import type { AppThunk } from '../../types';

/**
 * Opens (or re-commits) the template update PR for the repo whose modal is open, or records the
 * new baselines when no file changes. Never merged. The result message and PR link land on the builder.
 */
export const openTemplateUpdatePrThunk = (): AppThunk<Promise<200 | 400 | 500>> => async (dispatch, getState) => {
  const { repoId, openStatus } = getState().templateUpdateBuilder;
  if (!repoId || openStatus === 'opening') return 400;
  dispatch(TemplateUpdateBuilderActions.setOpenStatus({ status: 'opening' }));
  const response = await openTemplateUpdate(repoId);
  if (getState().templateUpdateBuilder.repoId !== repoId) return 200;
  if (!response.success || !response.data) {
    dispatch(TemplateUpdateBuilderActions.setOpenStatus({ status: 'error', error: response.error ?? 'Template update failed' }));
    return 500;
  }
  dispatch(
    TemplateUpdateBuilderActions.setResult({
      outcome: response.data.outcome,
      message: response.data.message,
      prUrl: response.data.pr_url ?? '',
    }),
  );
  dispatch(TemplateUpdateBuilderActions.setOpenStatus({ status: 'idle' }));
  return 200;
};
