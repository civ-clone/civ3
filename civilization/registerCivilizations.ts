import {
  CivilizationRegistry,
  instance as civilizationRegistryInstance,
} from '@civ-clone/core-civilization/CivilizationRegistry';
import { civilizationTable } from './civilizationTable';

export const registerCivilizations = (
  civilizationRegistry: CivilizationRegistry = civilizationRegistryInstance
): void =>
  civilizationRegistry.register(
    ...civilizationTable.map(({ civilization }) => civilization)
  );

export default registerCivilizations;
