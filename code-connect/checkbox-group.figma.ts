// url=https://www.figma.com/design/FveBgdquAdUyB26zut7z9z/Canopy-Core?node-id=6226-25646
// source=projects/canopy/src/lib/forms/checkbox-group/checkbox-group.component.ts
// component=LgCheckboxGroupComponent
import figma from 'figma';

import { definition } from './helpers';
import { formImports, group } from './forms';

export default definition('checkbox-group', group(figma.selectedInstance, false), formImports);
