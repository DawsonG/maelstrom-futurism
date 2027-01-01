# Changelog

## 0.12.0 (unreleased)

### Upgrading from 0.11

- **Import the fonts.** The default fonts are no longer built into the JavaScript. To keep them, add
  `import 'maelstrom-futurism/fonts.css'` (or `@maelstrom-futurism/core/fonts.css`) once in your app. Core and the
  meta package now have `exports` maps, so deep imports of files they don't list stop resolving.
- **Install `@emotion/react`** if your package manager doesn't install peer dependencies for you. It used to be bundled
  into each package.
- **Use React 18.3.1 or later.** Every package now declares `react` and `react-dom` `>= 18.3.1` as peers. They were
  misspelled before, so no range was enforced.
- **Space your own buttons.** `Button` no longer has an outer margin (it was `6px 5px 0 0`). Use `gap` on the parent, or
  the `styles` prop. Any `margin: 0` overrides can go.
- **Check `Box` and `ContentBox` padding.** `p` and `padding` used to be ignored and now work, so any you already pass
  will take effect.
- **Check anything opened on top of a `Modal`.** It's now a native `<dialog>` in the browser's top layer. Elements
  portalled to `document.body` appear behind it and can't be clicked, so render them inside the modal.
- **`Modal` markup changed.** The `role="dialog"` element is now a `<dialog>` that fills the screen and scrolls, with
  the panel inside it. There is no separate overlay element: style the backdrop with `&::backdrop`.
- **Don't rely on toast buttons during a modal.** Toasts show above an open modal, but can't be clicked until it closes.
- **Find `ZoomableImage` thumbnails as buttons in tests.** The thumbnail now has `role="button"`, so
  `getByRole('img')` no longer finds it. Use `getByRole('button', { name: alt })`.
- **Pass `id` to form fields you find by id.** `Input`, `TextArea`, `DateInput`, `DropZone`, `Checkbox` and `Radio`
  generate their ids instead of using `name` (or `name-value`), so two forms can share field names. An `id` you pass is
  used, and its label still works.
- **Check `DateInput` values that are out of range.** `minDate`, `maxDate` and `disabledDays` no longer clear the field,
  so `onChange` receives the value. It fails validation instead, which stops the form submitting.
- **`isString` is false for `new String(...)` objects.** It now narrows to `string`, rather than `string | String`.
- **Expect `DropZone` to reject picked files that don't match `accept`.** Files chosen with the picker's "All files"
  option now get the same check as dropped files, and go to `onError`.
- **Pass a boolean to `Modal`'s `isShowing`.** Its type allowed a function, which is always truthy, so the modal stayed
  open. Passing one is now a type error.
- **Import `button`, `icons`, `navbar`, `paper` and `table` from the package root.** Like the other packages, they now
  have `exports` maps, so deep imports such as `@maelstrom-futurism/table/dist/Table` stop resolving.
- **Install `@emotion/react` for `navbar`.** It's now a declared peer. `navbar` always needed it, through `layout`.

### Added

- `Select` and `Combobox` in `@maelstrom-futurism/form`. `Select` has a small size (`size="sm"`) for rows and toolbars.
  `Form` shows `onSubmitAjax` field errors on both.
- `@maelstrom-futurism/tabs`, with `Tabs` (on the top, left or right) and `SegmentedControl`.
- `@maelstrom-futurism/feedback`, with `Alert`, `ToastProvider` and `useToast`.
- Icons: `Alert`, `Check`, `Close`, `Edit`, `Eye`, `EyeOff`, `Info` and `Trash`. `Input`'s password toggle uses `Eye`
  and `EyeOff`.
- The `maelstrom-futurism` meta package re-exports `feedback`, `icons` and `tabs`.
- `Modal`: `footer` and `aria-label` props. The component returned by `useModal` accepts every `Modal` prop.
- `Button` and `LinkButton` forward their `ref`.
- `Button` accepts `type="reset"`.
- `Table`: an `emptyMessage` prop, and `getRowKey` to key rows by something stable such as an id.
- `Paper`: `PaperDirection` is exported, and `direction` also takes `'top'` or `'bottom'`, so it can be set without a
  cast.
- `ZoomableImage` opens from the keyboard with Enter or Space, and takes an `onKeyDown` prop.
- Form props: `DropZone` `required`, `CheckboxGroup` `requiredMessage`, `DateInput` `disabledDaysMessage` and
  `FormBuilder` `submitLabel`. `TextArea` takes `helpText`, `variant`, `styles`, `className` and a `ref`. `Combobox`
  passes other input attributes, such as `data-*` and `aria-describedby`, to its text field.
- The `InputProps` and `TextAreaProps` types are exported.
- `CopyButton`: `failedMessage` and `onCopyError` props, and `hasFailed` for a custom `trigger`.
- `Accordion` can be controlled with `value` and `onChange` (and opened with `defaultValue`); items take a `value` to
  name them. A standalone `AccordionItem` takes `open` and `onOpenChange`.

### Fixed

- `Modal` stays in view when the page is scrolled, and tall content scrolls the whole modal. It traps focus, closes on
  Escape, returns focus when closed, and is named by its title.
- `Modal` no longer clips a `Combobox` list, `DropdownButton` menu or `Tooltip` at the panel's edge.
- Right and bottom `Modal` drawers open flush with the screen edge.
- `Modal size="xs"` makes the panel 360px wide. It was ignored, leaving the panel as narrow as its content.
- Opening a `Modal` no longer shifts the page sideways: the body is padded by the width of the scrollbar it hides.
- `Paper` no longer crashes when its saved reading preferences hold a font or spacing it doesn't know; each unknown
  value falls back to its default, and a saved size is kept between 14 and 28px. Preferences are saved when the reader
  changes one, not every time a `Paper` mounts. Every `Paper` on the page, and in other tabs, shows a change at once.
- Package manifests: `license` is `MIT` in every package whose `LICENSE.md` is the MIT license (`icons` keeps
  `SEE LICENSE IN LICENSE.md`, for the icon artwork's attribution terms), and `mf-color` has a `LICENSE.md`. `paper` no
  longer installs `core`, which it never used. Stale `gitHead` fields are gone, and `modal` has a description.
- `useModal` no longer discards what was typed in the modal when the parent re-renders, and a second close path no
  longer reopens it.
- `Tooltip` with `trigger="click"` opens. Hover tooltips also open on keyboard focus and stay open while the trigger has
  it. Escape closes either kind without closing an enclosing `Modal`.
- `DropdownButton` has themed items, menu roles and arrow-key navigation. Escape in its menu no longer closes an
  enclosing `Modal`.
- `FormBuilder` shows its initial `values`, and shows `values` that change later. Save works on a form nobody has
  edited.
- `Form`: an `onSubmitAjax` that throws clears the field errors instead of causing an unhandled rejection, and a second
  submit while one is pending is ignored.
- `CheckboxGroup` calls `onChange` when it's uncontrolled.
- `required` on `CheckboxGroup` and `RadioGroup` stops the form submitting with nothing chosen, instead of only showing
  an asterisk.
- `Input` masks no longer read digits in the mask itself as typed: with `+1 (000) 000-0000`, typing 555 gives
  `+1 (555`.
- `<Input multiline>` keeps `helpText`, `className`, `styles`, `variant` and its `ref`.
- `forwardedRef` on `Input` and `DateInput` is set instead of being written to the DOM. It's deprecated: pass `ref`.
- `Input` and `TextArea` re-check their validity when the value is set from code or the form is reset.
- `TextArea` `autosize` works when uncontrolled.
- `Input` with `clearable` and a suffix (including the password toggle) has room for both.
- `DateInput` with `minDate` no longer clears a year as it's typed in Chrome. In a `RangeGroup`, the end field follows a
  controlled start value and keeps its own `minDate` when that's later.
- `DropZone` keeps chosen files in its file input, so a native form post sends them. Without `multiple`, it previews
  only the file it keeps, and its drag highlight no longer flickers.
- `OtpInput` cells can be typed over, and a code autofilled from a text message fills every cell.
- `Grid` lines up with its container's edges: it no longer ends 1rem short on the right, and has no card radius.
- `Container` keeps the horizontal part of its `padding` prop.
- `PageLayout` no longer adds a horizontal scrollbar when the page has a vertical one, fits the visible height on mobile,
  and fills the height the navbar leaves whatever the navbar's size.
- `Column` with `topBorder` no longer breaks its smallest breakpoint's width.
- `ThemeProvider` follows OS theme changes while the page is open, and body text uses the theme's `fonts.sans`.
- Each `createTheme` call gets its own colours, so changing one theme's `colors` or `customColors` no longer changes
  other themes or the object you passed. `ThemeProvider` leaves out, with a warning, custom colours whose name or value
  could break its CSS.
- `Button`'s ripple starts under the pointer on scrolled pages, and a press dragged off the button no longer leaves
  its ripple elements behind.
- `Button variant="link"` takes its font size from `size` and the theme, like the other variants, instead of a fixed
  16px.
- `ButtonGroup` with one button keeps its rounded corners. It has `role="group"` and passes other props, such as
  `aria-label` and `className`, to its element.
- A `style` passed to `Icon` is merged with its size and layout instead of replacing them.
- Icons no longer put duplicate ids in the page, such as `Outline` and `Layer_1` once for every icon shown.
- `CountUp` animates when its `value` changes later, shows the number without counting when reduced motion is
  preferred, and no longer crashes in browsers without `IntersectionObserver`.
- `DropZone` applies `accept` to dropped files, and a click opens one file picker instead of two.
- `Table`'s pager, density and row-action buttons no longer submit an enclosing form.
- `Table`: "Previous page" goes back one page after the data shrinks, instead of taking several clicks. A
  `defaultPageSize` missing from `pageSizeOptions` is added to the page size select. Search matches numeric columns.
  A row says when there are no records, or none match the search. Sorting no longer moves cell state, such as a
  checkbox, between rows.
- `Box` no longer writes its style props to the DOM as attributes.
- `Card` with `href` and `actions` no longer puts the actions inside its link, which was invalid HTML and made
  clicking an action follow the link. Without `href`, anchor-only props such as `target` stay off its `div`.
- `ContentBox` with `clampLines` keeps "Show less" when its children change while expanded, re-checks for overflow when
  it's resized, and gives the toggle `aria-expanded`. Its default border, and the one used with only `bg`, now render.
- `ZoomableImage` returns focus to the thumbnail when the zoom closes. The zoomed image uses `srcSet`, choosing a
  candidate for its own size rather than the thumbnail's `sizes`.
- `CopyButton` shows a failure message when copying fails, instead of an unhandled rejection (or a `TypeError` on
  pages without https). A `targetId` or `targetRef` with no element fails instead of copying the button's label, and
  each click restarts the message's timer.
- Releasing a new minor version no longer leaves apps with two copies of `core`.

## 0.11.4

- A version-only release, with no code changes.

## 0.11.3

### Fixed

- `ThemeProvider` no longer flashes the light theme on systems set to dark.
- `Button`'s ripple cleanup is debounced, and a consumer's `onMouseDown` no longer turns the ripple off.
- A consumer's `onClick` no longer stops `ZoomableImage` opening. Call `event.preventDefault()` in it to keep the image
  from zooming.
- `DropdownButton` keys its items by label rather than by position.
