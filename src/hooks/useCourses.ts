/**
 * FE-201/202/203 — Hydrate la liste des prestations depuis le repository vers
 * le store (source de vérité des mutations optimistes). Renvoie l'état de
 * chargement pour <AsyncBoundary> et une fonction de rafraîchissement.
 */
import { useCallback, useEffect, useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { prestationsRepo, type PrestationFilter } from '@/data/repositories';

export function useCourses(filter: PrestationFilter = { scope: 'mine' }) {
  const setCourses = useAppStore((s) => s.setCourses);
  const courses = useAppStore((s) => s.courses);
  const [loading, setLoading] = useState(courses.length === 0);
  const [error, setError] = useState<unknown>(undefined);

  const load = useCallback(async () => {
    setError(undefined);
    try {
      const list = await prestationsRepo.list(filter);
      setCourses(list);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter.scope, filter.status]);

  useEffect(() => {
    load();
  }, [load]);

  return { courses, loading, error, refetch: load };
}
