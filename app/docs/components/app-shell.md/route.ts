import { appShellMarkdown } from "@/lib/docs/app-shell"

export function GET() {
  return new Response(appShellMarkdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
    },
  })
}
