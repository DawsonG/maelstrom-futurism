import type React from 'react';
import { createContext, useContext, useEffect, useId, useState } from 'react';
import { css } from '@emotion/react';
import { EASE_FUNCTION } from '@maelstrom-futurism/core';

interface AccordionContextValue {
  openItems: Set<string>;
  toggle: (id: string) => void;
  openByDefault: (id: string) => void;
}

const AccordionContext = createContext<AccordionContextValue | undefined>(undefined);

export interface AccordionProps {
  children?: React.ReactNode;

  /**
   * By default, items within an `Accordion` behave as an exclusive group —
   * opening one closes the rest. Pass `allowMultiple` to let more than one
   * item stay open at a time.
   */
  allowMultiple?: boolean;

  /** The open items' `value`s (controlled) */
  value?: string[];

  /** The initially open items' `value`s (uncontrolled). Items' `defaultOpen` also works. */
  defaultValue?: string[];

  /** Called with the open items' `value`s when an item is opened or closed */
  onChange?: (value: string[]) => void;

  /** className applied to the outer container */
  className?: string;
}

const accordionContainer = css`
    display: flex;
    flex-direction: column;
    border-radius: var(--mf-radius-card);
    overflow: hidden;
    border: solid var(--mf-border-width-thin) var(--mf-secondary);
`;

const Accordion = ({
  children,
  allowMultiple,
  value,
  defaultValue,
  onChange,
  className,
}: AccordionProps): React.ReactNode => {
  const [internalOpenItems, setInternalOpenItems] = useState<Set<string>>(() => new Set(defaultValue));
  const isControlled = value !== undefined;
  const openItems = isControlled ? new Set(value) : internalOpenItems;

  const toggle = (id: string) => {
    const isOpen = openItems.has(id);
    let next: Set<string>;
    if (allowMultiple) {
      next = new Set(openItems);
      if (isOpen) next.delete(id);
      else next.add(id);
    } else {
      next = isOpen ? new Set() : new Set([id]);
    }

    if (!isControlled) setInternalOpenItems(next);
    onChange?.([...next]);
  };

  const openByDefault = (id: string) => {
    if (isControlled) return;
    setInternalOpenItems(prev => {
      if (prev.has(id)) return prev;
      return allowMultiple ? new Set(prev).add(id) : new Set([id]);
    });
  };

  return (
    <AccordionContext.Provider value={{ openItems, toggle, openByDefault }}>
      <div css={accordionContainer} className={className}>
        {children}
      </div>
    </AccordionContext.Provider>
  );
};

export interface AccordionItemProps {
  /** Heading content shown in the always-visible trigger row */
  title: React.ReactNode;

  children?: React.ReactNode;

  /** Names the item in its `Accordion`'s `value`. Defaults to a generated id. */
  value?: string;

  /** Open on first render (uncontrolled) */
  defaultOpen?: boolean;

  /** Whether a standalone item is open (controlled). Inside an `Accordion`, use its `value`. */
  open?: boolean;

  /** Called when a standalone item is opened or closed */
  onOpenChange?: (open: boolean) => void;

  /** className applied to the item's outer wrapper */
  className?: string;
}

const itemContainer = css`
    border-bottom: solid var(--mf-border-width-thin) var(--mf-secondary);
    background-color: var(--mf-content);

    &:last-of-type {
        border-bottom: none;
    }
`;

const standaloneItemContainer = css`
    border-radius: var(--mf-radius-card);
    overflow: hidden;
    border: solid var(--mf-border-width-thin) var(--mf-secondary);
`;

const trigger = css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75em;
    width: 100%;
    padding: 0.9em 1.1em;
    border: none;
    background: none;
    color: var(--mf-text);
    font-size: 1rem;
    font-family: inherit;
    text-align: left;
    cursor: pointer;

    &:hover {
        background-color: var(--mf-surface-hover);
    }

    &:focus-visible {
        outline: var(--mf-border-width-thin) solid var(--mf-focus);
        outline-offset: -2px;
    }
`;

const chevron = (open: boolean) => css`
    display: inline-flex;
    flex: none;
    transform: rotate(${open ? 180 : 0}deg);
    transition: transform var(--mf-dur-fast) ${EASE_FUNCTION};
`;

const panel = (open: boolean) => css`
    display: grid;
    grid-template-rows: ${open ? '1fr' : '0fr'};
    transition: grid-template-rows var(--mf-dur-normal) ${EASE_FUNCTION};
`;

const panelInner = css`
    overflow: hidden;
    min-height: 0;
`;

const panelContent = css`
    padding: 0 1.1em 0.9em;
    color: var(--mf-text);
`;

export const AccordionItem = ({
  title,
  children,
  value,
  defaultOpen,
  open,
  onOpenChange,
  className,
}: AccordionItemProps): React.ReactNode => {
  const generatedId = useId();
  const id = value ?? generatedId;
  const context = useContext(AccordionContext);
  const [internalOpen, setInternalOpen] = useState(!!defaultOpen);
  const standaloneOpen = open ?? internalOpen;

  // biome-ignore lint/correctness/useExhaustiveDependencies: `defaultOpen` applies once; re-running on context changes would reopen closed items.
  useEffect(() => {
    if (context && defaultOpen) context.openByDefault(id);
  }, []);

  const isOpen = context ? context.openItems.has(id) : standaloneOpen;

  const handleToggle = () => {
    if (context) {
      context.toggle(id);
      return;
    }
    if (open === undefined) setInternalOpen(!standaloneOpen);
    onOpenChange?.(!standaloneOpen);
  };

  return (
    <div css={[itemContainer, !context && standaloneItemContainer]} className={className}>
      <button type="button" css={trigger} onClick={handleToggle} aria-expanded={isOpen}>
        <span>{title}</span>
        <span css={chevron(isOpen)} aria-hidden="true">
          &#9660;
        </span>
      </button>
      <div css={panel(isOpen)}>
        <div css={panelInner}>
          <div css={panelContent}>{children}</div>
        </div>
      </div>
    </div>
  );
};

export default Accordion;
