'use client'

import { useState } from 'react'

import { Check, ChevronDown, FileText, Loader2 } from '@/components/ui/icons'
import { useResumes } from '@/hooks/useResumes'
import type { ResumeItem } from '@/types/domain'

interface ResumeSelectProps {
  onSelect: (text: string, name: string) => void
  selectedName?: string
}

export function ResumeSelect({ onSelect, selectedName }: ResumeSelectProps) {
  const { resumes, isLoading, error } = useResumes(25)
  const [isOpen, setIsOpen] = useState(false)
  const [currentSelection, setCurrentSelection] = useState<string | null>(selectedName || null)

  const handleSelect = (resume: ResumeItem) => {
    setCurrentSelection(resume.name)
    onSelect(resume.textContent, resume.name)
    setIsOpen(false)
  }

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-background border border-border">
        <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
        <span className="text-sm text-muted-foreground">Loading resumes…</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-missing">
        <FileText className="w-5 h-5 text-missing-foreground" />
        <div className="flex-1">
          <span className="text-sm font-semibold text-missing-foreground">Resumes didn&apos;t load</span>
          <p className="text-xs text-missing-foreground">{error}</p>
        </div>
      </div>
    )
  }

  if (resumes.length === 0) {
    return (
      <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-secondary">
        <FileText className="w-5 h-5 text-muted-foreground" />
        <div className="flex-1">
          <span className="text-[15px] font-semibold text-foreground">No saved resumes</span>
          <p className="text-sm text-muted-foreground">Add one to get started</p>
        </div>
        <a
          href="/dashboard/upload"
          className="inline-flex min-h-10 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          Upload
        </a>
      </div>
    )
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-card border border-input hover:border-foreground transition-colors text-left"
      >
        <div className="p-2 rounded-md bg-secondary text-foreground">
          <FileText className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <span className="block text-[15px] font-semibold text-foreground truncate">
            {currentSelection || 'Select a resume'}
          </span>
          <span className="text-sm text-muted-foreground">{resumes.length} resume{resumes.length !== 1 ? 's' : ''} available</span>
        </div>
        <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute top-full left-0 right-0 mt-2 z-20 rounded-lg bg-card border border-border overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="max-h-64 overflow-y-auto custom-scroll">
              {resumes.map((resume) => (
                <button
                  key={resume._id}
                  onClick={() => handleSelect(resume)}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-background transition-colors text-left border-b border-border last:border-0"
                >
                  <div className={`p-1.5 rounded-md ${currentSelection === resume.name ? 'bg-covered text-covered-foreground' : 'bg-secondary text-muted-foreground'}`}>
                    <FileText className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className={`block text-sm font-semibold truncate ${currentSelection === resume.name ? 'text-foreground' : 'text-foreground/80'}`}>{resume.name}</span>
                    <span className="text-xs text-muted-foreground font-medium">
                      {new Date(resume._creationTime).toLocaleDateString()}
                      {resume.pageCount && `, ${resume.pageCount} ${resume.pageCount === 1 ? 'page' : 'pages'}`}
                    </span>
                  </div>
                  {currentSelection === resume.name && (
                    <Check className="w-4 h-4 text-foreground" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
