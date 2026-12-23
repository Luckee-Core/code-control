import { getTemplateUpdatePreview } from '@/api/template-updates';
import { TemplateUpdateBuilderActions, templateUpdateItemKey } from '../../builders';
import { TemplateUpdatePreviewsActions } from '../../dumps';
import type { AppThunk } from '../../types';

/**
 * Opens the template update modal for one repo and loads its preview (template changes since each
 * delivery kind's baseline; can take tens of seconds). Selects the first file, else the first finding.
 */
export const openTemplateUpdatePreviewThunk =
  (repoId: string, repoName: string): AppThunk<Promise<200 | 400 | 500>> =>
  async (dispatch, getState) => {
    if (!repoId) return 400;
    dispatch(TemplateUpdateBuilderActions.openModal({ repoId, repoName }));
    const response = await getTemplateUpdatePreview(repoId);
    // The modal was closed or switched to another repo while this loaded.
    if (getState().templateUpdateBuilder.repoId !== repoId) return 200;
    if (!response.success || !response.data) {
      dispatch(TemplateUpdateBuilderActions.setPreviewStatus({ status: 'error', error: response.error ?? 'Preview failed' }));
      return 500;
    }
    const preview = response.data;
    dispatch(TemplateUpdatePreviewsActions.setPreview(preview));
    dispatch(TemplateUpdateBuilderActions.setPreviewStatus({ status: 'idle' }));
    const firstFile = preview.files[0];
    const firstFinding = preview.kinds.flatMap((kind) => kind.findings)[0];
    const first = firstFile
      ? templateUpdateItemKey('file', firstFile.kind, firstFile.path)
      : firstFinding
        ? templateUpdateItemKey('finding', firstFinding.kind, firstFinding.path)
        : '';
    dispatch(TemplateUpdateBuilderActions.select(first));
    return 200;
  };
