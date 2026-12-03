import type { Metadata } from "next"
import type { ReactNode } from "react"
import Link from "next/link"

import { AppShellPreview } from "@/components/app-shell-preview"
import { CodeBlock } from "@/components/code-block"
import { CopyCommand } from "@/components/copy-command"
import { DocsPageHeader } from "@/components/docs-page-header"
import { DocsTableOfContents } from "@/components/docs-toc"
import { OpenInV0Button } from "@/components/open-in-v0-button"
import {
  appShellChatUsage,
  appShellDescription,
  appShellInstallCommand,
  appShellMarkdown,
  appShellTitle,
  appShellToc,
  appShellUsage,
  appShellVoiceUsage,
} from "@/lib/docs/app-shell"
import { siteConfig } from "@/lib/site"

const pagePath = "/docs/components/app-shell"

export const metadata: Metadata = {
  title: appShellTitle,
  description: appShellDescription,
}

function Heading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="scroll-mt-24 text-xl font-medium tracking-tight">
      {children}
    </h2>
  )
}

export default function AppShellPage() {
  return (
    <div className="flex items-start">
      <div className="mx-auto flex w-full max-w-3xl min-w-0 flex-1 flex-col gap-10 py-8 lg:py-10">
        <DocsPageHeader
          title={appShellTitle}
          description={appShellDescription}
          markdown={appShellMarkdown}
          path={pagePath}
        />
        <p className="text-sm text-muted-foreground">
          Built on the{" "}
          <Link
            href="https://ui-sdk.dev"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            UI SDK
          </Link>
          . Colors and type come from the shadcn tokens on the page. Distributed
          as a{" "}
          <Link
            href={siteConfig.links.shadcnRegistry}
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            shadcn registry
          </Link>{" "}
          block from{" "}
          <Link
            href={siteConfig.links.github}
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            GitHub
          </Link>
          .
        </p>
        <section className="relative flex flex-col gap-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 flex-col gap-1 sm:pl-3">
              <h2 className="text-sm font-medium">Household</h2>
              <p className="text-sm text-muted-foreground">
                Alex, Sam, Mia, and Leo. Tasks and Calendar. The console drives
                the shell through the agent bridge.
              </p>
            </div>
            <OpenInV0Button name="app-shell" className="w-fit shrink-0" />
          </div>
          <AppShellPreview />
        </section>
        <section className="flex flex-col gap-3">
          <Heading id="installation">Installation</Heading>
          <CopyCommand command={appShellInstallCommand} />
          <p className="text-sm text-muted-foreground">
            The CLI copies the block into{" "}
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.8rem]">
              components/app-shell
            </code>{" "}
            and installs{" "}
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.8rem]">
              @ui-sdk/react
            </code>{" "}
            and{" "}
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.8rem]">
              @ui-sdk/core
            </code>{" "}
            at{" "}
            <span className="font-medium text-foreground">0.1.0-beta.24</span>.
            You own the source.
          </p>
        </section>
        <section className="flex flex-col gap-3">
          <Heading id="usage">Usage</Heading>
          <CodeBlock code={appShellUsage} />
          <p className="text-sm text-muted-foreground">
            The host owns data, audio, and the page scroll. The shell is a grid
            of <code className="font-mono text-[0.8rem]">auto</code> and{" "}
            <code className="font-mono text-[0.8rem]">minmax(0, 1fr)</code> with{" "}
            <code className="font-mono text-[0.8rem]">min-h-0</code>, so the
            document stays still and each panel body scrolls.
          </p>
        </section>
        <section className="flex flex-col gap-3">
          <Heading id="layout">Layout</Heading>
          <p className="text-sm text-muted-foreground">
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.8rem]">
              ShellBand
            </code>{" "}
            is a Toolbar with leading, center, trailing, and an optional notice.{" "}
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.8rem]">
              PanelPager
            </code>{" "}
            shows{" "}
            <code className="font-mono text-[0.8rem]">
              floor(width / 20rem)
            </code>{" "}
            columns on a wide screen. One column uses tabs or a swipe.{" "}
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.8rem]">
              ShellCard
            </code>{" "}
            is a stadium row: time, people, title, pills.{" "}
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.8rem]">
              VoiceChip
            </code>{" "}
            only draws <code className="font-mono text-[0.8rem]">off</code>,{" "}
            <code className="font-mono text-[0.8rem]">listening</code>,{" "}
            <code className="font-mono text-[0.8rem]">thinking</code>, and{" "}
            <code className="font-mono text-[0.8rem]">speaking</code>.
          </p>
        </section>
        <section className="flex flex-col gap-3">
          <Heading id="agent">Agent</Heading>
          <p className="text-sm text-muted-foreground">
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.8rem]">
              createShellAgent
            </code>{" "}
            is default-deny. Shared with no person is read-only. A member, or a
            shared board after a person is picked, may{" "}
            <code className="font-mono text-[0.8rem]">setDone</code> only on
            cards that include that person. An admin may{" "}
            <code className="font-mono text-[0.8rem]">setDone</code> and move
            between panels or open a sheet. Destructive controls stay refused.
            Mark them with{" "}
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.8rem]">
              data-agent-confirm
            </code>
            .
          </p>
          <p className="text-sm text-muted-foreground">
            Show Calendar is{" "}
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.8rem]">
              {`{ ref: "Panels", action: "setValue", args: ["calendar"] }`}
            </code>
            . Mark a card from its label:{" "}
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.8rem]">
              {`{ ref: "Walk the dog", action: "setDone", args: [true] }`}
            </code>
            .
          </p>
        </section>
        <section className="flex flex-col gap-3">
          <Heading id="controlled-values">Controlled values</Heading>
          <p className="text-sm text-muted-foreground">
            If you pass <code className="font-mono text-[0.8rem]">done</code>,{" "}
            <code className="font-mono text-[0.8rem]">phase</code>, or a pager{" "}
            <code className="font-mono text-[0.8rem]">value</code>, commit the
            next value inside the change callback with{" "}
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.8rem]">
              commitShellChange
            </code>{" "}
            (<code className="font-mono text-[0.8rem]">flushSync</code>).
            Otherwise <code className="font-mono text-[0.8rem]">act</code>{" "}
            reports that the action did not take.{" "}
            <code className="font-mono text-[0.8rem]">defaultDone</code> plus{" "}
            <code className="font-mono text-[0.8rem]">onDoneChange</code> keeps
            the value in the component and does not need the flush.
          </p>
        </section>
        <section className="flex flex-col gap-3">
          <Heading id="ai-sdk">AI SDK</Heading>
          <p className="text-sm text-muted-foreground">
            Declare the UI SDK tools on the server with no{" "}
            <code className="font-mono text-[0.8rem]">execute</code>.{" "}
            <code className="font-mono text-[0.8rem]">onToolCall</code> runs
            them in the browser and{" "}
            <code className="font-mono text-[0.8rem]">addToolOutput</code>{" "}
            returns the result. Pass the turn{" "}
            <code className="font-mono text-[0.8rem]">AbortSignal</code> into{" "}
            <code className="font-mono text-[0.8rem]">act</code> so stop and
            barge-in cancel a step that is waiting.
          </p>
          <CodeBlock code={appShellChatUsage} />
        </section>
        <section className="flex flex-col gap-3">
          <Heading id="voice">Voice</Heading>
          <p className="text-sm text-muted-foreground">
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.8rem]">
              shellVoiceTools()
            </code>{" "}
            maps <code className="font-mono text-[0.8rem]">agentTools</code> to{" "}
            <code className="font-mono text-[0.8rem]">
              {`{ type: "function", name, description, parameters }`}
            </code>
            . The functions still run in the browser.{" "}
            <code className="font-mono text-[0.8rem]">act</code> receives the
            voice turn&apos;s{" "}
            <code className="font-mono text-[0.8rem]">AbortSignal</code>.
          </p>
          <CodeBlock code={appShellVoiceUsage} />
        </section>
        <section className="flex flex-col gap-4">
          <Heading id="api">API</Heading>
          <h3 className="text-sm font-medium">createShellAgent</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b">
                  <th className="py-2 pr-4 font-medium">Role</th>
                  <th className="py-2 font-medium">Allowed actions</th>
                </tr>
              </thead>
              <tbody className="text-muted-foreground">
                <tr className="border-b">
                  <td className="py-2 pr-4 font-mono text-[0.8rem] text-foreground">
                    shared, no person
                  </td>
                  <td className="py-2">read only</td>
                </tr>
                <tr className="border-b">
                  <td className="py-2 pr-4 font-mono text-[0.8rem] text-foreground">
                    member, or shared after a pick
                  </td>
                  <td className="py-2">
                    setDone where data-assignees includes that person
                  </td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-mono text-[0.8rem] text-foreground">
                    admin
                  </td>
                  <td className="py-2">
                    setDone, and panel or sheet navigation
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-sm text-muted-foreground">
            Full prop tables are in the markdown for this page. Cards expose{" "}
            <code className="font-mono text-[0.8rem]">setDone</code>. The voice
            chip exposes <code className="font-mono text-[0.8rem]">start</code>{" "}
            and <code className="font-mono text-[0.8rem]">stop</code>. The pager
            is Tabs <code className="font-mono text-[0.8rem]">setValue</code>.
          </p>
        </section>
      </div>
      <div className="sticky top-(--header-height) hidden h-[calc(100svh-var(--header-height))] w-52 shrink-0 overflow-y-auto py-10 pl-8 xl:block">
        <DocsTableOfContents toc={appShellToc} />
      </div>
    </div>
  )
}
