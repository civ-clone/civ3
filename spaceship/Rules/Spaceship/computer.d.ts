import ComputerLaunch from '@civ-clone/base-spaceship/lib/Rules/ComputerLaunch';
import ComputerSpaceshipPart from '@civ-clone/base-spaceship/lib/Rules/ComputerSpaceshipPart';
/** A computer player builds the dearest part it can that no city of its is building, and launches when it may. */
export declare const getRules: () => (ComputerLaunch | ComputerSpaceshipPart)[];
export default getRules;
