// url=https://www.figma.com/design/FveBgdquAdUyB26zut7z9z/Canopy-Core?node-id=6730-267989
// source=projects/canopy/src/lib/breadcrumb/breadcrumb.component.ts
// component=LgBreadcrumbComponent
import figma from 'figma';

import { definition } from './helpers';
import { breadcrumb } from './layout';

export default definition('breadcrumb', breadcrumb(figma.selectedInstance), [
  'LgBreadcrumbComponent', 'LgBreadcrumbItemComponent', 'LgBreadcrumbItemEllipsisComponent', 'LgIconComponent', 'BreadcrumbVariant',
]);
