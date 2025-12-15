import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Asset, AssetUpsertInput } from '../../domain/asset';
import { deleteAsset, listAssets, upsertAsset } from '../../storage/assetsRepo';

export type UseAssetsResult = {
  assets: Asset[];
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  create: (input: AssetUpsertInput) => Promise<void>;
  update: (id: string, input: AssetUpsertInput) => Promise<void>;
  remove: (id: string) => Promise<void>;
};

export function useAssets(): UseAssetsResult {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      setIsLoading(true);
      setAssets(await listAssets());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load assets');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const create = useCallback(async (input: AssetUpsertInput) => {
    await upsertAsset(input);
    await refresh();
  }, [refresh]);

  const update = useCallback(async (id: string, input: AssetUpsertInput) => {
    await upsertAsset({ ...input, id });
    await refresh();
  }, [refresh]);

  const remove = useCallback(async (id: string) => {
    await deleteAsset(id);
    await refresh();
  }, [refresh]);

  return useMemo(
    () => ({ assets, isLoading, error, refresh, create, update, remove }),
    [assets, error, isLoading, refresh, create, update, remove]
  );
}
