import {
  Condition,
  Requirement,
} from '@civ-clone/core-requirement/Requirement';
import { ApolloProgramme } from '../wonder/SmallWonders';
import Part from '@civ-clone/core-spaceship/Part';
import partTable from './partTable';

/** The advance and the resources each part needs, as the entries `city/lib/deriveBuildRules` makes rules from. */
export const buildRequirements: Requirement[] = partTable.flatMap(
  ({ part, advance, resources }) => [
    new Requirement({
      id: `civ3-spaceship:city/build/requires-advance/${part.name}`,
      subject: part,
      relation: 'requires',
      targets: [advance],
      range: 'player',
    }),
    new Requirement({
      id: `civ3-spaceship:city/build/requires-resources/${part.name}`,
      subject: part,
      relation: 'requires',
      targets: resources,
      range: 'city',
    }),
  ]
);

export const missingPart = new Condition('civ3-spaceship:missing-part');

/** What `Rules/City/build` says of every part, for the Civilopedia and for computer players. */
export const describedRequirements: Requirement[] = [
  new Requirement({
    id: 'civ3-spaceship:city/build/requires-programme',
    subject: Part,
    relation: 'requires',
    targets: [ApolloProgramme],
    range: 'player',
  }),
  new Requirement({
    id: 'civ3-spaceship:city/build/missing-part',
    subject: Part,
    relation: 'requires',
    targets: [missingPart],
    range: 'player',
  }),
];

export default buildRequirements;
