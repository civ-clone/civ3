/** Why a city changed hands with nobody taking it: it went over to a culture it admires more. */
export class Revolt {}

/** Whether a city was captured by its own people rather than by force. */
export const isRevolt = (cause: unknown): boolean => cause instanceof Revolt;

export default isRevolt;
