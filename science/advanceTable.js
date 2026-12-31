'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.advanceTable = void 0;
const Advances_1 = require('./Advances');
const entry = (advance, cost, era, needs = [], optional = false) => ({
  advance,
  cost,
  era,
  needs,
  optional,
});
/** Every advance but the repeatable one, in the order the game lists them. */
exports.advanceTable = [
  entry(Advances_1.BronzeWorking, 3, 0),
  entry(Advances_1.Masonry, 4, 0),
  entry(Advances_1.Alphabet, 5, 0),
  entry(Advances_1.Pottery, 2, 0),
  entry(Advances_1.TheWheel, 4, 0),
  entry(Advances_1.WarriorCode, 3, 0),
  entry(Advances_1.CeremonialBurial, 2, 0),
  entry(Advances_1.IronWorking, 6, 0, [Advances_1.BronzeWorking]),
  entry(Advances_1.Writing, 8, 0, [Advances_1.Alphabet]),
  entry(Advances_1.Mysticism, 4, 0, [Advances_1.CeremonialBurial]),
  entry(Advances_1.Mathematics, 8, 0, [
    Advances_1.Masonry,
    Advances_1.Alphabet,
  ]),
  entry(Advances_1.Philosophy, 6, 0, [Advances_1.Writing]),
  entry(Advances_1.CodeOfLaws, 10, 0, [Advances_1.Writing]),
  entry(Advances_1.Literature, 10, 0, [Advances_1.Writing], true),
  entry(Advances_1.MapMaking, 12, 0, [Advances_1.Writing, Advances_1.Pottery]),
  entry(Advances_1.HorsebackRiding, 5, 0, [
    Advances_1.TheWheel,
    Advances_1.WarriorCode,
  ]),
  entry(Advances_1.Polytheism, 12, 0, [Advances_1.Mysticism]),
  entry(Advances_1.Currency, 16, 0, [Advances_1.Mathematics]),
  entry(
    Advances_1.TheRepublic,
    28,
    0,
    [Advances_1.Philosophy, Advances_1.CodeOfLaws],
    true
  ),
  entry(
    Advances_1.Monarchy,
    24,
    0,
    [Advances_1.WarriorCode, Advances_1.Polytheism],
    true
  ),
  entry(Advances_1.Construction, 20, 0, [
    Advances_1.IronWorking,
    Advances_1.Mathematics,
  ]),
  entry(Advances_1.Monotheism, 36, 1),
  entry(Advances_1.Feudalism, 32, 1),
  entry(Advances_1.Engineering, 36, 1),
  entry(Advances_1.Theology, 40, 1, [Advances_1.Monotheism]),
  entry(
    Advances_1.Chivalry,
    32,
    1,
    [Advances_1.Monotheism, Advances_1.Feudalism],
    true
  ),
  entry(Advances_1.Invention, 44, 1, [
    Advances_1.Feudalism,
    Advances_1.Engineering,
  ]),
  entry(Advances_1.PrintingPress, 36, 1, [Advances_1.Theology], true),
  entry(Advances_1.MusicTheory, 40, 1, [Advances_1.Education], true),
  entry(Advances_1.Education, 44, 1, [Advances_1.Theology]),
  entry(Advances_1.Gunpowder, 48, 1, [Advances_1.Invention]),
  entry(Advances_1.Banking, 52, 1, [Advances_1.Education]),
  entry(Advances_1.Astronomy, 56, 1, [Advances_1.Education]),
  entry(Advances_1.Chemistry, 60, 1, [Advances_1.Gunpowder]),
  entry(
    Advances_1.Democracy,
    68,
    1,
    [Advances_1.PrintingPress, Advances_1.Banking],
    true
  ),
  entry(Advances_1.Economics, 56, 1, [Advances_1.Banking], true),
  entry(Advances_1.Navigation, 56, 1, [Advances_1.Astronomy], true),
  entry(Advances_1.Physics, 64, 1, [
    Advances_1.Astronomy,
    Advances_1.Chemistry,
  ]),
  entry(Advances_1.Metallurgy, 64, 1, [Advances_1.Chemistry]),
  entry(Advances_1.FreeArtistry, 52, 1, [Advances_1.Democracy], true),
  entry(Advances_1.TheoryOfGravity, 68, 1, [Advances_1.Physics]),
  entry(Advances_1.Magnetism, 68, 1, [Advances_1.Physics]),
  entry(Advances_1.MilitaryTradition, 64, 1, [Advances_1.Metallurgy], true),
  entry(Advances_1.Nationalism, 120, 2, [], true),
  entry(Advances_1.SteamPower, 120, 2),
  entry(Advances_1.Medicine, 100, 2),
  entry(Advances_1.Communism, 120, 2, [Advances_1.Nationalism], true),
  entry(Advances_1.Industrialization, 120, 2, [Advances_1.SteamPower]),
  entry(Advances_1.Electricity, 140, 2, [Advances_1.SteamPower]),
  entry(Advances_1.ScientificMethod, 100, 2, [
    Advances_1.Medicine,
    Advances_1.Electricity,
  ]),
  entry(Advances_1.Sanitation, 90, 2, [Advances_1.Medicine], true),
  entry(
    Advances_1.Espionage,
    90,
    2,
    [Advances_1.Nationalism, Advances_1.Industrialization],
    true
  ),
  entry(Advances_1.Corporation, 100, 2, [Advances_1.Industrialization]),
  entry(Advances_1.Refining, 160, 2, [Advances_1.Corporation]),
  entry(Advances_1.Steel, 140, 2, [Advances_1.Corporation]),
  entry(Advances_1.AtomicTheory, 200, 2, [Advances_1.ScientificMethod]),
  entry(Advances_1.Combustion, 160, 2, [Advances_1.Refining, Advances_1.Steel]),
  entry(Advances_1.ReplaceableParts, 140, 2, [Advances_1.Electricity]),
  entry(Advances_1.Flight, 180, 2, [Advances_1.Combustion]),
  entry(
    Advances_1.AmphibiousWarfare,
    120,
    2,
    [Advances_1.MassProduction],
    true
  ),
  entry(Advances_1.MassProduction, 140, 2, [
    Advances_1.Combustion,
    Advances_1.ReplaceableParts,
  ]),
  entry(Advances_1.Electronics, 180, 2, [Advances_1.AtomicTheory]),
  entry(Advances_1.MotorizedTransportation, 140, 2, [
    Advances_1.MassProduction,
  ]),
  entry(
    Advances_1.AdvancedFlight,
    180,
    2,
    [
      Advances_1.Flight,
      Advances_1.Electronics,
      Advances_1.MotorizedTransportation,
    ],
    true
  ),
  entry(Advances_1.Rocketry, 240, 3),
  entry(Advances_1.Fission, 280, 3),
  entry(Advances_1.Computers, 260, 3),
  entry(Advances_1.Recycling, 240, 3, [Advances_1.Ecology]),
  entry(Advances_1.SpaceFlight, 300, 3, [Advances_1.Rocketry]),
  entry(Advances_1.NuclearPower, 280, 3, [Advances_1.Fission]),
  entry(Advances_1.Superconductor, 300, 3, [
    Advances_1.Fission,
    Advances_1.SpaceFlight,
  ]),
  entry(Advances_1.Miniaturization, 320, 3, [Advances_1.Computers]),
  entry(Advances_1.Ecology, 260, 3),
  entry(Advances_1.SyntheticFibers, 280, 3, [Advances_1.Ecology]),
  entry(Advances_1.Satellites, 260, 3, [Advances_1.SpaceFlight]),
  entry(Advances_1.Laser, 280, 3, [
    Advances_1.NuclearPower,
    Advances_1.Computers,
  ]),
  entry(Advances_1.Genetics, 320, 3, [Advances_1.Miniaturization]),
  entry(Advances_1.Stealth, 300, 3, [Advances_1.SyntheticFibers]),
  entry(Advances_1.SmartWeapons, 280, 3, [
    Advances_1.Satellites,
    Advances_1.Laser,
  ]),
  entry(Advances_1.Robotics, 320, 3, [
    Advances_1.Laser,
    Advances_1.Miniaturization,
  ]),
  entry(Advances_1.IntegratedDefense, 360, 3, [
    Advances_1.Superconductor,
    Advances_1.Satellites,
    Advances_1.SmartWeapons,
  ]),
  entry(Advances_1.Ironclads, 100, 2, [Advances_1.SteamPower], true),
  entry(Advances_1.Fascism, 130, 2, [Advances_1.Nationalism], true),
];
exports.default = exports.advanceTable;
//# sourceMappingURL=advanceTable.js.map
