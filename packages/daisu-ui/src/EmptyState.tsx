import {
  EmptyStateFrame,
  EmptyMark,
  EmptyMarkLine,
  EmptyTitle,
  EmptyDescription,
  EmptyAction,
} from './primitives/EmptyState.js';
import { EmptyStateRoot } from './primitives/EmptyState.js';
export type EmptyStateProps = {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
};

import { Button } from './Button.js';

export function EmptyState(props: EmptyStateProps) {
  return (
    <EmptyStateRoot
      {...props}
      render={({ title, description, actionLabel, onAction }) => (
        <EmptyStateFrame className="ui-empty-state">
          <EmptyMark className="ui-empty-mark">
            <EmptyMarkLine className="ui-empty-mark-line" />
          </EmptyMark>
          <EmptyTitle className="ui-empty-title">{title}</EmptyTitle>
          {description ? (
            <EmptyDescription className="ui-empty-description">{description}</EmptyDescription>
          ) : null}
          {actionLabel ? (
            <EmptyAction className="ui-empty-action">
              <Button label={actionLabel} variant="plain" size="small" onTap={onAction} />
            </EmptyAction>
          ) : null}
        </EmptyStateFrame>
      )}
    />
  );
}
