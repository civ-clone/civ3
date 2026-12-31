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
        // A Standard map, on the game's own isometric grid, unless the `topologyId` option names another.
        defaults: {
          topologyId: 'staggered-iso',
          height: 100,
          width: 50,
          landCoverage: 0.3,
          landSize: 0.2,
          maxIterations: 20,
        },
        topologyIds: ['staggered-iso', 'square', 'hex-odd-r'],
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
