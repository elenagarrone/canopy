import figma from 'figma';

import {
  button, buttonGroup, child, escape, icon, iconName, link, slot, swap, swapReference, variant,
} from './helpers';
import type { Instance } from './helpers';

export function breadcrumb(node: Instance) {
  const context = variant(node, 'Context', { 'Page-level': 'page', Embedded: 'embedded' });
  const backOnly = variant(node, 'Variant', { 'Full path': false, 'Back only': true });
  const collapsed = variant(node, 'Is collapsed', { False: false, True: true });
  const crumb = (name: string, href: string) =>
    figma.code`<lg-breadcrumb-item>${link(child(node, name), href)}</lg-breadcrumb-item>`;
  const content = backOnly
    ? link(child(node, 'Top level link'), 'topLevelHref', figma.code`<lg-icon name="caret-left" />`)
    : figma.code`${crumb('Top level link', 'topLevelHref')}
  ${collapsed
    ? figma.code`<lg-breadcrumb-item-ellipsis />`
    : ''}
  ${!collapsed && node.getBoolean('Has second level')
    ? crumb('Second level link', 'secondLevelHref')
    : ''}
  ${node.getBoolean('Has third level')
    ? crumb('Third level link', 'thirdLevelHref')
    : ''}
  <lg-breadcrumb-item>${escape(node.getString('Bottom level label'))}</lg-breadcrumb-item>`;

  return figma.code`<lg-breadcrumb [variant]="BreadcrumbVariant.${context}">
  ${content}
</lg-breadcrumb>`;
}

function badge(node: Instance) {
  if (!node.getBoolean('Has notification badge')) {
    return '';
  }

  const notification = child(node, 'Notification badge');
  const dot = variant(notification, 'Variant', { Number: false, Dot: true });
  const count = notification.getString('Number');

  if (!dot && !/^\d+$/.test(count)) {
    throw new Error('Notification badge Number must be a non-negative integer');
  }

  return figma.code`<lg-notification-badge variant="${dot
    ? 'dot'
    : 'count'}"${dot
    ? ''
    : figma.code` count="${count}"`} [accessText]="notificationAccessText" />`;
}

export function headerItem(node: Instance) {
  const primary = variant(node, 'Variant', {
    'Menu item': true, 'Account button LG': false, 'Account button SM': false,
  });
  const tag = primary
    ? 'lg-primary-nav-list-item'
    : 'lg-account-menu-list-item';

  return figma.code`<${tag}>
  <a ${primary
    ? 'lgPrimaryNavItem'
    : 'lgAccountMenuItem'} [href]="menuItemHref">
    ${primary
    ? escape(node.getString('Label'))
    : figma.code`<lg-account-menu-item-label>${escape(node.getString('Label'))}</lg-account-menu-item-label>${icon(swapReference(node, 'Icon'))}`}
    ${badge(node)}
  </a>
</${tag}>`;
}

export function header(node: Instance) {
  const expanded = variant(node, 'Is expanded', { False: false, True: true });
  const nav = slot(node, 'Nav items');
  const account = slot(node, expanded
    ? 'Account menu (LG - XXL)2'
    : 'Account menu (LG - XXL)');
  const logo = child(node, 'Logo (LG - XXL)');
  const cobranded = variant(logo, 'Is cobranded', { False: false, True: true });
  const navItems = nav.connectedInstances.map(item => figma.code`<lg-primary-nav-list-item>
    <a lgPrimaryNavItem [href]="navHref">${escape(item.getString('Label'))}${badge(item)}</a>
  </lg-primary-nav-list-item>`);
  const accountItems = account.connectedInstances.map(item => figma.code`<lg-account-menu-list-item>
    <a lgAccountMenuItem [href]="accountHref">
      <lg-account-menu-item-label>${escape(item.getString('Label'))}</lg-account-menu-item-label>
      ${icon(swapReference(item, 'Icon'))}${badge(item)}
    </a>
  </lg-account-menu-list-item>`);
  const mobile = (item: Instance, primary: boolean) => figma.code`<a ${primary
    ? 'lgPrimaryNavMobileItem'
    : 'lgAccountMenuMobileItem'} [href]="${primary
    ? 'navHref'
    : 'accountHref'}">
    <lg-link-menu-item>
      ${primary
    ? ''
    : icon(swapReference(item, 'Icon'))}
      <lg-link-menu-item-text>${escape(item.getString('Label'))}</lg-link-menu-item-text>
      ${badge(item)}
    </lg-link-menu-item>
  </a>`;

  return figma.code`<header lg-header>
  <lg-header-logo [src]="logoSrc" [alt]="logoAlt" [href]="homeHref" />
  ${cobranded
    ? figma.code`<lg-header-logo [src]="cobrandedLogoSrc" [alt]="cobrandedLogoAlt" [href]="cobrandedLogoHref" />`
    : ''}
  <lg-primary-nav>
    ${nav.connectedInstances.length
    ? navItems
    : nav}
    ${nav.connectedInstances.map(item => mobile(item, true))}
    ${account.connectedInstances.map(item => mobile(item, false))}
  </lg-primary-nav>
  <lg-account-menu>${account.connectedInstances.length
    ? accountItems
    : account}</lg-account-menu>
</header>`;
}

export function footer(node: Instance) {
  const links = slot(node, 'Links');
  const logos = slot(node, 'Logos (MD - XXL)');
  const logoInstances = logos.filter(section => section.type === 'INSTANCE');
  const socialNames = [ 'email', 'facebook', 'instagram', 'linkedin', 'threads', 'tiktok', 'x', 'youtube' ];

  return figma.code`<footer lg-footer>
  <lg-footer-nav>
    ${links.connectedInstances.length
    ? links.connectedInstances.map(item => figma.code`<lg-footer-nav-item>${link(item, 'footerLinkHref')}</lg-footer-nav-item>`)
    : links}
  </lg-footer-nav>
  ${logoInstances.length
    ? logoInstances.map((_, index) => figma.code`<lg-footer-logo [src]="footerLogos[${index}].src" [alt]="footerLogos[${index}].alt" />`)
    : logos}
  ${node.getBoolean('Has stickers')
    ? figma.code`<lg-footer-stickers>${slot(node, 'Stickers (MD - XXL)')}</lg-footer-stickers>`
    : ''}
  <lg-footer-copyright>${escape(node.getString('Copyright text'))}</lg-footer-copyright>
  ${node.getBoolean('Has footnote')
    ? figma.code`<lg-footer-footnote>${escape(node.getString('Footnote text'))}</lg-footer-footnote>`
    : ''}
  ${node.getBoolean('Has social links')
    ? figma.code`<lg-footer-social>
    ${socialNames.map(name => figma.code`<a [href]="socialHrefs.${name}" aria-label="${name}">${icon(child(node, name))}</a>`)}
  </lg-footer-social>`
    : ''}
</footer>`;
}

function contentHeader(node: Instance) {
  const kind = variant(node, 'Variant', {
    'Heading text': 'heading', Breadcrumb: 'breadcrumb', Tabs: 'tabs',
  });

  if (kind === 'heading') {
    const heading = child(node, 'Heading');
    const level = variant(heading, 'Heading level', {
      h1: 1, h2: 2, h3: 3, h4: 4, h5: 5, h6: 6,
    });

    return figma.code`<lg-content-area-header>
  <lg-content-area-title [headingLevel]="${level}">${escape(heading.getString('Text'))}</lg-content-area-title>
</lg-content-area-header>`;
  }

  if (kind === 'breadcrumb') {
    return figma.code`<lg-content-area-header>${link(child(node, 'Link'), 'backHref')}</lg-content-area-header>`;
  }

  const tabs = child(node, 'Tab bar');

  return figma.code`<lg-tab-nav-bar>
  ${[ 1, 2, 3, 4, 5 ].filter(index => index < 3 || tabs.getBoolean(`Has tab ${index}`)).map(index => {
    const tab = child(tabs, `Tab ${index}`);
    const active = variant(tab, 'State', { Rest: false, Hover: false, Active: true });

    return figma.code`<a lgTabNavBarLink [index]="${index - 1}" [isActive]="${active}" [href]="tabHref">${escape(tab.getString('Label'))}</a>`;
  })}
</lg-tab-nav-bar>`;
}

function sideNavigation(node: Instance) {
  const menu = child(node, 'Link menu');
  const items = Array.from({ length: 10 }, (_, index) => index + 1)
    .filter(index => menu.getBoolean(index === 3
      ? 'Show menu item3'
      : `Show menu item ${index}`))
    .map(index => {
      const item = child(menu, `Link menu item ${index}`);
      const secondary = variant(item, 'Has secondary label', { False: false, True: true });
      const bold = variant(item, 'Is Bold', { False: false, True: true });
      const rightIcon = item.getBoolean('Has icon right')
        ? iconName(swapReference(item, 'Icon right'))
        : null;

      return figma.code`<a [href]="sideNavHref"><lg-link-menu-item${rightIcon === null
        ? ' [rightIcon]="null"'
        : rightIcon
          ? figma.code` rightIcon="${rightIcon}"`
          : ' [rightIcon]="sideNavRightIcon"'}>
  ${item.getBoolean('Has icon left')
    ? icon(swapReference(item, 'Icon left'))
    : ''}
  <lg-link-menu-item-text [isBold]="${bold}">${escape(item.getString('Primary label'))}</lg-link-menu-item-text>
  ${secondary
    ? figma.code`<lg-link-menu-item-text>${escape(item.getString('Secondary label'))}</lg-link-menu-item-text>`
    : ''}
  ${badge(item)}
</lg-link-menu-item></a>`;
    });

  return figma.code`<nav aria-label="Section"><lg-link-menu>${items}</lg-link-menu>
  ${node.getBoolean('Has secondary button')
    ? button(child(node, 'Button'))
    : ''}
</nav>`;
}

export function contentArea(node: Instance) {
  const kind = variant(node, 'Variant', {
    Default: 'default', Child: 'child', 'Form journey': 'form-journey', 'Side nav': 'side-nav',
  });
  const hasHeader = kind === 'child' || (kind !== 'default' && node.getBoolean('Has header'));
  const headerNode = hasHeader
    ? child(node, 'Header')
    : undefined;
  const tabs = headerNode && variant(headerNode, 'Variant', {
    'Heading text': false, Breadcrumb: false, Tabs: true,
  });

  return figma.code`<lg-content-area variant="${kind === 'form-journey'
    ? 'form-journey'
    : 'default'}">
  ${headerNode && !tabs
    ? contentHeader(headerNode)
    : ''}
  <lg-content-area-content>
    ${headerNode && tabs
    ? contentHeader(headerNode)
    : ''}
    ${kind === 'side-nav'
    ? sideNavigation(node)
    : ''}
    ${slot(node, 'Content')}
  </lg-content-area-content>
  ${kind === 'form-journey' && node.getBoolean('Has footer')
    ? figma.code`<lg-content-area-footer>${buttonGroup(child(child(node, 'Footer'), 'Button group'))}</lg-content-area-footer>`
    : ''}
</lg-content-area>`;
}

export function notice(node: Instance) {
  const pictogram = child(node, 'Pictogram');
  const status = variant(pictogram, 'Status', {
    Default: 'info', Success: 'success', Warning: 'warning', Error: 'error',
  });
  const names: Record<string, string> = {
    '12870:37385': 'globe',
    '12870:34923': 'confirm',
    '12870:43107': 'warning',
    '12870:42478': 'denied',
    '12870:37363': 'thumbs-up',
    '12870:37380': 'message-sent',
    '12870:42483': 'offline',
    '12870:43112': 'thumbs-down',
    cb75cc07541bbe6f216be2925f54de155bc9c8ea: 'globe',
    '041fdd2cf5c3156f40d9a06c7b87274cc0ddedf3': 'confirm',
    '8979429bc99af5d69ed37c8b9f64d24a3724e7a4': 'warning',
    '0791bea82f84a9e0d493a513ffc4644f28d9b418': 'denied',
    bba0350f5af9fc502ab286ad959acd0e80d875f3: 'thumbs-up',
    ffa1e6034711792a83638579457e6b9744081a8d: 'message-sent',
    '71233e0348d4a6be982aaa32ffe8cc609600f0fb': 'offline',
    e201d443faddeeebb95a344e36fa09a5113e2179: 'thumbs-down',
  };
  const name = names[swapReference(pictogram, 'Pictogram')];
  const content = slot(node, 'Content');
  const body = content.map(section => {
    const item = section.type === 'INSTANCE'
      ? content.connectedInstances.find(instance => instance.id === section.guid)
      : undefined;
    const id = item?.codeConnectId();
    const headingLevel = item?.getPropertyValue('Heading level');

    if (item && (id === 'canopy-heading' || (typeof headingLevel === 'string' && /^h[1-6]$/.test(headingLevel)))) {
      return figma.code`<lg-notice-title>${escape(item.getString('Text'))}</lg-notice-title>`;
    }

    if (item && (id === 'canopy-paragraph' || item.name === 'Paragraph')) {
      return figma.code`<lg-notice-description>${escape(item.getString('Text'))}</lg-notice-description>`;
    }

    return figma.code`<lg-notice-description>${[ section ]}</lg-notice-description>`;
  });
  let action: ReturnType<typeof figma.code> | string = '';

  if (node.getBoolean('Has actions')) {
    const actions = swap(node, 'Actions');
    const id = actions.codeConnectId();
    const type = id === 'canopy-button-group' || typeof actions.getPropertyValue('Has secondary button') === 'boolean'
      ? 'button-group'
      : id === 'canopy-button' || typeof actions.getPropertyValue('Priority') === 'string'
        ? 'button'
        : id === 'canopy-link' || typeof actions.getPropertyValue('Is external link') === 'boolean'
          ? 'link'
          : undefined;

    if (!type) {
      throw new Error('Notice Actions must be a button, button group or link');
    }

    action = figma.code`<lg-notice-action type="${type}">${type === 'button-group'
      ? buttonGroup(actions)
      : type === 'button'
        ? button(actions)
        : link(actions)}</lg-notice-action>`;
  }

  return figma.code`<lg-notice status="${status}">
  <lg-pictogram${name
    ? figma.code` name="${name}"`
    : figma.code` [name]="pictogramName"`} [hasFill]="true" />
  ${body}
  ${action}
</lg-notice>`;
}

export function progress(node: Instance) {
  return figma.code`<lg-progress-indicator [max]="totalSteps" [value]="currentStep" displayAs="step" [showProgressBar]="${node.getBoolean('Has progress')}">
  ${escape(node.getString('Journey title'))}
  <lg-progress-header>${escape(child(node, 'Heading').getString('Text'))}</lg-progress-header>
</lg-progress-indicator>`;
}
