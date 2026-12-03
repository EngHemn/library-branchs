"use client"

import * as React from "react"
import { MoreHorizontalIcon, type LucideIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

export type ResponsiveTabItem<T extends string = string> = {
  value: T
  label: string
  icon?: LucideIcon
  count?: number
}

type ResponsiveTabsBarProps<T extends string> = {
  tabs: ResponsiveTabItem<T>[]
  value: T
  onValueChange: (value: T) => void
  moreLabel: string
  className?: string
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect

const TAB_GAP_PX = 4
const LIST_PADDING_PX = 6
const SAFETY_BUFFER_PX = 4

const TRIGGER_GEOMETRY =
  "inline-flex items-center justify-center gap-1.5 border border-transparent px-1.5 py-0.5 text-sm font-medium whitespace-nowrap"

function CountBadge({ count }: { count?: number }) {
  if (!count) return null
  return (
    <span className="ms-1.5 rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
      {count}
    </span>
  )
}

export function ResponsiveTabsBar<T extends string>({
  tabs,
  value,
  onValueChange,
  moreLabel,
  className,
}: ResponsiveTabsBarProps<T>) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const tabMeasureRefs = React.useRef<(HTMLSpanElement | null)[]>([])
  const moreMeasureRef = React.useRef<HTMLButtonElement>(null)

  const [visibleValues, setVisibleValues] = React.useState<T[]>(() =>
    tabs.map((tab) => tab.value)
  )

  const tabsSignature = tabs
    .map((tab) => `${tab.value}:${tab.label}:${tab.count ?? 0}:${tab.icon ? 1 : 0}`)
    .join("|")

  const recalculate = React.useCallback(() => {
    const container = containerRef.current
    if (!container) return

    const containerWidth = container.clientWidth
    if (containerWidth <= 0) return

    const widths = tabs.map(
      (_, index) =>
        tabMeasureRefs.current[index]?.getBoundingClientRect().width ?? 0
    )
    if (widths.some((width) => width === 0)) return

    const totalWidth =
      widths.reduce((sum, width) => sum + width, 0) +
      Math.max(0, tabs.length - 1) * TAB_GAP_PX +
      LIST_PADDING_PX

    let next: T[]

    if (totalWidth + SAFETY_BUFFER_PX <= containerWidth) {
      next = tabs.map((tab) => tab.value)
    } else {
      const moreWidth = moreMeasureRef.current?.offsetWidth ?? 32
      const available =
        containerWidth -
        moreWidth -
        TAB_GAP_PX -
        LIST_PADDING_PX -
        SAFETY_BUFFER_PX

      const activeIndex = Math.max(
        0,
        tabs.findIndex((tab) => tab.value === value)
      )
      let used = widths[activeIndex]
      const included = new Set<number>([activeIndex])

      for (let i = 0; i < tabs.length; i += 1) {
        if (i === activeIndex) continue
        const nextUsed = used + TAB_GAP_PX + widths[i]
        if (nextUsed > available) break
        used = nextUsed
        included.add(i)
      }

      next = tabs
        .filter((_, index) => included.has(index))
        .map((tab) => tab.value)
    }

    setVisibleValues((prev) =>
      prev.length === next.length && prev.every((v, i) => v === next[i])
        ? prev
        : next
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabsSignature, value])

  useIsomorphicLayoutEffect(() => {
    recalculate()

    const container = containerRef.current
    if (!container || typeof ResizeObserver === "undefined") return

    const observer = new ResizeObserver(() => recalculate())
    observer.observe(container)

    document.fonts?.ready.then(() => recalculate()).catch(() => undefined)

    return () => observer.disconnect()
  }, [recalculate])

  const visibleSet = new Set(visibleValues)
  const visibleTabs = tabs.filter((tab) => visibleSet.has(tab.value))
  const overflowTabs = tabs.filter((tab) => !visibleSet.has(tab.value))

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative flex w-full max-w-full min-w-0 items-center gap-1 overflow-hidden",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none invisible absolute top-0 start-0 -z-10 flex w-max items-center gap-1"
      >
        {tabs.map((tab, index) => (
          <span
            key={tab.value}
            ref={(element) => {
              tabMeasureRefs.current[index] = element
            }}
            className={TRIGGER_GEOMETRY}
          >
            {tab.icon ? <tab.icon className="size-4 shrink-0" /> : null}
            {tab.label}
            <CountBadge count={tab.count} />
          </span>
        ))}
        <Button
          ref={moreMeasureRef}
          type="button"
          variant="ghost"
          size="icon-sm"
          tabIndex={-1}
        >
          <MoreHorizontalIcon className="size-4" />
        </Button>
      </div>

      <TabsList className="h-auto min-w-0 flex-nowrap justify-start gap-1 overflow-hidden">
        {visibleTabs.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value} className="flex-none">
            {tab.icon ? <tab.icon className="size-4" /> : null}
            {tab.label}
            <CountBadge count={tab.count} />
          </TabsTrigger>
        ))}
      </TabsList>

      {overflowTabs.length > 0 ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={moreLabel}
              title={moreLabel}
              className="shrink-0 bg-muted text-muted-foreground hover:text-foreground"
            >
              <MoreHorizontalIcon className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="max-h-[60vh] min-w-48 overflow-y-auto"
          >
            {overflowTabs.map((tab) => (
              <DropdownMenuItem
                key={tab.value}
                onSelect={() => onValueChange(tab.value)}
                className="cursor-pointer"
              >
                {tab.icon ? <tab.icon className="size-4" /> : null}
                <span className="flex-1">{tab.label}</span>
                <CountBadge count={tab.count} />
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </div>
  )
}
