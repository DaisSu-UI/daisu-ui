import { validSharedRect } from './sharedGeometry.js';
export function measureSharedNode(node) {
    'background only';
    return new Promise(resolve => {
        // A detached native node must not leave an invisible input-blocking layer behind.
        const timer = setTimeout(() => resolve(undefined), 250);
        const finish = (value) => {
            'background only';
            clearTimeout(timer);
            resolve(validSharedRect(value) ? value : undefined);
        };
        if (!node) {
            finish();
            return;
        }
        try {
            node.invoke({ method: 'boundingClientRect',
                params: { androidEnableTransformProps: true, iosEnableTransformProps: true },
                success: finish, fail: () => finish(),
            }).exec();
        }
        catch {
            finish();
        }
    });
}
