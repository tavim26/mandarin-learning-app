import { useCallback, useState } from 'react';


export function useDialogTarget<T>() {
  const [state, setState] = useState<{ open: boolean; target: T | null }>({ open: false, target: null });

  const openFor = useCallback((target: T | null = null) => setState({ open: true, target }), []);
  const onOpenChange = useCallback((open: boolean) => setState((current) => ({ ...current, open })), []);

  return { isOpen: state.open, target: state.target, openFor, onOpenChange };
}