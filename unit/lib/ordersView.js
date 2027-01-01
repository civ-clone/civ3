"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ordersView = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const view_1 = require("@civ-clone/base-unit-seen/lib/view");
/**
 * The units as they are to whoever is given orders: an order offered for a unit its player hasn't found (a submarine) would
 *  show that it was there, and whose it is.
 *
 * `units` is for the orders' criteria and effects, which ask for a tile's units without saying for whom, so it takes them to be
 *  asking for the unit whose orders `asking` is working out, and for nobody at any other time, when it has every unit.
 */
const ordersView = ({ rules, units }) => {
    let viewer = null;
    const as = (unit, ask) => {
        // Working out one unit's orders can ask for another's.
        const before = viewer;
        viewer = unit.player();
        try {
            return ask();
        }
        finally {
            viewer = before;
        }
    };
    return {
        units: (0, view_1.unitsSeenBy)(units, rules, () => viewer),
        /** `row`, an order's, with its criteria and its effect asked for its unit's player. */
        asking: (row) => {
            if (!('criteria' in row)) {
                return row;
            }
            const { criteria, effect } = row;
            return {
                ...row,
                criteria: criteria.map((criterion) => new Criterion_1.default((unit, ...args) => as(unit, () => criterion.validate(unit, ...args)))),
                effect: effect instanceof Effect_1.default
                    ? new Effect_1.default((unit, ...args) => as(unit, () => effect.apply(unit, ...args)))
                    : (unit, to, from = unit.tile()) => as(unit, () => effect(unit, to, from)),
            };
        },
        /** The units as `unit`'s player knows them, for an order to go by once it's given. */
        knownTo: (unit) => (0, view_1.unitsSeenBy)(units, rules, () => unit.player()),
    };
};
exports.ordersView = ordersView;
exports.default = exports.ordersView;
//# sourceMappingURL=ordersView.js.map