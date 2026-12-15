import figma from 'figma';

import { attribute, child, escape, slot, text, validation, variant } from './helpers';
import type { Instance } from './helpers';

export const formImports = [
  'LgRadioGroupComponent', 'LgRadioButtonComponent', 'LgCheckboxGroupComponent',
  'LgToggleComponent', 'LgHintComponent', 'LgValidationComponent',
];

export function option(node: Instance, isRadio: boolean, value = node.id, grouped = false) {
  const size = variant(node, 'Scale', { LG: 'lg', SM: 'sm' });
  const disabled = variant(node, 'State', {
    Rest: false, Hover: false, Focus: false, Error: false, Disabled: true, 'Error focused': false,
  });
  const tag = isRadio
    ? 'lg-radio-button'
    : 'lg-checkbox';

  return figma.code`<${tag} value="${attribute(value)}" size="${size}" [_disabled]="${disabled}"${!isRadio && !grouped
    ? figma.code` [checked]="${node.getBoolean('Is selected')}"`
    : ''}>
  ${text(node, 'Label')}
  ${node.getBoolean('Has hint')
    ? figma.code`<lg-hint>${escape(node.getString('Hint'))}</lg-hint>`
    : ''}
</${tag}>`;
}

export function radio(node: Instance) {
  return figma.code`<lg-radio-group [value]="${node.getBoolean('Is selected')
    ? '\'option-1\''
    : 'null'}">
  ${text(node, 'Label')}
  ${option(node, true, 'option-1')}
</lg-radio-group>`;
}

export function group(node: Instance, radioGroup: boolean) {
  const fields = slot(node, 'Field group');
  const options = fields.connectedInstances;
  const expectedId = radioGroup
    ? 'canopy-radio'
    : 'canopy-checkbox';

  for (const field of options) {
    if (field.codeConnectId() !== expectedId) {
      throw new Error(`Connect every Field group child to ${expectedId} before generating this group`);
    }
  }

  const selected = options
    .map((field, index) => field.getBoolean('Is selected')
      ? `option-${index + 1}`
      : null)
    .filter((value): value is string => value !== null);

  if (radioGroup && selected.length > 1) {
    throw new Error('A radio group cannot contain more than one selected option');
  }

  const value = radioGroup
    ? JSON.stringify(selected[0] ?? null)
    : JSON.stringify(selected);
  const label = child(node, 'Label and hint');
  const tag = radioGroup
    ? 'lg-radio-group'
    : 'lg-checkbox-group';
  const inline = variant(node, 'Orientation', { Stacked: false, Inline: true });
  const error = variant(node, 'Is error', { False: false, True: true });

  return figma.code`<${tag} [inline]="${inline}" [value]="${attribute(value)}">
  ${escape(label.getString('Label'))}
  ${label.getBoolean('Is optional')
    ? figma.code`<span class="lg-label--optional">(optional)</span>`
    : ''}
  ${label.getBoolean('Has hint')
    ? figma.code`<lg-hint>${escape(label.getString('Hint'))}</lg-hint>`
    : ''}
  ${error
    ? validation(child(node, 'Error message'), true)
    : ''}
  ${node.getBoolean('Has validation message')
    ? validation(child(node, 'Validation message'))
    : ''}
  ${options.length
    ? options.map((field, index) => option(field, radioGroup, `option-${index + 1}`, true))
    : fields}
</${tag}>`;
}
