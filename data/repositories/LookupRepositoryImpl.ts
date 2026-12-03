import { fakeAuthors } from "@/data/fake/fakeAuthors"
import { fakeBranches } from "@/data/fake/fakeBranches"
import { fakeCategorySeeds } from "@/data/fake/fakeCategories"
import { fakeStaff } from "@/data/fake/fakeStaff"
import { fakeTranslators } from "@/data/fake/fakeTranslators"
import { findLibraryBookById } from "@/data/shared/libraryBooksStore"
import type { Author } from "@/domain/entities/author/Author"
import type { Book } from "@/domain/entities/book/Book"
import type { Branch } from "@/domain/entities/branch/Branch"
import type { Category } from "@/domain/entities/category/Category"
import type { StaffMember } from "@/domain/entities/staff/StaffMember"
import type { Translator } from "@/domain/entities/translator/Translator"
import type { LookupRepository } from "@/domain/repositories/LookupRepository"
import type { Result } from "@/domain/result/Result"

const lookupCategories: Category[] = fakeCategorySeeds.map((seed) => ({
  ...seed,
  totalBooks: 0,
}))

export class LookupRepositoryImpl implements LookupRepository {
  getBranches(): Result<Branch[]> {
    return { success: true, data: fakeBranches }
  }

  getAuthors(): Result<Author[]> {
    return { success: true, data: fakeAuthors }
  }

  getTranslators(): Result<Translator[]> {
    return { success: true, data: fakeTranslators }
  }

  getStaff(): Result<StaffMember[]> {
    return { success: true, data: fakeStaff }
  }

  getCategories(): Result<Category[]> {
    return { success: true, data: lookupCategories }
  }

  findLibraryBookById(bookId: string): Result<Book | null> {
    return { success: true, data: findLibraryBookById(bookId) ?? null }
  }
}
