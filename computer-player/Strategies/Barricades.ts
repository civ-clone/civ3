import { BuildBarricade, BuildFortress } from '../../unit/Actions';
import Errands, { Errand, keptFor } from '../lib/Errands';
import { goTo, order } from '../lib/orders';
import { Barricade } from '../../world/TileImprovements';
import Colony from '../../colonies/Colony';
import { Construction } from '../../science/Advances';
import LandMass from '@civ-clone/core-world/LandMass';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { isDangerous } from '../lib/danger';
import { isGuarded } from '../lib/garrison';

/** How a computer player makes its colonies easier to hold: a Fortress where one is guarded, and then a Barricade of it. */
export class Barricades extends Errands {
  protected kind(): 'barricade' {
    return 'barricade';
  }

  protected kept(player: Player): number {
    return keptFor(player, this._game);
  }

  handles(action: PlayerAction): boolean {
    return (
      super.handles(action) &&
      this._game.playerResearch
        .getByPlayer(action.player())
        .completed(Construction)
    );
  }

  protected isWorthwhile(player: Player, site: Tile): boolean {
    const works = this._game.tileImprovements.getByTile(site);

    return (
      works.some(
        (work) => work instanceof Colony && work.player() === player
      ) &&
      !works.some((work) => work instanceof Barricade) &&
      isGuarded(site, player, this._game) &&
      !isDangerous(player, site, this._game)
    );
  }

  protected sitesFor(workers: Unit, land: LandMass): Tile[] {
    const player = workers.player(),
      here = workers.tile();

    return this._game.tileImprovements
      .filter((work) => work instanceof Colony && work.player() === player)
      .map((colony) => colony.tile())
      .filter(
        (tile) =>
          land.hasTile(tile) &&
          !this.isGivenUp(player, tile) &&
          this.isWorthwhile(player, tile)
      )
      .sort((a, b) => a.distanceFrom(here) - b.distanceFrom(here));
  }

  protected follow({ site, workers }: Errand): boolean {
    return workers.tile() === site
      ? order(workers, site, BuildFortress) ||
          order(workers, site, BuildBarricade)
      : goTo(workers, site);
  }
}

export default Barricades;
