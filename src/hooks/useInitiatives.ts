import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Initiative, InitiativeInput } from '@/lib/types';

type Status = 'idle' | 'loading' | 'error' | 'ready';

export function useInitiatives() {
  const [initiatives, setInitiatives] = useState<Initiative[]>([]);
  const [status, setStatus] = useState<Status>('loading');
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setStatus('loading');
    const { data, error: err } = await supabase
      .from('initiatives')
      .select('*')
      .order('start_date', { ascending: true });
    if (err) {
      setError(err.message);
      setStatus('error');
      return;
    }
    setInitiatives((data ?? []) as Initiative[]);
    setError(null);
    setStatus('ready');
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const create = useCallback(async (input: InitiativeInput) => {
    const { data, error: err } = await supabase
      .from('initiatives')
      .insert(input)
      .select()
      .single();
    if (err) throw err;
    setInitiatives((prev) =>
      [...prev, data as Initiative].sort(
        (a, b) => +new Date(a.start_date) - +new Date(b.start_date),
      ),
    );
    return data as Initiative;
  }, []);

  const update = useCallback(
    async (id: string, patch: Partial<InitiativeInput>) => {
      const { data, error: err } = await supabase
        .from('initiatives')
        .update(patch)
        .eq('id', id)
        .select()
        .single();
      if (err) throw err;
      setInitiatives((prev) =>
        prev
          .map((it) => (it.id === id ? (data as Initiative) : it))
          .sort(
            (a, b) => +new Date(a.start_date) - +new Date(b.start_date),
          ),
      );
      return data as Initiative;
    },
    [],
  );

  const remove = useCallback(async (id: string) => {
    const { error: err } = await supabase
      .from('initiatives')
      .delete()
      .eq('id', id);
    if (err) throw err;
    setInitiatives((prev) => prev.filter((it) => it.id !== id));
  }, []);

  return { initiatives, status, error, reload: load, create, update, remove };
}
