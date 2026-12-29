import { EmptyStateFrame, EmptyMark, EmptyMarkLine, EmptyTitle, EmptyDescription, EmptyAction, } from "./primitives/EmptyState.jsx";
import { EmptyStateRoot } from "./primitives/EmptyState.jsx";
import { Button } from "./Button.jsx";
export function EmptyState(props) {
    return (<EmptyStateRoot {...props} render={({ title, description, actionLabel, onAction }) => (<EmptyStateFrame className="ui-empty-state">
          <EmptyMark className="ui-empty-mark">
            <EmptyMarkLine className="ui-empty-mark-line"/>
          </EmptyMark>
          <EmptyTitle className="ui-empty-title">{title}</EmptyTitle>
          {description ? (<EmptyDescription className="ui-empty-description">{description}</EmptyDescription>) : null}
          {actionLabel ? (<EmptyAction className="ui-empty-action">
              <Button label={actionLabel} variant="plain" size="small" onTap={onAction}/>
            </EmptyAction>) : null}
        </EmptyStateFrame>)}/>);
}
