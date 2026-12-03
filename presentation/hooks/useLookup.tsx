"use client"

import { createContext, useContext } from "react"
import type { ReactNode } from "react"

import type { LookupUseCase } from "@/domain/usecases/lookup/LookupUseCase"

const LookupContext = createContext<LookupUseCase | null>(null)

type LookupProviderProps = {
  lookupUseCase: LookupUseCase
  children: ReactNode
}

export function LookupProvider({
  lookupUseCase,
  children,
}: LookupProviderProps): React.JSX.Element {
  return (
    <LookupContext.Provider value={lookupUseCase}>
      {children}
    </LookupContext.Provider>
  )
}

export function useLookupUseCase(): LookupUseCase {
  const lookupUseCase = useContext(LookupContext)

  if (!lookupUseCase) {
    throw new Error("useLookupUseCase must be used within a LookupProvider")
  }

  return lookupUseCase
}
