const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const { test } = require('node:test');
const ts = require('typescript');

const examples = [];
const errorHandle = { type: 'ERROR' };
let instanceCount = 0;

function instance(properties = {}, children = {}, options = {}) {
  return {
    type: 'INSTANCE',
    id: `fixture-instance-${++instanceCount}`,
    symbolId: options.symbolId,
    name: 'Fixture',
    getString(name) {
      assert.equal(typeof properties[name], 'string', `Missing string: ${name}`);

      return properties[name];
    },
    getBoolean(name) {
      assert.equal(typeof properties[name], 'boolean', `Missing boolean: ${name}`);

      return properties[name];
    },
    getEnum(name, values) {
      assert.ok(name in properties, `Missing variant: ${name}`);

      return values[properties[name]];
    },
    findInstance(name) {
      return children[name] ?? errorHandle;
    },
    findText(name) {
      return typeof children[name] === 'string'
        ? { type: 'TEXT', textContent: children[name] }
        : errorHandle;
    },
    getInstanceSwap(name) {
      return children[name];
    },
    getPropertyValue(name) {
      return properties[name] ?? children[name]?.symbolId ?? errorHandle;
    },
    getSlot(name) {
      return options.slots?.[name];
    },
    codeConnectId() {
      return options.connection;
    },
  };
}

function slot(instances, sections = instances.map(node => ({
  type: 'INSTANCE', guid: node.id, symbolId: node.symbolId,
}))) {
  return Object.assign(sections, { connectedInstances: instances });
}

function renderSections(value) {
  if (Array.isArray(value)) {
    return value.map(renderSections).join('');
  }

  if (value?.type === 'SECTIONS') {
    return renderSections(value.sections);
  }

  if (value?.type === 'CODE') {
    return value.code;
  }

  if (value?.type === 'INSTANCE' || value?.type === 'SLOT') {
    return value.resultSections
      ? renderSections(value.resultSections)
      : '<span>Unexpanded Figma content</span>';
  }

  assert.notEqual(value?.type, 'ERROR');
  assert.ok(value === undefined || [ 'string', 'number', 'boolean' ].includes(typeof value));

  return value === undefined
    ? ''
    : String(value);
}

function evaluate(name, selected) {
  const figma = {
    selectedInstance: selected,
    code(strings, ...values) {
      const rendered = strings.reduce((accumulator, part, index) =>
        accumulator + part + (index < values.length
          ? renderSections(values[index])
          : ''), '');

      return { type: 'SECTIONS', sections: [ { type: 'CODE', code: rendered } ] };
    },
  };
  const cache = new Map();

  function load(filename) {
    if (cache.has(filename)) {
      return cache.get(filename).exports;
    }

    const module = { exports: {} };

    cache.set(filename, module);
    const source = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
      },
    }).outputText;
    const localRequire = specifier => specifier === 'figma'
      ? figma
      : load(path.resolve(path.dirname(filename), `${specifier}.ts`));

    vm.runInThisContext(`(function(require,module,exports) {${source}\n})`, { filename })(
      localRequire, module, module.exports,
    );

    return module.exports;
  }

  const result = load(path.join(__dirname, `${name}.figma.ts`)).default;
  const code = renderSections(result.example);

  assert.doesNotMatch(code, /\[object Object\]|undefined/);
  assert.equal(Object.hasOwn(result, 'imports'), false, 'HTML previews must not emit imports as script blocks');
  assert.doesNotMatch(code, /<script\b|^\s*import\s/m);
  examples.push({ code, imports: result.metadata.props.typescriptImports });

  return code;
}

const globe = () => instance({}, {}, { symbolId: '2423cd3ef29eab54177c248b360f8b26e433ae97' });
const button = (properties = {}) => instance({
  Label: 'Continue', Variant: 'Label only', Priority: 'Primary', State: 'Rest',
  'Full width': 'False', 'Is loading': false, ...properties,
}, { Icon: globe() }, { connection: 'canopy-button' });
const buttonGroup = (secondary = true) => instance({ 'Has secondary button': secondary }, {
  'Primary button': button(), 'Secondary button': button({ Label: 'Cancel', Priority: 'Secondary' }),
}, { connection: 'canopy-button-group' });
const link = (label = 'Link') => instance({ 'Has icon': false, 'Is external link': false }, {
  Link: label,
}, { connection: 'canopy-link' });
const heading = (label = 'Heading') => instance({ Text: label, 'Heading level': 'h2' }, {}, {
  connection: 'canopy-heading',
});
const paragraph = () => instance({ Text: 'Body' }, {}, { connection: 'canopy-paragraph' });
const validation = (status = 'Success') => instance({ Status: status, Message: 'Message' });
const option = (radio, properties = {}) => instance({
  Scale: 'LG', State: 'Rest', Hint: 'Hint', 'Has hint': false, 'Is selected': false, ...properties,
}, { Label: 'Choice' }, { connection: radio
  ? 'canopy-radio'
  : 'canopy-checkbox' });
const group = (radio, fields, properties = {}) => instance({
  Orientation: 'Stacked', 'Is error': 'False', 'Has validation message': false, ...properties,
}, {
  'Label and hint': instance({ Label: 'Choose', Hint: 'Hint', 'Has hint': true, 'Is optional': true }),
  'Validation message': validation(), 'Error message': validation(),
}, { slots: { 'Field group': slot(fields) } });

test('escapes design text without introducing Angular or HTML syntax', () => {
  const code = evaluate('button', button({ Label: '<img src=x> {{danger}} @if & "\'' }));

  assert.match(code, /&lt;img src=x&gt;/);
  assert.match(code, /\{\{ '\{' \}\}/);
  assert.doesNotMatch(code, /\{\{danger\}\}/);
  assert.match(code, /&#64;if &amp; &quot;&#39;/);
});

test('maps all button variants, priorities and interactive states to valid inputs', () => {
  for (const Variant of [ 'Label only', 'Back icon', 'Right icon', 'Icon only' ]) {
    for (const Priority of [ 'Primary', 'Secondary', 'Status' ]) {
      for (const State of [ 'Rest', 'Hover', 'Active', 'Focus', 'Disabled' ]) {
        const code = evaluate('button', button({
          Variant, Priority, State, 'Full width': 'True', 'Is loading': true,
        }));

        assert.match(code, /Continue/);
        assert.doesNotMatch(code, /priority="status"/);
        assert.equal(code.includes('<lg-icon'), Variant === 'Right icon' || Variant === 'Icon only');
        assert.equal(code.includes('[disabled]="true"'), State === 'Disabled');
        assert.equal(code.includes('[backIcon]="true"'), Variant === 'Back icon');
      }
    }
  }
});

test('unknown variants and missing children fail explicitly', () => {
  assert.throws(() => evaluate('button', button({ Priority: 'Unknown' })), /Unsupported/);
  assert.throws(() => evaluate('button-group', instance({ 'Has secondary button': false })), /Missing/);
});

test('unmapped icon assets expose an application binding, not a guessed layer name', () => {
  const node = button({ Variant: 'Right icon' });

  node.getPropertyValue = () => 'unmapped-asset';
  const code = evaluate('button', node);

  assert.match(code, /Supply the Canopy icon name/);
  assert.match(code, /\[name\]="iconName"/);
  assert.doesNotMatch(code, /name="Fixture"/);
});

test('button groups honour secondary visibility without inventing orientation inputs', () => {
  assert.doesNotMatch(evaluate('button-group', buttonGroup(false)), /Cancel|orientation/);
  assert.match(evaluate('button-group', buttonGroup()), /Cancel/);
});

test('banner and inline message preserve all statuses, text, links and icon visibility', () => {
  for (const name of [ 'banner', 'inline-message' ]) {
    for (const Status of [ 'Info', 'Success', 'Warning', 'Error', 'Generic' ]) {
      for (const hasIcon of [ true, false ]) {
        const code = evaluate(name, instance({
          Status, Message: 'Read this', 'Has Icon': hasIcon, 'Has Link': true,
        }, { 'Info icon': globe(), 'Generic icon': globe(), Link: link('Details') }));

        assert.match(code, new RegExp(`status="${Status.toLowerCase()}"`));
        assert.match(code, /Read this/);
        assert.match(code, /Details/);
        assert.equal(code.includes('[showIcon]="true"'), hasIcon);
      }
    }
  }
});

test('validation distinguishes informational messages from the separate error component', () => {
  for (const status of [ 'Info', 'Success', 'Warning' ]) {
    assert.match(evaluate('validation', validation(status)), new RegExp(`status="${status.toLowerCase()}"`));
  }

  assert.match(evaluate('error-message', validation()), /status="error"/);
});

test('standalone radios have a required group; grouped options do not create nested groups', () => {
  assert.equal((evaluate('radio', option(true)).match(/<lg-radio-group/g) ?? []).length, 1);
  const code = evaluate('radio-group', group(true, [
    option(true), option(true, { 'Is selected': true, Scale: 'SM', 'Has hint': true }),
  ], { Orientation: 'Inline', 'Is error': 'True', 'Has validation message': true }));

  assert.equal((code.match(/<lg-radio-group/g) ?? []).length, 1);
  assert.equal((code.match(/<lg-radio-button/g) ?? []).length, 2);
  assert.match(code, /\[value\]="&quot;option-2&quot;"/);
  assert.match(code, /size="sm"/);
  assert.match(code, /status="error"/);

  assert.throws(() => evaluate('radio-group', group(true, [
    option(true, { 'Is selected': true }), option(true, { 'Is selected': true }),
  ])), /more than one selected/);
});

test('checkbox selection belongs to the group, with unique values even for repeated labels', () => {
  const code = evaluate('checkbox-group', group(false, [
    option(false, { 'Is selected': true }), option(false, { 'Is selected': true }),
  ]));

  assert.match(code, /\[value\]="\[&quot;option-1&quot;,&quot;option-2&quot;\]"/);
  assert.doesNotMatch(code, /\[checked\]/);
  assert.match(evaluate('checkbox', option(false, { 'Is selected': true, State: 'Disabled' })), /\[checked\]="true"/);
  assert.match(evaluate('radio', option(true, { State: 'Disabled' })), /\[_disabled\]="true"/);
});

test('breadcrumb variants keep the current page unlinked and collapse middle ancestors', () => {
  for (const Variant of [ 'Full path', 'Back only' ]) {
    for (const Context of [ 'Page-level', 'Embedded' ]) {
      for (const collapsed of [ 'False', 'True' ]) {
        const code = evaluate('breadcrumb', instance({
          Variant, Context, 'Is collapsed': collapsed, 'Has second level': true,
          'Has third level': true, 'Bottom level label': 'Current page',
        }, { 'Top level link': link(), 'Second level link': link(), 'Third level link': link() }));

        assert.equal(code.includes('Current page'), Variant === 'Full path');
        assert.equal(code.includes('<lg-breadcrumb-item-ellipsis'), Variant === 'Full path' && collapsed === 'True');

        if (Variant === 'Full path') {
          assert.match(code, /<lg-breadcrumb-item>Current page<\/lg-breadcrumb-item>/);
        } else {
          assert.doesNotMatch(code, /<lg-breadcrumb-item/);
          assert.match(code, /caret-left/);
        }
      }
    }
  }
});

const menuItem = (label, Variant = 'Menu item') => instance({
  Label: label, Variant, 'Has notification badge': false,
}, { Icon: globe() }, { connection: 'canopy-header-menu-item' });

test('header preserves primary/account content across both expanded previews and responsive projections', () => {
  for (const expanded of [ 'False', 'True' ]) {
    const code = evaluate('header', instance({ 'Is expanded': expanded }, {
      'Logo (LG - XXL)': instance({ 'Is cobranded': 'True' }),
    }, { slots: {
      'Nav items': slot([ menuItem('Products') ]),
      [expanded === 'True'
        ? 'Account menu (LG - XXL)2'
        : 'Account menu (LG - XXL)']:
        slot([ menuItem('Account', 'Account button LG') ]),
    } }));

    assert.match(code, /lgPrimaryNavItem/);
    assert.match(code, /lgPrimaryNavMobileItem/);
    assert.match(code, /lgAccountMenuMobileItem/);
    assert.match(code, /Products/);
    assert.match(code, /Account/);
    assert.match(code, /cobrandedLogoSrc/);
    assert.doesNotMatch(code, /isExpanded|showResponsiveMenu/);
  }

  for (const value of [ 'Menu item', 'Account button LG', 'Account button SM' ]) {
    evaluate('header-menu-item', menuItem('Menu', value));
  }
});

test('content-area variants use only supported variants and preserve header/footer composition', () => {
  for (const Variant of [ 'Default', 'Child', 'Form journey', 'Side nav' ]) {
    const menuProperties = Object.fromEntries(Array.from({ length: 10 }, (_, index) =>
      [ index === 2
        ? 'Show menu item3'
        : `Show menu item ${index + 1}`, index === 0 ]));
    const menu = instance(menuProperties, {
      'Link menu item 1': instance({
        'Has secondary label': 'True', 'Is Bold': 'True', 'Has icon left': false,
        'Has icon right': false, 'Primary label': 'Overview', 'Secondary label': 'Details',
        'Has notification badge': false,
      }),
    });
    const code = evaluate('content-area', instance({
      Variant, 'Has header': true, 'Has footer': true, 'Has secondary button': true,
    }, {
      Header: instance({ Variant: Variant === 'Child'
        ? 'Heading text'
        : 'Breadcrumb' }, {
        Heading: heading('Section title'), Link: link('Back'),
      }),
      Footer: instance({}, { 'Button group': buttonGroup() }),
      'Link menu': menu, Button: button(),
    }, { slots: { Content: slot([], [ { type: 'CODE', code: '<p>Content</p>' } ]) } }));

    assert.match(code, /<p>Content<\/p>/);
    assert.doesNotMatch(code, /variant="child"|variant="side-nav"/);

    if (Variant === 'Child') {
      assert.match(code, /\[headingLevel\]="2"/);
    }

    if (Variant === 'Form journey') {
      assert.match(code, /lg-content-area-footer/);
    }

    if (Variant === 'Side nav') {
      assert.match(code, /Overview/);
    }
  }
});

test('footer retains optional regions, text and one responsive logo set', () => {
  for (const optional of [ true, false ]) {
    const socials = Object.fromEntries([ 'email', 'facebook', 'instagram', 'linkedin', 'threads', 'tiktok', 'x', 'youtube' ]
      .map(name => [ name, globe() ]));
    const code = evaluate('footer', instance({
      'Has social links': optional, 'Has stickers': optional, 'Has footnote': optional,
      'Copyright text': 'Copyright & Company', 'Footnote text': 'Footnote',
    }, socials, { slots: {
      Links: slot([ link('Privacy') ]),
      'Logos (MD - XXL)': slot([], [ { type: 'INSTANCE', symbolId: 'logo' } ]),
      'Stickers (MD - XXL)': slot([], [ { type: 'INSTANCE', symbolId: 'sticker' } ]),
    } }));

    assert.match(code, /Privacy/);
    assert.match(code, /Copyright &amp; Company/);
    assert.equal(code.includes('<lg-footer-footnote'), optional);
    assert.equal(code.includes('<lg-footer-social'), optional);
    assert.equal((code.match(/<lg-footer-logo/g) ?? []).length, 1);
  }
});

test('content-area tab headers remain in a projected region', () => {
  const code = evaluate('content-area', instance({ Variant: 'Child' }, {
    Header: instance({ Variant: 'Tabs' }, {
      'Tab bar': instance({ 'Has tab 3': false, 'Has tab 4': false, 'Has tab 5': false }, {
        'Tab 1': instance({ State: 'Active', Label: 'First' }),
        'Tab 2': instance({ State: 'Rest', Label: 'Second' }),
      }),
    }),
  }, { slots: { Content: slot([], [ { type: 'CODE', code: '<p>Body</p>' } ]) } }));

  assert.doesNotMatch(code, /lg-content-area-header/);
  assert.match(code, /<lg-content-area-content>\s*<lg-tab-nav-bar>/);
  assert.match(code, /\[isActive\]="true"/);
  assert.match(code, /First/);
  assert.match(code, /Second/);
});

test('notice derives status from its pictogram and validates the action wrapper', () => {
  for (const Status of [ 'Default', 'Success', 'Warning', 'Error' ]) {
    for (const actions of [ buttonGroup(), button(), link() ]) {
      const code = evaluate('notice', instance({ 'Has actions': true }, {
        Pictogram: instance({ Status }, { Pictogram: instance({}, {}, {
          symbolId: 'cb75cc07541bbe6f216be2925f54de155bc9c8ea',
        }) }),
        Actions: actions,
      }, { slots: { Content: slot([ heading('Notice heading'), paragraph() ]) } }));

      assert.match(code, /<lg-notice-title>Notice heading<\/lg-notice-title>/);
      assert.match(code, /<lg-notice-description>Body<\/lg-notice-description>/);
      assert.equal((code.match(/Notice heading/g) ?? []).length, 1);
      assert.match(code, /<lg-notice-action type="(button|button-group|link)">/);
    }
  }
});

test('notice preserves mixed slot content with different or absent connection identifiers', () => {
  const title = instance({ Text: 'Actual title', 'Heading level': 'h2' }, {}, { connection: 'other-heading-id' });
  const description = instance({ Text: 'Actual description' });

  description.name = 'Paragraph';
  const custom = instance({}, {}, { connection: 'custom-component' });
  const content = slot([ title, description, custom ], [
    { type: 'CODE', code: 'Intro text' },
    { type: 'INSTANCE', guid: title.id },
    { type: 'CODE', code: 'Between text' },
    { type: 'INSTANCE', guid: description.id },
    { type: 'INSTANCE', guid: custom.id, resultSections: [ { type: 'CODE', code: '<strong>Custom content</strong>' } ] },
  ]);
  const code = evaluate('notice', instance({ 'Has actions': false }, {
    Pictogram: instance({ Status: 'Default', Pictogram: '12870:37385' }),
  }, { slots: { Content: content } }));

  assert.match(code, /<lg-notice-title>Actual title<\/lg-notice-title>/);
  assert.match(code, /<lg-notice-description>Actual description<\/lg-notice-description>/);
  const labels = [ 'Intro text', 'Actual title', 'Between text', 'Actual description', 'Custom content' ];

  for (const [ index, label ] of labels.entries()) {
    assert.equal(code.split(label).length - 1, 1, `${label} must be preserved exactly once`);

    if (index > 0) {
      assert.ok(code.indexOf(labels[index - 1]) < code.indexOf(label));
    }
  }
});

test('notice keeps opaque slot sections rather than expanding or discarding them', () => {
  const code = evaluate('notice', instance({ 'Has actions': false }, {
    Pictogram: instance({ Status: 'Default', Pictogram: '12870:37385' }),
  }, { slots: { Content: slot([ heading(), paragraph() ], [ { type: 'SLOT', propertyName: 'Content' } ]) } }));

  assert.match(code, /<lg-notice-description><span>Unexpanded Figma content<\/span><\/lg-notice-description>/);
  assert.doesNotMatch(code, /<lg-notice-title>/);
});

test('notice recognises supported action properties without relying on connection identifiers', () => {
  for (const [ actions, expected ] of [
    [ buttonGroup(), 'button-group' ], [ button(), 'button' ], [ link(), 'link' ],
  ]) {
    actions.codeConnectId = () => 'different-connection-id';
    const code = evaluate('notice', instance({ 'Has actions': true }, {
      Pictogram: instance({ Status: 'Default', Pictogram: '12870:37385' }),
      Actions: actions,
    }, { slots: { Content: slot([ heading(), paragraph() ]) } }));

    assert.match(code, new RegExp(`<lg-notice-action type="${expected}">`));
  }
});

test('notice resolves unconnected pictogram assets from their swap property, without a child handle', () => {
  for (const [ reference, expected ] of [
    [ '12870:37385', 'globe' ],
    [ '12870:34923', 'confirm' ],
    [ '12870:43107', 'warning' ],
    [ '12870:42478', 'denied' ],
    [ '12870:37363', 'thumbs-up' ],
    [ '12870:37380', 'message-sent' ],
    [ '12870:42483', 'offline' ],
    [ '12870:43112', 'thumbs-down' ],
    [ 'custom-asset', null ],
  ]) {
    const pictogram = instance({ Status: 'Default', Pictogram: reference });

    pictogram.getInstanceSwap = () => errorHandle;
    const code = evaluate('notice', instance({ 'Has actions': false }, {
      Pictogram: pictogram,
    }, { slots: { Content: slot([ heading(), paragraph() ]) } }));

    if (expected) {
      assert.match(code, new RegExp(`<lg-pictogram name="${expected}"`));
    } else {
      assert.match(code, /<lg-pictogram \[name\]="pictogramName"/);
    }
  }
});

test('swapped icons do not require a connected asset instance', () => {
  const node = button({ Variant: 'Right icon', Icon: '12870:37268' });

  node.getInstanceSwap = () => undefined;
  assert.match(evaluate('button', node), /<lg-icon name="globe"/);
});

test('progress uses application-owned steps rather than parsing unrelated Figma text', () => {
  const code = evaluate('progress-indicator', instance({
    'Journey title': 'Application', 'Has progress': false,
  }, { Heading: heading('Details') }));

  assert.match(code, /\[value\]="currentStep"/);
  assert.match(code, /\[max\]="totalSteps"/);
  assert.match(code, /\[showProgressBar\]="false"/);
  assert.match(code, /Details/);
});

test('generated markup compiles against the actual standalone Angular API', () => {
  fs.mkdirSync(path.join(__dirname, '../node_modules/.cache'), { recursive: true });
  const directory = fs.mkdtempSync(path.join(__dirname, '../node_modules/.cache/code-connect-'));

  try {
    const names = [ ...new Set(examples.flatMap(example => example.imports)) ];
    const bindings = `
      iconName = 'globe' as const; pictogramName = 'globe' as const; totalSteps = 5; currentStep = 1;
      readonly BreadcrumbVariant = BreadcrumbVariant;
      linkHref = ''; topLevelHref = ''; secondLevelHref = ''; thirdLevelHref = '';
      logoSrc = ''; logoAlt = ''; homeHref = ''; navHref = ''; accountHref = '';
      cobrandedLogoSrc = ''; cobrandedLogoAlt = ''; cobrandedLogoHref = '';
      notificationAccessText = ''; menuItemHref = ''; footerLinkHref = '';
      backHref = ''; tabHref = ''; sideNavHref = '';
      sideNavRightIcon = 'arrow-right' as const;
      footerLogos = [{src: '', alt: ''}];
      socialHrefs = {email: '', facebook: '', instagram: '', linkedin: '', threads: '', tiktok: '', x: '', youtube: ''};
    `;

    fs.writeFileSync(path.join(directory, 'examples.ts'), `
      import {Component} from '@angular/core';
      import {${names.join(',')}} from '@legal-and-general/canopy';
      @Component({selector: 'code-connect-examples', imports: [${names.filter(name => name !== 'BreadcrumbVariant').join(',')}],
        templateUrl: './examples.html'})
      export class Examples {${bindings}}
    `);

    fs.writeFileSync(path.join(directory, 'examples.html'), examples.map(example => example.code).join('\n'));

    fs.writeFileSync(path.join(directory, 'tsconfig.json'), JSON.stringify({
      extends: path.resolve(__dirname, '../tsconfig.json'),
      compilerOptions: { noEmit: true, skipLibCheck: true, noUnusedLocals: false, types: [] },
      angularCompilerOptions: {
        strictTemplates: true,
        extendedDiagnostics: { checks: { unusedStandaloneImports: 'suppress' } },
      },
      files: [ './examples.ts' ], include: [],
    }));

    execFileSync(process.execPath, [
      path.resolve(__dirname, '../node_modules/@angular/compiler-cli/bundles/src/bin/ngc.js'),
      '-p', path.join(directory, 'tsconfig.json'),
    ], { stdio: 'pipe' });
  } catch (error) {
    throw new Error(error.stderr?.toString() || error.message);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test('generated controls initialise correctly and text stays literal at runtime', async () => {
  const { JSDOM } = require('jsdom');
  const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost' });
  const globals = [ 'window', 'document', 'Node', 'HTMLElement', 'Element', 'Event', 'getComputedStyle' ];
  const previous = new Map(globals.map(name => [ name, Object.getOwnPropertyDescriptor(globalThis, name) ]));

  for (const name of globals) {
    Object.defineProperty(globalThis, name, { configurable: true, value: dom.window[name] });
  }

  await import('@angular/compiler');
  const { Component, provideZonelessChangeDetection } = await import('@angular/core');
  const { TestBed } = await import('@angular/core/testing');
  const { BrowserTestingModule, platformBrowserTesting } = await import('@angular/platform-browser/testing');
  const canopy = await import('../dist/canopy/fesm2022/legal-and-general-canopy.mjs');

  TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());

  try {
    const code = [
      evaluate('radio-group', group(true, [ option(true), option(true, { 'Is selected': true }) ])),
      evaluate('checkbox-group', group(false, [ option(false, { 'Is selected': true }), option(false) ])),
      evaluate('button', button({ Label: '{{danger}} @if <literal>' })),
    ].join('\n');
    const Host = Component({
      selector: 'code-connect-runtime',
      template: code,
      imports: [
        canopy.LgRadioGroupComponent, canopy.LgRadioButtonComponent, canopy.LgCheckboxGroupComponent,
        canopy.LgToggleComponent, canopy.LgHintComponent, canopy.LgValidationComponent, canopy.LgButtonComponent,
      ],
    })(class RuntimeHost {});

    TestBed.configureTestingModule({ imports: [ Host ], providers: [ provideZonelessChangeDetection() ] });
    const fixture = TestBed.createComponent(Host);

    fixture.detectChanges();
    const root = fixture.nativeElement;

    assert.deepEqual(Array.from(root.querySelectorAll('input[type="radio"]'), input => input.checked), [ false, true ]);
    assert.deepEqual(Array.from(root.querySelectorAll('input[type="checkbox"]'), input => input.checked), [ true, false ]);
    assert.equal(root.querySelector('button').textContent.trim(), '{{danger}} @if <literal>');
    fixture.destroy();
  } finally {
    TestBed.resetTestEnvironment();

    for (const [ name, descriptor ] of previous) {
      if (descriptor) {
        Object.defineProperty(globalThis, name, descriptor);
      } else {
        delete globalThis[name];
      }
    }

    dom.window.close();
  }
});
