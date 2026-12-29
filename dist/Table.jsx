import { TableValue, TableBorders, TableHeaderCell, TableLastRow, TableContent, TableHeader, TableFixed, TableFrame, TableMeasures, TableMeasure, TableHorizontal, TableVertical, TableBody, } from "./primitives/Table.jsx";
import { TableRoot } from "./primitives/Table.jsx";
import { SortButton } from "./SortButton.jsx";
const length = (value) => typeof value === 'number' ? `${Math.max(0, value)}px` : value;
/** Bounded tables use native scroll-views; virtual mode mounts only a buffered row window. */
export function Table(props) {
    return <TableRoot {...props} render={(state) => <TableVisual {...state}/>}/>;
}
function TableVisual({ ellipsis, border, cols, cellClass, paddingStyle, x, sizes, sort, setSort, onSortMethod, data, range, spans, virtualized, minimum, y, measureKey, fixed, headerHeight, onRowClick, measureContent, fixedStyle, fixedHead, restore, className, style, setWidths, height, setViewportHeight, onHorizontal, visibleHeight, totalWidth, bodyViewport, setTop, contentHeight, showHeader, fixedBody, }) {
    const text = (value) => typeof value === 'string' || typeof value === 'number' ? (<TableValue className="ui-table-value" text-maxline={ellipsis ? '2' : undefined}>
        {value}
      </TableValue>) : (value);
    const borders = border ? <TableBorders className="ui-table-borders" user-interaction-enabled={false} native-interaction-enabled={false}/> : null;
    const headers = (pinned) => cols.map((col, j) => Boolean(col.fixed) === pinned ? (<TableHeaderCell key={col.prop} className={`${cellClass(col, 0, j, true)} ui-table-header-cell`} style={{ ...paddingStyle, left: `${x[j]}px`, width: `${sizes[j]}px`, height: `${headerHeight}px` }}>
          {borders}
          {col.sortable ? (<SortButton title={col.label} value={sort.prop === col.prop ? sort.value : 0} allowReset onChange={({ value }) => {
                'background only';
                setSort({ prop: col.prop, value });
                const { render: _render, ...column } = col;
                onSortMethod?.({
                    width: 100,
                    sortable: false,
                    fixed: false,
                    align: 'left',
                    ...column,
                    sortDirection: value,
                });
            }}/>) : (text(col.label ?? ''))}
        </TableHeaderCell>) : null);
    const cells = (pinned) => data.slice(range.start, range.end).map((row, local) => {
        const i = range.start + local;
        return cols.map((col, j) => {
            if (Boolean(col.fixed) !== pinned)
                return null;
            const span = spans?.[i]?.[j] ?? { rowspan: 1, colspan: 1 };
            if (!span.rowspan || !span.colspan)
                return null;
            const cellHeight = virtualized ? minimum : y[i + span.rowspan] - y[i];
            const key = measureKey(row, i, col, j);
            return (<TableLastRow key={key} className={`${cellClass(col, i, j + span.colspan - 1)} ${i + span.rowspan === data.length ? 'ui-table-last-row' : ''}`} data-rowindex={i} data-column={col.prop} style={{
                    ...paddingStyle,
                    left: `${x[j]}px`,
                    top: `${(virtualized ? i * minimum : y[i]) + (!fixed ? headerHeight : 0)}px`,
                    width: `${x[j + span.colspan] - x[j]}px`,
                    height: `${cellHeight}px`,
                }} bindtap={() => {
                    'background only';
                    onRowClick?.({ rowIndex: i });
                }}>
            {borders}
            <TableContent className="ui-table-content" main-thread:bindlayoutchange={virtualized
                    ? undefined
                    : (event) => {
                        'main thread';
                        // Collect local layout measurements before crossing to the background runtime.
                        measureContent(key, event.detail.height);
                    }}>
              {text(col.render ? col.render({ row, index: i }) : String(row[col.prop] ?? ''))}
            </TableContent>
          </TableLastRow>);
        });
    });
    const header = (<TableHeader className="ui-table-header" style={{ height: `${headerHeight}px` }}>
      {headers(false)}
      <TableFixed className="ui-table-fixed" style={fixedStyle} main-thread:ref={fixedHead} main-thread:bindlayoutchange={restore}>
        {headers(true)}
      </TableFixed>
    </TableHeader>);
    return (<TableFrame className={`ui-table ${border ? 'ui-table-border' : ''} ${className}`} style={style}>
      <TableMeasures className="ui-table-measures" style={{ height: '0px' }} flatten={false}>
        {cols.map((col, j) => (<TableMeasure key={`${j}:${col.width ?? 100}`} className="ui-table-measure" flatten={false} style={{ width: length(col.width ?? 100), height: '1px' }} bindlayoutchange={(event) => {
                'background only';
                const width = event.detail.width, key = `${j}:${col.width ?? 100}`;
                if (width > 0)
                    setWidths((previous) => previous[key] === width ? previous : { ...previous, [key]: width });
            }}/>))}
      </TableMeasures>
      {height !== undefined ? (<TableMeasure className="ui-table-measure" flatten={false} style={{ width: '1px', height: length(height) }} bindlayoutchange={(event) => {
                'background only';
                setViewportHeight(Math.max(0, event.detail.height));
            }}/>) : null}
      <TableHorizontal className="ui-table-horizontal" scroll-orientation="horizontal" bounces={false} main-thread:bindscroll={onHorizontal} style={{ zIndex: 0, height: `${visibleHeight}px`, width: '100%' }}>
        <view style={{ width: `${totalWidth}px`, height: `${visibleHeight}px` }}>
          {fixed ? header : null}
          <TableVertical className="ui-table-vertical" scroll-orientation="vertical" enable-scroll={height !== undefined} enable-nested-scroll bounces={false} style={{ zIndex: 0, width: `${totalWidth}px`, height: `${bodyViewport}px` }} bindscroll={virtualized
            ? (event) => {
                'background only';
                const next = Math.max(0, event.detail.scrollTop);
                setTop((previous) => Math.floor(previous / minimum) === Math.floor(next / minimum)
                    ? previous
                    : next);
            }
            : undefined}>
            <TableBody className="ui-table-body" style={{ height: `${contentHeight}px`, width: `${totalWidth}px` }}>
              {!fixed && showHeader ? header : null}
              {cells(false)}
              <TableFixed className="ui-table-fixed" style={fixedStyle} main-thread:ref={fixedBody} main-thread:bindlayoutchange={restore}>
                {cells(true)}
              </TableFixed>
            </TableBody>
          </TableVertical>
        </view>
      </TableHorizontal>
    </TableFrame>);
}
