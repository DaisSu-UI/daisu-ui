import { RowFrame, ColFrame } from './primitives/Layout.js';
import { RowRoot, ColRoot } from './primitives/Layout.js';

import type { ReactNode } from '@lynx-js/react';

const justifyValues = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  'space-between': 'space-between',
  'space-around': 'space-around',
  'space-evenly': 'space-evenly',
} as const;
const alignValues = { top: 'flex-start', middle: 'center', bottom: 'flex-end' } as const;

export type RowProps = {
  gutter?: number;
  justify?: keyof typeof justifyValues;
  align?: keyof typeof alignValues;
  className?: string;
  children?: ReactNode;
};
export type ColProps = { span?: number; offset?: number; className?: string; children?: ReactNode };

/** A 24-column layout. Each nested Row owns its gutter independently. */
export function Row(props: RowProps) {
  return (
    <RowRoot
      {...props}
      render={({ spacing, className, justify, align, children }) => (
        <RowFrame
          className={`ui-row ${className}`}
          style={{
            marginLeft: `${-spacing / 2}px`,
            marginRight: `${-spacing / 2}px`,
            justifyContent: justifyValues[justify],
            alignItems: alignValues[align],
          }}
        >
          {children}
        </RowFrame>
      )}
    />
  );
}

export function Col(props: ColProps) {
  return (
    <ColRoot
      {...props}
      render={({ className, columns, span, offset, gutter, children }) => (
        <ColFrame
          className={`ui-col ${className}`}
          style={{
            width: `${(columns(span, 24) / 24) * 100}%`,
            marginLeft: `${(columns(offset, 0) / 24) * 100}%`,
            paddingLeft: `${gutter / 2}px`,
            paddingRight: `${gutter / 2}px`,
          }}
        >
          {children}
        </ColFrame>
      )}
    />
  );
}
