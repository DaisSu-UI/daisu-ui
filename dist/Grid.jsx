import { GridFrame, GridItemFrame, GridItemContent, GridItemIcon, GridItemText, GridItemLabel, GridLineTop, GridLineRight, } from "./primitives/Grid.jsx";
import { GridRoot, GridItemRoot } from "./primitives/Grid.jsx";
import { Badge } from "./Badge.jsx";
import { Icon } from "./Icon.jsx";
export function Grid(props) {
    return (<GridRoot {...props} render={({ className, spacing, square, style, setWidth, items, shared }) => (<GridFrame className={`ui-grid ${className}`} style={{
                paddingLeft: `${spacing}px`,
                marginBottom: square && spacing ? `${-spacing}px` : undefined,
                ...style,
            }} bindlayoutchange={(event) => setWidth(event.detail.width)}>
          {items}
        </GridFrame>)}/>);
}
export function GridItem(props) {
    return (<GridItemRoot {...props} render={({ grid, className, columns, spacing, index, style, tap, text, horizontal, reverse, press, children, hasIcon, iconClassName, badge, renderIcon, icon, iconSize, iconColor, textClassName, ellipsis, }) => (<GridItemFrame className={`ui-grid-item ${grid?.square ? 'ui-grid-item-square' : ''} ${className}`} style={{
                width: `${100 / columns}%`,
                flexBasis: `${100 / columns}%`,
                paddingRight: `${spacing}px`,
                ...(grid?.square
                    ? { height: `${grid.cellSize}px` }
                    : index >= columns
                        ? { marginTop: `${spacing}px` }
                        : {}),
                ...style,
            }} bindtap={tap} accessibility-element={!!grid?.clickable} accessibility-traits={grid?.clickable ? 'button' : undefined} accessibility-label={typeof text === 'string' ? text : undefined}>
          <GridItemContent className={`ui-grid-item-content ${horizontal ? 'ui-grid-horizontal' : ''} ${reverse ? 'ui-grid-reverse' : ''} ${grid?.center === false ? '' : 'ui-grid-center'} ${press.pressed ? `ui-grid-item-pressed ${grid?.hoverClass ?? ''}` : ''}`} style={{
                backgroundColor: grid?.bgColor,
                ...(grid?.square && spacing ? { marginBottom: `${spacing}px` } : {}),
                ...(grid?.border && spacing
                    ? { borderWidth: '.5px', borderStyle: 'solid', borderColor: 'var(--cso-ui-line)' }
                    : {}),
            }} {...press.events}>
            {children ?? (<>
                {hasIcon ? (<GridItemIcon className={`ui-grid-item-icon ${iconClassName}`}>
                    <Badge {...badge}>
                      {renderIcon ?? (<Icon name={icon} size={iconSize ?? grid?.iconSize ?? 32} color={iconColor ?? 'var(--cso-ui-text-regular)'}/>)}
                    </Badge>
                  </GridItemIcon>) : null}
                {text !== undefined ? (<GridItemText className={`ui-grid-item-text ${hasIcon ? 'ui-grid-item-text-spaced' : ''} ${textClassName}`}>
                    <>
                      {typeof text === 'string' || typeof text === 'number' ? (<GridItemLabel className="ui-grid-item-label" text-maxline={ellipsis ? '1' : undefined} text-overflow={ellipsis ? 'ellipsis' : undefined}>
                          {text}
                        </GridItemLabel>) : (text)}
                    </>
                  </GridItemText>) : null}
              </>)}
            {grid?.border && !spacing ? (<>
                {index >= columns ? <GridLineTop className="ui-grid-line-top" user-interaction-enabled={false} native-interaction-enabled={false}/> : null}
                {index % columns !== columns - 1 && index !== grid.count - 1 ? (<GridLineRight className="ui-grid-line-right" user-interaction-enabled={false} native-interaction-enabled={false}/>) : null}
              </>) : null}
          </GridItemContent>
        </GridItemFrame>)}/>);
}
