import {
  Carthaginian,
  Celtic,
  Persian,
  Portuguese,
  Spanish,
  Sumerian,
} from './Civilizations';
import Civilization from '@civ-clone/core-civilization/Civilization';
import carthaginianAttributes from '@civ-clone/base-civilization-carthaginian/attributes';
import carthaginianCityNames from '@civ-clone/base-civilization-carthaginian/cityNames';
import celticAttributes from '@civ-clone/base-civilization-celtic/attributes';
import celticCityNames from '@civ-clone/base-civilization-celtic/cityNames';
import persianAttributes from '@civ-clone/base-civilization-persian/attributes';
import persianCityNames from '@civ-clone/base-civilization-persian/cityNames';
import portugueseAttributes from '@civ-clone/base-civilizations/Portuguese/attributes';
import portugueseCityNames from '@civ-clone/base-civilizations/Portuguese/cityNames';
import spanishAttributes from '@civ-clone/base-civilization-spanish/attributes';
import spanishCityNames from '@civ-clone/base-civilization-spanish/cityNames';
import sumerianAttributes from '@civ-clone/base-civilizations/Sumerian/attributes';
import sumerianCityNames from '@civ-clone/base-civilizations/Sumerian/cityNames';
import { unplacedCivilizations } from '@civ-clone/base-civilizations/unplaced';

/** The civilizations whose packages register no names, colours or cities themselves, with what each would. */
export const ownNothing: [typeof Civilization, object, string[]][] = [
  [Carthaginian, carthaginianAttributes, carthaginianCityNames],
  [Celtic, celticAttributes, celticCityNames],
  [Persian, persianAttributes, persianCityNames],
  [Portuguese, portugueseAttributes, portugueseCityNames],
  [Spanish, spanishAttributes, spanishCityNames],
  [Sumerian, sumerianAttributes, sumerianCityNames],
  ...unplacedCivilizations.map(
    ([civilization, , attributes, cityNames]): [
      typeof Civilization,
      object,
      string[]
    ] => [civilization, attributes, cityNames]
  ),
];

export default ownNothing;
