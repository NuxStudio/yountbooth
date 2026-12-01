import type { Category, TemplateConfig } from '../types/template.ts'
import { korean } from './korean/index.ts'
import { cute } from './cute/index.ts'
import { couple } from './couple/index.ts'
import { vintage } from './vintage/index.ts'
import { minimalist } from './minimalist/index.ts'
import { creative } from './creative/index.ts'
import { special } from './special/index.ts'
import { ibnuStudio } from './ibnustudio/index.ts'

export const allTemplates: TemplateConfig[] = [
  ...korean, ...cute, ...couple, ...vintage, ...minimalist, ...creative, ...special, ...ibnuStudio,
]

const byId = new Map(allTemplates.map((t) => [t.id, t]))
if (byId.size !== allTemplates.length) {
  throw new Error('Template id harus unik')
}

export function getTemplate(id: string | null | undefined): TemplateConfig | undefined {
  return id ? byId.get(id) : undefined
}

export const categories: Category[] = ['korean', 'cute', 'couple', 'vintage', 'minimal', 'creative', 'special']
