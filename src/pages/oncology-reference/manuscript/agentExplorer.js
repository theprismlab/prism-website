// Config for the test agent explorer (AgentExplorer.vue): which CSV columns the
// table shows and which get a filter, plus the UMAP it embeds (AgentExplorerUmap.vue).
// Header and filter labels come from fields.js.
import { fieldLabel } from './fields.js';

// Table columns, in order
const TABLE_COLUMNS = [
  'FormattedName',
  'GeneSymbolOfTargets',
  'Modality',
  'Class',
  'TargetPathway',
  'TargetOrMechanism',
  'HighestClinicalStage',
];

// Semicolon-delimited CSV fields, each with the separator its table cell joins
// the values with. A row matches such a field's filter if any of its values is
// the selected one.
const LIST_FIELDS = { GeneSymbolOfTargets: ', ', TargetOrMechanism: '; ' };

// Columns given a set share of the table's width, as they hold the longest
// text; the other columns split what is left equally (an even split of the
// seven columns would be about 14% each)
const COLUMN_WIDTHS = {
  GeneSymbolOfTargets: '17%',
  TargetOrMechanism: '20%',
  TargetPathway: '16%',
};

// The values of a semicolon-delimited CSV field
export function splitList(value) {
  return (value || '')
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);
}

export const AGENT_EXPLORER = {
  // v-data-table headers: `key` is the CSV column, `title` what the header
  // shows, `width` the column's share of the table when it has a set one
  headers: TABLE_COLUMNS.map((key) => ({
    key,
    title: fieldLabel(key),
    width: COLUMN_WIDTHS[key],
  })),
  // Every table column except the agent name gets a single-select filter
  filterFields: TABLE_COLUMNS.filter((key) => key !== 'FormattedName').map((key) => ({
    key,
    label: fieldLabel(key),
    list: key in LIST_FIELDS,
  })),
  // List columns and their cell separators
  listFields: LIST_FIELDS,
  // Column the table sorts by at first
  sortBy: 'FormattedName',
  unit: 'agents',

  // The UMAP scatter above the table. Its axes are unlabelled: UMAP coordinates
  // have no units or meaning of their own.
  umap: {
    // CSV column the agent points are colored by (legend title from fields.js)
    colorField: 'TargetPathway',
    // The overlaid CRISPR gene layer
    genes: { label: 'CRISPR gene', color: '#555' },
  },
};
