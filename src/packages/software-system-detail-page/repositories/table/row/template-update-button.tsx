'use client';

import { useAppDispatch } from '@/store';
import { openTemplateUpdatePreviewThunk } from '@/store/thunks/template-updates';

type TemplateUpdateButtonProps = {
  repoId: string;
  repoName: string;
};

/** Opens the template update preview for the repo (template fixes since its deliveries). */
export const TemplateUpdateButton = ({ repoId, repoName }: TemplateUpdateButtonProps) => {
  const dispatch = useAppDispatch();
  return (
    <button
      type="button"
      onClick={() => void dispatch(openTemplateUpdatePreviewThunk(repoId, repoName))}
      className={styles.button}
      title="Review template changes since this repo's deliveries and open a PR"
    >
      Template update
    </button>
  );
};

const styles = {
  button: `
    shrink-0 rounded border border-gray-300 bg-white px-2 py-1 text-xs font-medium text-gray-700
    hover:bg-gray-100 transition-colors cursor-pointer
  `,
};
