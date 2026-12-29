import type { NodesRef } from '@lynx-js/types';
import type { SharedRect } from './sharedGeometry.js';
export declare function measureSharedNode(node: NodesRef | null): Promise<SharedRect | undefined>;
