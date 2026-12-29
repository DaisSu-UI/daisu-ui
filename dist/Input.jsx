import { forwardRef } from '@lynx-js/react';
import { TextField } from "./TextField.jsx";
export const Input = forwardRef(function Input(props, ref) { return <TextField {...props} ref={ref}/>; });
