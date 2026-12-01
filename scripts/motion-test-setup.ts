import { rstest } from '@rstest/core';
import { animateStyles } from './testing/motion-driver.js' with { rstest: 'importActual' };

// State/lifecycle tests isolate the platform driver. Real full Motion is covered
// separately by apps/demo/e2e using the actual H5 runtime, with no mocks.
rstest.mock('../packages/daisu-ui/src/motion/animateStyles.js', () => ({ animateStyles }));
