export type DocsNavItem = {
  title: string
  href: string
}

export type DocsNavSection = {
  title: string
  items: DocsNavItem[]
}

export const docsNav: DocsNavSection[] = [
  {
    title: "Get Started",
    items: [{ title: "Introduction", href: "/docs" }],
  },
  {
    title: "Components",
    items: [
      {
        title: "App shell",
        href: "/docs/components/app-shell",
      },
      {
        title: "Ask",
        href: "/docs/components/ask",
      },
      {
        title: "Composer",
        href: "/docs/components/composer",
      },
    ],
  },
]

export const docsPages: DocsNavItem[] = docsNav.flatMap(
  (section) => section.items
)

export function getDocsAdjacent(pathname: string): {
  previous?: DocsNavItem
  next?: DocsNavItem
} {
  const index = docsPages.findIndex((item) => item.href === pathname)
  if (index === -1) return {}
  return {
    previous: docsPages[index - 1],
    next: docsPages[index + 1],
  }
}

export type DocsTocItem = {
  title: string
  url: string
}

export const askToc: DocsTocItem[] = [
  { title: "Installation", url: "#installation" },
  { title: "Usage", url: "#usage" },
  { title: "Variants", url: "#variants" },
  { title: "Auto-advance", url: "#auto-advance" },
  { title: "Review", url: "#review" },
  { title: "Cancel", url: "#cancel" },
  { title: "Keyboard", url: "#keyboard" },
  { title: "AI SDK HITL", url: "#ai-sdk-hitl" },
  { title: "API", url: "#api" },
]

export const composerToc: DocsTocItem[] = [
  { title: "Installation", url: "#installation" },
  { title: "Usage", url: "#usage" },
  { title: "Enter key", url: "#enter-key" },
  { title: "Keyboard", url: "#keyboard" },
  { title: "SpeechInput", url: "#speech-input" },
  { title: "AI SDK", url: "#ai-sdk" },
  { title: "API", url: "#api" },
]
