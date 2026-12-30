import {
  LeaderRegistry,
  instance as leaderRegistryInstance,
} from '@civ-clone/core-civilization/LeaderRegistry';
import { civilizationTable } from './civilizationTable';

/** One leader for each civilization. */
export const registerLeaders = (
  leaderRegistry: LeaderRegistry = leaderRegistryInstance
): void =>
  leaderRegistry.register(...civilizationTable.map(({ leader }) => leader));

export default registerLeaders;
