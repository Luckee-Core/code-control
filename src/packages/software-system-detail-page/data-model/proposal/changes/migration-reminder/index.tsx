'use client';

type MigrationReminderProps = { path: string | null };

/** After every change PR merged: the migration still has to be applied in the storage repo. */
export const MigrationReminder = ({ path }: MigrationReminderProps) => {
  const number = path?.match(/migrations\/(\d+)_/)?.[1];
  return (
    <div className={styles.box}>
      <p className={styles.title}>Delivered. This version is now the baseline for the next change.</p>
      {number ? (
        <p>
          Apply the migration in the storage repo: <code className={styles.code}>npm run db:apply-migrations -- {number}</code>
        </p>
      ) : null}
    </div>
  );
};

const styles = {
  box: `mx-4 my-3 text-xs text-green-900 bg-green-50 border border-green-200 rounded px-3 py-2 flex flex-col gap-1`,
  title: `font-semibold`,
  code: `font-mono bg-white border border-green-200 rounded px-1`,
};
