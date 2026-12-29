# Todo

Findings from a review of the unreleased 0.12.0 work, most important first.

## Behaviour changes and bugs

- [ ] **Modal clips menus and lists.** The `<dialog>` panel has `overflow-y: auto`
      ([Modal.styles.ts:29](packages/modal/src/Modal.styles.ts#L29)), so the `Combobox` list, the `DropdownButton`
      menu and `Tooltip` are cut off at the panel's edge, or make the modal scroll. 0.11 didn't clip them. Either add
      this to the upgrade notes or move the scrolling to an inner body element.
- [ ] **A consumer's `onKeyDown` turns off `DropdownButton`'s arrow keys.** `{...rest}` is spread after the
      component's own handler ([DropdownButton.tsx:139](packages/button/src/DropdownButton.tsx#L139)). Call both.
- [ ] **A consumer's `aria-describedby`/`aria-invalid` on `Select` replaces the field's own.** `{...rest}` comes
      after `{...controlProps}` ([Select.tsx:79](packages/form/src/FormComponents/Select/Select.tsx#L79)), which
      unlinks the help or validation message. Merge the ids.
- [ ] **`Combobox` discards typed text:**
  - Typing an exact label, then tabbing away, reverts to the previous value
    ([Combobox.tsx:187](packages/form/src/FormComponents/Combobox/Combobox.tsx#L187)).
  - Enter with the list open and nothing highlighted submits the form with the old value
    ([Combobox.tsx:160](packages/form/src/FormComponents/Combobox/Combobox.tsx#L160)).

  Consider committing an exact, case-insensitive label match on blur and Enter.
- [ ] **`useModal` passes `toggle` as `hide`** ([useModal.tsx:34](packages/modal/src/useModal.tsx#L34)). If two close
      paths both fire (`onCancel` then `onClose`), the second reopens the modal. Only React detaching the unmounted
      dialog's handlers prevents it today. Give `Modal` a `hide` that only ever closes.
- [ ] **A hover tooltip closes when the mouse leaves, even while its trigger has focus**
      ([Tooltip.tsx:90](packages/tooltip/src/Tooltip.tsx#L90)).

## Packaging and tooling

- [ ] **`feedback` and `tabs` `exports` don't match core's.** They use `"require": "./dist/index.js"` for an ES module
      and have no `types` condition. They got this from the template in [createPackage.js:40](bin/createPackage.js#L40),
      so fix it there as well.
- [ ] **Version sync only covers `dependencies`.** `syncInternalDependencies` ignores internal `peerDependencies` and
      `devDependencies` ([versions.js:12](bin/versions.js#L12)). None exist yet.
- [ ] **A failed build leaves other builds running.** [build.js:62](bin/build.js#L62) calls `process.exit(1)` while
      other `npm run build` children are still going.
- [ ] **`publish.js` checks build the website.** Use `build:packages` instead of `build`
      ([publish.js:100](bin/publish.js#L100)).
- [ ] **Package names go into a `RegExp` unescaped** ([vite.package.ts:24](vite.package.ts#L24)). Harmless with the
      current names.

## Code cleanliness

- [ ] Type `FIELD_TYPES` as `React.ElementType[]` instead of `unknown[]` ([Form.tsx:9](packages/form/src/Form.tsx#L9)).
- [ ] `Tabs`: find tabs with refs rather than `document.getElementById`.
- [ ] Resolve the `useExhaustiveDependencies` warnings in `DropdownButton` and `Combobox`.

## Predates 0.12

- [x] **Light theme flashes on dark systems.** `ThemeProvider` starts as `'light'` and switches in an effect
      ([ThemeProvider.tsx:50](packages/core/lib/themes/ThemeProvider.tsx#L50)). Pick the scheme in the state
      initialiser.
- [x] **Ripple cleanup isn't debounced.** `debounce(cleanUp, 1500)` is recreated every render
      ([Button.tsx:119](packages/button/src/Button.tsx#L119)), so it acts like a plain `setTimeout`.
- [x] **A consumer's `onMouseDown` turns off `Button`'s ripple, and a consumer's `onClick` stops `ZoomableImage`
      opening.** `{...rest}` is spread after the component's own handler.
- [x] **Peer ranges differ.** `button` requires `react >= 18.3.1`; every other package accepts `>= 18.0.0`.
- ignored **Local-path dependencies remain** in the private `mf-bot-differentiator` and `mf-image-comparerator`
      (`"../core"`, `"../paper"`).
- [x] `DropdownButton` uses `items` index keys (carried over into the new `Menu`).
- [x] Resolve the `useExhaustiveDependencies` warning in `Dropdown`.
