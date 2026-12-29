import { createTextPart, createViewPart, createScrollPart } from "./parts.jsx";
import { useLocale } from '../useLocale.js';
import { useConfigProvider } from '../configContext.js';
import { runOnBackground, runOnMainThread, useEffect, useMainThreadRef, useState } from '@lynx-js/react';
import { tableOffsets, tableRange, tableSpan } from '../tableModel.js';
import { PartStateProvider, controllerPartState } from "./state.jsx";
function useTableController({ data, columns, border = true, stripe = true, height, rowHeight = 44, showHeader = true, ellipsis = false, index = false, fixedHeader = true, cellPadding, spanMethod, virtual = false, buffer = 5, rowKey, onSortMethod, onRowClick, className = '', style, }) {
    const { environment } = useConfigProvider();
    const { t: localeText } = useLocale();
    const padding = typeof cellPadding === 'number' ? [cellPadding, cellPadding] : cellPadding;
    const paddingY = Number.isFinite(padding?.[0]) ? Math.max(0, padding[0]) : 12;
    const paddingX = Number.isFinite(padding?.[1]) ? Math.max(0, padding[1]) : 16;
    const paddingStyle = cellPadding === undefined ? {} : { padding: `${paddingY}px ${paddingX}px` };
    const [widths, setWidths] = useState({}), [viewportHeight, setViewportHeight] = useState(400);
    const [measurements, setMeasurements] = useState({}), [top, setTop] = useState(0);
    const pendingMeasurements = useMainThreadRef({});
    const measurementFrame = useMainThreadRef(null);
    const commitMeasurements = (pending) => {
        'background only';
        setMeasurements(previous => {
            const changed = Object.keys(pending).some(key => previous[key] !== pending[key]);
            return changed ? { ...previous, ...pending } : previous;
        });
    };
    const flushMeasurements = () => {
        'main thread';
        measurementFrame.current = null;
        const pending = pendingMeasurements.current;
        pendingMeasurements.current = {};
        if (Object.keys(pending).length)
            void runOnBackground(commitMeasurements)(pending);
    };
    const measureContent = (key, height) => {
        'main thread';
        if (!Number.isFinite(height) || height < 0)
            return;
        pendingMeasurements.current[key] = Math.ceil(height);
        if (measurementFrame.current === null)
            measurementFrame.current = requestAnimationFrame(flushMeasurements);
    };
    const cancelMeasurements = () => {
        'main thread';
        if (measurementFrame.current !== null)
            cancelAnimationFrame(measurementFrame.current);
        measurementFrame.current = null;
        pendingMeasurements.current = {};
    };
    useEffect(() => () => { void runOnMainThread(cancelMeasurements)(); }, []);
    const [sort, setSort] = useState({
        prop: '',
        value: 0,
    });
    const fixedHead = useMainThreadRef(null), fixedBody = useMainThreadRef(null);
    const scrollOffset = useMainThreadRef(0);
    const cols = index
        ? [
            {
                prop: '__index',
                label: localeText('table.index'),
                width: '13.333333vw',
                ...(typeof index === 'object' ? index : {}),
                render: ({ index: i }) => i + 1,
            },
            ...columns,
        ]
        : [...columns];
    const sizes = cols.map((col, i) => widths[`${i}:${col.width ?? 100}`] ?? (typeof col.width === 'number' ? col.width : 100));
    const x = tableOffsets(sizes), totalWidth = x[x.length - 1];
    const minimum = (Number.isFinite(rowHeight) && rowHeight > 0 ? rowHeight : 44) * environment.fontScale;
    const keyFor = (row, i) => typeof rowKey === 'function' ? rowKey(row, i) : rowKey ? String(row[rowKey]) : i;
    const measureKey = (row, i, col, j) => `${keyFor(row, i)}:${j}:${col.prop}`;
    const virtualized = virtual && height !== undefined;
    const spans = !virtualized && spanMethod
        ? data.map((row, i) => cols.map((column, j) => tableSpan(spanMethod({ row, column, rowIndex: i, columnIndex: j }), i, j, data.length, cols.length)))
        : undefined;
    const rowSizes = virtualized
        ? []
        : data.map((row, i) => Math.max(minimum, ...cols.map((col, j) => {
            const span = spans?.[i]?.[j];
            const measured = measurements[measureKey(row, i, col, j)];
            return span && (span.rowspan !== 1 || span.colspan === 0)
                ? minimum
                : measured === undefined
                    ? minimum
                    : measured + paddingY * 2;
        })));
    spans?.forEach((row, i) => row.forEach((span, j) => {
        if (span.rowspan <= 1 || !span.colspan)
            return;
        const measured = measurements[measureKey(data[i], i, cols[j], j)];
        const required = measured === undefined ? minimum : measured + paddingY * 2;
        const available = rowSizes.slice(i, i + span.rowspan).reduce((sum, size) => sum + size, 0);
        if (required > available)
            rowSizes[i + span.rowspan - 1] += required - available;
    }));
    const y = tableOffsets(rowSizes), bodyHeight = virtualized ? data.length * minimum : y[y.length - 1];
    const headerHeight = showHeader ? 44 * environment.fontScale : 0, fixed = showHeader && fixedHeader;
    const contentHeight = bodyHeight + (fixed ? 0 : headerHeight);
    const visibleHeight = height === undefined
        ? bodyHeight + headerHeight
        : Math.min(viewportHeight, bodyHeight + headerHeight);
    const bodyViewport = Math.max(0, visibleHeight - (fixed ? headerHeight : 0));
    const range = virtualized
        ? tableRange(data.length, top, bodyViewport, minimum, buffer)
        : { start: 0, end: data.length };
    const lastFixed = cols.reduce((last, col, i) => (col.fixed ? i : last), -1);
    const onHorizontal = (event) => {
        'main thread';
        const offset = Math.max(0, event.detail.scrollLeft);
        scrollOffset.current = offset;
        fixedHead.current?.setStyleProperty('transform', `translateX(${offset}px)`);
        fixedBody.current?.setStyleProperty('transform', `translateX(${offset}px)`);
        fixedHead.current?.setStyleProperty('box-shadow', offset > 0 ? '10px 0 12px -12px rgba(0,0,0,0.2)' : 'none');
        fixedBody.current?.setStyleProperty('box-shadow', offset > 0 ? '10px 0 12px -12px rgba(0,0,0,0.2)' : 'none');
    };
    const restore = (event) => {
        'main thread';
        event.currentTarget.setStyleProperty('transform', `translateX(${scrollOffset.current}px)`);
    };
    const cellClass = (col, i, j, header = false) => `ui-table-cell ui-table-${col.align ?? 'left'} ${border ? 'ui-table-cell-border' : ''} ${stripe && (header || i % 2 === 1) ? 'ui-table-stripe' : ''} ${j === cols.length - 1 ? 'ui-table-last-column' : ''} ${!header && i === data.length - 1 ? 'ui-table-last-row' : ''}`;
    const fixedStyle = {
        width: `${lastFixed >= 0 ? x[lastFixed + 1] : 0}px`,
        height: '100%',
    };
    return {
        ellipsis,
        border,
        cols,
        cellClass,
        paddingStyle,
        x,
        sizes,
        sort,
        setSort,
        onSortMethod,
        data,
        range,
        spans,
        virtualized,
        minimum,
        y,
        measureKey,
        fixed,
        headerHeight,
        onRowClick,
        setMeasurements,
        measureContent,
        fixedStyle,
        fixedHead,
        restore,
        className,
        style,
        setWidths,
        height,
        setViewportHeight,
        onHorizontal,
        visibleHeight,
        totalWidth,
        bodyViewport,
        setTop,
        contentHeight,
        showHeader,
        fixedBody,
    };
}
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function TableRoot({ render, ...props }) {
    const state = useTableController(props);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
}
export const TableValue = createTextPart('TableValue');
export const TableBorders = createViewPart('TableBorders');
export const TableHeaderCell = createViewPart('TableHeaderCell');
export const TableLastRow = createViewPart('TableLastRow');
export const TableContent = createViewPart('TableContent');
export const TableHeader = createViewPart('TableHeader');
export const TableFixed = createViewPart('TableFixed');
export const TableFrame = createViewPart('TableFrame');
export const TableMeasures = createViewPart('TableMeasures');
export const TableMeasure = createViewPart('TableMeasure');
export const TableHorizontal = createScrollPart('TableHorizontal');
export const TableVertical = createScrollPart('TableVertical');
export const TableBody = createViewPart('TableBody');
