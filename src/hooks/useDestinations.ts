import { useState, useEffect, useCallback } from 'react';
import { Destination } from '../types';
import { DUMMY_DESTINATIONS } from '../data/dummyDestinations';
import { getDestinations } from '../services/destinationService';

export function useDestinations() {
  // Gunakan DUMMY_DESTINATIONS sebagai data awal agar tidak terjadi layout shift atau layar kosong
  const [destinations, setDestinations] = useState<Destination[]>(DUMMY_DESTINATIONS);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLive, setIsLive] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDestinations = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getDestinations();
      setDestinations(res.destinations);
      setIsLive(res.isLive);
      setError(res.error || null);
    } catch (err: any) {
      setError(err?.message || 'Gagal memuat data destinasi');
      setDestinations(DUMMY_DESTINATIONS);
      setIsLive(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDestinations();
  }, [fetchDestinations]);

  return {
    destinations,
    isLoading,
    isLive,
    error,
    refetch: fetchDestinations,
  };
}
