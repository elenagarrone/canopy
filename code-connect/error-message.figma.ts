// url=https://www.figma.com/design/FveBgdquAdUyB26zut7z9z/Canopy-Core?node-id=6443-31050
// source=projects/canopy/src/lib/forms/validation/validation.component.ts
// component=LgValidationComponent
import figma from 'figma';

import { definition, validation } from './helpers';

export default definition('error-message', validation(figma.selectedInstance, true), [ 'LgValidationComponent' ]);
