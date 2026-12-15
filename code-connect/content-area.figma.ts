// url=https://www.figma.com/design/FveBgdquAdUyB26zut7z9z/Canopy-Core?node-id=3708-495
// source=projects/canopy/src/lib/content-area/content-area.component.ts
// component=LgContentAreaComponent
import figma from 'figma';

import { definition } from './helpers';
import { contentArea } from './layout';

export default definition('content-area', contentArea(figma.selectedInstance), [
  'LgContentAreaComponent', 'LgContentAreaHeaderComponent', 'LgContentAreaTitleComponent',
  'LgContentAreaContentComponent', 'LgContentAreaFooterComponent', 'LgButtonGroupComponent',
  'LgButtonComponent', 'LgIconComponent', 'LgLinkMenuComponent', 'LgLinkMenuItemComponent',
  'LgLinkMenuItemTextComponent', 'LgNotificationBadgeComponent',
  'LgTabNavBarComponent', 'LgTabNavBarLinkDirective',
]);
