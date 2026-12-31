import Dependencies from '../../lib/Dependencies';
import MakesContact from './MakesContact';
/**
 * A unit meets whoever's land it's on, and whoever has a unit or a city next to it, on land or at sea. Nobody can tell
 *  whose a unit without a flag is, so it neither meets anybody nor is met, nor is a submarine that only one of the two
 *  sees; and what's in the air only passes over.
 */
export declare const getRules: (
  dependencies: Pick<
    Dependencies,
    'cityRegistry' | 'ruleRegistry' | 'unitRegistry'
  >
) => MakesContact[];
export default getRules;
