"use client"

import { createChange, definePrimitive } from "@ui-sdk/core"
import { createParts } from "@ui-sdk/react/primitive"
import { AudioLinesIcon, LoaderCircleIcon, MicIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export type VoicePhase = "off" | "listening" | "thinking" | "speaking"

type VoiceChipOptions = {
  phase?: VoicePhase
  defaultPhase?: VoicePhase
  onPhaseChange?: (phase: VoicePhase) => void
  disabled?: boolean
}

const voiceChip = definePrimitive({
  name: "voice-chip",
  options: {
    phase: "string",
    defaultPhase: "string",
    onPhaseChange: "callback",
    disabled: "boolean",
  },
  controlled: ["phase"],
  state: (options: VoiceChipOptions) => ({
    phase: options.phase ?? options.defaultPhase ?? "off",
    disabled: options.disabled ?? false,
  }),
  sync: (options: VoiceChipOptions) => ({
    ...(options.phase === undefined ? {} : { phase: options.phase }),
    disabled: options.disabled ?? false,
  }),
  api: (context) => {
    const change = createChange(context)
    const setPhase = (phase: VoicePhase, event?: Event) => {
      if (context.options().disabled) return false
      return change("phase", phase, {
        reason: event ? "press" : "imperative",
        event,
      })
    }
    return {
      start: (event?: Event) => setPhase("listening", event),
      stop: (event?: Event) => setPhase("off", event),
    }
  },
  slots: (slot) => ({
    root: slot<
      // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- UI SDK slot props
      {},
      { phase: VoicePhase; disabled: boolean }
    >({
      state: (state) => ({ phase: state.phase, disabled: state.disabled }),
      attrs: (state) => ({
        type: "button",
        "aria-label": "Voice",
        "aria-pressed": state.phase === "off" ? "false" : "true",
        "data-phase": state.phase,
        "aria-disabled": state.disabled ? "true" : undefined,
      }),
      press: ({ api, store }, event) => {
        if (store.get().disabled) return
        if (store.get().phase === "off") api.start(event)
        else api.stop(event)
      },
    }),
  }),
  agent: { actions: ["start", "stop"] },
})

const { Root: VoiceChipRoot } = createParts(voiceChip, { root: "button" })

const PHASE_CLASS: Record<VoicePhase, string> = {
  off: "bg-muted text-muted-foreground",
  listening: "bg-primary text-primary-foreground",
  thinking: "bg-accent text-accent-foreground",
  speaking: "bg-secondary text-secondary-foreground",
}

export type VoiceChipProps = {
  phase?: VoicePhase
  defaultPhase?: VoicePhase
  onPhaseChange?: (phase: VoicePhase) => void
  disabled?: boolean
  className?: string
}

/**
 * Voice affordance only. The host starts and stops audio in `onPhaseChange`.
 * Agent actions are `start` (phase `listening`) and `stop` (phase `off`).
 * `thinking` and `speaking` are host-driven through `phase`.
 *
 * With a controlled `phase`, commit the next value synchronously
 * (`commitShellChange`) or `act` reports that the change did not take.
 * `defaultPhase` plus `onPhaseChange` stays in the chip.
 */
export function VoiceChip({
  phase,
  defaultPhase = "off",
  onPhaseChange,
  disabled,
  className,
}: VoiceChipProps) {
  return (
    <VoiceChipRoot
      phase={phase}
      defaultPhase={defaultPhase}
      onPhaseChange={onPhaseChange}
      disabled={disabled}
      className={(state) =>
        cn(
          "inline-flex size-9 shrink-0 items-center justify-center rounded-full transition-colors outline-none",
          "focus-visible:ring-2 focus-visible:ring-ring/50",
          "disabled:pointer-events-none disabled:opacity-40",
          state.disabled && "pointer-events-none opacity-40",
          PHASE_CLASS[state.phase],
          state.phase === "listening" && "motion-safe:animate-pulse",
          className
        )
      }
    >
      {(state) => (
        <>
          {state.phase === "thinking" ? (
            <LoaderCircleIcon className="size-4 motion-safe:animate-spin" />
          ) : state.phase === "speaking" ? (
            <AudioLinesIcon className="size-4" />
          ) : (
            <MicIcon className="size-4" />
          )}
          <span className="sr-only">
            {state.phase === "off" ? "Start voice" : "Stop voice"}
          </span>
        </>
      )}
    </VoiceChipRoot>
  )
}
