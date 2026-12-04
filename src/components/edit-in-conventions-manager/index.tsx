'use client';

import { detailPageStyles } from '@/components/detail-page-styles';
import { getConventionsManagerConventionsUrl } from '@/config/conventions-source';

/** Replaces convention edit controls when conventions are owned by Conventions Manager. */
export const EditInConventionsManagerLink = ({ label = 'Edit in Conventions Manager' }: { label?: string }) => (
  <a
    href={getConventionsManagerConventionsUrl()}
    target="_blank"
    rel="noreferrer"
    className={detailPageStyles.secondaryButton}
  >
    {label} ↗
  </a>
);
