import { useEffect, useMemo, useState } from "react";
import { getActiveDataset, getDatasetOwner, listDatasets, subscribeDatasets } from "@/lib/datasetLibrary";

export function useActiveDataset() {
  const [revision, setRevision] = useState(0);
  useEffect(() => subscribeDatasets(() => setRevision(n => n + 1)), []);
  // Owner changes happen before auth consumers render.
  const owner = getDatasetOwner();
  return useMemo(() => ({ dataset: getActiveDataset(), library: listDatasets(), owner }), [revision, owner]);
}