import { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { DELETE, GET } from '@/app/api/user-data/route'
import { getAuthenticatedUser } from '@/lib/auth'
import {
  deleteAnalysis,
  deleteCoverLetter,
  deleteResume,
  deleteTailoredResume,
  listUserTailoredResumesStrict,
} from '@/lib/convex-server'

vi.mock('@/lib/auth', () => ({
  getAuthenticatedUser: vi.fn(),
}))

vi.mock('@/lib/convex-server', () => ({
  getUserResumes: vi.fn().mockResolvedValue([{ _id: 'resume-1' }]),
  getUserAnalyses: vi.fn().mockResolvedValue([{ _id: 'analysis-1' }]),
  getUserCoverLetters: vi.fn().mockResolvedValue([{ _id: 'cover-1' }]),
  listUserTailoredResumesStrict: vi.fn(),
  deleteResume: vi.fn().mockResolvedValue(true),
  deleteAnalysis: vi.fn().mockResolvedValue(true),
  deleteCoverLetter: vi.fn().mockResolvedValue(true),
  deleteTailoredResume: vi.fn().mockResolvedValue(true),
}))

describe('/api/user-data', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(listUserTailoredResumesStrict).mockReset()
    vi.mocked(listUserTailoredResumesStrict)
      .mockResolvedValueOnce([{ _id: 'tailored-1' }] as never)
      .mockResolvedValue([])
  })

  it('returns 401 when unauthenticated', async () => {
    vi.mocked(getAuthenticatedUser).mockResolvedValue(null)
    const response = await GET(new NextRequest('http://localhost/api/user-data'))
    expect(response.status).toBe(401)
  })

  it('exports user data', async () => {
    vi.mocked(getAuthenticatedUser).mockResolvedValue('user-1')

    const response = await GET(new NextRequest('http://localhost/api/user-data'))
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(Array.isArray(data.resumes)).toBe(true)
    expect(Array.isArray(data.analyses)).toBe(true)
    expect(Array.isArray(data.coverLetters)).toBe(true)
    expect(data.tailoredResumes).toEqual([{ _id: 'tailored-1' }])
  })

  it('deletes user data', async () => {
    vi.mocked(getAuthenticatedUser).mockResolvedValue('user-1')

    const response = await DELETE(new NextRequest('http://localhost/api/user-data', {
      method: 'DELETE',
    }))
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(deleteResume).toHaveBeenCalledWith('resume-1', 'user-1')
    expect(deleteAnalysis).toHaveBeenCalledWith('analysis-1', 'user-1')
    expect(deleteCoverLetter).toHaveBeenCalledWith('cover-1', 'user-1')
    expect(deleteTailoredResume).toHaveBeenCalledWith('tailored-1', 'user-1')
  })

  it('reports a partial failure when a tailored resume cannot be deleted', async () => {
    vi.mocked(getAuthenticatedUser).mockResolvedValue('user-1')
    vi.mocked(deleteTailoredResume).mockResolvedValueOnce(false)

    const response = await DELETE(new NextRequest('http://localhost/api/user-data', {
      method: 'DELETE',
    }))
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data.code).toBe('USER_DATA_DELETE_PARTIAL_FAILURE')
  })

  it('keeps deleting tailored resumes in batches until none are left', async () => {
    vi.mocked(getAuthenticatedUser).mockResolvedValue('user-1')
    vi.mocked(listUserTailoredResumesStrict).mockReset()
    vi.mocked(listUserTailoredResumesStrict)
      .mockResolvedValueOnce([{ _id: 'tailored-1' }, { _id: 'tailored-2' }] as never)
      .mockResolvedValueOnce([{ _id: 'tailored-3' }] as never)
      .mockResolvedValue([])

    const response = await DELETE(new NextRequest('http://localhost/api/user-data', {
      method: 'DELETE',
    }))

    expect(response.status).toBe(200)
    expect(deleteTailoredResume).toHaveBeenCalledTimes(3)
    expect(deleteTailoredResume).toHaveBeenCalledWith('tailored-3', 'user-1')
    expect(listUserTailoredResumesStrict).toHaveBeenCalledTimes(3)
  })

  it('fails instead of reporting success when the tailored-resume query fails', async () => {
    vi.mocked(getAuthenticatedUser).mockResolvedValue('user-1')
    vi.mocked(listUserTailoredResumesStrict).mockReset()
    vi.mocked(listUserTailoredResumesStrict).mockRejectedValue(new Error('convex down'))

    const deleteResponse = await DELETE(new NextRequest('http://localhost/api/user-data', {
      method: 'DELETE',
    }))
    expect(deleteResponse.status).toBe(500)
    expect((await deleteResponse.json()).code).toBe('USER_DATA_DELETE_FAILED')

    const exportResponse = await GET(new NextRequest('http://localhost/api/user-data'))
    expect(exportResponse.status).toBe(500)
    expect((await exportResponse.json()).code).toBe('USER_DATA_EXPORT_FAILED')
  })
})
