import { PaginationFrame, PaginationContent, PaginationArrow, PaginationSize, PaginationCurrent, PaginationSeparator, PaginationTotal, PaginationMessage, } from "./primitives/Pagination.jsx";
import { PaginationRoot } from "./primitives/Pagination.jsx";
import { Button } from "./Button.jsx";
export function Pagination(props) {
    return (<PaginationRoot {...props} render={({ className, renderPrev, renderState, variant, showIcon, prevText, state, renderSize, renderNext, nextText, showMessage, renderMessage, localeText, }) => (<PaginationFrame className={`ui-pagination ${className}`}>
          <PaginationContent className="ui-pagination-content">
            {renderPrev ? (renderPrev(renderState)) : (<Button size="small" tone="info" variant={variant} className={`ui-pagination-nav ${showIcon ? 'ui-pagination-icon-nav' : ''}`} label={showIcon ? undefined : prevText} icon={showIcon ? (<PaginationArrow className="ui-pagination-arrow ui-pagination-arrow-left">
                      <view />
                    </PaginationArrow>) : undefined} accessibilityLabel={prevText} disabled={state.page <= 1} onTap={renderState.prev}/>)}
            <PaginationSize className="ui-pagination-size">
              {renderSize ? (renderSize(renderState)) : (<>
                  <PaginationCurrent className="ui-pagination-current">
                    {state.page}
                  </PaginationCurrent>
                  <PaginationSeparator className="ui-pagination-separator">/</PaginationSeparator>
                  <PaginationTotal className="ui-pagination-total">{state.pages}</PaginationTotal>
                </>)}
            </PaginationSize>
            {renderNext ? (renderNext(renderState)) : (<Button size="small" tone="primary" variant={variant} className={`ui-pagination-nav ${showIcon ? 'ui-pagination-icon-nav' : ''}`} label={showIcon ? undefined : nextText} icon={showIcon ? (<PaginationArrow className="ui-pagination-arrow ui-pagination-arrow-right">
                      <view />
                    </PaginationArrow>) : undefined} accessibilityLabel={nextText} disabled={state.page >= state.pages} onTap={renderState.next}/>)}
          </PaginationContent>
          {showMessage ? (renderMessage ? (renderMessage(renderState)) : (<PaginationMessage className="ui-pagination-message">
                {localeText('pagination.message', {
                    page: state.page,
                    total: state.total !== undefined
                        ? localeText('pagination.total', { total: state.total })
                        : '',
                    size: state.pageSize,
                })}
              </PaginationMessage>)) : null}
        </PaginationFrame>)}/>);
}
