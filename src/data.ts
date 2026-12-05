/**
 * `coach/index.json` holds the ids of every coach, and each coach's icon is
 * `coach/<id>/icon.png`.
 */
export type CoachRecord = {
  id: string;
  name: string;
  born: string;
  /** Playbooks this coach runs; a playbook may be shared by several coaches. */
  playbooks: CoachPlaybookRef[];
};

export type CoachPlaybookRef = {
  id: string;
  /** Where this coach was seen running the playbook. */
  sourceUrl?: string;
};

export type PlaybookRecord = {
  id: string;
  name: string;
  plays: string[];
  tagIds: string[];
};

export type Tag = {
  id: string;
  name: string;
  color: string;
};

// The assets binding ignores the host; any absolute URL works.
export const fetchAsset = (assets: Fetcher, path: string) =>
  assets.fetch(new URL(`/data/${path}`, "http://assets"));

export const readText = async (assets: Fetcher, path: string) => {
  const res = await fetchAsset(assets, path);
  return res.ok ? res.text() : null;
};

const readInfo = async <T extends { id: string }>(
  assets: Fetcher,
  kind: string,
  id: string,
) => {
  const res = await fetchAsset(assets, `${kind}/${id}/info.json`);
  return res.ok ? ({ ...(await res.json<Omit<T, "id">>()), id } as T) : null;
};

export const readCoachIds = async (assets: Fetcher) => {
  const res = await fetchAsset(assets, "coach/index.json");
  return res.ok ? res.json<string[]>() : [];
};

export const readCoach = (assets: Fetcher, id: string) =>
  readInfo<CoachRecord>(assets, "coach", id);

export const readPlaybook = (assets: Fetcher, id: string) =>
  readInfo<PlaybookRecord>(assets, "playbook", id);

export const readTag = (assets: Fetcher, id: string) =>
  readInfo<Tag>(assets, "tag", id);

export const coachIconPath = (id: string) => `coach/${id}/icon.png`;
