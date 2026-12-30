import { type KeyboardEvent, type ReactNode, useId, useRef, useState } from 'react';
import { resolveStyles, type StyleOverride } from '@maelstrom-futurism/core';

import { count, panel, sideLayout, sideList, tab, tabList } from './Tabs.styles';

export type TabsPlacement = 'top' | 'left' | 'right';

export interface TabItem<Id extends string = string> {
  id: Id;
  label: ReactNode;

  /** A number shown beside the label */
  count?: number;

  disabled?: boolean;

  /** Shown while this tab is active, and unmounted otherwise. Leave it out to
   *  render the content yourself from `onChange`. */
  content?: ReactNode;
}

export interface TabsProps<Id extends string = string> {
  items: TabItem<Id>[];

  /** The active tab (controlled) */
  value?: Id;

  /** The initially active tab (uncontrolled). Defaults to the first enabled tab. */
  defaultValue?: Id;

  onChange?: (id: Id) => void;

  /** Where the tabs sit relative to their content. Defaults to `top`. */
  placement?: TabsPlacement;

  /** Accessible name for the list of tabs */
  'aria-label'?: string;

  /** Style override targeting the list of tabs. */
  styles?: StyleOverride;

  /** className applied to the outer container */
  className?: string;
}

const Tabs = <Id extends string>({
  items,
  value,
  defaultValue,
  onChange,
  placement = 'top',
  'aria-label': ariaLabel,
  styles,
  className,
}: TabsProps<Id>): ReactNode => {
  const baseId = useId();
  const tabRefs = useRef(new Map<Id, HTMLButtonElement>());
  const [internalValue, setInternalValue] = useState(defaultValue ?? items.find(item => !item.disabled)?.id);

  const activeId = value ?? internalValue;
  const activeItem = items.find(item => item.id === activeId);
  const tabStopId = activeItem && !activeItem.disabled ? activeId : items.find(item => !item.disabled)?.id;
  const hasPanel = activeItem?.content !== undefined;
  const tabId = (id: Id) => `${baseId}-tab-${id}`;
  const panelId = `${baseId}-panel`;
  const side = placement === 'top' ? undefined : placement;

  const activate = (id: Id) => {
    if (id === activeId) return;
    setInternalValue(id);
    onChange?.(id);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    // Leaves browser shortcuts alone, such as Alt+Left to go back.
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    const enabled = items.filter(item => !item.disabled);
    const current = enabled.findIndex(item => tabRefs.current.get(item.id) === event.target);
    if (current === -1) return;

    const targets: Record<string, number> = {
      [side ? 'ArrowDown' : 'ArrowRight']: (current + 1) % enabled.length,
      [side ? 'ArrowUp' : 'ArrowLeft']: (current - 1 + enabled.length) % enabled.length,
      Home: 0,
      End: enabled.length - 1,
    };
    if (!(event.key in targets)) return;

    event.preventDefault();
    const { id } = enabled[targets[event.key]];
    tabRefs.current.get(id)?.focus();
    activate(id);
  };

  const listStyle = side ? sideList(side) : tabList;
  const resolvedStyles = resolveStyles(listStyle, styles);

  return (
    <div css={side && hasPanel && sideLayout(side)} className={className}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        aria-orientation={side ? 'vertical' : undefined}
        css={resolvedStyles.css}
        style={resolvedStyles.style}
        onKeyDown={handleKeyDown}
      >
        {items.map(item => {
          const isActive = item.id === activeId;
          return (
            <button
              key={item.id}
              ref={element => {
                if (element) tabRefs.current.set(item.id, element);
                else tabRefs.current.delete(item.id);
              }}
              id={tabId(item.id)}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={isActive && hasPanel ? panelId : undefined}
              tabIndex={item.id === tabStopId ? 0 : -1}
              disabled={item.disabled}
              css={tab}
              onClick={() => activate(item.id)}
            >
              {item.label}
              {item.count !== undefined && <span css={count}>{item.count}</span>}
            </button>
          );
        })}
      </div>

      {activeItem && hasPanel && (
        <div
          key={activeItem.id}
          id={panelId}
          role="tabpanel"
          aria-labelledby={tabId(activeItem.id)}
          // biome-ignore lint/a11y/noNoninteractiveTabindex: the WAI-ARIA tabs pattern, so a panel without focusable content can be reached.
          tabIndex={0}
          css={side ? undefined : panel}
        >
          {activeItem.content}
        </div>
      )}
    </div>
  );
};

export default Tabs;
