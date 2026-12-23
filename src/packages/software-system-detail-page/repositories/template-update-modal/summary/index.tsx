'use client';

import type { TemplateUpdatePreview } from '@/api/template-updates';
import { shortSha } from '../labels';

/** Repo, template repo, from → target shas and the open template update PR. */
export const Summary = ({ preview }: { preview: TemplateUpdatePreview }) => (
  <div className={styles.wrap}>
    <p className={styles.line}>
      <span className={styles.label}>Repo</span>
      <span className={styles.mono}>
        {preview.repo_full_name} · {preview.base_branch} @ {shortSha(preview.base_sha)}
      </span>
    </p>
    <p className={styles.line}>
      <span className={styles.label}>Template</span>
      <span className={styles.mono}>{preview.template_repo ?? '—'}</span>
    </p>
    <p className={styles.line}>
      <span className={styles.label}>Commits</span>
      <span className={styles.mono}>
        {shortSha(preview.from_sha)} → {shortSha(preview.target_sha)}
      </span>
    </p>
    {preview.open_pull_request ? (
      <p className={styles.line}>
        <span className={styles.label}>Open PR</span>
        <a href={preview.open_pull_request.html_url} target="_blank" rel="noopener noreferrer" className={styles.link}>
          #{preview.open_pull_request.number}
        </a>
        <span className={styles.meta}>
          (to {shortSha(preview.open_pull_request.target_sha)}; opening again re-commits it)
        </span>
      </p>
    ) : null}
  </div>
);

const styles = {
  wrap: `flex flex-col gap-1`,
  line: `flex items-baseline gap-2 text-xs text-gray-900`,
  label: `w-20 shrink-0 text-[10px] font-semibold uppercase tracking-wide text-gray-500`,
  mono: `font-mono text-[11px] text-gray-800 truncate`,
  link: `font-mono text-[11px] text-blue-600 hover:underline cursor-pointer`,
  meta: `text-[11px] text-gray-500`,
};
