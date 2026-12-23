'use client';

import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store';
import { TemplateUpdateBuilderActions } from '@/store/builders';
import { openTemplateUpdatePreviewThunk } from '@/store/thunks/template-updates';
import { Changes } from './changes';
import { Kinds } from './kinds';
import { NotHandled } from './not-handled';
import { OpenPrBar } from './open-pr-bar';
import { Summary } from './summary';

/**
 * Template update review for one repo (ADR 044): what the template changed since each delivery
 * kind's baseline, the files the PR writes as diffs, edited files to apply by hand, and Open PR.
 */
export const TemplateUpdateModal = () => {
  const dispatch = useAppDispatch();
  const builder = useAppSelector((state) => state.templateUpdateBuilder);
  const previews = useAppSelector((state) => state.templateUpdatePreviews);
  const preview = builder.repoId ? previews[builder.repoId] : undefined;
  const loading = builder.previewStatus === 'loading';
  const opening = builder.openStatus === 'opening';

  useEffect(
    () => () => {
      dispatch(TemplateUpdateBuilderActions.closeModal());
    },
    [dispatch],
  );

  if (!builder.repoId) return null;

  const handleClose = () => {
    if (opening) return;
    dispatch(TemplateUpdateBuilderActions.closeModal());
  };

  return (
    <div className={styles.overlay} onClick={handleClose}>
      <div className={styles.modal} onClick={(event) => event.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>Template update · {builder.repoName}</h2>
          <button type="button" onClick={handleClose} disabled={opening} className={styles.closeButton}>
            ×
          </button>
        </div>
        <div className={styles.content}>
          {loading ? (
            <p className={styles.muted}>Rendering the templates and reading the repo… this can take a while.</p>
          ) : null}
          {builder.previewError ? (
            <div className={styles.errorRow}>
              <p className={styles.error}>{builder.previewError}</p>
              <button
                type="button"
                onClick={() => void dispatch(openTemplateUpdatePreviewThunk(builder.repoId, builder.repoName))}
                className={styles.retryButton}
              >
                Retry
              </button>
            </div>
          ) : null}
          {preview && builder.previewStatus === 'idle' ? (
            <>
              <Summary preview={preview} />
              {preview.unavailable_reason ? (
                <p className={styles.unavailable}>{preview.unavailable_reason}</p>
              ) : (
                <>
                  <Kinds kinds={preview.kinds} />
                  <OpenPrBar preview={preview} />
                  <NotHandled kinds={preview.kinds} />
                  <Changes preview={preview} />
                </>
              )}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
};

const styles = {
  overlay: `
    fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4
  `,
  modal: `
    bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-auto
    border border-gray-300 text-gray-900 mx-4
  `,
  header: `
    flex items-center justify-between px-6 py-4 border-b border-gray-300
  `,
  title: `
    text-xl font-semibold text-gray-900 truncate
  `,
  closeButton: `
    text-2xl text-gray-400 hover:text-gray-600 transition-colors
    border-none bg-transparent cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed
  `,
  content: `
    px-6 py-4 flex flex-col gap-4
  `,
  muted: `
    text-sm text-gray-500
  `,
  errorRow: `
    flex items-center justify-between gap-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2
  `,
  error: `
    min-w-0
  `,
  retryButton: `
    shrink-0 rounded border border-red-300 bg-white px-2 py-1 text-xs font-medium text-red-700
    hover:bg-red-100 transition-colors cursor-pointer
  `,
  unavailable: `
    text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded px-3 py-2
  `,
};
