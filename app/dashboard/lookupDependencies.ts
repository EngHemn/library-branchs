import { LookupRepositoryImpl } from "@/data/repositories/LookupRepositoryImpl"
import { LookupUseCase } from "@/domain/usecases/lookup/LookupUseCase"

const lookupRepository = new LookupRepositoryImpl()

export const dashboardLookupUseCase = new LookupUseCase(lookupRepository)
