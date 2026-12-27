
import { Button } from '@/components/ui/button'
import { FileText, Trash2 } from '@/components/ui/icons'

interface ResumeItem {
  _id: string
  _creationTime: number
  name: string
  pageCount?: number
}

interface ResumeListProps {
  resumes: ResumeItem[]
  onDelete: (resumeId: string) => void
}

export function ResumeList({ resumes, onDelete }: ResumeListProps) {
  if (resumes.length === 0) {
    return null
  }

  return (
    <div className="mt-12">
      <h2 className="text-xl font-semibold text-foreground mb-3">Saved resumes</h2>
      <div className="rounded-xl border border-border bg-card px-5">
        {resumes.map((resume) => (
          <div
            key={resume._id}
            className="flex items-center justify-between gap-4 border-b border-border py-4 last:border-b-0"
          >
            <div className="flex min-w-0 items-center gap-4">
              <div className="w-10 h-10 shrink-0 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate font-semibold text-foreground">{resume.name}</p>
                <p className="text-sm text-muted-foreground">
                  {new Date(resume._creationTime).toLocaleDateString()}
                  {resume.pageCount && `, ${resume.pageCount} ${resume.pageCount === 1 ? 'page' : 'pages'}`}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(resume._id)}
              aria-label={`Delete ${resume.name}`}
              className="text-muted-foreground hover:text-missing-foreground hover:bg-missing"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  )
}
