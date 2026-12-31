import { Layout } from '@civ-clone/core-spaceship/Layout';
import OnePartLayout from './OnePartLayout';
import { instance as layoutRegistryInstance } from '@civ-clone/core-spaceship/LayoutRegistry';

layoutRegistryInstance.register(OnePartLayout as unknown as typeof Layout);
