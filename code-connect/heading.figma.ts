// url=https://www.figma.com/design/FveBgdquAdUyB26zut7z9z/Canopy-Core?node-id=3601-1189
// source=projects/canopy/src/lib/heading/heading.component.ts
// component=LgHeadingComponent
import figma from 'figma';

import { definition, escape, variant } from './helpers';

const node = figma.selectedInstance;
const level = variant(node, 'Heading level', {
  h1: 1, h2: 2, h3: 3, h4: 4, h5: 5, h6: 6,
});

export default definition('heading', figma.code`<lg-heading [level]="${level}">${escape(node.getString('Text'))}</lg-heading>`, [ 'LgHeadingComponent' ]);
