import type { NodesRef } from '@lynx-js/types';
import { validSharedRect } from './sharedGeometry.js';
import type { SharedRect } from './sharedGeometry.js';

export function measureSharedNode(node: NodesRef | null): Promise<SharedRect | undefined> {
  'background only';
  return new Promise(resolve => {
    // A detached native node must not leave an invisible input-blocking layer behind.
    const timer = setTimeout(() => resolve(undefined), 250);
    const finish = (value?: unknown) => {
      'background only';
      clearTimeout(timer);
      resolve(validSharedRect(value) ? value : undefined);
    };
    if (!node) { finish(); return; }
    try {
      node.invoke({ method: 'boundingClientRect',
        params: { androidEnableTransformProps: true, iosEnableTransformProps: true },
        success: finish, fail: () => finish(),
      }).exec();
    } catch { finish(); }
  });
}
