# Figma Code Connect

Canopy uses Figma's framework-agnostic [Code Connect templates](https://developers.figma.com/docs/code-connect/quickstart-guide/)
with the **Angular** label and **HTML** syntax highlighting.
`language` controls the generated snippet's highlighting, not the language of the
`.figma.ts` template. The design library is [Canopy Core](https://www.figma.com/design/FveBgdquAdUyB26zut7z9z/Canopy-Core).

## Setup and validation

From the repository root:

```bash
nvm use
npm ci
npm run build
npm run code-connect:check
npm run code-connect:parse
npm run code-connect:test
npx eslint code-connect
```

The [configuration](../figma.config.json) discovers all `code-connect/*.figma.ts`
entries. These are active templates, not static starters. Each entry has the real
component/component-set URL and a unique `canopy-*` identifier.

The check strictly type-checks templates and shared rendering helpers.
The tests execute mappings with representative Figma handles, exercise variant and
selection behaviour, compile generated snippets against the built Canopy Angular
API with strict template checking, and initialise generated controls in Angular.
They run offline: they do not prove that mappings have been published or evaluated
inside Figma. Run the build first to supply the public Angular API.

[code-connect/tsconfig.json](../code-connect/tsconfig.json) isolates Figma's types
from library and application builds. `skipLibCheck` works around Code Connect
2.1.0's declarations combining an export assignment with named exports; template
code is still strictly checked.

## Connected components

| Figma component | Main node | Angular component |
| --- | --- | --- |
| Header | `6763:11264` | `LgHeaderComponent` |
| Banner | `4625:2612` | `LgBannerComponent` |
| Breadcrumb | `6730:267989` | `LgBreadcrumbComponent` |
| Content area | `3708:495` | `LgContentAreaComponent` |
| Footer | `5971:30015` | `LgFooterComponent` |
| Progress indicator | `10184:10476` | `LgProgressIndicatorComponent` |
| Radio group | `6226:25618` | `LgRadioGroupComponent` |
| Radio | `5359:15167` | `LgRadioButtonComponent`, inside a required radio group |
| Checkbox group | `6226:25646` | `LgCheckboxGroupComponent` |
| Checkbox | `5379:8519` | `LgToggleComponent`, using `lg-checkbox` |
| Validation message | `10836:32989` | `LgValidationComponent` |
| Button group | `3598:2409` | `LgButtonGroupComponent` |
| Button | `3598:2416` | `LgButtonComponent` |
| Notice | `9718:31662` | `LgNoticeComponent` |
| Inline message | `4619:8774` | `LgAlertComponent` |

Five supporting entries connect Error message (`6443:31050`), Link (`3601:303`),
Heading (`3601:1189`), Paragraph (`3601:1202`) and Header/Menu item (`3601:859`).
Publish these alongside the requested components: parent mappings inspect connected
slot children by their Angular identifiers. The Link entry emits a native anchor,
not a fictitious Canopy link component.

Text, supported booleans and variants come from Figma properties or named text
layers. Shared helpers escape HTML and keep Angular-looking design text literal.
Missing required children and unsupported mapped variants throw explicit errors.
Freeform content and unmapped slot sections remain Figma content pills; review
their Angular connections before copying a complete composed example.

## Consuming the snippets

Figma snippets contain **Angular template markup only**. Copy them into the
consuming component's `.html` file. They deliberately omit Code Connect's
top-level `imports` metadata because Figma's HTML renderer turns that metadata
into `<script>` blocks, which do not belong in an Angular template.

### TypeScript setup

Import the required Canopy symbols in the consuming component's **`.ts` file**,
and register standalone components and directives in `@Component.imports`.
For example, for a radio group:

```ts
import { Component } from '@angular/core';
import {
  LgHintComponent,
  LgRadioButtonComponent,
  LgRadioGroupComponent,
  LgValidationComponent,
} from '@legal-and-general/canopy';

@Component({
  selector: 'app-example',
  imports: [
    LgRadioGroupComponent,
    LgRadioButtonComponent,
    LgHintComponent,
    LgValidationComponent,
  ],
  templateUrl: './example.component.html',
})
export class ExampleComponent {}
```

Use the following reference for other snippets. Import each listed symbol from
`@legal-and-general/canopy` and register the components/directives actually used
by the selected variant. Conditional slots can require additional registrations.

| Snippet | Canopy TypeScript imports |
| --- | --- |
| Header | `LgHeaderComponent`, `LgHeaderLogoComponent`, `LgPrimaryNavComponent`, `LgPrimaryNavListItemComponent`, `LgPrimaryNavItemDirective`, `LgPrimaryNavMobileItemDirective`, `LgAccountMenuComponent`, `LgAccountMenuListItemComponent`, `LgAccountMenuItemDirective`, `LgAccountMenuItemLabelComponent`, `LgAccountMenuMobileItemDirective`, `LgLinkMenuItemComponent`, `LgLinkMenuItemTextComponent`, `LgNotificationBadgeComponent`, `LgIconComponent` |
| Banner | `LgBannerComponent`, `LgIconComponent` |
| Breadcrumb | `LgBreadcrumbComponent`, `LgBreadcrumbItemComponent`, `LgBreadcrumbItemEllipsisComponent`, `LgIconComponent`, `BreadcrumbVariant` |
| Content area | `LgContentAreaComponent`, `LgContentAreaHeaderComponent`, `LgContentAreaTitleComponent`, `LgContentAreaContentComponent`, `LgContentAreaFooterComponent`, `LgButtonGroupComponent`, `LgButtonComponent`, `LgIconComponent`, `LgLinkMenuComponent`, `LgLinkMenuItemComponent`, `LgLinkMenuItemTextComponent`, `LgNotificationBadgeComponent`, `LgTabNavBarComponent`, `LgTabNavBarLinkDirective` |
| Footer | `LgFooterComponent`, `LgFooterNavComponent`, `LgFooterNavItemComponent`, `LgFooterLogoComponent`, `LgFooterCopyrightComponent`, `LgFooterStickersComponent`, `LgFooterFootnoteComponent`, `LgFooterSocialComponent`, `LgIconComponent` |
| Progress indicator | `LgProgressIndicatorComponent`, `LgProgressHeaderComponent` |
| Radio group / radio | `LgRadioGroupComponent`, `LgRadioButtonComponent`, `LgHintComponent`, `LgValidationComponent` |
| Checkbox group / checkbox | `LgCheckboxGroupComponent`, `LgToggleComponent`, `LgHintComponent`, `LgValidationComponent` |
| Validation / error message | `LgValidationComponent` |
| Button group | `LgButtonGroupComponent`, `LgButtonComponent`, `LgIconComponent` |
| Button | `LgButtonComponent`, `LgIconComponent` |
| Notice | `LgNoticeComponent`, `LgNoticeTitleComponent`, `LgNoticeDescriptionComponent`, `LgNoticeActionComponent`, `LgPictogramComponent`, `LgButtonGroupComponent`, `LgButtonComponent`, `LgIconComponent` |
| Inline message | `LgAlertComponent`, `LgIconComponent` |
| Link | `LgIconComponent` when an icon is shown; the anchor is native HTML |
| Heading | `LgHeadingComponent` |
| Paragraph | None; uses native HTML |
| Header menu item | `LgPrimaryNavListItemComponent`, `LgPrimaryNavItemDirective`, `LgAccountMenuListItemComponent`, `LgAccountMenuItemDirective`, `LgAccountMenuItemLabelComponent`, `LgIconComponent`, `LgNotificationBadgeComponent` |

Do not add enums to `@Component.imports`. For breadcrumb examples, expose the
imported enum as a field in the consuming component's `.ts` class:

```ts
readonly BreadcrumbVariant = BreadcrumbVariant;
```

### Application bindings

Some design information cannot supply an application value. Snippets deliberately
use named bindings rather than fabricated URLs, handlers or asset filenames:

- Links use `linkHref`, ancestor-specific breadcrumb destinations, `navHref`,
  `accountHref`, `menuItemHref`, `footerLinkHref`, `backHref`, `tabHref` or
  `sideNavHref`. Replace repeated navigation bindings with each item's real route.
- Header logos require `logoSrc`, `logoAlt`, `homeHref` and, when cobranded,
  `cobrandedLogoSrc`, `cobrandedLogoAlt`, `cobrandedLogoHref`.
- Footer logos require `footerLogos`, an array of `{ src, alt }` assets corresponding
  to the desktop Logos slot. Social destinations use `socialHrefs.email`,
  `.facebook`, `.instagram`, `.linkedin`, `.threads`, `.tiktok`, `.x`, `.youtube`.
  Review accessible social labels for your application.
- Known icon/pictogram swap references (node IDs or component keys) map to verified
  Canopy names. Asset mappings read the raw swap property rather than requiring
  the asset to have its own Code Connect mapping or an executable child handle. An unmapped
  asset uses an explicit application binding: `iconName`, `pictogramName` or
  `sideNavRightIcon`. Type these as `IconName` or `PictogramName` from Canopy.
  Supply a valid Canopy name; a layer named "Icon" is not an
  icon identifier. Notification badges require meaningful `notificationAccessText`.
- Progress uses `currentStep` and `totalSteps`. Canopy derives both the step label
  and percentage from these values. Figma's independent free-text Step label and
  preview percentage are intentionally not parsed or forced into conflicting
  values.
- Generated option values (`option-1`, etc.) distinguish repeated labels. Replace
  them with domain values when wiring a form. Groups own selection, so grouped
  radios never contain nested radio groups and grouped checkboxes do not compete
  with individual `checked` bindings.

## Design and runtime differences

- Hover, focus, expansion, wrapping, breakpoints and error styling are generally
  controlled by CSS, interaction or Angular forms, not invented component inputs.
  Disabled buttons/options and initial selection are mapped. Option disabling uses
  the actual `_disabled` input; the `disabled` accessor is not an Angular input.
  Wire a form control and its validity/touched state to reproduce form errors.
- Buttons map Figma's Status priority to `primary`; colour/status comes from their
  containing context. There is no `priority="status"`. Back buttons use Canopy's
  own back icon, and icon-only buttons retain their accessible label.
- Button-group orientation is responsive CSS, not an `orientation` input.
- Header emits desktop and mobile navigation projections from the selected slot,
  with one responsive logo set. `Is expanded` selects the corresponding account
  slot, but does not force the menu open.
- Content area's Child and Side nav designs are compositions of the `default`
  variant; only Form journey uses `variant="form-journey"`. Tab navigation belongs
  in the content region because the header's projection does not accept a tab bar.
  Layout/breakpoint details remain application responsibilities.
- Breadcrumb's current page is text. Back only emits a back link without a
  breadcrumb item, avoiding Canopy marking that destination as the current page.
- Footer uses the desktop logo/sticker content as the canonical set; Canopy handles
  responsive sizing instead of emitting duplicate SM and MD-XXL brand assets.
- Validation maps Info, Success and Warning separately; Error message is a distinct
  design component. Notice status comes from its nested Pictogram, not a nonexistent
  root Status property. Notice recognises heading properties and Paragraph layers
  without requiring particular connection IDs. It preserves other slot sections
  in description wrappers, including free text and opaque content pills, in their
  original order. Actions must be a button, button group or link; their properties
  identify the action type even when the connection identifier differs.

## Publish

Local validation does **not** publish or replace existing Figma mappings. Existing
Javascript/React connections are not Angular coverage; these templates use the
separate **Angular** label.

Publishing requires a suitable plan and Dev or Full seat, plus a personal access
token with **Code Connect: Write** and **File content: Read** scopes. Supply
`FIGMA_ACCESS_TOKEN` securely in your local environment; never commit or paste it
into a template.

After reviewing the parsed templates and obtaining approval to publish:

```bash
npm run code-connect:publish
```

Publishing sends snippets and source/repository links to Figma. Only publish content
approved for sharing with Figma. Nothing publishes as part of the build or CI.
