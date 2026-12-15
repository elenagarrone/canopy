// url=https://www.figma.com/design/FveBgdquAdUyB26zut7z9z/Canopy-Core?node-id=4619-8774
// source=projects/canopy/src/lib/alert/alert.component.ts
// component=LgAlertComponent
import figma from 'figma';

import { definition, message } from './helpers';

export default definition('inline-message', message(figma.selectedInstance, 'lg-alert'), [
  'LgAlertComponent', 'LgIconComponent',
]);
