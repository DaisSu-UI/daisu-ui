export type FormModel = Record<string, unknown>;
export type FormSchemaIssue = {
    path: string | readonly (string | number)[];
    message: string;
};
export type FormSchema = {
    validate: (model: FormModel) => readonly FormSchemaIssue[] | Promise<readonly FormSchemaIssue[]>;
    isRequired?: (path: string) => boolean | undefined;
};
export type FormError = {
    prop: string;
    message: string;
};
export type FormValidateResult = {
    valid: boolean;
    errors: FormError[];
    outOfDate?: boolean;
};
export type FormValidateTrigger = 'submit' | 'change' | 'blur';
export declare const formPath: (path: FormSchemaIssue["path"]) => string;
export declare const includesFormPath: (parent: string, child: string) => boolean;
export declare function formValue(model: unknown, path: string): unknown;
export declare function copyFormValue<T>(value: T): T;
export declare function equalFormValue(a: unknown, b: unknown): boolean;
/** Structural adapter: Zod stays an optional application dependency. */
export declare function zodAdapter(schema: {
    safeParseAsync: (model: unknown) => Promise<{
        success: boolean;
        error?: {
            issues: readonly {
                path: readonly PropertyKey[];
                message: string;
            }[];
        };
    }>;
}, options?: FormSchema['isRequired'] | {
    isRequired?: FormSchema['isRequired'];
}): FormSchema;
