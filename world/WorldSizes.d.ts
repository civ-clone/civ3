import WorldSize from '@civ-clone/core-world-generator/WorldSize';
export declare const MOST_PLAYERS = 16;
export declare const newGameSizes: () => WorldSize[];
export declare const customLimits: Readonly<{
    players: 8;
    minPlayers: number;
    maxPlayers: number;
    topologyId: "staggered-iso";
    minWidth: 16;
    maxWidth: 128;
    minHeight: 16;
    maxHeight: 256;
    minArea: 1000;
    maxArea: 16000;
}>;
export declare const register: (registry?: import("@civ-clone/core-world-generator/WorldSizeRegistry").WorldSizeRegistry) => void;
