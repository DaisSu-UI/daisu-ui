import type { ReactElement, ReactNode } from '@lynx-js/react';
import type { PagedListRootState } from "./primitives/PagedList.jsx";
/** Daisu 自有 MTS 驱动。只拦截列表边缘同轴拖动，不切换 enable-scroll，不拦截普通点击。 */
export declare function MtsPagedList({ state, header, footer }: {
    state: PagedListRootState;
    header: ReactElement;
    footer: ReactNode;
}): import("@lynx-js/react").JSX.Element;
