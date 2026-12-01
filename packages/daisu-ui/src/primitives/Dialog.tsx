import { createContext, useContext, useEffect, useRef, useState } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { NodesRef } from '@lynx-js/types';
import type { DialogResult, DialogInputProps } from '../dialogTypes.js';
import { nativeTextMaxLength } from '../nativeTextInput.js';
import { ButtonRoot } from './Button.js';
import type { ButtonRootProps } from './Button.js';
import { createTextPart, createViewPart } from './parts.js';
import { PartStateProvider } from './state.js';
export type { DialogResult, DialogInputProps } from '../dialogTypes.js';
export type DialogState = {
  show: boolean;
  value: string;
  error: string;
  pending: boolean;
  generation: number;
  edit: (value: string) => void;
  finish: (action: DialogResult['action'], index?: number) => void;
  confirm: (action?: 'confirm' | 'action', index?: number) => Promise<void>;
};
export type DialogRootProps = {
  show?: boolean;
  requestKey?: number;
  inputValue?: string | number;
  type?: 'alert' | 'confirm' | 'prompt';
  inputPattern?: RegExp;
  inputValidate?: (value: string) => boolean | string;
  inputError?: string;
  failedMessage?: string;
  showErr?: boolean;
  beforeConfirm?: (value: string) => boolean | Promise<boolean>;
  onChange?: (show: boolean) => void;
  onResult?: (result: DialogResult) => void;
  children?: ReactNode;
};
const DialogContext = createContext<DialogState | undefined>(undefined);
export function useDialogState(): Readonly<DialogState> {
  const state = useContext(DialogContext);
  if (!state) throw new Error('Dialog parts and useDialogState must be used inside DialogRoot.');
  return state;
}
/** Owns drafts, validation and stale async cancellation, without prescribing a surface. */
export function DialogRoot({
  requestKey = 0,
  show = false,
  onChange,
  onResult,
  type = 'alert',
  inputValue = '',
  inputPattern,
  inputValidate,
  inputError = '',
  failedMessage = 'Confirmation failed',
  showErr = false,
  beforeConfirm,
  children,
}: DialogRootProps) {
  const [value, setValue] = useState(String(inputValue));
  const [error, setError] = useState(showErr ? inputError : '');
  const [pending, setPending] = useState(false);
  const [generation, setGeneration] = useState(0);
  const request = useRef(0);
  const busy = useRef(false);
  const initialized = useRef(false), validationInitialized = useRef(false);
  const draft = useRef(value);
  const latest = useRef({
    show,
    inputValue,
    requestKey,
    beforeConfirm,
    inputValidate,
    inputPattern,
    onChange,
    onResult,
  });
  latest.current = {
    show,
    inputValue,
    requestKey,
    beforeConfirm,
    inputValidate,
    inputPattern,
    onChange,
    onResult,
  };
  useEffect(() => {
    // State already represents the first session. Hydration may deliver its
    // first interaction before this passive effect; only later sessions reset it.
    if (initialized.current) {
      request.current++;
      busy.current = false;
      setPending(false);
      if (show) {
        draft.current = String(inputValue);
        setValue(draft.current);
        setError(showErr ? inputError : '');
        setGeneration((v) => v + 1);
      }
    }
    initialized.current = true;
    return () => {
      request.current++;
      busy.current = false;
    };
  }, [show, inputValue, requestKey]);
  // New validation rules invalidate an approval, but never recreate the editor.
  useEffect(() => {
    if (!validationInitialized.current) {
      validationInitialized.current = true;
      return;
    }
    request.current++;
    busy.current = false;
    setPending(false);
  }, [beforeConfirm, inputValidate, inputPattern]);
  const edit = (next: string) => {
    'background only';
    request.current++;
    busy.current = false;
    setPending(false);
    draft.current = next;
    setValue(next);
    setError('');
  };
  const finish = (action: DialogResult['action'], index?: number) => {
    'background only';
    if (!latest.current.show) return;
    request.current++;
    busy.current = false;
    setPending(false);
    latest.current.onChange?.(false);
    latest.current.onResult?.({
      action,
      value: draft.current,
      ...(index === undefined ? {} : { index }),
    });
  };
  const confirm = async (action: 'confirm' | 'action' = 'confirm', index?: number) => {
    'background only';
    if (!show || busy.current) return;
    if (type === 'prompt') {
      const matched =
        !inputPattern || new RegExp(inputPattern.source, inputPattern.flags).test(value);
      let validated: boolean | string = true;
      try {
        validated = inputValidate?.(value) ?? true;
      } catch {
        validated = false;
      }
      if (!matched || validated !== true) {
        setError(typeof validated === 'string' ? validated : inputError);
        return;
      }
    }
    setError('');
    const token = ++request.current;
    busy.current = true;
    try {
      const decision = beforeConfirm?.(value) ?? true;
      if (typeof decision !== 'boolean') setPending(true);
      const accepted = typeof decision === 'boolean' ? decision : await decision;
      const current = latest.current;
      if (
        request.current !== token ||
        !current.show ||
        current.requestKey !== requestKey ||
        current.inputValue !== inputValue ||
        current.beforeConfirm !== beforeConfirm ||
        current.inputValidate !== inputValidate ||
        current.inputPattern !== inputPattern ||
        draft.current !== value
      )
        return;
      busy.current = false;
      setPending(false);
      if (accepted) finish(action, index);
    } catch {
      if (request.current === token) {
        busy.current = false;
        setPending(false);
        setError(failedMessage);
      }
    }
  };
  return (
    <DialogContext.Provider
      value={{ show, value, error, pending, generation, edit, finish, confirm }}
    >
      <PartStateProvider state={{ open: show, loading: pending, invalid: !!error }}>
        {children}
      </PartStateProvider>
    </DialogContext.Provider>
  );
}

function PromptInput({
  value,
  onInput,
  className,
  ...props
}: DialogInputProps & { value: string; onInput: (value: string) => void; className?: string }) {
  const node = useRef<NodesRef | null>(null);
  const initial = useRef(value);
  const native = useRef(value);
  useEffect(() => {
    if (native.current !== value)
      node.current
        ?.invoke({
          method: 'setValue',
          params: { value },
          success: () => {
            native.current = value;
          },
        })
        .exec();
  }, [value]);
  const common = {
    ref: node,
    className,
    'default-value': initial.current,
    value: initial.current,
    placeholder: props.placeholder,
    maxlength: nativeTextMaxLength(props.maxlength),
    'set-soft-input-mode': 'nothing' as const,
    'avoid-keyboard': true,
    bindinput: (event: { detail: { value: string } }) => {
      'background only';
      native.current = event.detail.value;
      onInput(event.detail.value);
    },
  };
  return props.multiline ? (
    <textarea {...common} maxlines={props.maxlines ?? 4} />
  ) : (
    <input {...common} type={props.type ?? 'text'} confirm-type="done" />
  );
}

export type DialogInputPartProps = DialogInputProps & { className?: string };
export function DialogInput(props: DialogInputPartProps) {
  const state = useDialogState();
  return <PromptInput key={state.generation} {...props} value={state.value} onInput={state.edit} />;
}
export type DialogActionPartProps = Omit<ButtonRootProps, 'onTap'>;
export function DialogConfirm(props: DialogActionPartProps) {
  const state = useDialogState();
  return (
    <ButtonRoot
      {...props}
      loading={props.loading || state.pending}
      onTap={() => {
        'background only';
        void state.confirm();
      }}
    />
  );
}
export function DialogCancel(props: DialogActionPartProps) {
  const state = useDialogState();
  return (
    <ButtonRoot
      {...props}
      disabled={props.disabled || state.pending}
      onTap={() => {
        'background only';
        state.finish('cancel');
      }}
    />
  );
}
export function DialogClose(props: DialogActionPartProps) {
  const state = useDialogState();
  return (
    <ButtonRoot
      {...props}
      tapMode="catch"
      onTap={() => {
        'background only';
        state.finish('close');
      }}
    />
  );
}
export const DialogContainer = createViewPart('DialogContainer');
export const DialogBody = createViewPart('DialogBody');
export const DialogHeading = createViewPart('DialogHeading');
export const DialogTitle = createTextPart('DialogTitle');
export const DialogMessage = createTextPart('DialogMessage');
export const DialogActions = createViewPart('DialogActions');
export const DialogAction = createViewPart('DialogAction');
export const DialogInputFrame = createViewPart('DialogInputFrame');
export const DialogError = createTextPart('DialogError');
