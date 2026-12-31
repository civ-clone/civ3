"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const Difficulties_1 = require("./Difficulties");
const core_game_1 = require("@civ-clone/core-game");
const register = (game) => game.availableDifficulties.register(Difficulties_1.Chieftain, Difficulties_1.Warlord, Difficulties_1.Regent, Difficulties_1.Monarch, Difficulties_1.Emperor, Difficulties_1.Demigod, Difficulties_1.Deity, Difficulties_1.Sid);
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerDifficulties.js.map