export type DialogResult = {
    action: 'confirm' | 'cancel' | 'modal' | 'close' | 'action';
    value: string;
    index?: number;
};
export type DialogInputProps = {
    placeholder?: string;
    maxlength?: number;
    type?: 'text' | 'number' | 'digit' | 'password' | 'tel' | 'email';
    multiline?: boolean;
    maxlines?: number;
};
