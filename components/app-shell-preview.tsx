"use client"

import * as React from "react"
import type { AgentStep } from "@ui-sdk/react/agent"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  AppShell,
  commitShellChange,
  createShellAgent,
  PanelPager,
  ShellBand,
  ShellCard,
  ShellPanel,
  ShellSheet,
  ShellSheetBackdrop,
  ShellSheetClose,
  ShellSheetContent,
  ShellSheetDescription,
  ShellSheetTitle,
  ShellSheetTrigger,
  ShellToastRegion,
  shellToast,
  VoiceChip,
  type ShellCardTone,
  type ShellPerson,
  type ShellRole,
  type VoicePhase,
} from "@/registry/new-york/blocks/app-shell/app-shell"

const people = {
  alex: {
    id: "alex",
    name: "Alex",
    initials: "A",
    color: "var(--chart-1)",
  },
  sam: { id: "sam", name: "Sam", initials: "S", color: "var(--chart-2)" },
  mia: { id: "mia", name: "Mia", initials: "M", color: "var(--chart-3)" },
  leo: { id: "leo", name: "Leo", initials: "L", color: "var(--chart-4)" },
} satisfies Record<string, ShellPerson>

type Item = {
  id: string
  title: string
  detail: string
  time: string
  baseTone: ShellCardTone
  kind: string
  people: ShellPerson[]
  done: boolean
}

const initialTasks: Item[] = [
  {
    id: "walk",
    title: "Walk the dog",
    detail: "Around the block",
    time: "7:30",
    baseTone: "overdue",
    kind: "task",
    people: [people.alex],
    done: false,
  },
  {
    id: "lunch",
    title: "Pack lunches",
    detail: "Fruit and sandwiches",
    time: "8:00",
    baseTone: "default",
    kind: "task",
    people: [people.sam, people.mia],
    done: false,
  },
  {
    id: "books",
    title: "Library books",
    detail: "Due back today",
    time: "15:30",
    baseTone: "default",
    kind: "task",
    people: [people.leo],
    done: true,
  },
  {
    id: "plants",
    title: "Water the plants",
    detail: "Kitchen and hall",
    time: "18:00",
    baseTone: "default",
    kind: "task",
    people: [people.mia],
    done: false,
  },
]

const initialEvents: Item[] = [
  {
    id: "school",
    title: "School run",
    detail: "Drop-off at the gate",
    time: "8:15",
    baseTone: "default",
    kind: "event",
    people: [people.alex, people.sam],
    done: false,
  },
  {
    id: "piano",
    title: "Piano",
    detail: "Lesson with Leo",
    time: "16:00",
    baseTone: "default",
    kind: "event",
    people: [people.leo],
    done: false,
  },
  {
    id: "dinner",
    title: "Dinner",
    detail: "Everyone home",
    time: "18:30",
    baseTone: "default",
    kind: "event",
    people: [people.alex, people.sam, people.mia, people.leo],
    done: false,
  },
]

const roles: ShellRole[] = ["admin", "member", "shared"]

export function AppShellPreview() {
  const [role, setRole] = React.useState<ShellRole>("admin")
  const [personId, setPersonId] = React.useState<string | null>("alex")
  const [tasks, setTasks] = React.useState(initialTasks)
  const [events, setEvents] = React.useState(initialEvents)
  const [voicePhase, setVoicePhase] = React.useState<VoicePhase>("off")
  const [output, setOutput] = React.useState(
    "Run a step to see act() or snapshot()."
  )
  const [pending, setPending] = React.useState(false)
  const session = React.useRef({
    role: "admin" as ShellRole,
    personId: "alex" as string | null,
  })
  // Getters run when the agent acts, after this render.
  // eslint-disable-next-line react-hooks/refs
  const [agent] = React.useState(() =>
    createShellAgent({
      role: () => session.current.role,
      currentPersonId: () => session.current.personId,
    })
  )

  function chooseRole(next: ShellRole) {
    const nextPerson =
      next === "shared" ? null : (session.current.personId ?? "alex")
    session.current = { role: next, personId: nextPerson }
    setRole(next)
    setPersonId(nextPerson)
  }

  function choosePerson(value: string) {
    session.current = { ...session.current, personId: value || null }
    setPersonId(session.current.personId)
  }

  function updateItem(
    setItems: React.Dispatch<React.SetStateAction<Item[]>>,
    id: string,
    done: boolean
  ) {
    commitShellChange(() => {
      setItems((current) =>
        current.map((item) => (item.id === id ? { ...item, done } : item))
      )
    })
  }

  const openTasks = tasks.filter((task) => !task.done).length

  const notice =
    role === "shared" && !personId
      ? "Shared is read-only until someone is picked."
      : voicePhase === "off"
        ? "Voice is a control only. The host wires the audio."
        : `Voice is ${voicePhase}. The host would run audio here.`

  async function run(steps: AgentStep[]) {
    setPending(true)
    try {
      if (!agent) return
      const result = await agent.act({ steps })
      setOutput(JSON.stringify(result, null, 2))
    } catch (error) {
      setOutput(error instanceof Error ? error.message : String(error))
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div data-agent-hidden="" className="flex flex-wrap items-center gap-2">
        <div className="flex rounded-full border border-border p-0.5">
          {roles.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => chooseRole(item)}
              className={cn(
                "rounded-full px-3 py-1 text-sm capitalize",
                role === item
                  ? "bg-secondary text-secondary-foreground"
                  : "text-muted-foreground"
              )}
            >
              {item}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          Person
          <select
            className="h-8 rounded-full border border-border bg-background px-2 text-sm text-foreground"
            value={personId ?? ""}
            onChange={(event) => choosePerson(event.currentTarget.value)}
          >
            <option value="">No one</option>
            {Object.values(people).map((person) => (
              <option key={person.id} value={person.id}>
                {person.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="h-[min(640px,70vh)] min-h-[480px] overflow-hidden rounded-lg border bg-background">
        <AppShell role={role} agent={agent} className="h-full">
          <ShellBand
            label="Household"
            leading={<ShellDay />}
            center="Today"
            trailing={
              <VoiceChip
                defaultPhase="off"
                onPhaseChange={(phase) => setVoicePhase(phase)}
              />
            }
            notice={notice}
          />
          <PanelPager defaultValue="tasks">
            <ShellPanel id="tasks" title="Tasks" count={openTasks}>
              {tasks.map((task) => (
                <ShellCard
                  key={task.id}
                  kind={task.kind}
                  title={task.title}
                  detail={task.detail}
                  time={task.time}
                  tone={task.done ? "done" : task.baseTone}
                  people={task.people}
                  done={task.done}
                  onDoneChange={(done) => {
                    updateItem(setTasks, task.id, done)
                    if (done) {
                      shellToast(`${task.title} marked done`, {
                        type: "success",
                      })
                    }
                  }}
                />
              ))}
            </ShellPanel>
            <ShellPanel id="calendar" title="Calendar" count={events.length}>
              {events.map((event) => (
                <ShellCard
                  key={event.id}
                  kind={event.kind}
                  title={event.title}
                  detail={event.detail}
                  time={event.time}
                  tone={event.done ? "done" : event.baseTone}
                  people={event.people}
                  done={event.done}
                  onDoneChange={(done) => updateItem(setEvents, event.id, done)}
                />
              ))}
            </ShellPanel>
          </PanelPager>
        </AppShell>
      </div>
      <ShellToastRegion />
      <section data-agent-hidden="" className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h3 className="text-sm font-medium">Agent console</h3>
          <p className="text-sm text-muted-foreground">
            These buttons call the same bridge a chat or voice agent would.
            Tools run in the browser. Role is {role}
            {personId ? `, person ${personId}` : ", no person picked"}.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={() => {
              if (!agent) return
              setOutput(JSON.stringify(agent.snapshot(), null, 2))
            }}
          >
            snapshot()
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={pending}
            onClick={() =>
              run([{ ref: "Panels", action: "setValue", args: ["calendar"] }])
            }
          >
            Show Calendar
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={() =>
              run([{ ref: "Panels", action: "setValue", args: ["tasks"] }])
            }
          >
            Show Tasks
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={pending}
            onClick={() =>
              run([
                {
                  ref: "Walk the dog",
                  action: "setDone",
                  args: [true],
                },
              ])
            }
          >
            Agent: mark Walk the dog done
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={() =>
              run([
                { ref: "Day", action: "setOpen", args: [true] },
                {
                  ref: "Day",
                  action: "press",
                  args: ["Clear the day"],
                },
              ])
            }
          >
            Try Clear the day
          </Button>
        </div>
        <pre className="max-h-72 overflow-auto rounded-lg border bg-muted/40 p-3 font-mono text-xs leading-relaxed">
          {output}
        </pre>
      </section>
    </div>
  )
}

function ShellDay() {
  return (
    <ShellSheet modal={false}>
      <ShellSheetTrigger>Day</ShellSheetTrigger>
      <ShellSheetBackdrop />
      <ShellSheetContent>
        <ShellSheetTitle>Day details</ShellSheetTitle>
        <ShellSheetDescription>
          Notes for today. Clearing the day is left to a person.
        </ShellSheetDescription>
        <button
          type="button"
          data-agent-confirm="Clears every item on this day"
          className="inline-flex h-9 w-fit items-center rounded-full border border-destructive/40 px-3 text-sm text-destructive"
          onClick={() =>
            shellToast("Clear stays with a person", { type: "warning" })
          }
        >
          Clear the day
        </button>
        <ShellSheetClose>Close</ShellSheetClose>
      </ShellSheetContent>
    </ShellSheet>
  )
}
