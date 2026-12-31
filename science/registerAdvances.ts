import { instance as advanceRegistryInstance } from '@civ-clone/core-science/AdvanceRegistry';
import { FutureTechnology } from './Advances';
import { advanceTable } from './advanceTable';

advanceRegistryInstance.register(
  ...advanceTable.map(({ advance }) => advance),
  FutureTechnology
);
