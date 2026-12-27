import { randomUUID } from 'crypto'
import { NextRequest } from 'next/server'

import { apiError, apiSuccess } from '@/lib/api-response'
import { getAuthenticatedUser } from '@/lib/auth'
import {
  deleteAnalysis,
  deleteCoverLetter,
  deleteResume,
  deleteTailoredResume,
  getUserAnalyses,
  getUserCoverLetters,
  getUserResumes,
  listUserTailoredResumesStrict,
} from '@/lib/convex-server'
import { deleteDraft } from '@/lib/server-drafts'

const TAILORED_RESUME_BATCH_SIZE = 500
// Upper bound on delete passes so a delete that keeps failing cannot loop forever.
const MAX_TAILORED_RESUME_BATCHES = 50

/**
 * Builder saves add a new tailored-resume version each time, so there is no
 * per-user cap. Delete in batches until the query comes back empty.
 * Query errors propagate to the caller.
 */
async function deleteAllTailoredResumes(userId: string): Promise<{ failed: number; complete: boolean }> {
  let failed = 0
  for (let batch = 0; batch < MAX_TAILORED_RESUME_BATCHES; batch += 1) {
    const items = await listUserTailoredResumesStrict(userId, TAILORED_RESUME_BATCH_SIZE)
    if (items.length === 0) {
      return { failed, complete: true }
    }

    const results = await Promise.all(items.map((item) => deleteTailoredResume(item._id, userId)))
    const batchFailed = results.filter((ok) => !ok).length
    failed += batchFailed
    if (batchFailed > 0) {
      // Failed items would come back in the next query, so stop here and report.
      return { failed, complete: false }
    }
  }

  return { failed, complete: false }
}

export async function GET(request: NextRequest) {
  const requestId = request.headers.get('x-request-id') ?? randomUUID()

  try {
    const userId = await getAuthenticatedUser()
    if (!userId) {
      return apiError(requestId, 401, 'AUTH_REQUIRED', 'Authentication required')
    }

    const [resumes, analyses, coverLetters, tailoredResumes] = await Promise.all([
      getUserResumes(userId, 200),
      getUserAnalyses(userId, 500),
      getUserCoverLetters(userId, 500),
      listUserTailoredResumesStrict(userId, TAILORED_RESUME_BATCH_SIZE),
    ])

    return apiSuccess({
      resumes,
      analyses,
      coverLetters,
      tailoredResumes,
      requestId,
    })
  } catch (error) {
    console.error('Error exporting user data', { requestId, error })
    return apiError(requestId, 500, 'USER_DATA_EXPORT_FAILED', 'Failed to export user data')
  }
}

export async function DELETE(request: NextRequest) {
  const requestId = request.headers.get('x-request-id') ?? randomUUID()

  try {
    const userId = await getAuthenticatedUser()
    if (!userId) {
      return apiError(requestId, 401, 'AUTH_REQUIRED', 'Authentication required')
    }

    const [resumes, analyses, coverLetters] = await Promise.all([
      getUserResumes(userId, 1000),
      getUserAnalyses(userId, 1000),
      getUserCoverLetters(userId, 1000),
    ])

    const resumeDeletes = await Promise.all(resumes.map((item) => deleteResume(item._id, userId)))
    const analysisDeletes = await Promise.all(analyses.map((item) => deleteAnalysis(item._id, userId)))
    const coverLetterDeletes = await Promise.all(coverLetters.map((item) => deleteCoverLetter(item._id, userId)))
    const tailoredResumeResult = await deleteAllTailoredResumes(userId)

    deleteDraft(userId, 'analysis')
    deleteDraft(userId, 'cover-letter')

    const failedDeletes = [
      ...resumeDeletes.filter((ok) => !ok),
      ...analysisDeletes.filter((ok) => !ok),
      ...coverLetterDeletes.filter((ok) => !ok),
    ].length + tailoredResumeResult.failed

    if (failedDeletes > 0 || !tailoredResumeResult.complete) {
      return apiError(
        requestId,
        500,
        'USER_DATA_DELETE_PARTIAL_FAILURE',
        'Failed to delete all user data',
        { failedDeletes },
      )
    }

    return apiSuccess({ success: true, requestId })
  } catch (error) {
    console.error('Error deleting user data', { requestId, error })
    return apiError(requestId, 500, 'USER_DATA_DELETE_FAILED', 'Failed to delete user data')
  }
}
