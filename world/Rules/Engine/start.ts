import {
  RuleRegistry,
  instance as ruleRegistryInstances,
} from '@civ-clone/core-rule/RuleRegistry';
import {
  Engine,
  instance as engineInstance,
} from '@civ-clone/core-engine/Engine';
import {
  LandMassRegistry,
  instance as landMassRegistryInstance,
} from '@civ-clone/core-world/LandMassRegistry';
import Effect from '@civ-clone/core-rule/Effect';
import Start from '@civ-clone/core-engine/Rules/Start';
import startWorld from '@civ-clone/base-world-start/lib/startWorld';

export const getRules = (
  ruleRegistry: RuleRegistry = ruleRegistryInstances,
  engine: Engine = engineInstance,
  landMassRegistry: LandMassRegistry = landMassRegistryInstance
): Start[] => [
  new Start(
    new Effect((): void => {
      startWorld(ruleRegistry, engine, {
        landMassRegistry,
        // The grid the world is laid out on, unless the `topologyId` option names one of core-world's `topologyIds`.
        defaults: {
          topologyId: 'square',
          height: 100,
          width: 160,
          landCoverage: 0.4,
          landSize: 0.2,
          maxIterations: 20,
        },
        // There's no Earth for these rules yet, so asking for one is refused rather than given another world.
        check: (): void => {
          if (engine.option('earth', false)) {
            throw new Error(
              "start: these rules have no Earth map yet, so the 'earth' option can't be used."
            );
          }
        },
      });
    })
  ),
];

export default getRules;
