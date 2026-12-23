'use client';

import type { TemplateUpdatePreview } from '@/api/template-updates';
import { useAppDispatch, useAppSelector } from '@/store';
import { openTemplateUpdatePrThunk } from '@/store/thunks/template-updates';
import { shortSha } from '../labels';

/**
 * Counts and the confirmed Open PR (never merged). With no file to change but a kind behind the
 * template, it records the new baselines instead. Shows the result message and PR link after.
 */
export const OpenPrBar = ({ preview }: { preview: TemplateUpdatePreview }) => {
  const dispatch = useAppDispatch();
  const builder = useAppSelector((state) => state.templateUpdateBuilder);

  const count = (action: string) => preview.files.filter((file) => file.action === action).length;
  const findings = preview.kinds.reduce((total, kind) => total + kind.findings.length, 0);
  const notHandled = preview.kinds.reduce((total, kind) => total + kind.not_handled.length, 0);
  const hasUpdate = preview.kinds.some((kind) => kind.status === 'update');
  const nothing = preview.files.length === 0;
  const opening = builder.openStatus === 'opening';
  const done = builder.resultOutcome !== '';
  const disabled = (nothing && !hasUpdate) || opening || done;

  const confirmAndOpen = async () => {
    const range = `${shortSha(preview.from_sha)} → ${shortSha(preview.target_sha)}`;
    const message = nothing
      ? `No file in ${preview.repo_full_name} changes. Record it as up to date with the template (${range})?`
      : `${preview.open_pull_request ? `Update template update PR #${preview.open_pull_request.number}` : 'Open a template update pull request'} on ${preview.repo_full_name} (${range})?\n\n` +
        `${count('create')} added, ${count('update')} changed, ${count('delete')} deleted.` +
        (findings > 0 ? `\n${findings} file(s) edited in the repo are left alone; apply them by hand.` : '') +
        (notHandled > 0 ? `\n${notHandled} change(s) not handled (merge wiring, migrations).` : '') +
        '\n\nIt is not merged automatically.';
    if (!confirm(message)) return;
    await dispatch(openTemplateUpdatePrThunk());
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.text}>
        <p className={styles.title}>
          {nothing
            ? hasUpdate
              ? 'The template moved, but no file in this repo changes.'
              : 'Nothing to update.'
            : `${count('create')} added · ${count('update')} changed · ${count('delete')} deleted`}
          {findings > 0 ? ` · ${findings} edited, not updated` : ''}
          {notHandled > 0 ? ` · ${notHandled} not handled` : ''}
        </p>
        {builder.openError ? <p className={styles.error}>{builder.openError}</p> : null}
        {done ? (
          <p className={styles.result}>
            {builder.resultMessage}
            {builder.resultPrUrl ? (
              <>
                {' '}
                <a href={builder.resultPrUrl} target="_blank" rel="noopener noreferrer" className={styles.link}>
                  View PR
                </a>
              </>
            ) : null}
          </p>
        ) : null}
      </div>
      <button type="button" onClick={() => void confirmAndOpen()} disabled={disabled} className={styles.button}>
        {opening ? 'Opening…' : nothing ? 'Record as up to date' : 'Open PR'}
      </button>
    </div>
  );
};

const styles = {
  wrap: `px-3 py-2 flex items-start justify-between gap-4 bg-blue-50 border border-blue-200 rounded`,
  text: `flex flex-col gap-1 min-w-0`,
  title: `text-xs font-semibold text-blue-900`,
  error: `text-[11px] text-red-700`,
  result: `text-[11px] text-green-800`,
  link: `font-semibold text-blue-700 hover:underline cursor-pointer`,
  button: `shrink-0 px-3 py-1.5 rounded text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer`,
};
