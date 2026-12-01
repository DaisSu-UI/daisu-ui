import {
  SortButtonArrow,
  SortButtonCaret,
  SortButtonFrame,
  SortButtonTitle,
  SortButtonArrows,
  SortButtonIndicator,
} from './primitives/SortButton.js';
import { SortButtonRoot } from './primitives/SortButton.js';
import type { SortButtonRootState } from './primitives/SortButton.js';

import type { CSSProperties } from '@lynx-js/types';

export type SortButtonValue = -1 | 0 | 1;
export type SortButtonProps = {
  value?: SortButtonValue;
  defaultValue?: SortButtonValue;
  title?: string;
  allowReset?: boolean;
  descFirst?: boolean;
  line?: boolean;
  onChange?: (event: { value: SortButtonValue }) => void;
  className?: string;
  style?: CSSProperties;
};

export function SortButton(props: SortButtonProps) {
  return <SortButtonRoot {...props} render={(state) => <SortButtonVisual {...state} />} />;
}
function SortButtonVisual({
  current,
  line,
  className,
  style,
  toggle,
  title,
  localeText,
}: SortButtonRootState) {
  const arrow = (name: string, active: boolean) => (
    <SortButtonArrow
      className={`ui-sort-button-arrow ${active ? 'ui-sort-button-arrow-active' : ''}`}
    >
      <SortButtonCaret className={`ui-sort-button-caret ui-sort-button-${name}`} />
    </SortButtonArrow>
  );
  return (
    <SortButtonFrame
      className={`ui-sort-button ${current ? 'ui-sort-button-active' : ''} ${line ? 'ui-sort-button-line' : ''} ${className}`}
      style={style}
      bindtap={toggle}
      accessibility-element
      accessibility-traits="button"
      accessibility-label={`${title}，${current === 1 ? localeText('sort.asc') : current === -1 ? localeText('sort.desc') : localeText('sort.none')}`}
    >
      <SortButtonTitle className="ui-sort-button-title">{title}</SortButtonTitle>
      <SortButtonArrows className="ui-sort-button-arrows">
        {arrow('caret-up', current === 1)}
        {arrow('caret-down', current === -1)}
      </SortButtonArrows>
      {line && current ? <SortButtonIndicator className="ui-sort-button-indicator" /> : null}
    </SortButtonFrame>
  );
}
