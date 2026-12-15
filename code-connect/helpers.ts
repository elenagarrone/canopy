import figma from 'figma';
import type { InstanceHandle, TemplateStringResult } from 'figma';

export type Instance = InstanceHandle;

export function attribute(value: string): string {
  return value.replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;',
    '\'': '&#39;',
  })[character]!);
}

export function escape(value: string): string {
  // Angular decodes HTML entities before detecting interpolation.
  return attribute(value).replace(/@/g, '&#64;')
    .replace(/[{}]/g, character => `{{ '${character}' }}`);
}

export function variant<T>(node: Instance, property: string, values: Record<string, T>): T {
  const value = node.getEnum(property, values);

  if (value === undefined) {
    throw new Error(`Unsupported ${node.name} property "${property}"`);
  }

  return value;
}

export function child(node: Instance, name: string): Instance {
  const result = node.findInstance(name);

  if (result.type === 'ERROR') {
    throw new Error(`Missing "${name}" in ${node.name}`);
  }

  return result;
}

export function text(node: Instance, name: string): string {
  const result = node.findText(name);

  if (result.type === 'ERROR') {
    throw new Error(`Missing text "${name}" in ${node.name}`);
  }

  return escape(result.textContent);
}

export function slot(node: Instance, name: string) {
  const result = node.getSlot(name);

  if (!result) {
    throw new Error(`Missing slot "${name}" in ${node.name}`);
  }

  return result;
}

export function swap(node: Instance, name: string): Instance {
  const result = node.getInstanceSwap(name);

  if (!result || result.type === 'ERROR') {
    throw new Error(`Missing instance swap "${name}" in ${node.name}`);
  }

  return result;
}

export function swapReference(node: Instance, name: string): string {
  const reference = node.getPropertyValue(name);

  if (typeof reference !== 'string') {
    throw new Error(`Missing instance swap reference "${name}" in ${node.name}`);
  }

  return reference;
}

const iconNames: Record<string, string> = {
  '12870:37266': 'information-filled',
  '12870:42490': 'link',
  '12870:43105': 'checkmark-spot-filled',
  '12870:43103': 'warning-filled',
  '12870:35461': 'crossmark-spot-filled',
  '12870:37268': 'globe',
  '12870:42371': 'home-outline',
  '12870:42369': 'caret-right',
  '12870:42365': 'overflow-horizontal',
  '5937:29393': 'arrow-left',
  '12870:37383': 'bullet-feature',
  '12870:42492': 'arrow-right',
  '402b1ee90521f2363329a234811a615bf03c9814': 'information-filled',
  ded281f196be2b669459cf8d0acf657223978115: 'link',
  '5f71f2926e434519c181ca2c19f0ea222fccc6e2': 'checkmark-spot-filled',
  eb9ba48242ce9b58b3f84a37e1634b3eab95aba1: 'warning-filled',
  '5766242f7a53fa32fb9b0a96713260f9a4234760': 'crossmark-spot-filled',
  '2423cd3ef29eab54177c248b360f8b26e433ae97': 'globe',
  '0dce9a9cf17dab4aa6840a590a9e7285aca8185e': 'home-outline',
  '9a3d5f0494881849f817c8ffa8b0f7ad50d8bc16': 'caret-right',
  '58c185443796c3f9a77279d5eb0d19cc51f69f5c': 'overflow-horizontal',
  d889a5bf86f309e242746ad93f85b01cbe06cb8b: 'arrow-left',
  eb00d565960234470b18b290d18d12171682de10: 'bullet-feature',
  feafe7a2e6067ecc57906557722d428bfc3cb602: 'arrow-right',
  '860b830e61f0832587950f72b94f8a654c4f4213': 'email',
  '3f1ff7aa876f0cbd2207f19f2e167b1e46c18596': 'facebook',
  '07f9f024f461e442ed5bf03f6f593cbeab002cfd': 'instagram',
  '783986ebb736eaa762423b1e225df6889f988e41': 'linkedin',
  '6e86c5f961efdd5cf10e342b4915d00dee575d1f': 'threads',
  dd567ed4b5383db49ba6a3297814e87f5460f377: 'tiktok',
  '34f10b95ae6d7a17694eda0399521507a85f27da': 'x',
  d7ba8fb6f6f8ab0da82e65494103059f7b1b6fa6: 'youtube',
};

export function iconName(node: Instance | string): string | undefined {
  return iconNames[typeof node === 'string'
    ? node
    : node.symbolId];
}

export function icon(node: Instance | string): TemplateStringResult {
  const name = iconName(node);

  return name
    ? figma.code`<lg-icon name="${name}" />`
    : figma.code`<!-- Supply the Canopy icon name for this Figma asset. -->
<lg-icon [name]="iconName" />`;
}

export function link(
  node: Instance,
  destination = 'linkHref',
  leadingIcon?: TemplateStringResult,
): TemplateStringResult {
  const leading = leadingIcon ?? (node.getBoolean('Has icon')
    ? icon(swapReference(node, 'Icon'))
    : '');
  const external = node.getBoolean('Is external link');

  return figma.code`<a [href]="${destination}"${external
    ? ' target="_blank" rel="noopener noreferrer"'
    : ''}>${leading}${text(node, 'Link')}${external
    ? figma.code`<lg-icon name="link-external" />`
    : ''}</a>`;
}

export function definition(
  id: string,
  example: TemplateStringResult,
  components: Array<string>,
  props: Record<string, unknown> = {},
) {
  return {
    id: `canopy-${id}`,
    example,
    metadata: { nestable: true, props: { ...props, typescriptImports: components } },
  };
}

export function message(node: Instance, tag: 'lg-banner' | 'lg-alert') {
  const status = variant(node, 'Status', {
    Info: 'info', Success: 'success', Warning: 'warning', Error: 'error', Generic: 'generic',
  });
  const showIcon = node.getBoolean('Has Icon');
  let customIcon: TemplateStringResult | string = '';

  if (showIcon && (status === 'info' || status === 'generic')) {
    const name = iconName(swapReference(node, status === 'info'
      ? 'Info icon'
      : 'Generic icon'));

    customIcon = name
      ? figma.code` icon="${name}"`
      : figma.code` [icon]="iconName"`;
  }

  return figma.code`<${tag} status="${status}" [showIcon]="${showIcon}"${customIcon}>
  ${escape(node.getString('Message'))}
  ${node.getBoolean('Has Link')
    ? link(child(node, 'Link'))
    : ''}
</${tag}>`;
}

export function button(node: Instance) {
  const layout = variant(node, 'Variant', {
    'Label only': 'label', 'Back icon': 'back', 'Right icon': 'right', 'Icon only': 'icon',
  });
  const priority = variant(node, 'Priority', {
    Primary: 'primary', Secondary: 'secondary', Status: 'primary',
  });
  const disabled = variant(node, 'State', {
    Rest: false, Hover: false, Active: false, Focus: false, Disabled: true,
  });
  const fullWidth = variant(node, 'Full width', { False: false, True: true });

  return figma.code`<button lg-button type="button" priority="${priority}" [loading]="${node.getBoolean('Is loading')}" [disabled]="${disabled}" [fullWidth]="${fullWidth}" [backIcon]="${layout === 'back'}" [iconButton]="${layout === 'icon'}">
  ${escape(node.getString('Label'))}
  ${layout === 'right' || layout === 'icon'
    ? icon(swapReference(node, 'Icon'))
    : ''}
</button>`;
}

export function buttonGroup(node: Instance, secondary = node.getBoolean('Has secondary button')) {
  return figma.code`<lg-button-group>
  ${button(child(node, 'Primary button'))}
  ${secondary
    ? button(child(node, 'Secondary button'))
    : ''}
</lg-button-group>`;
}

export function validation(node: Instance, error = false) {
  const status = error
    ? 'error'
    : variant(node, 'Status', {
      Info: 'info', Success: 'success', Warning: 'warning',
    });

  return figma.code`<lg-validation status="${status}">${escape(node.getString('Message'))}</lg-validation>`;
}
