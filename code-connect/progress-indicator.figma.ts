// url=https://www.figma.com/design/FveBgdquAdUyB26zut7z9z/Canopy-Core?node-id=10184-10476
// source=projects/canopy/src/lib/progress-indicator/progress-indicator.component.ts
// component=LgProgressIndicatorComponent
import figma from 'figma';

import { definition } from './helpers';
import { progress } from './layout';

export default definition('progress-indicator', progress(figma.selectedInstance), [
  'LgProgressIndicatorComponent', 'LgProgressHeaderComponent',
]);
