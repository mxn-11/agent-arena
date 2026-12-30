/**
* Error Enum: Error
*/
export declare const Error: {
    /**
     * The counter is away on a session.
     */
    1: {
        message: string;
    };
    2: {
        message: string;
    };
    3: {
        message: string;
    };
    /**
     * The owner has not chosen a session yet.
     */
    4: {
        message: string;
    };
    5: {
        message: string;
    };
};
/**
 * Struct: Count
 */
export interface Count {
    bot_hp: bigint;
    calls: bigint;
    cheered: bigint;
    energy: bigint;
    energy_b: bigint;
    finished: bigint;
    hp: bigint;
    last_bot: bigint;
    last_damage: bigint;
    last_move: bigint;
    last_taken: bigint;
    losses: bigint;
    round: bigint;
    total: bigint;
}
