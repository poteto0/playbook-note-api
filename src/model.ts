import { compilePlaybook } from "./compiler";
import {
  readCoach,
  readCoachIds,
  readPlaybook,
  readTag,
  readText,
  type CoachPlaybookRef,
  type CoachRecord,
  type Tag,
} from "./data";

export type { Tag };

type CoachProfile = { id: string; name: string; born: string };

export type Coach = CoachProfile & { playbookCount: number };

export type Play = {
  /** 1-based position in the playbook. */
  order: number;
  file: string;
  /** playbook-lang source. */
  code: string;
  /** Rendered SVG, or null when the source fails to compile. */
  svg: string | null;
};

export type Playbook = {
  id: string;
  name: string;
  tags: Tag[];
  plays: Play[];
};

/** A playbook as run by one coach, with that coach's source. */
export type CoachPlaybook = Playbook & { sourceUrl?: string };

export type CoachDetail = CoachProfile & { playbooks: CoachPlaybook[] };

const profile = ({ id, name, born }: CoachRecord): CoachProfile => ({
  id,
  name,
  born,
});

const render = (code: string) => {
  try {
    return compilePlaybook(code);
  } catch (error) {
    console.error("Failed to compile play:", error);
    return null;
  }
};

export const listCoaches = async (assets: Fetcher): Promise<Coach[]> => {
  const ids = await readCoachIds(assets);
  const coaches = await Promise.all(ids.map((id) => readCoach(assets, id)));
  return coaches.filter((x) => x !== null).map((coach) => ({
    ...profile(coach),
    playbookCount: coach.playbooks.length,
  }));
};

export const getPlaybook = async (
  assets: Fetcher,
  id: string,
): Promise<Playbook | null> => {
  const record = await readPlaybook(assets, id);
  if (!record) return null;

  const { plays: files, tagIds, ...rest } = record;
  const [tags, codes] = await Promise.all([
    Promise.all(tagIds.map((tagId) => readTag(assets, tagId))),
    Promise.all(
      files.map((file) => readText(assets, `playbook/${id}/${file}`)),
    ),
  ]);

  const plays: Play[] = [];
  files.forEach((file, i) => {
    const code = codes[i];
    if (code !== null)
      plays.push({ order: i + 1, file, code, svg: render(code) });
  });

  return { ...rest, tags: tags.filter((x) => x !== null), plays };
};

const withSource = async (
  assets: Fetcher,
  { id, sourceUrl }: CoachPlaybookRef,
): Promise<CoachPlaybook | null> => {
  const playbook = await getPlaybook(assets, id);
  return playbook && { ...playbook, sourceUrl };
};

export const getCoach = async (
  assets: Fetcher,
  id: string,
): Promise<CoachDetail | null> => {
  const record = await readCoach(assets, id);
  if (!record) return null;

  const playbooks = await Promise.all(
    record.playbooks.map((ref) => withSource(assets, ref)),
  );
  return { ...profile(record), playbooks: playbooks.filter((x) => x !== null) };
};

export const getCoachPlaybook = async (
  assets: Fetcher,
  coachId: string,
  playbookId: string,
): Promise<CoachPlaybook | null> => {
  const ref = (await readCoach(assets, coachId))?.playbooks.find(
    (playbook) => playbook.id === playbookId,
  );
  return ref ? withSource(assets, ref) : null;
};
