"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Sid = exports.Deity = exports.Demigod = exports.Monarch = exports.Regent = exports.Emperor = exports.Warlord = exports.Chieftain = void 0;
const Difficulty_1 = require("@civ-clone/core-difficulty/Difficulty");
// Civilization III's eight levels, in their order. Chieftain, Warlord and Emperor sit where the shared
//  `base-difficulty-*` levels do; the rest are Civ3's own, and its Deity is two places above theirs.
var Chieftain_1 = require("@civ-clone/base-difficulty-chieftain/Chieftain");
Object.defineProperty(exports, "Chieftain", { enumerable: true, get: function () { return Chieftain_1.Chieftain; } });
var Warlord_1 = require("@civ-clone/base-difficulty-warlord/Warlord");
Object.defineProperty(exports, "Warlord", { enumerable: true, get: function () { return Warlord_1.Warlord; } });
var Emperor_1 = require("@civ-clone/base-difficulty-emperor/Emperor");
Object.defineProperty(exports, "Emperor", { enumerable: true, get: function () { return Emperor_1.Emperor; } });
class Regent extends Difficulty_1.default {
    static level() {
        return 2;
    }
}
exports.Regent = Regent;
class Monarch extends Difficulty_1.default {
    static level() {
        return 3;
    }
}
exports.Monarch = Monarch;
class Demigod extends Difficulty_1.default {
    static level() {
        return 5;
    }
}
exports.Demigod = Demigod;
class Deity extends Difficulty_1.default {
    static level() {
        return 6;
    }
}
exports.Deity = Deity;
class Sid extends Difficulty_1.default {
    static level() {
        return 7;
    }
}
exports.Sid = Sid;
//# sourceMappingURL=Difficulties.js.map