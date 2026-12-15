// url=https://www.figma.com/design/FveBgdquAdUyB26zut7z9z/Canopy-Core?node-id=5379-8519
// source=projects/canopy/src/lib/forms/toggle/toggle.component.ts
// component=LgToggleComponent
import figma from 'figma';

import { definition } from './helpers';
import { formImports, option } from './forms';

export default definition('checkbox', option(figma.selectedInstance, false, 'option-1'), formImports);
