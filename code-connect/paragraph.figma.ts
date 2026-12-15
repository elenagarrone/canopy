// url=https://www.figma.com/design/FveBgdquAdUyB26zut7z9z/Canopy-Core?node-id=3601-1202
import figma from 'figma';

import { definition, escape } from './helpers';

export default definition('paragraph', figma.code`<p>${escape(figma.selectedInstance.getString('Text'))}</p>`, []);
