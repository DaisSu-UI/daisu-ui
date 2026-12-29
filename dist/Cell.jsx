import { CellFrame, CellBorder, CellWrapper, CellMain, CellIcon, CellCopy, CellTitleRow, CellRequired, CellTitle, CellDescription, CellRight, CellValueWrap, CellValue, CellArrow, CellArrowMark, CellGroupFrame, CellGroupTitle, CellGroupHeading, CellGroupValue, CellGroupTitleLine, CellGroupBody, } from "./primitives/Cell.jsx";
import { CellRoot, CellGroupRoot } from "./primitives/Cell.jsx";
export function Cell(props) {
    return (<CellRoot {...props} render={({ size, interactive, press, last, center, vertical, className, handleTap, border, titleWidth, icon, required, markerSide, title, description, hasRight, valueAlign, children, value, placeholder, ellipsis, arrow, arrowDirection, }) => (<CellFrame className={`ui-cell ui-cell-${size} ${interactive ? 'ui-cell-clickable' : ''} ${press.pressed ? 'ui-cell-pressed' : ''} ${last ? 'ui-cell-last' : ''} ${center ? 'ui-cell-center' : ''} ${vertical ? 'ui-cell-vertical' : ''} ${className}`} bindtap={handleTap} {...press.events} bindtouchmove={press.end}>
          <CellBorder className={`ui-cell-border ${border === true ? 'ui-cell-border-enabled' : border === undefined ? 'ui-cell-border-inherit' : ''}`}/>
          <CellWrapper className="ui-cell-wrapper">
            <CellMain className="ui-cell-main" style={!vertical && titleWidth ? { width: titleWidth, flex: 'none' } : undefined}>
              {icon ? (<CellIcon className="ui-cell-icon">
                  {typeof icon === 'string' ? <text>{icon}</text> : icon}
                </CellIcon>) : null}
              <CellCopy className="ui-cell-copy">
                <CellTitleRow className="ui-cell-title-row">
                  {required && markerSide === 'before' ? (<CellRequired className="ui-cell-required ui-cell-required-before">
                      *
                    </CellRequired>) : null}
                  {typeof title === 'string' || typeof title === 'number' ? (<CellTitle className="ui-cell-title">{title}</CellTitle>) : (title)}
                  {required && markerSide === 'after' ? (<CellRequired className="ui-cell-required">*</CellRequired>) : null}
                </CellTitleRow>
                {description ? (<CellDescription className="ui-cell-description">{description}</CellDescription>) : null}
              </CellCopy>
            </CellMain>
            {hasRight ? (<CellRight className={`ui-cell-right ${value === undefined && placeholder === undefined && children === undefined ? 'ui-cell-right-arrow-only' : ''} ui-cell-value-align-${vertical ? 'left' : valueAlign}`}>
                <CellValueWrap className="ui-cell-value-wrap">
                  {children ?? (<CellValue className={`ui-cell-value ${!value && placeholder ? 'ui-cell-placeholder' : ''}`} text-maxline={ellipsis && (value || !placeholder) ? '1' : undefined} text-overflow={ellipsis && (value || !placeholder) ? 'ellipsis' : undefined}>
                      {value || placeholder || ''}
                    </CellValue>)}
                </CellValueWrap>
                {arrow ? (<CellArrow className={`ui-cell-arrow ui-cell-arrow-${arrowDirection}`}>
                    <CellArrowMark className="ui-cell-arrow-mark"/>
                  </CellArrow>) : null}
              </CellRight>) : null}
          </CellWrapper>
        </CellFrame>)}/>);
}
export function CellGroup(props) {
    return (<CellGroupRoot {...props} render={({ border, insert, className, title, value, children }) => (<CellGroupFrame className={`ui-cell-group ${border ? 'ui-cell-group-bordered' : ''} ${insert ? 'ui-cell-group-insert' : ''} ${className}`}>
          {title || value ? (<CellGroupTitle className="ui-cell-group-title">
              <CellGroupHeading className="ui-cell-group-heading">{title}</CellGroupHeading>
              {value ? (<CellGroupValue className="ui-cell-group-value">{value}</CellGroupValue>) : null}
              <CellGroupTitleLine className="ui-cell-group-title-line"/>
            </CellGroupTitle>) : null}
          <CellGroupBody className="ui-cell-group-body">{children}</CellGroupBody>
        </CellGroupFrame>)}/>);
}
