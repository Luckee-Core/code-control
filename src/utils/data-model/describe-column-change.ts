import type { ChangeColumn, ColumnChangeField } from '@/api/data-model-changes';

export const FIELD_LABEL: Record<ColumnChangeField, string> = {
  type: 'type',
  nullable: 'nullable',
  default_sql: 'default',
  enum_values: 'allowed values',
  references_table: 'references',
  on_delete: 'on delete',
  is_unique: 'unique',
  is_indexed: 'index',
};

/** How one property of a column reads in the change list. */
export const fieldValue = (column: ChangeColumn, field: ColumnChangeField): string => {
  switch (field) {
    case 'type':
      return column.sql_type;
    case 'nullable':
      return column.not_null ? 'NOT NULL' : 'nullable';
    case 'default_sql':
      return column.default_sql || '—';
    case 'enum_values':
      return column.enum_values.join(' | ') || 'any';
    case 'references_table':
      return column.references_table || '—';
    case 'on_delete':
      return column.on_delete === 'none' ? '—' : column.on_delete.replace('_', ' ');
    case 'is_unique':
      return column.is_unique ? 'yes' : 'no';
    case 'is_indexed':
      return column.is_indexed ? 'yes' : 'no';
  }
};

/** "on delete: — → cascade; default: — → 'default'" */
export const describeFields = (before: ChangeColumn, after: ChangeColumn, fields: ColumnChangeField[]): string =>
  fields.map((field) => `${FIELD_LABEL[field]}: ${fieldValue(before, field)} → ${fieldValue(after, field)}`).join('; ');
