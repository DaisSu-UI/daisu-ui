import { SkeletonFrame, SkeletonContent, SkeletonRowPart, SkeletonCol, SkeletonShimmer, } from "./primitives/Skeleton.jsx";
import { SkeletonRoot, themes } from "./primitives/Skeleton.jsx";
import { imgDimension } from './imgModel.js';
function cellStyle(cell) {
    const style = {};
    if (cell.size !== undefined) {
        style.width = imgDimension(cell.size, 16);
        style.height = style.width;
    }
    for (const key of [
        'width',
        'height',
        'margin',
        'marginLeft',
        'marginRight',
        'borderRadius',
    ])
        if (cell[key] !== undefined)
            style[key] =
                typeof cell[key] === 'number' && key.startsWith('margin')
                    ? `${Number.isFinite(cell[key]) ? cell[key] : 0}px`
                    : imgDimension(cell[key], 0);
    if (cell.background !== undefined)
        style.background = cell.background;
    if (cell.backgroundColor !== undefined)
        style.backgroundColor = cell.backgroundColor;
    return style;
}
export function Skeleton(props) {
    return (<SkeletonRoot {...props} render={({ className, style, loading, localeText, rows, animation, rowCol, theme, children, }) => (<SkeletonFrame className={`ui-skeleton ${className}`} style={style} accessibility-element={loading} accessibility-label={loading ? localeText('common.loading') : undefined}>
          {loading ? (<SkeletonContent className="ui-skeleton-content">
              {rows.map((row, index) => (<SkeletonRowPart className={`ui-skeleton-row ${index === rows.length - 1 ? 'ui-skeleton-row-last' : ''}`} key={index}>
                  {row.map((cell, col) => (<SkeletonCol className={`ui-skeleton-col ui-skeleton-${cell.type || 'text'} ${animation ? `ui-skeleton-animation-${animation}` : ''}`} key={col} style={{
                            ...(row.length > 1 &&
                                typeof (rowCol?.length ? rowCol : themes[theme])[index] === 'number'
                                ? {
                                    flex: 1,
                                    width: undefined,
                                    marginRight: col < row.length - 1 ? '12px' : 0,
                                }
                                : {}),
                            ...cellStyle(cell),
                        }}>
                      {animation === 'gradient' ? (<SkeletonShimmer className="ui-skeleton-shimmer"/>) : null}
                    </SkeletonCol>))}
                </SkeletonRowPart>))}
            </SkeletonContent>) : typeof children === 'string' || typeof children === 'number' ? (<text>{children}</text>) : (children)}
        </SkeletonFrame>)}/>);
}
