"use client"

import * as React from "react"
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from "@ui-sdk/react/drawer"
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@ui-sdk/react/scroll-area"
import { Tabs, TabsList, TabsTab } from "@ui-sdk/react/tabs"
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastRegion,
  ToastTitle,
  createToaster,
} from "@ui-sdk/react/toast"
import { Toolbar } from "@ui-sdk/react/toolbar"
import { createTabsController } from "@ui-sdk/core/tabs"

import { cn } from "@/lib/utils"

import { type ShellAgent, type ShellRole } from "./agent"

const shellToaster = createToaster()

export type { ShellAgent, ShellRole }
export { commitShellChange, createShellAgent, shellVoiceTools } from "./agent"
export { ShellCard } from "./shell-card"
export type { ShellCardProps, ShellCardTone, ShellPerson } from "./shell-card"
export { VoiceChip } from "./voice-chip"
export type { VoiceChipProps, VoicePhase } from "./voice-chip"

type ShellContextValue = {
  role: ShellRole
  agent: ShellAgent | null
}

const ShellContext = React.createContext<ShellContextValue>({
  role: "member",
  agent: null,
})

export function useShell() {
  return React.useContext(ShellContext)
}

export type AppShellProps = {
  role: ShellRole
  /** Bridge from `createShellAgent`. The shell does not create one. */
  agent?: ShellAgent | null
  className?: string
  children?: React.ReactNode
}

/**
 * Fills the viewport in two rows: band, then a body that can shrink.
 * The shell does not scroll; panels inside it do. Pass `className` to size
 * it inside a parent (`h-full`) instead of the viewport (`h-dvh`).
 * The host page should be `h-dvh overflow-hidden` when this shell is the page.
 */
export function AppShell({
  role,
  agent = null,
  className,
  children,
}: AppShellProps) {
  const items = React.Children.toArray(children)
  const band = items.find(
    (child) => React.isValidElement(child) && child.type === ShellBand
  )
  const body = items.filter((child) => child !== band)

  return (
    <ShellContext.Provider value={{ role, agent }}>
      <div
        data-slot="app-shell"
        data-role={role}
        className={cn(
          "grid h-dvh min-h-0 grid-rows-[auto_minmax(0,1fr)] overflow-hidden bg-background text-foreground",
          className
        )}
      >
        {band}
        <div data-slot="app-shell-body" className="min-h-0 overflow-hidden">
          {body}
        </div>
      </div>
    </ShellContext.Provider>
  )
}

export type ShellBandProps = {
  leading?: React.ReactNode
  center?: React.ReactNode
  trailing?: React.ReactNode
  notice?: React.ReactNode
  label?: string
  className?: string
}

export function ShellBand({
  leading,
  center,
  trailing,
  notice,
  label = "App",
  className,
}: ShellBandProps) {
  return (
    <div
      data-slot="shell-band"
      className={cn("border-b border-border bg-background", className)}
    >
      <Toolbar
        aria-label={label}
        className="flex h-14 w-full items-center gap-2 px-3"
      >
        <div
          data-slot="shell-band-leading"
          className="flex min-w-0 items-center gap-2"
        >
          {leading}
        </div>
        <div
          data-slot="shell-band-center"
          className="flex min-w-0 flex-1 items-center justify-center text-sm font-medium"
        >
          {center}
        </div>
        <div
          data-slot="shell-band-trailing"
          className="flex shrink-0 items-center gap-2"
        >
          {trailing}
        </div>
      </Toolbar>
      {notice ? (
        <div
          data-slot="shell-band-notice"
          className="border-t border-border bg-muted px-3 py-1.5 text-sm text-muted-foreground"
        >
          {notice}
        </div>
      ) : null}
    </div>
  )
}

const COLUMN_REM = 20

function useColumnCount(ref: React.RefObject<HTMLElement | null>) {
  const [count, setCount] = React.useState(1)

  React.useLayoutEffect(() => {
    const element = ref.current
    if (!element) return

    const update = () => {
      const fontSize =
        Number.parseFloat(
          getComputedStyle(document.documentElement).fontSize
        ) || 16
      const width = element.clientWidth
      const next = Math.max(1, Math.floor(width / (COLUMN_REM * fontSize)))
      setCount(next)
    }

    update()
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])

  return count
}

export type ShellPanelProps = {
  id: string
  title: string
  count?: number
  className?: string
  children?: React.ReactNode
}

export function ShellPanel({
  id,
  title,
  count,
  className,
  children,
}: ShellPanelProps) {
  return (
    <section
      data-slot="shell-panel"
      data-panel-id={id}
      aria-labelledby={`${id}-title`}
      className={cn("flex h-full min-h-0 flex-col bg-background", className)}
    >
      <header
        data-slot="shell-panel-header"
        className="flex items-center justify-between gap-2 border-b border-border px-3 py-2"
      >
        <h2 id={`${id}-title`} className="text-sm font-medium">
          {title}
        </h2>
        {count != null ? (
          <span
            data-slot="shell-panel-count"
            className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground tabular-nums"
          >
            {count}
          </span>
        ) : null}
      </header>
      <ScrollArea className="min-h-0 flex-1">
        <ScrollAreaViewport className="h-full">
          <ScrollAreaContent className="flex flex-col gap-2 p-3">
            {children}
          </ScrollAreaContent>
        </ScrollAreaViewport>
        <ScrollAreaScrollbar
          orientation="vertical"
          className="flex w-2.5 touch-none p-0.5 opacity-0 data-visible:opacity-100"
        >
          <ScrollAreaThumb className="flex-1 rounded-full bg-border" />
        </ScrollAreaScrollbar>
      </ScrollArea>
    </section>
  )
}

type PanelSpec = {
  id: string
  title: string
  element: React.ReactElement
}

function readPanels(children: React.ReactNode): PanelSpec[] {
  const panels: PanelSpec[] = []
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child) || child.type !== ShellPanel) return
    const props = child.props as ShellPanelProps
    if (!props.id) return
    panels.push({
      id: props.id,
      title: props.title,
      element: child,
    })
  })
  return panels
}

export type PanelPagerProps = {
  /** Selected panel id. Controlled values must commit synchronously. */
  value?: string | null
  defaultValue?: string
  onValueChange?: (value: string | null) => void
  label?: string
  className?: string
  children?: React.ReactNode
}

/**
 * Wide: `floor(width / 20rem)` columns, at least one, including the active panel.
 * Narrow (one column): tab list, or a horizontal swipe.
 * Agent action is Tabs `setValue` with the panel id (`"tasks"`, `"calendar"`).
 */
export function PanelPager({
  value,
  defaultValue,
  onValueChange,
  label = "Panels",
  className,
  children,
}: PanelPagerProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const columnCount = useColumnCount(rootRef)
  const panels = readPanels(children)
  const firstId = panels[0]?.id ?? null
  const [uncontrolledId, setUncontrolledId] = React.useState<string | null>(
    defaultValue ?? firstId
  )
  const activeId = value !== undefined ? value : uncontrolledId
  const [controller] = React.useState(() => createTabsController<string>())

  const activeIndex = Math.max(
    0,
    panels.findIndex((panel) => panel.id === activeId)
  )
  const start = Math.min(activeIndex, Math.max(0, panels.length - columnCount))
  const visible =
    columnCount <= 1
      ? panels.filter((panel) => panel.id === (activeId ?? firstId))
      : panels.slice(start, start + columnCount)

  function select(next: string | null) {
    if (value === undefined) setUncontrolledId(next)
    onValueChange?.(next)
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (columnCount > 1) return
    rootRef.current?.setAttribute("data-swipe-x", String(event.clientX))
    rootRef.current?.setAttribute("data-swipe-y", String(event.clientY))
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    const element = rootRef.current
    if (!element || columnCount > 1) return
    const startX = Number(element.getAttribute("data-swipe-x"))
    const startY = Number(element.getAttribute("data-swipe-y"))
    element.removeAttribute("data-swipe-x")
    element.removeAttribute("data-swipe-y")
    if (!Number.isFinite(startX) || !Number.isFinite(startY)) return
    const dx = event.clientX - startX
    const dy = event.clientY - startY
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) return
    const index = panels.findIndex((panel) => panel.id === activeId)
    const next = panels[index + (dx < 0 ? 1 : -1)]
    if (!next) return
    controller.select(next.id)
  }

  return (
    <Tabs
      aria-label={label}
      {...(value !== undefined
        ? { value }
        : { defaultValue: defaultValue ?? firstId ?? undefined })}
      onValueChange={(next) => select(next)}
      controller={controller}
      className={cn("flex h-full min-h-0 flex-col", className)}
    >
      <TabsList
        aria-label={label}
        className={cn(
          "flex shrink-0 gap-1 border-b border-border px-2 py-1",
          columnCount > 1 && "hidden"
        )}
      >
        {panels.map((panel) => (
          <TabsTab
            key={panel.id}
            value={panel.id}
            className="rounded-full px-3 py-1 text-sm text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50 data-selected:bg-secondary data-selected:text-secondary-foreground"
          >
            {panel.title}
          </TabsTab>
        ))}
      </TabsList>
      <div
        ref={rootRef}
        data-slot="shell-pager"
        data-columns={columnCount}
        className="grid min-h-0 flex-1"
        style={{
          gridTemplateColumns: `repeat(${Math.max(visible.length, 1)}, minmax(0, 1fr))`,
        }}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        {visible.map((panel) => (
          <div
            key={panel.id}
            data-slot="shell-pager-column"
            data-active={panel.id === activeId ? "" : undefined}
            className="min-h-0 min-w-0 border-border not-first:border-l data-active:bg-muted/40"
          >
            {panel.element}
          </div>
        ))}
      </div>
    </Tabs>
  )
}

type PartClassName = {
  className?: string
  children?: React.ReactNode
}

export function ShellSheet(props: React.ComponentProps<typeof Drawer>) {
  return <Drawer {...props} />
}

export function ShellSheetTrigger({
  className,
  ...props
}: React.ComponentProps<typeof DrawerTrigger>) {
  return (
    <DrawerTrigger
      className={cn(
        "inline-flex h-8 items-center rounded-full border border-border bg-background px-3 text-sm font-medium text-foreground outline-none",
        "hover:bg-accent hover:text-accent-foreground",
        "focus-visible:ring-2 focus-visible:ring-ring/50",
        "data-disabled:pointer-events-none data-disabled:opacity-40",
        className
      )}
      {...props}
    />
  )
}

export function ShellSheetBackdrop({
  className,
  ...props
}: React.ComponentProps<typeof DrawerBackdrop>) {
  return (
    <DrawerBackdrop className={cn("bg-foreground/20", className)} {...props} />
  )
}

export function ShellSheetContent({
  className,
  ...props
}: React.ComponentProps<typeof DrawerContent>) {
  return (
    <DrawerContent
      className={cn(
        "flex flex-col gap-3 bg-popover p-4 text-popover-foreground shadow-lg outline-none",
        "data-[side=bottom]:max-h-[min(85vh,40rem)] data-[side=bottom]:rounded-t-2xl",
        "data-[side=top]:max-h-[min(85vh,40rem)] data-[side=top]:rounded-b-2xl",
        "data-[side=left]:h-full data-[side=left]:w-[min(100%,24rem)] data-[side=left]:rounded-r-2xl",
        "data-[side=right]:h-full data-[side=right]:w-[min(100%,24rem)] data-[side=right]:rounded-l-2xl",
        className
      )}
      {...props}
    />
  )
}

export function ShellSheetTitle({
  className,
  ...props
}: React.ComponentProps<typeof DrawerTitle>) {
  return (
    <DrawerTitle
      className={cn("text-base font-medium", className)}
      {...props}
    />
  )
}

export function ShellSheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof DrawerDescription>) {
  return (
    <DrawerDescription
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export function ShellSheetClose({
  className,
  ...props
}: React.ComponentProps<typeof DrawerClose>) {
  return (
    <DrawerClose
      className={cn(
        "inline-flex h-9 items-center justify-center rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground outline-none",
        "hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring/50",
        className
      )}
      {...props}
    />
  )
}

export type ShellToastInput = {
  description?: string
  type?: "default" | "success" | "info" | "warning" | "error"
}

/** Queue for `ShellToastRegion`. Call from the browser, not during render. */
export function shellToast(title: string, options?: ShellToastInput) {
  const description = options?.description
  const type = options?.type
  if (type && type !== "default") {
    return shellToaster[type](title, { description })
  }
  return shellToaster(title, { description })
}

export function ShellToastRegion({
  className,
  ...props
}: PartClassName &
  Omit<React.ComponentProps<typeof ToastRegion>, "toaster" | "children">) {
  return (
    <ToastRegion
      toaster={shellToaster}
      side="bottom"
      align="end"
      className={cn(
        "pointer-events-none m-3 w-[min(22rem,calc(100vw-1.5rem))] gap-2",
        className
      )}
      {...props}
    >
      {() => (
        <Toast className="pointer-events-auto flex items-start gap-3 rounded-xl border border-border bg-popover px-3 py-2 text-sm text-popover-foreground shadow-lg">
          <span className="min-w-0 flex-1">
            <ToastTitle className="font-medium" />
            <ToastDescription className="text-muted-foreground" />
          </span>
          <ToastClose
            aria-label="Dismiss"
            className="shrink-0 rounded-full px-2 py-0.5 text-xs text-muted-foreground outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            Close
          </ToastClose>
        </Toast>
      )}
    </ToastRegion>
  )
}
