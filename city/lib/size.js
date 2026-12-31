'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.foodBox = exports.sizeClass = exports.CITY = exports.TOWN = void 0;
/** The largest a town is, and the largest a city is before it's a metropolis (the rules file's `RULE`). */
exports.TOWN = 6;
exports.CITY = 12;
/** A city's class by its size: 0 a town, 1 a city, 2 a metropolis. */
const sizeClass = (size) =>
  size <= exports.TOWN ? 0 : size <= exports.CITY ? 1 : 2;
exports.sizeClass = sizeClass;
/** The food each class stores before it grows by one: 20, 40 and 60. */
const foodBox = (size) => [20, 40, 60][(0, exports.sizeClass)(size)];
exports.foodBox = foodBox;
//# sourceMappingURL=size.js.map
