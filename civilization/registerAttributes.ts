import {
  AttributeRegistry,
  instance as attributeRegistryInstance,
} from '@civ-clone/core-civilization/AttributeRegistry';
import Attribute from '@civ-clone/core-civilization/Attribute';
import ownNothing from './ownNothing';

/** The people, nation and colours of the civilizations whose packages register none. */
export const registerAttributes = (
  attributeRegistry: AttributeRegistry = attributeRegistryInstance
): void =>
  ownNothing.forEach(([civilization, attributes]): void =>
    Object.entries(attributes).forEach(([name, value]): void =>
      attributeRegistry.register(new Attribute(civilization, name, value))
    )
  );

export default registerAttributes;
