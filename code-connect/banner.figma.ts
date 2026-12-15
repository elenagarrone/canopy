// url=https://www.figma.com/design/FveBgdquAdUyB26zut7z9z/Canopy-Core?node-id=4625-2612
// source=projects/canopy/src/lib/banner/banner.component.ts
// component=LgBannerComponent
import figma from 'figma';

import { definition, message } from './helpers';

export default definition('banner', message(figma.selectedInstance, 'lg-banner'), [
  'LgBannerComponent', 'LgIconComponent',
]);
