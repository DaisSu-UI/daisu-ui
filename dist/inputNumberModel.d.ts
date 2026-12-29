export type InputNumberValue = number | string;
export type NumberRules = {
    min?: number;
    max?: number;
    step?: number;
    precision?: number | string;
    stepStrictly?: boolean;
    allowNull?: boolean;
};
export declare function numberRules({ min, max, step, precision, stepStrictly, allowNull }: NumberRules): {
    min: number;
    max: number;
    step: number;
    precision: number;
    stepStrictly: boolean;
    allowNull: boolean;
};
export type ResolvedNumberRules = ReturnType<typeof numberRules>;
export declare function normalizeNumber(value: InputNumberValue | undefined, rules: ResolvedNumberRules): number | '';
export declare function numberDisplay(value: InputNumberValue | undefined, rules: ResolvedNumberRules, normalize?: boolean): string;
export declare function numberDraft(value: string, precision: number): string;
export declare function sameNumber(a: InputNumberValue | undefined, b: InputNumberValue | undefined): boolean;
export declare function addNumber(value: number, step: number): number;
