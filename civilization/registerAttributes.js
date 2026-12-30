"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerAttributes = void 0;
const AttributeRegistry_1 = require("@civ-clone/core-civilization/AttributeRegistry");
const Attribute_1 = require("@civ-clone/core-civilization/Attribute");
const ownNothing_1 = require("./ownNothing");
/** The people, nation and colours of the civilizations whose packages register none. */
const registerAttributes = (attributeRegistry = AttributeRegistry_1.instance) => ownNothing_1.default.forEach(([civilization, attributes]) => Object.entries(attributes).forEach(([name, value]) => attributeRegistry.register(new Attribute_1.default(civilization, name, value))));
exports.registerAttributes = registerAttributes;
exports.default = exports.registerAttributes;
//# sourceMappingURL=registerAttributes.js.map