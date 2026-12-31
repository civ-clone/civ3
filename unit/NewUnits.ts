import Air from '@civ-clone/base-unit-type-air/Air';
import Land from '@civ-clone/base-unit-type-land/Land';
import Naval from '@civ-clone/base-unit-type-naval/Naval';
import NavalTransport from '@civ-clone/base-unit-type-naval-transport/NavalTransport';
import WorkerType from '@civ-clone/base-unit-type-worker/Worker';

// The units Civilization III has that neither Civilization nor Civilization II does. What each can do is in `unitTable`.

export class AncientCavalry extends Land {}
export class AnsarWarrior extends Land {}
export class ArmyUnit extends Land {}
export class Berserk extends Land {}
export class Bowman extends Land {}
export class Caravel extends NavalTransport {}
export class Carrack extends NavalTransport {}
export class ChasquiScout extends Land {}
export class Conquistador extends Land {}
export class Cossack extends Land {}
export class Curragh extends Naval {}
export class Dromon extends NavalTransport {}
export class EnkiduWarrior extends Land {}
export class F15 extends Air {}
export class Flak extends Land {}
export class Galley extends NavalTransport {}
export class GallicSwordsman extends Land {}
export class Guerrilla extends Land {}
export class Hoplite extends Land {}
export class Hwacha extends Land {}
export class Immortals extends Land {}
export class Impi extends Land {}
export class Infantry extends Land {}
export class JaguarWarrior extends Land {}
export class JavelinThrower extends Land {}
export class JetFighter extends Air {}
export class Keshik extends Land {}
export class Legionary extends Land {}
export class Longbowman extends Land {}
export class ManOWar extends Naval {}
export class MedievalInfantry extends Land {}
export class MobileSam extends Land {}
export class MilitaryLeader extends Land {}
export class ModernArmor extends Land {}
export class ModernParatrooper extends Land {}
export class MountedWarrior extends Land {}
export class Musketeer extends Land {}
export class NuclearSubmarine extends NavalTransport {}
export class NumidianMercenary extends Land {}
export class Panzer extends Land {}
export class Privateer extends Naval {}
export class RadarArtillery extends Land {}
export class Rider extends Land {}
export class Samurai extends Land {}
export class Scout extends Land {}
export class ScientificLeader extends Land {}
export class Sipahi extends Land {}
export class SwissMercenary extends Land {}
export class TacticalNuclear extends Air {}
export class ThreeManChariot extends Land {}
export class TowInfantry extends Land {}
export class Trebuchet extends Land {}
export class WarChariot extends Land {}
export class WarElephant extends Land {}
export class Workers extends WorkerType {}
