// url=https://www.figma.com/design/FveBgdquAdUyB26zut7z9z/Canopy-Core?node-id=3598-2416
// source=projects/canopy/src/lib/button/button.component.ts
// component=LgButtonComponent
import figma from 'figma';

import { button, definition } from './helpers';

export default definition('button', button(figma.selectedInstance), [
  'LgButtonComponent', 'LgIconComponent',
]);
