// url=https://www.figma.com/design/FveBgdquAdUyB26zut7z9z/Canopy-Core?node-id=3598-2409
// source=projects/canopy/src/lib/button/button-group/button-group.component.ts
// component=LgButtonGroupComponent
import figma from 'figma';

import { buttonGroup, definition } from './helpers';

export default definition('button-group', buttonGroup(figma.selectedInstance), [
  'LgButtonGroupComponent', 'LgButtonComponent', 'LgIconComponent',
]);
