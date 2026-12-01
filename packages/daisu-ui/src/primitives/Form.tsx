import { createViewPart, createTextPart } from './parts.js';
import { FormFieldContext } from '../formContext.js';

import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';

import { useToast } from '../useToast.js';

import {
  copyFormValue,
  equalFormValue,
  formPath,
  formValue,
  includesFormPath,
} from '../formModel.js';
import type { FormError, FormValidateTrigger } from '../formModel.js';

import type { Ref } from '@lynx-js/react';
import { PartStateProvider, controllerPartState } from './state.js';
export const displays = (value: FormProps['errorType'], target: 'message' | 'toast') =>
  Array.isArray(value) ? value.includes(target) : (value ?? 'message') === target;
export const triggers = (value: FormProps['validateTrigger'], target: FormValidateTrigger) =>
  Array.isArray(value) ? value.includes(target) : value === target;
export const FormContext = createContext<Context | undefined>(undefined);
import type { FormProps, FormRef, Field, Context, FormItemProps } from '../Form.js';
function useFormController(props: FormProps, ref: Ref<FormRef>) {
  const {
    model,
    schema,
    resetOnChange = true,
    errorType = 'message',
    className = '',
    style,
    children,
  } = props;
  const [errors, setErrors] = useState<FormError[]>([]);
  const fields = useRef(new Map<string, Field>()),
    tickets = useRef(new Map<string, number>()),
    mounted = useRef(true),
    previous = useRef(copyFormValue(model)),
    latest = useRef(props);
  latest.current = props;
  const toast = useToast();
  const showMessages = displays(errorType, 'message'),
    showToast = displays(errorType, 'toast');
  useEffect(() => {
    if (!showToast) toast.close();
  }, [showToast, toast.close]);
  const invalidate = (path: string) => {
    'background only';
    tickets.current.set(path, (tickets.current.get(path) ?? 0) + 1);
  };
  const selected = (prop?: string | readonly string[]) => {
    'background only';
    const paths =
      prop === undefined ? undefined : (typeof prop === 'string' ? [prop] : prop).map(formPath);
    return [...fields.current.keys()].filter(
      (key) =>
        !paths || paths.some((path) => includesFormPath(path, key) || includesFormPath(key, path)),
    );
  };
  const reset: FormRef['reset'] = (prop) => {
    'background only';
    const keys = selected(prop);
    keys.forEach(invalidate);
    setErrors((old) => old.filter((error) => !keys.includes(error.prop)));
    toast.close();
  };
  const validate: FormRef['validate'] = async (prop) => {
    'background only';
    const keys = selected(prop),
      snapshot = copyFormValue(latest.current.model),
      currentSchema = latest.current.schema;
    const versions = new Map(
      keys.map((key) => {
        invalidate(key);
        return [key, tickets.current.get(key)] as const;
      }),
    );
    const issues = currentSchema ? await currentSchema.validate(snapshot) : [];
    // A cross-field rule can depend on any model field. Never apply an old snapshot.
    const stale =
      !mounted.current ||
      currentSchema !== latest.current.schema ||
      !equalFormValue(snapshot, latest.current.model) ||
      keys.some(
        (key) => !fields.current.has(key) || versions.get(key) !== tickets.current.get(key),
      );
    if (stale) return { valid: false, errors: [], outOfDate: true };
    const next = keys.flatMap((key) => {
      const issue = issues.find((issue) => {
        const path = formPath(issue.path);
        return !path || includesFormPath(key, path);
      });
      return issue ? [{ prop: key, message: issue.message }] : [];
    });
    setErrors((old) => [...old.filter((error) => !keys.includes(error.prop)), ...next]);
    // One validation result owns one toast; all inline field messages remain available.
    if (displays(latest.current.errorType, 'toast') && next.length) toast.show(next[0]!.message);
    else toast.close();
    const result = { valid: next.length === 0, errors: next };
    latest.current.onValidate?.(result);
    return result;
  };
  const validateRef = useRef(validate);
  validateRef.current = validate;
  useImperativeHandle(ref, () => ({ validate, reset }), []);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      tickets.current.clear();
    };
  }, []);
  useEffect(() => {
    const changed = [...fields.current.keys()].filter(
      (key) => !equalFormValue(formValue(previous.current, key), formValue(model, key)),
    );
    previous.current = copyFormValue(model);
    if (!changed.length) return;
    changed.forEach(invalidate);
    if (resetOnChange) setErrors((old) => old.filter((error) => !changed.includes(error.prop)));
    const automatic = changed.filter((key) =>
      triggers(fields.current.get(key)?.trigger ?? props.validateTrigger ?? 'submit', 'change'),
    );
    if (automatic.length)
      void validateRef.current(automatic).catch((error) => latest.current.onValidateError?.(error));
  });
  const register = (path: string, field: Field) => {
    'background only';
    if (fields.current.has(path)) throw new Error(`Duplicate FormItem prop: ${path}`);
    fields.current.set(path, field);
    return () => {
      'background only';
      if (fields.current.get(path)?.token !== field.token) return;
      fields.current.delete(path);
      invalidate(path);
      setErrors((old) =>
        fields.current.has(path) ? old : old.filter((error) => error.prop !== path),
      );
    };
  };
  const blur = (path: string) => {
    'background only';
    if (
      triggers(
        fields.current.get(path)?.trigger ?? latest.current.validateTrigger ?? 'submit',
        'blur',
      )
    )
      void validateRef.current(path).catch((error) => latest.current.onValidateError?.(error));
  };
  return {
    props,
    showMessages,
    errors,
    register,
    blur,
    className,
    style,
    children,
    showToast,
    toast,
  } as const;
}
export type FormRootState = NonNullable<ReturnType<typeof useFormController>>;
export type FormRootProps = FormProps & { render: (state: FormRootState) => ReactNode };
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export const FormRoot = forwardRef<FormRef, FormRootProps>(function FormRoot(
  { render, ...props },
  ref,
) {
  const state = useFormController(props, ref);
  return state == null ? null : (
    <FormContext.Provider
      value={{
        props: state.props,
        errors: state.showMessages ? state.errors : [],
        register: state.register,
        blur: state.blur,
      }}
    >
      <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
    </FormContext.Provider>
  );
});

function useFormItemController({
  prop,
  title,
  value,
  placeholder,
  prefixIcon,
  iconSize = 16,
  icon,
  label,
  required,
  validateTrigger,
  clickable,
  isLink,
  onTap,
  className = '',
  style,
  children,
  ...layout
}: FormItemProps) {
  const form = useContext(FormContext),
    path = prop === undefined ? undefined : formPath(prop),
    stable = useRef({});
  const settings = {
    ...form?.props,
    ...Object.fromEntries(Object.entries(layout).filter(([, value]) => value !== undefined)),
  };
  const disabled = settings.disabled ?? false;
  const formRef = useRef(form);
  formRef.current = form;
  useEffect(() => {
    if (path !== undefined && formRef.current)
      return formRef.current.register(path, { trigger: validateTrigger, token: stable.current });
  }, [path, validateTrigger]);
  const error = form?.errors.find((error) => error.prop === path)?.message;
  const width = settings.titleWidth ?? 98;
  return {
    disabled,
    error,
    path,
    formRef,
    className,
    style,
    title,
    label,
    value,
    placeholder,
    icon,
    prefixIcon,
    iconSize,
    settings,
    required,
    form,
    width,
    clickable,
    isLink,
    onTap,
    children,
  } as const;
}
export type FormItemRootState = NonNullable<ReturnType<typeof useFormItemController>>;
export type FormItemRootProps = FormItemProps & { render: (state: FormItemRootState) => ReactNode };
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function FormItemRoot({ render, ...props }: FormItemRootProps) {
  const state = useFormItemController(props);
  return state == null ? null : (
    <FormFieldContext.Provider
      value={{
        disabled: state.disabled,
        compact: true,
        error: !!state.error,
        onBlur: () => {
          'background only';
          if (state.path !== undefined) state.formRef.current?.blur(state.path);
        },
      }}
    >
      <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
    </FormFieldContext.Provider>
  );
}

export const FormFrame = createViewPart('FormFrame');
export const FormItemFrame = createViewPart('FormItemFrame');
export const FormItemContent = createViewPart('FormItemContent');
export const FormItemPlaceholder = createTextPart('FormItemPlaceholder');
export const FormItemError = createTextPart('FormItemError');
