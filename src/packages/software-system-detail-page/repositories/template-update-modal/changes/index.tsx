'use client';

import { useMemo } from 'react';
import type { TemplateUpdatePreview } from '@/api/template-updates';
import { DiffView } from '@/components/agent-runs';
import { useAppDispatch, useAppSelector } from '@/store';
import { TemplateUpdateBuilderActions, templateUpdateItemKey } from '@/store/builders';
import { ACTION_LETTER, FINDING_REASON, KIND_LABEL } from '../labels';

/**
 * Files the PR writes (grouped by kind) and files edited in the repo that it leaves alone, on the
 * left; the selected one on the right: a diff against the default branch for changed and deleted
 * files, the content of new ones, and baseline → new template render for edited ones.
 */
export const Changes = ({ preview }: { preview: TemplateUpdatePreview }) => {
  const dispatch = useAppDispatch();
  const builder = useAppSelector((state) => state.templateUpdateBuilder);
  const selectedKey = builder.selectedKey;

  const findings = useMemo(() => preview.kinds.flatMap((kind) => kind.findings), [preview]);
  const fileGroups = useMemo(
    () =>
      preview.kinds
        .map((kind) => ({ kind: kind.kind, files: preview.files.filter((file) => file.kind === kind.kind) }))
        .filter((group) => group.files.length > 0),
    [preview],
  );
  const file = useMemo(
    () => preview.files.find((item) => templateUpdateItemKey('file', item.kind, item.path) === selectedKey),
    [preview, selectedKey],
  );
  const finding = useMemo(
    () => findings.find((item) => templateUpdateItemKey('finding', item.kind, item.path) === selectedKey),
    [findings, selectedKey],
  );

  if (preview.files.length === 0 && findings.length === 0) return null;

  const select = (key: string) => dispatch(TemplateUpdateBuilderActions.select(key));

  return (
    <div className={styles.body}>
      <div className={styles.side}>
        {fileGroups.map((group) => (
          <div key={group.kind}>
            <p className={styles.group}>{KIND_LABEL[group.kind] ?? group.kind}</p>
            <ul>
              {group.files.map((item) => {
                const key = templateUpdateItemKey('file', item.kind, item.path);
                return (
                  <li key={key}>
                    <button type="button" onClick={() => select(key)} className={key === selectedKey ? styles.itemActive : styles.item}>
                      <span className={item.action === 'create' ? styles.add : item.action === 'delete' ? styles.remove : styles.update}>
                        {ACTION_LETTER[item.action]}
                      </span>
                      <span className={styles.path} title={item.path}>
                        {item.path}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        {findings.length > 0 ? (
          <div>
            <p className={styles.groupWarn}>Edited, not updated</p>
            <ul>
              {findings.map((item) => {
                const key = templateUpdateItemKey('finding', item.kind, item.path);
                return (
                  <li key={key}>
                    <button type="button" onClick={() => select(key)} className={key === selectedKey ? styles.itemActive : styles.item}>
                      <span className={styles.warnMark}>!</span>
                      <span className={styles.path} title={item.path}>
                        {item.path}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </div>
      <div className={styles.main}>
        {file ? (
          <>
            <p className={styles.heading}>
              <span className={styles.mono}>{file.path}</span> · {KIND_LABEL[file.kind] ?? file.kind} · {file.role}
            </p>
            {file.action === 'delete' ? <p className={styles.deleteNote}>Deleted: the template no longer generates this file.</p> : null}
            {file.action === 'create' ? (
              <pre className={styles.pre}>{file.content}</pre>
            ) : (
              <DiffView before={file.previous_content ?? ''} after={file.action === 'delete' ? '' : file.content} />
            )}
          </>
        ) : finding ? (
          <>
            <p className={styles.heading}>
              <span className={styles.mono}>{finding.path}</span> · {KIND_LABEL[finding.kind] ?? finding.kind}
            </p>
            <p className={styles.findingNote}>
              {FINDING_REASON[finding.reason]}. The template change (baseline → new render) to apply by hand:
            </p>
            <DiffView before={finding.baseline_content ?? ''} after={finding.target_content ?? ''} />
          </>
        ) : (
          <p className={styles.empty}>Select a file.</p>
        )}
      </div>
    </div>
  );
};

const styles = {
  body: `grid grid-cols-1 md:grid-cols-[280px_minmax(0,1fr)] min-h-[320px] border border-gray-200 rounded`,
  side: `border-r border-gray-200 py-1 max-h-[560px] overflow-y-auto`,
  group: `px-3 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-wide text-gray-500`,
  groupWarn: `px-3 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-wide text-amber-700`,
  item: `w-full text-left px-3 py-1 flex items-center gap-2 text-[11px] hover:bg-gray-50 cursor-pointer`,
  itemActive: `w-full text-left px-3 py-1 flex items-center gap-2 text-[11px] bg-blue-50 cursor-pointer`,
  add: `font-mono font-semibold text-green-700 w-3`,
  update: `font-mono font-semibold text-amber-700 w-3`,
  remove: `font-mono font-semibold text-red-700 w-3`,
  warnMark: `font-mono font-semibold text-amber-700 w-3`,
  path: `font-mono text-gray-800 truncate`,
  main: `min-w-0 p-3 flex flex-col gap-2`,
  heading: `text-[11px] text-gray-700`,
  mono: `font-mono text-gray-900`,
  deleteNote: `text-[11px] text-red-800`,
  findingNote: `text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded px-2 py-1`,
  pre: `m-0 p-3 text-[11px] leading-relaxed font-mono text-gray-900 overflow-auto max-h-[560px] whitespace-pre bg-gray-50 rounded`,
  empty: `text-[11px] text-gray-500`,
};
