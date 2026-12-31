import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import Layout from '@civ-clone/core-spaceship/Layout';
import Slot from '@civ-clone/core-spaceship/Slot';
import partTable from './partTable';

const WIDTH = 5;

/** A place for one of each part. */
export class OnePartLayout extends Layout {
  constructor(ruleRegistry: RuleRegistry = ruleRegistryInstance) {
    super(
      Math.ceil(partTable.length / WIDTH),
      WIDTH,
      partTable.map(
        ({ part }, index) =>
          new Slot(index % WIDTH, Math.floor(index / WIDTH), 1, 1, [part])
      ),
      ruleRegistry
    );
  }
}

export default OnePartLayout;
