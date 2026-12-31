import CityBuild from '@civ-clone/core-city-build/CityBuild';

/**
 * Clears what a captured city was building, so its new owner chooses: the item was its previous owner's choice, at
 * its previous owner's price. The city is asked for as a captured city's even if
 * its previous owner had chosen nothing. Whichever rule decides that a captured city's
 * build is cleared clears it through this: this package's, for a computer player's capture, and any that takes the
 * place of `KEEP_BUILD_RULE`.
 */
export const clearCapturedBuild = (cityBuild: CityBuild): void => {
  if (cityBuild.building() === null) {
    cityBuild.setCleared('captured');

    return;
  }

  cityBuild.cancel('captured');
};

export default clearCapturedBuild;
