import { forwardRef } from '@lynx-js/react';
import { TextField } from "./TextField.jsx";
export const Textarea = forwardRef(function Textarea(props, ref) { return <TextField {...props} ref={ref} multiline/>; });
