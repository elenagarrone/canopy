// url=https://www.figma.com/design/FveBgdquAdUyB26zut7z9z/Canopy-Core?node-id=3601-859
// source=projects/canopy/src/lib/header/primary-navigation/primary-navigation-list-item/primary-navigation-list-item.component.ts
// component=LgPrimaryNavListItemComponent
import figma from 'figma';

import { definition } from './helpers';
import { headerItem } from './layout';

export default definition('header-menu-item', headerItem(figma.selectedInstance), [
  'LgPrimaryNavListItemComponent', 'LgPrimaryNavItemDirective',
  'LgAccountMenuListItemComponent', 'LgAccountMenuItemDirective', 'LgAccountMenuItemLabelComponent',
  'LgIconComponent', 'LgNotificationBadgeComponent',
]);
