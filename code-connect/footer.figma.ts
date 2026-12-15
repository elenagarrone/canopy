// url=https://www.figma.com/design/FveBgdquAdUyB26zut7z9z/Canopy-Core?node-id=5971-30015
// source=projects/canopy/src/lib/footer/footer.component.ts
// component=LgFooterComponent
import figma from 'figma';

import { definition } from './helpers';
import { footer } from './layout';

export default definition('footer', footer(figma.selectedInstance), [
  'LgFooterComponent', 'LgFooterNavComponent', 'LgFooterNavItemComponent', 'LgFooterLogoComponent',
  'LgFooterCopyrightComponent', 'LgFooterStickersComponent', 'LgFooterFootnoteComponent',
  'LgFooterSocialComponent', 'LgIconComponent',
]);
