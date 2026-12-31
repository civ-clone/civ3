"use strict";
var __classPrivateFieldSet = (this && this.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
    if (kind === "m") throw new TypeError("Private method is not writable");
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
    return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
};
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _RansackCity_city, _RansackCity_game;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RansackCity = void 0;
const Actions_1 = require("../unit/Actions");
const ransack_1 = require("./lib/ransack");
/**
 * What barbarians do to a city nobody defends, where a civilization would take it. Its own kind of `CaptureCity`, so that
 *  whoever plays them goes for one as they would to take it. They are gone with what they took.
 */
class RansackCity extends Actions_1.CaptureCity {
    constructor(from, to, unit, city, ruleRegistry, game) {
        super(from, to, unit, city, ruleRegistry);
        _RansackCity_city.set(this, void 0);
        _RansackCity_game.set(this, void 0);
        __classPrivateFieldSet(this, _RansackCity_city, city, "f");
        __classPrivateFieldSet(this, _RansackCity_game, game, "f");
    }
    perform() {
        const unit = this.unit();
        if (unit.destroyed()) {
            return false;
        }
        (0, ransack_1.default)(__classPrivateFieldGet(this, _RansackCity_city, "f"), unit.player(), __classPrivateFieldGet(this, _RansackCity_game, "f"));
        unit.destroy(null);
        return true;
    }
}
exports.RansackCity = RansackCity;
_RansackCity_city = new WeakMap(), _RansackCity_game = new WeakMap();
exports.default = RansackCity;
//# sourceMappingURL=RansackCity.js.map