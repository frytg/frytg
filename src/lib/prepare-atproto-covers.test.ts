import { stat } from 'node:fs/promises'
import { join } from 'node:path'
import { test } from '@cross/test'
import { assertEquals, assertLessOrEqual } from '@std/assert'
import { MAX_COVER_IMAGE_BYTES, isCoverUpToDate } from '../../.scripts/prepare-atproto-covers.ts'

test('MAX_COVER_IMAGE_BYTES matches the 1,000,000-byte ATProto lexicon limit', () => {
	assertEquals(MAX_COVER_IMAGE_BYTES, 1_000_000)
})

test('isCoverUpToDate rejects cached covers above 1,000,000 bytes even when newer than source', () => {
	const sourceMtimeMs = 1_700_000_000_000
	assertEquals(isCoverUpToDate({ mtimeMs: sourceMtimeMs + 1000, size: 1_000_000 }, sourceMtimeMs), true)
	assertEquals(isCoverUpToDate({ mtimeMs: sourceMtimeMs + 1000, size: 1_000_001 }, sourceMtimeMs), false)
	assertEquals(isCoverUpToDate({ mtimeMs: sourceMtimeMs + 1000, size: 1_002_056 }, sourceMtimeMs), false)
	assertEquals(isCoverUpToDate({ mtimeMs: sourceMtimeMs - 1000, size: 500_000 }, sourceMtimeMs), false)
	assertEquals(isCoverUpToDate(undefined, sourceMtimeMs), false)
})

test('Frederiksdorp ATProto cover image stays within the 1,000,000-byte blob limit', async () => {
	const coverPath = join(
		import.meta.dirname,
		'..',
		'..',
		'assets/images/atproto/blog/2026-05-11-suriname/2026-05-11-suriname-b.jpg'
	)
	const { size } = await stat(coverPath)
	assertLessOrEqual(size, MAX_COVER_IMAGE_BYTES)
})
