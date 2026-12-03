export function PageIntro({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string
  title: string
  children?: React.ReactNode
}) {
  return (
    <div className="bg-card/40 border-b">
      <div className="container-page max-w-3xl py-14 sm:py-20">
        {eyebrow && <p className="text-highlight text-sm font-medium">{eyebrow}</p>}
        <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">{title}</h1>
        {children && <div className="text-muted-foreground mt-4 text-lg">{children}</div>}
      </div>
    </div>
  )
}

export function LegalBody({ children }: { children: React.ReactNode }) {
  return (
    <div className="container-page max-w-3xl py-12">
      <div className="prose-study [&_p]:text-muted-foreground [&_li]:text-muted-foreground [&_h2]:mt-10 [&_h2]:text-xl">
        {children}
      </div>
    </div>
  )
}
