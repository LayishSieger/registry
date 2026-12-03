import { registryInstallCommand, siteConfig } from "@/lib/site"

export const appShellTitle = "App shell"
export const appShellDescription =
  "An agent-operable household shell on the UI SDK: band, voice chip, panels, cards, sheet, and toast."

export const appShellInstallCommand = registryInstallCommand("app-shell")

export const appShellUsage = `import { useState } from "react"
import {
  AppShell,
  PanelPager,
  ShellBand,
  ShellCard,
  ShellPanel,
  ShellToastRegion,
  VoiceChip,
  commitShellChange,
  createShellAgent,
  shellToast,
} from "@/components/app-shell/app-shell"

const agent = createShellAgent({ role: "admin" })

export function Example() {
  const [done, setDone] = useState(false)

  return (
    <>
      <AppShell role="admin" agent={agent} className="h-dvh">
        <ShellBand center="Today" trailing={<VoiceChip />} />
        <PanelPager defaultValue="tasks">
          <ShellPanel id="tasks" title="Tasks" count={done ? 0 : 1}>
            <ShellCard
              kind="task"
              title="Walk the dog"
              time="7:30"
              people={[{ id: "alex", name: "Alex", initials: "A", color: "var(--chart-1)" }]}
              done={done}
              onDoneChange={(next) => {
                commitShellChange(() => setDone(next))
                if (next) shellToast("Walk the dog marked done")
              }}
            />
          </ShellPanel>
          <ShellPanel id="calendar" title="Calendar" count={0} />
        </PanelPager>
      </AppShell>
      <ShellToastRegion />
    </>
  )
}`

export const appShellChatUsage = `import { useChat } from "@ai-sdk/react"
import { lastAssistantMessageIsCompleteWithToolCalls } from "ai"
import { agentTools } from "@ui-sdk/react/agent"
import { createShellAgent } from "@/components/app-shell/app-shell"

const agent = createShellAgent({
  role: () => roleRef.current,
  currentPersonId: () => personRef.current,
})

export function Chat() {
  const { sendMessage, addToolOutput, stop } = useChat({
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls,
    async onToolCall({ toolCall }) {
      const name = toolCall.toolName
      if (name !== "snapshot" && name !== "act" && name !== "query") return
      // Tools run in the browser. Pass the turn signal so barge-in aborts act.
      const output =
        name === "act"
          ? await agent.act(toolCall.input, { signal: turn.signal })
          : await agent[name](toolCall.input)
      addToolOutput({
        tool: name,
        toolCallId: toolCall.toolCallId,
        output,
      })
    },
  })

  return null
}

void agentTools
void sendMessage
void stop`

export const appShellVoiceUsage = `import { agentTools } from "@ui-sdk/react/agent"
import { shellVoiceTools } from "@/components/app-shell/app-shell"

const tools = shellVoiceTools(agentTools)
// [{ type: "function", name, description, parameters }, ...]

async function onVoiceTool(call, signal) {
  if (call.name === "act") {
    return agent.act(call.arguments, { signal })
  }
  if (call.name === "query") return agent.query(call.arguments)
  if (call.name === "snapshot") return agent.snapshot()
}`

export const appShellMarkdown = `# ${appShellTitle}

${appShellDescription}

Built on the [UI SDK](https://ui-sdk.dev) (\`@ui-sdk/react\` and \`@ui-sdk/core\`). Styled with the shadcn theme tokens already on the page (\`bg-background\`, \`text-foreground\`, \`border-border\`, and the rest) and \`data-slot\` attributes. Distributed as a [shadcn registry](${siteConfig.links.shadcnRegistry}) block.

The shell is generic. It does not ship a product name, a wordmark, a private palette, or a private font. Pass your own copy, people, and colors.

## Installation

\`\`\`bash
${appShellInstallCommand}
\`\`\`

The CLI copies the block into \`components/app-shell\` and installs the pinned UI SDK packages. You own the source.

\`@ui-sdk/react\` and \`@ui-sdk/core\` are pinned to the beta this registry was built against (\`0.1.0-beta.24\`).

## Usage

\`\`\`tsx
${appShellUsage}
\`\`\`

Put the shell in a page that does not scroll (\`h-dvh overflow-hidden\` on the document). The shell is a grid of \`auto\` and \`minmax(0, 1fr)\` with \`min-h-0\`, so the band stays put and panel bodies scroll.

## Layout

- \`AppShell\` — \`role\` is \`admin\`, \`member\`, or \`shared\`. \`agent\` is optional and is the bridge you created.
- \`ShellBand\` — a UI SDK Toolbar. Slots: \`leading\`, \`center\`, \`trailing\`, and an optional \`notice\`.
- \`PanelPager\` — wide screens show \`floor(width / 20rem)\` columns (at least one), including the active panel. One column uses tabs or a horizontal swipe. An agent shows a panel with Tabs \`setValue\` and the panel id.
- \`ShellPanel\` — title, count, and a UI SDK Scroll Area body.
- \`ShellCard\` — stadium row: time, people, title and detail, kind pill, done pill.
- \`VoiceChip\` — \`off\`, \`listening\`, \`thinking\`, \`speaking\`. Agent actions are \`start\` and \`stop\`. It does not open a microphone.
- \`ShellSheet\` — styled Drawer parts. Mark a destructive control with \`data-agent-confirm\`.
- \`ShellToastRegion\` / \`shellToast\` — styled toasts on one queue.

## Agent

\`createShellAgent({ role, currentPersonId })\` wraps \`createAgent\` with a default-deny \`allow\`. \`snapshot\` and \`query\` stay available; they are not actions.

| Role | What an agent may change |
| --- | --- |
| \`shared\`, no person | Nothing |
| \`shared\`, person picked | \`setDone\` on cards that list that person |
| \`member\` | \`setDone\` on cards that list \`currentPersonId\` |
| \`admin\` | \`setDone\` on any card, and navigation (Tabs \`setValue\` / \`press\`, Drawer open and close) |

Pass \`role\` and \`currentPersonId\` as getters when they change after the bridge is created.

Assignee ids are on the card as \`data-assignees\`. The card's accessible name is its snapshot label. It defaults to \`title\`. Set \`label\` when the title is not unique.

Destructive steps are refused. Put \`data-agent-confirm="Clears every item on this day"\` on those controls so the snapshot says a person has to do it. The policy does not approve that mark.

### Controlled values

With controlled state, \`act\` reports that the action did not take unless the parent commits in the change callback before \`act\` checks. Use \`commitShellChange\` (\`flushSync\`) for \`done\`, \`phase\`, or a controlled panel id.

Leave the value uncontrolled (\`defaultDone\`, \`defaultPhase\`, \`defaultValue\`) and listen with \`onDoneChange\` / \`onPhaseChange\` / \`onValueChange\` when the component should keep the value itself.

## AI SDK

Declare \`agentTools\` on the server without \`execute\`. Run each call in the browser with \`onToolCall\` and \`addToolOutput\`. \`act\` takes the turn's \`AbortSignal\` so a stop or a barge-in cancels a step that is waiting.

\`\`\`tsx
${appShellChatUsage}
\`\`\`

## Voice

\`shellVoiceTools()\` maps \`agentTools\` to realtime function tools: \`{ type: "function", name, description, parameters }\`.

The tools run in the browser. The model can live on a server, but \`snapshot\`, \`act\`, and \`query\` have to run where the page is. When the session calls \`act\`, pass the voice turn's \`AbortSignal\` so barge-in aborts it.

\`\`\`ts
${appShellVoiceUsage}
\`\`\`

## API

### \`AppShell\`

| Prop | Type | Default |
| --- | --- | --- |
| \`role\` | \`"admin" \\| "member" \\| "shared"\` | — |
| \`agent\` | bridge from \`createShellAgent\` | \`null\` |
| \`className\` | \`string\` | viewport height |

### \`ShellBand\`

| Prop | Type | Default |
| --- | --- | --- |
| \`leading\` / \`center\` / \`trailing\` | \`ReactNode\` | — |
| \`notice\` | \`ReactNode\` | — |
| \`label\` | \`string\` | \`"App"\` |

### \`PanelPager\`

| Prop | Type | Default |
| --- | --- | --- |
| \`value\` / \`defaultValue\` | panel id | first panel |
| \`onValueChange\` | \`(id: string \\| null) => void\` | — |
| \`label\` | \`string\` | \`"Panels"\` |

### \`ShellPanel\`

| Prop | Type | Default |
| --- | --- | --- |
| \`id\` | \`string\` | — |
| \`title\` | \`string\` | — |
| \`count\` | \`number\` | — |

### \`ShellCard\`

| Prop | Type | Default |
| --- | --- | --- |
| \`kind\` / \`title\` / \`detail\` / \`time\` | \`string\` | title required |
| \`tone\` | \`"default" \\| "overdue" \\| "done"\` | \`"default"\` |
| \`people\` | \`{ id, name, initials, color }[]\` | \`[]\` |
| \`done\` / \`defaultDone\` | \`boolean\` | uncontrolled \`false\` |
| \`onDoneChange\` | \`(done, details) => void\` | — |
| \`label\` | \`string\` | \`title\` |

Agent action: \`setDone\` with \`true\` or \`false\`.

### \`VoiceChip\`

| Prop | Type | Default |
| --- | --- | --- |
| \`phase\` / \`defaultPhase\` | \`off \\| listening \\| thinking \\| speaking\` | \`off\` |
| \`onPhaseChange\` | \`(phase) => void\` | — |
| \`disabled\` | \`boolean\` | \`false\` |

Agent actions: \`start\`, \`stop\`.

### \`createShellAgent\` / \`shellVoiceTools\` / \`commitShellChange\`

See the sections above.
`

export const appShellToc = [
  { title: "Installation", url: "#installation" },
  { title: "Usage", url: "#usage" },
  { title: "Layout", url: "#layout" },
  { title: "Agent", url: "#agent" },
  { title: "Controlled values", url: "#controlled-values" },
  { title: "AI SDK", url: "#ai-sdk" },
  { title: "Voice", url: "#voice" },
  { title: "API", url: "#api" },
]
