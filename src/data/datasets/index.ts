import { ProcessDataset, ProcessStreamId } from '../../types/studio';
import { S2P_DATASET } from './s2pDataset';
import { O2C_DATASET } from './o2cDataset';
import { CLAIMS_DATASET } from './claimsDataset';

export const BUILTIN_DATASETS: Record<Exclude<ProcessStreamId, 'custom'>, ProcessDataset> = {
  s2p: S2P_DATASET,
  o2c: O2C_DATASET,
  claims: CLAIMS_DATASET,
};

export { S2P_DATASET, O2C_DATASET, CLAIMS_DATASET };
