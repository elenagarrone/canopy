// url=https://www.figma.com/design/FveBgdquAdUyB26zut7z9z/Canopy-Core?node-id=6763-11264
// source=projects/canopy/src/lib/header/header.component.ts
// component=LgHeaderComponent
import figma from 'figma';

import { definition } from './helpers';
import { header } from './layout';

export default definition('header', header(figma.selectedInstance), [
  'LgHeaderComponent', 'LgHeaderLogoComponent', 'LgPrimaryNavComponent',
  'LgPrimaryNavListItemComponent', 'LgPrimaryNavItemDirective', 'LgPrimaryNavMobileItemDirective',
  'LgAccountMenuComponent', 'LgAccountMenuListItemComponent', 'LgAccountMenuItemDirective',
  'LgAccountMenuItemLabelComponent', 'LgAccountMenuMobileItemDirective',
  'LgLinkMenuItemComponent', 'LgLinkMenuItemTextComponent', 'LgNotificationBadgeComponent', 'LgIconComponent',
]);
