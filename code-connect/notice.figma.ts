// url=https://www.figma.com/design/FveBgdquAdUyB26zut7z9z/Canopy-Core?node-id=9718-31662
// source=projects/canopy/src/lib/notice/notice.component.ts
// component=LgNoticeComponent
import figma from 'figma';

import { definition } from './helpers';
import { notice } from './layout';

export default definition('notice', notice(figma.selectedInstance), [
  'LgNoticeComponent', 'LgNoticeTitleComponent', 'LgNoticeDescriptionComponent',
  'LgNoticeActionComponent', 'LgPictogramComponent', 'LgButtonGroupComponent',
  'LgButtonComponent', 'LgIconComponent',
]);
