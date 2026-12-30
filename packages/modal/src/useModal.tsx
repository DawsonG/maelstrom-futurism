import { type ReactNode, useState, useSyncExternalStore } from 'react';
import Modal, { type ModalProps } from './Modal';

export type RenderModalProps = Omit<ModalProps, 'isShowing' | 'hide'>;

interface VisibilityStore {
  subscribe: (listener: () => void) => () => void;
  get: () => boolean;
  toggle: () => void;
  hide: () => void;
}

const createVisibilityStore = (): VisibilityStore => {
  let isVisible = false;
  const listeners = new Set<() => void>();
  const set = (next: boolean) => {
    if (next === isVisible) return;
    isVisible = next;
    for (const listener of listeners) listener();
  };

  return {
    subscribe: listener => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    get: () => isVisible,
    toggle: () => set(!isVisible),
    hide: () => set(false),
  };
};

const useVisibility = ({ subscribe, get }: VisibilityStore) => useSyncExternalStore(subscribe, get, () => false);

const StoreModal = ({ store, ...props }: RenderModalProps & { store: VisibilityStore }): ReactNode => (
  <Modal {...props} isShowing={useVisibility(store)} hide={store.hide} />
);

export const useModal = (): [() => void, (props: RenderModalProps) => ReactNode, boolean] => {
  const [store] = useState(createVisibilityStore);
  // Created once per hook: a new component on each render would remount the
  // modal's children, discarding anything typed into them.
  const [renderModal] = useState(() => (props: RenderModalProps) => <StoreModal {...props} store={store} />);

  return [store.toggle, renderModal, useVisibility(store)];
};
