"use client"

import { flushSync } from "react-dom"
import { agentTools, createAgent, type AgentAction } from "@ui-sdk/react/agent"
import { elementOf } from "@ui-sdk/react/observe"

export type ShellRole = "admin" | "member" | "shared"

export type ShellAgent = ReturnType<typeof createAgent>

export type ShellVoiceTool = {
  type: "function"
  name: string
  description: string
  parameters: Record<string, unknown>
}

type PersonSource =
  string | null | undefined | (() => string | null | undefined)
type RoleSource = ShellRole | (() => ShellRole)

const DESTRUCTIVE_ACTIONS = new Set(["delete", "remove", "reset"])

function readPerson(source: PersonSource) {
  return typeof source === "function" ? source() : source
}

function readRole(source: RoleSource) {
  return typeof source === "function" ? source() : source
}

function isDestructive(step: AgentAction) {
  if (step.confirm) return true
  if (DESTRUCTIVE_ACTIONS.has(step.action)) return true
  if (step.action === "press") {
    const label = step.args
      .map((arg) => (typeof arg === "string" ? arg : ""))
      .join(" ")
      .toLowerCase()
    if (/\b(delete|remove|destroy|erase|clear)\b/.test(label)) return true
  }
  return false
}

function isNavigation(step: AgentAction) {
  if (
    step.component === "tabs" &&
    (step.action === "setValue" ||
      step.action === "select" ||
      step.action === "press")
  ) {
    return true
  }
  if (
    step.component === "drawer" &&
    (step.action === "setOpen" ||
      step.action === "open" ||
      step.action === "close")
  ) {
    return true
  }
  return false
}

function assigneesOf(step: AgentAction) {
  const element = elementOf(step.ref)
  if (!element) return []
  return (element.getAttribute("data-assignees") ?? "")
    .split(/\s+/)
    .filter(Boolean)
}

function canSetDone(step: AgentAction, personId: string | null | undefined) {
  if (!personId) return false
  if (step.component !== "shell-card" || step.action !== "setDone") return false
  return assigneesOf(step).includes(personId)
}

/**
 * Page bridge for the shell. `allow` is default-deny.
 *
 * - `shared` with no current person: nothing (snapshot and query still read).
 * - `shared` once a person is picked, and `member`: `setDone` only on cards
 *   whose `data-assignees` includes that person.
 * - `admin`: `setDone` on any card, and navigation (`tabs` setValue / press,
 *   `drawer` open and close).
 *
 * Destructive steps are refused. Mark those controls with `data-agent-confirm`
 * so the snapshot tells the agent a person has to do it. This policy returns
 * false for `step.confirm` instead of approving it.
 *
 * Pass `role` and `currentPersonId` as getters when they change after the
 * bridge is created.
 */
export function createShellAgent({
  role,
  currentPersonId,
}: {
  role: RoleSource
  currentPersonId?: PersonSource
}) {
  return createAgent({
    allow: (step) => {
      if (isDestructive(step)) return false

      const currentRole = readRole(role)
      const personId = readPerson(currentPersonId) ?? null

      if (currentRole === "shared" && !personId) return false

      if (currentRole === "member" || currentRole === "shared") {
        return canSetDone(step, personId)
      }

      if (currentRole === "admin") {
        if (step.component === "shell-card" && step.action === "setDone") {
          return true
        }
        return isNavigation(step)
      }

      return false
    },
  })
}

/**
 * Realtime voice function tools for `agentTools`.
 *
 * Run them in the browser: the bridge reads and changes the live page, so a
 * server cannot call `snapshot`, `act`, or `query` for the user. When the
 * voice model calls `act`, pass the turn's `AbortSignal` as the second
 * argument so a barge-in aborts the step that is waiting and skips the rest.
 */
export function shellVoiceTools(
  tools: readonly {
    name: string
    description: string
    inputSchema: object
  }[] = agentTools
): ShellVoiceTool[] {
  return tools.map((tool) => ({
    type: "function",
    name: tool.name,
    description: tool.description,
    parameters: tool.inputSchema as Record<string, unknown>,
  }))
}

/**
 * Controlled shell values must be committed before `act` checks them.
 * `flushSync` applies the update in the change callback. Uncontrolled state
 * (`defaultDone` / `defaultPhase` plus `onChange`) does not need this.
 */
export function commitShellChange(update: () => void) {
  flushSync(update)
}
