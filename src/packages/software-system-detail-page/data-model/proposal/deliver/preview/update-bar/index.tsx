'use client';

import type { DeliveryPreview, DeliveryRole } from '@/api/data-model-deliveries';
import type { DataModelDeliveryKind } from '@/model/data-model-delivery';
import { useAppDispatch, useAppSelector } from '@/store';
import { DataModelDeliveryBuilderActions } from '@/store/builders';
import { deliverDataModelThunk } from '@/store/thunks/data-model-deliveries';

type UpdateBarProps = { proposalId: string; kind: DataModelDeliveryKind; preview: DeliveryPreview };

const tableList = (names: string[]) => names.map((name) => name).join(', ');

/**
 * An update's summary above its files (versions, tables added and removed, counts) and the
 * confirmed Open PR. An update with nothing to change is recorded as up to date instead.
 */
export const UpdateBar = ({ proposalId, kind, preview }: UpdateBarProps) => {
  const dispatch = useAppDispatch();
  const deliveringRole = useAppSelector((state) => state.dataModelDeliveryBuilder.deliveringRole);
  const update = preview.update;
  if (!update) return null;

  const count = (action: string) => preview.files.filter((file) => file.action === action).length;
  const errors = preview.findings.filter((finding) => finding.severity === 'error').length;
  const warnings = preview.findings.filter((finding) => finding.severity === 'warning').length;
  const nothing = preview.files.length === 0;
  const busy = deliveringRole !== '';

  const confirmAndOpen = async () => {
    const message = nothing
      ? `${preview.repo_full_name} already matches v${update.to_version}. Record it as up to date?`
      : `Open a pull request on ${preview.repo_full_name} for the v${update.from_version} → v${update.to_version} update?\n\n` +
        `${count('create')} added, ${count('update')} changed, ${count('delete')} deleted.` +
        (warnings > 0 ? `\n${warnings} warning(s) to fix by hand after it opens.` : '') +
        '\n\nIt is not merged automatically.';
    if (!confirm(message)) return;
    const status = await dispatch(deliverDataModelThunk(proposalId, kind, preview.role as DeliveryRole));
    if (status === 200) dispatch(DataModelDeliveryBuilderActions.closePreview());
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.text}>
        <p className={styles.title}>
          Update from v{update.from_version} to v{update.to_version}
        </p>
        <p className={styles.meta}>
          {nothing
            ? 'Nothing in this repo changes: the new version renders the same files.'
            : `${count('create')} added · ${count('update')} changed · ${count('delete')} deleted`}
          {update.added_tables.length > 0 ? ` · tables added: ${tableList(update.added_tables)}` : ''}
          {update.removed_tables.length > 0 ? ` · tables removed: ${tableList(update.removed_tables)}` : ''}
        </p>
        {update.exposed_routes > 0 || update.retired_routes > 0 ? (
          <p className={styles.meta}>
            Gateway: +{update.exposed_routes} route{update.exposed_routes === 1 ? '' : 's'} exposed, −{update.retired_routes} disabled
            (new migration; run storage migrations after merging).
          </p>
        ) : null}
        {errors > 0 ? <p className={styles.error}>{errors} rule error(s) below must be fixed in the templates before this can open.</p> : null}
        {warnings > 0 ? <p className={styles.warn}>{warnings} warning(s): files edited by hand that this update leaves alone.</p> : null}
      </div>
      <button type="button" onClick={() => void confirmAndOpen()} disabled={busy || errors > 0} className={styles.button}>
        {deliveringRole === preview.role ? 'Opening…' : nothing ? 'Record as up to date' : 'Open PR'}
      </button>
    </div>
  );
};

const styles = {
  wrap: `px-4 py-3 flex items-start justify-between gap-4 bg-blue-50 border-b border-blue-200`,
  text: `flex flex-col gap-1 min-w-0`,
  title: `text-xs font-semibold text-blue-900`,
  meta: `text-[11px] text-blue-900`,
  error: `text-[11px] text-red-700`,
  warn: `text-[11px] text-amber-800`,
  button: `shrink-0 px-3 py-1.5 rounded text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer`,
};
