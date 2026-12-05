'use client';

import type { ImpactFile } from '@/api/data-model-changes';
import { detailPageStyles } from '@/components/detail-page-styles';

type ImpactProps = { impact: ImpactFile[]; omitted: string[] };

/** Files Code Control found that use what changed, with the matching lines (what the agent was asked to update). */
export const Impact = ({ impact, omitted }: ImpactProps) => {
  const withMatches = impact.filter((file) => file.matches.length > 0);
  return (
    <section className={detailPageStyles.panel}>
      <div className={detailPageStyles.panelHeader}>
        <div>
          <h2 className={detailPageStyles.panelTitle}>Where the change is used</h2>
          <p className={detailPageStyles.panelSubtitle}>
            {withMatches.length} file{withMatches.length === 1 ? '' : 's'} use a renamed, dropped or changed name; {impact.length - withMatches.length} more use the table without touching what changed.
            After the edits the repo is scanned again: any remaining use shows as an error under Checks.
          </p>
        </div>
      </div>
      {omitted.length > 0 ? (
        <p className={styles.omitted}>
          {omitted.length} file{omitted.length === 1 ? ' was' : 's were'} over the size limit and not scanned: {omitted.slice(0, 8).join(', ')}
          {omitted.length > 8 ? '…' : ''}
        </p>
      ) : null}
      {withMatches.length === 0 ? (
        <p className={styles.empty}>No code uses what changed; only the shared files change.</p>
      ) : (
        <ul className={styles.list}>
          {withMatches.map((file) => (
            <li key={file.path} className={styles.file}>
              <div className={styles.path}>
                {file.path}
                {file.reason === 'related' ? <span className={styles.related}>imports an entity file</span> : null}
              </div>
              <ul className={styles.matches}>
                {file.matches.slice(0, 12).map((match) => (
                  <li key={match.line} className={styles.match}>
                    <span className={styles.line}>{match.line}</span>
                    <span className={styles.code}>{match.text}</span>
                    <span className={styles.ids}>{match.identifiers.join(', ')}</span>
                  </li>
                ))}
                {file.matches.length > 12 ? <li className={styles.more}>+{file.matches.length - 12} more lines</li> : null}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

const styles = {
  omitted: `mx-4 mt-3 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded px-3 py-2`,
  empty: `px-4 py-3 text-xs text-gray-500`,
  list: `divide-y divide-gray-200`,
  file: `px-4 py-2`,
  path: `font-mono text-xs text-gray-900 flex items-center gap-2`,
  related: `font-sans text-[10px] text-gray-500 border border-gray-200 rounded px-1`,
  matches: `mt-1 flex flex-col gap-0.5`,
  match: `grid grid-cols-[3rem_minmax(0,1fr)_auto] gap-2 text-[11px]`,
  line: `text-right font-mono text-gray-400`,
  code: `font-mono text-gray-700 truncate`,
  ids: `font-mono text-gray-500`,
  more: `pl-14 text-[11px] text-gray-400`,
};
