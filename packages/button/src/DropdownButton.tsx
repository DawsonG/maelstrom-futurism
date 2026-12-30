import { type KeyboardEvent, useEffect, useId, useRef } from 'react';
import { css as emotionCss } from '@emotion/react';
import { Icon } from '@maelstrom-futurism/icons';

import Button from './Button';
import Dropdown, { type DropdownAlign } from './Dropdown';
import type { ButtonProps } from './types';

interface DropdownItem {
  /** Unique within the menu. */
  label: string;
  onClick: () => void;
}

interface DropdownButtonProps extends Omit<ButtonProps, 'onClick'> {
  items?: DropdownItem[];

  /** Which side of the trigger button the menu aligns to. Default 'left'. */
  align?: DropdownAlign;
}

const menuStyle = emotionCss`
  width: 100%;
  overflow: hidden;
  background: var(--mf-content);
  border: var(--mf-border-width-thin) solid var(--mf-border-accent);
  border-radius: var(--mf-radius-input);
`;

const itemStyle = emotionCss`
  display: block;
  width: 100%;
  padding: 10px;
  border: 0;
  background: transparent;
  color: var(--mf-text);
  font: inherit;
  text-align: left;
  white-space: nowrap;
  cursor: pointer;

  &:hover,
  &:focus-visible {
    background: var(--mf-surface-hover);
  }

  &:active {
    background: var(--mf-surface-press);
  }

  &:focus-visible {
    outline-offset: -2px;
  }
`;

interface MenuProps {
  id: string;
  labelledBy: string;
  items: DropdownItem[];
  initialFocus: 'first' | 'last';
  /** Closes the menu and puts focus back on the trigger. */
  onClose: () => void;
}

const Menu = ({ id, labelledBy, items, initialFocus, onClose }: MenuProps) => {
  const menuRef = useRef<HTMLDivElement>(null);

  const getItems = () => Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the menu mounts each time it opens, and focuses an item once then.
  useEffect(() => {
    getItems()
      .at(initialFocus === 'last' ? -1 : 0)
      ?.focus();
  }, []);

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' || event.key === 'Tab') {
      if (event.key === 'Escape') event.preventDefault();
      onClose();
      return;
    }

    const elements = getItems();
    const current = elements.indexOf(document.activeElement as HTMLButtonElement);
    const targets: Record<string, number> = {
      ArrowDown: (current + 1) % elements.length,
      ArrowUp: (current - 1 + elements.length) % elements.length,
      Home: 0,
      End: elements.length - 1,
    };
    if (!(event.key in targets)) return;

    event.preventDefault();
    elements[targets[event.key]]?.focus();
  };

  return (
    <div ref={menuRef} id={id} role="menu" aria-labelledby={labelledBy} css={menuStyle} onKeyDown={handleKeyDown}>
      {items.map(item => (
        <button
          key={item.label}
          type="button"
          role="menuitem"
          tabIndex={-1}
          css={itemStyle}
          onClick={() => {
            // Closing first lets the item move focus elsewhere.
            onClose();
            item.onClick();
          }}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
};

const DropdownButton = ({ children, items = [], align, onKeyDown, ...rest }: DropdownButtonProps) => {
  const generatedId = useId();
  const triggerId = rest.id ?? `${generatedId}-trigger`;
  const menuId = `${generatedId}-menu`;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const initialFocus = useRef<MenuProps['initialFocus']>('first');

  return (
    <Dropdown
      align={align}
      trigger={({ isOpen, toggle }) => (
        <Button
          aria-haspopup="menu"
          aria-expanded={isOpen}
          aria-controls={isOpen ? menuId : undefined}
          onKeyDown={event => {
            onKeyDown?.(event);
            if (event.defaultPrevented || isOpen || (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')) return;
            event.preventDefault();
            initialFocus.current = event.key === 'ArrowUp' ? 'last' : 'first';
            toggle();
          }}
          {...rest}
          id={triggerId}
          ref={triggerRef}
          onClick={() => {
            initialFocus.current = 'first';
            toggle();
          }}
        >
          {children} <Icon icon="CaretDown" size={20} aria-hidden="true" />
        </Button>
      )}
    >
      {({ close }) => (
        <Menu
          id={menuId}
          labelledBy={triggerId}
          items={items}
          initialFocus={initialFocus.current}
          onClose={() => {
            close();
            triggerRef.current?.focus();
          }}
        />
      )}
    </Dropdown>
  );
};

export default DropdownButton;
