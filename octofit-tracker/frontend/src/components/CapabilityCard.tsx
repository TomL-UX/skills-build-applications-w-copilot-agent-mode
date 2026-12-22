import { useEffect, useState, type ReactNode } from 'react';

type Props<T> = {
  title: string;
  description: string;
  load: () => Promise<T>;
  isEmpty: (data: T) => boolean;
  emptyText: string;
  renderData: (data: T) => ReactNode;
};

type State<T> =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: T };

export function CapabilityCard<T>({ title, description, load, isEmpty, emptyText, renderData }: Props<T>) {
  const [state, setState] = useState<State<T>>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    setState({ status: 'loading' });

    load()
      .then((data) => {
        if (active) setState({ status: 'success', data });
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            status: 'error',
            message: error instanceof Error ? error.message : 'Unknown error',
          });
        }
      });

    return () => {
      active = false;
    };
  }, [load]);

  let content: ReactNode;
  if (state.status === 'loading') {
    content = <p role="status">Loading {title.toLowerCase()}...</p>;
  } else if (state.status === 'error') {
    content = <p role="alert">Unable to load {title.toLowerCase()}: {state.message}</p>;
  } else if (isEmpty(state.data)) {
    content = <p>{emptyText}</p>;
  } else {
    content = renderData(state.data);
  }

  return <section className="card h-100"><div className="card-body"><h2 className="h4">{title}</h2><p>{description}</p>{content}</div></section>;
}
