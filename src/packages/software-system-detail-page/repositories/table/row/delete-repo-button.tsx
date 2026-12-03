'use client';

import { useState } from 'react';
import { useAppDispatch } from '@/store';
import { deleteRepoThunk } from '@/store/thunks/software-system-repos';

type DeleteRepoButtonProps = {
  repoId: string;
  repoName: string;
};

/** Removes the repo from Code Control only; the GitHub repo is left alone. */
export const DeleteRepoButton = ({ repoId, repoName }: DeleteRepoButtonProps) => {
  const dispatch = useAppDispatch();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm(`Remove "${repoName}" from Code Control? The repo on GitHub is not deleted.`)) return;
    setDeleting(true);
    const status = await dispatch(deleteRepoThunk(repoId));
    if (status !== 200) setDeleting(false);
  };

  return (
    <button
      type="button"
      onClick={() => void handleDelete()}
      disabled={deleting}
      className={styles.button}
      title="Remove from Code Control (keeps the GitHub repo)"
    >
      {deleting ? 'Removing…' : 'Delete'}
    </button>
  );
};

const styles = {
  button: `
    shrink-0 rounded border border-red-300 bg-white px-2 py-1 text-xs font-medium text-red-600
    hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed
  `,
};
