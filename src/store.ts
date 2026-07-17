import type { Collection } from "mongodb";
import { getDatabase } from "./db.js";
import { DEFAULT_STORE } from "./seed.js";
import type {
  Announcement,
  BlogPost,
  CmsStore,
  FormSubmission,
  WebinarEvent,
} from "./types.js";

const COLLECTIONS = {
  blogs: "blogs",
  events: "events",
  announcements: "announcements",
  submissions: "submissions",
  settings: "settings",
} as const;

type SettingsDoc = {
  id: "global";
  announcementsEnabled: boolean;
};

async function readSettings(): Promise<SettingsDoc | null> {
  const col = await collection<SettingsDoc>(COLLECTIONS.settings);
  return col.findOne({ id: "global" });
}

async function writeSettings(settings: SettingsDoc) {
  const col = await collection<SettingsDoc>(COLLECTIONS.settings);
  await col.updateOne({ id: "global" }, { $set: settings }, { upsert: true });
}

async function collection<T extends { id: string }>(name: string): Promise<Collection<T>> {
  return getDatabase().collection<T>(name);
}

async function readCollection<T extends { id: string }>(name: string, sortNewestFirst = false): Promise<T[]> {
  const col = await collection<T>(name);
  return col.find({}).sort(sortNewestFirst ? { id: -1 } : {}).toArray() as Promise<T[]>;
}

async function replaceCollection<T extends { id: string }>(name: string, items: T[]) {
  const col = await collection<T>(name);
  await col.deleteMany({});
  if (items.length > 0) {
    await col.insertMany(items as never);
  }
}

export async function seedDatabaseIfEmpty() {
  const blogsCol = await collection<BlogPost>(COLLECTIONS.blogs);
  const count = await blogsCol.countDocuments();
  if (count > 0) return;

  console.log("Seeding MongoDB with default CMS content…");
  await writeStore(DEFAULT_STORE);
}

export async function readStore(): Promise<CmsStore> {
  const [blogs, events, announcements, submissions, settings] = await Promise.all([
    readCollection<BlogPost>(COLLECTIONS.blogs),
    readCollection<WebinarEvent>(COLLECTIONS.events),
    readCollection<Announcement>(COLLECTIONS.announcements),
    readCollection<FormSubmission>(COLLECTIONS.submissions, true),
    readSettings(),
  ]);

  // Only seed defaults on first-run via seedDatabaseIfEmpty — never re-inject
  // deleted CMS rows when a collection is intentionally empty.
  return {
    blogs,
    events,
    announcements,
    submissions,
    announcementsEnabled: settings?.announcementsEnabled ?? true,
  };
}

export async function writeStore(store: CmsStore) {
  await Promise.all([
    replaceCollection(COLLECTIONS.blogs, store.blogs),
    replaceCollection(COLLECTIONS.events, store.events),
    replaceCollection(COLLECTIONS.announcements, store.announcements),
    replaceCollection(COLLECTIONS.submissions, store.submissions),
    writeSettings({
      id: "global",
      announcementsEnabled: store.announcementsEnabled ?? true,
    }),
  ]);
}

export async function addSubmission(submission: FormSubmission) {
  const col = await collection<FormSubmission>(COLLECTIONS.submissions);
  await col.insertOne(submission);
}
