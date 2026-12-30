import type {ComponentProps, ReactNode} from 'react'
import {PortableText} from 'next-sanity'
import {highlight, type LanguageName} from 'sugar-high'
import type {ArticleBody as ArticleBodyValue, ContentImage as ImageValue} from '@/types/sanity.generated'
import {ownPath} from '@/lib/links'
import {ContentImage} from '@/components/content/ContentImage'
import {safeContentUrl} from '@/components/content/RichText'
import {codeLanguage, youtubeId, type ArticleHeading} from '@/lib/articles'
import {CopyCodeButton} from './CopyCodeButton'
import {YouTubeEmbed} from './YouTubeEmbed'
import styles from './ArticleBody.module.css'

type Member = ArticleBodyValue[number]
type CodeValue = Extract<Member, {_type: 'codeBlock'}>
type TableValue = Extract<Member, {_type: 'table'}>
type YouTubeValue = Extract<Member, {_type: 'youtube'}>

const KIND_LABELS: Record<string, string> = {command: 'Command', prompt: 'Prompt', config: 'Configuration'}

function CodeBlock({value}: {value: CodeValue}) {
  const code = value.code ?? ''
  if (!code.trim()) return null
  const kind = value.kind && KIND_LABELS[value.kind] ? value.kind : 'code'
  const kindLabel = KIND_LABELS[kind] ?? 'Code'
  const prompt = kind === 'prompt'
  const language = prompt ? null : codeLanguage(value.language) ?? (kind === 'command' ? 'shell' : null)
  const label = [value.filename?.trim(), prompt ? null : value.language?.trim()].filter(Boolean).join(' · ') || kindLabel
  return (
    <figure className={styles.code} data-kind={kind}>
      <figcaption className={styles.codeHeader}>
        <span>{label}</span>
        <CopyCodeButton text={code} label={kindLabel} />
      </figcaption>
      {prompt ? (
        // Prompts are prose: wrapped plain text, no syntax colours.
        <pre className={styles.prompt} tabIndex={0} aria-label={value.filename?.trim() || 'Prompt'}>{code}</pre>
      ) : (
        <pre tabIndex={0} aria-label={value.filename?.trim() || kindLabel + ' example'}>
          {/* sugar-high escapes the source and returns highlighted spans (server-side only). */}
          <code dangerouslySetInnerHTML={{__html: highlight(code, language ? {lang: language as LanguageName} : undefined)}} />
        </pre>
      )}
    </figure>
  )
}

function Table({value}: {value: TableValue}) {
  const rows = (value.rows ?? [])
    .map((row) => (row.cells ?? []).map((cell) => cell ?? ''))
    .filter((cells) => cells.length > 0)
  if (rows.length === 0) return null
  const header = value.hasHeaderRow !== false && rows.length > 1 ? rows[0] : null
  const bodyRows = header ? rows.slice(1) : rows
  return (
    <figure className={styles.table}>
      <div className={styles.tableScroll} tabIndex={0} role="region"
        aria-label={value.caption?.trim() || 'Table'}>
        <table>
          {header && (
            <thead><tr>{header.map((cell, i) => <th key={i} scope="col">{cell}</th>)}</tr></thead>
          )}
          <tbody>
            {bodyRows.map((cells, r) => (
              <tr key={r}>{cells.map((cell, c) => <td key={c}>{cell}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
      {value.caption?.trim() && <figcaption>{value.caption.trim()}</figcaption>}
    </figure>
  )
}

function YouTube({value}: {value: YouTubeValue}) {
  const id = youtubeId(value.url)
  if (!id) return null
  const title = value.title?.trim() || 'YouTube video'
  return (
    <figure className={styles.video}>
      <div className={styles.videoFrame}>
        <YouTubeEmbed id={id} title={title} />
      </div>
      {value.caption?.trim() && <figcaption>{value.caption.trim()}</figcaption>}
    </figure>
  )
}

export function ArticleBody({
  value,
  headings,
}: {
  value: ArticleBodyValue | null | undefined
  headings: ArticleHeading[]
}) {
  if (!value?.length) return null
  const ids = new Map(headings.map((heading) => [heading.key, heading.id]))

  const components = {
    block: {
      h2: ({children, value: block}: {children?: ReactNode; value: {_key?: string}}) => (
        <h2 id={block._key ? ids.get(block._key) : undefined}>{children}</h2>
      ),
      h3: ({children, value: block}: {children?: ReactNode; value: {_key?: string}}) => (
        <h3 id={block._key ? ids.get(block._key) : undefined}>{children}</h3>
      ),
    },
    types: {
      contentImage: ({value: image}: {value: ImageValue}) => (
        <ContentImage image={image} variant="projectScreenshot" columnWidth={704} />
      ),
      codeBlock: ({value: code}: {value: CodeValue}) => <CodeBlock value={code} />,
      table: ({value: table}: {value: TableValue}) => <Table value={table} />,
      youtube: ({value: video}: {value: YouTubeValue}) => <YouTube value={video} />,
      divider: () => <hr className={styles.divider} />,
    },
    marks: {
      link: ({value: link, children}: {value?: {href?: string}; children?: ReactNode}) => {
        const safe = safeContentUrl(link?.href, true)
        if (!safe) return <>{children}</>
        const href = ownPath(safe)
        const external = /^https?:\/\//.test(href)
        return external
          ? <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
          : <a href={href}>{children}</a>
      },
    },
  } satisfies NonNullable<ComponentProps<typeof PortableText>['components']>

  return (
    <div className={styles.body}>
      <PortableText value={value} components={components} />
    </div>
  )
}
