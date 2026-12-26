'use client';

import { useEffect, useState } from 'react';
import { readFlag, recapLabels, recapSeasonYear, recapSeenKey, subscribeRecapFlags } from './recap-model';

/**
 * The recap year while the season runs (December for the running year, January for the year
 * just closed), else null. Sidebars use it to lift the Year in Review item into their first
 * group for the season. Read after mount, so server and client render the same first frame.
 */
export function useRecapSeason(now?: Date): number | null {
  const [year, setYear] = useState<number | null>(null);
  useEffect(() => {
    setYear(recapSeasonYear(now ?? new Date()));
    // now is a test seam; the season is read once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return year;
}

/**
 * The nav item's badge for the app's Year in Review page: "New" while the season runs
 * (1 December to 31 January by default) until the person opens the page or plays the story,
 * then nothing. Pass the result as the sidebar item's badge. Read after mount, so server and
 * client render the same first frame, and read again whenever a recap flag changes, so the
 * badge clears the moment the page or story is opened, in this tab or another.
 */
export function useRecapNavBadge(appKey: string, locale?: string, now?: Date): string | undefined {
  const [badge, setBadge] = useState<string | undefined>(undefined);
  useEffect(() => {
    const year = recapSeasonYear(now ?? new Date());
    const read = () =>
      setBadge(year !== null && !readFlag(recapSeenKey(appKey, year)) ? recapLabels(locale).badgeNew : undefined);
    read();
    if (year === null) return undefined;
    return subscribeRecapFlags(read);
    // now is a test seam; the season is read once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appKey, locale]);
  return badge;
}
