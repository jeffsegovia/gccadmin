import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { appSettings } from '@/db/schema'

/* Church-wide settings (the "AppSetting" table). Each key has a default,
   so a database without the row behaves as v2 did. */

const DEFAULTS = {
  /** A disciple may report a custom lesson (their own title and
   * scripture) from their portal, as in v2. */
  'portal.customLesson': true,
} satisfies Record<string, unknown>

export type SettingKey = keyof typeof DEFAULTS

export async function getSetting<TKey extends SettingKey>(
  key: TKey,
): Promise<(typeof DEFAULTS)[TKey]> {
  const [row] = await db
    .select({ value: appSettings.value })
    .from(appSettings)
    .where(eq(appSettings.key, key))
  return row ? (row.value as (typeof DEFAULTS)[TKey]) : DEFAULTS[key]
}

export async function setSetting<TKey extends SettingKey>(
  key: TKey,
  value: (typeof DEFAULTS)[TKey],
  updatedById: string | null,
) {
  await db
    .insert(appSettings)
    .values({ key, value, updatedById })
    .onConflictDoUpdate({
      target: appSettings.key,
      set: { value, updatedById, updatedAt: new Date() },
    })
}
