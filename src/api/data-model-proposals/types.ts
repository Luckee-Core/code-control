import type { DataModelDelivery } from '@/model/data-model-delivery';
import type { DataModelProposal } from '@/model/data-model-proposal';
import type { DataModelProposalAiExchangeSummary } from '@/model/data-model-proposal-ai-exchange';

/** GET /api/data/data-model-proposals/:id */
export type DataModelProposalDetail = {
  proposal: DataModelProposal;
  exchanges: DataModelProposalAiExchangeSummary[];
};

/** POST /api/data/data-model-proposals/import */
export type ImportDataModelProposalResult = {
  proposal: DataModelProposal;
  deliveries: DataModelDelivery[];
  /** Repo the src/model files were read from (owner/repo). */
  source_repo: string;
};
