"use client"

import { createChange, definePrimitive, type ChangeDetails } from "@ui-sdk/core"
import { createParts } from "@ui-sdk/react/primitive"

import { cn } from "@/lib/utils"

export type ShellCardTone = "default" | "overdue" | "done"

export type ShellPerson = {
  id: string
  name: string
  initials: string
  color: string
}

type ShellCardOptions = {
  label?: string
  assignees?: string
  done?: boolean
  defaultDone?: boolean
  onDoneChange?: (done: boolean, details: ChangeDetails) => void
}

const shellCard = definePrimitive({
  name: "shell-card",
  options: {
    label: "string",
    assignees: "string",
    done: "boolean",
    defaultDone: "boolean",
    onDoneChange: "callback",
  },
  controlled: ["done"],
  state: (options: ShellCardOptions) => ({
    done: options.done ?? options.defaultDone ?? false,
    label: options.label ?? "Card",
    assignees: options.assignees ?? "",
  }),
  sync: (options: ShellCardOptions) => ({
    ...(options.done === undefined ? {} : { done: options.done }),
    label: options.label ?? "Card",
    assignees: options.assignees ?? "",
  }),
  api: (context) => {
    const change = createChange(context)
    return {
      setDone: (done: boolean, event?: Event) =>
        change("done", done === true, {
          reason: event ? "press" : "imperative",
          event,
        }),
    }
  },
  slots: (slot) => ({
    root: slot<
      // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- UI SDK slot props
      {},
      { done: boolean }
    >({
      role: "group",
      state: (state) => ({ done: state.done }),
      attrs: (state) => ({
        "aria-label": state.label,
        "data-assignees": state.assignees || undefined,
        "data-done": state.done ? "" : undefined,
      }),
    }),
    done: slot<
      // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- UI SDK slot props
      {},
      { done: boolean }
    >({
      state: (state) => ({ done: state.done }),
      attrs: (state) => ({
        type: "button",
        "aria-pressed": state.done ? "true" : "false",
        "data-done": state.done ? "" : undefined,
      }),
      press: ({ api, store }, event) => {
        api.setDone(!store.get().done, event)
      },
    }),
  }),
  agent: { actions: ["setDone"] },
})

const { Root: ShellCardRoot, Done: ShellCardDone } = createParts(shellCard, {
  root: "div",
  done: "button",
})

export type ShellCardProps = {
  kind?: string
  title: string
  detail?: string
  time?: string
  tone?: ShellCardTone
  people?: ShellPerson[]
  done?: boolean
  defaultDone?: boolean
  onDoneChange?: (done: boolean, details: ChangeDetails) => void
  /** Accessible name in the agent snapshot. Defaults to `title`. */
  label?: string
  className?: string
}

const TONE_CLASS: Record<ShellCardTone, string> = {
  default: "border-border bg-card",
  overdue: "border-destructive/40 bg-destructive/10",
  done: "border-border bg-muted/60",
}

/**
 * Compact stadium row: time, people, title, kind.
 * `aria-label` is the snapshot label (the title, unless `label` is set).
 * Assignee ids are on `data-assignees` for `createShellAgent`.
 *
 * Controlled `done` must be committed synchronously (`commitShellChange`)
 * or `act` reports that `setDone` did not take. `defaultDone` plus
 * `onDoneChange` keeps the value in the card.
 */
export function ShellCard({
  kind,
  title,
  detail,
  time,
  tone = "default",
  people = [],
  done,
  defaultDone,
  onDoneChange,
  label,
  className,
}: ShellCardProps) {
  const assignees = people.map((person) => person.id).join(" ")
  const accessibleName = label || title

  return (
    <ShellCardRoot
      label={accessibleName}
      assignees={assignees}
      done={done}
      defaultDone={defaultDone}
      onDoneChange={onDoneChange}
      data-tone={tone}
      data-kind={kind}
      className={(state) =>
        cn(
          "flex min-h-12 items-center gap-2 rounded-full border py-1 pr-1 pl-1.5 text-card-foreground",
          TONE_CLASS[tone],
          state.done && "opacity-70",
          className
        )
      }
    >
      {(state) => (
        <>
          <span
            data-slot="shell-card-time"
            className="shrink-0 rounded-full bg-muted px-2 py-1 text-xs font-medium text-muted-foreground tabular-nums"
          >
            {time || "—"}
          </span>
          <span
            data-slot="shell-card-people"
            className="flex shrink-0 -space-x-1.5"
          >
            {people.length === 0 ? (
              <span className="size-6" />
            ) : (
              people.map((person) => (
                <span
                  key={person.id}
                  title={person.name}
                  className="inline-flex size-6 items-center justify-center rounded-full border-2 bg-muted text-[0.625rem] font-medium text-foreground"
                  style={{ borderColor: person.color }}
                >
                  <span className="sr-only">{person.name}</span>
                  <span aria-hidden="true">{person.initials}</span>
                </span>
              ))
            )}
          </span>
          <span
            data-slot="shell-card-copy"
            className="flex min-w-0 flex-1 flex-col leading-tight"
          >
            <span
              data-slot="shell-card-title"
              className={cn(
                "truncate text-sm font-medium",
                state.done && "text-muted-foreground line-through"
              )}
            >
              {title}
            </span>
            {detail ? (
              <span
                data-slot="shell-card-detail"
                className="truncate text-xs text-muted-foreground"
              >
                {detail}
              </span>
            ) : null}
          </span>
          <span
            data-slot="shell-card-pills"
            className="flex shrink-0 items-center gap-1"
          >
            {kind ? (
              <span
                data-slot="shell-card-kind"
                className="rounded-full bg-secondary px-2 py-1 text-xs text-secondary-foreground"
              >
                {kind}
              </span>
            ) : null}
            <ShellCardDone
              aria-label={
                state.done
                  ? `Mark ${accessibleName} not done`
                  : `Mark ${accessibleName} done`
              }
              className={(button) =>
                cn(
                  "rounded-full px-2 py-1 text-xs font-medium outline-none",
                  "focus-visible:ring-2 focus-visible:ring-ring/50",
                  button.done
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )
              }
            >
              {(button) => (button.done ? "Done" : "Mark done")}
            </ShellCardDone>
          </span>
        </>
      )}
    </ShellCardRoot>
  )
}
