import type { Author } from "@/domain/entities/author/Author"
import type { Book } from "@/domain/entities/book/Book"
import type { Branch } from "@/domain/entities/branch/Branch"
import type { Category } from "@/domain/entities/category/Category"
import type { StaffMember } from "@/domain/entities/staff/StaffMember"
import type { Translator } from "@/domain/entities/translator/Translator"
import type { Result } from "@/domain/result/Result"

export interface LookupRepository {
  getBranches(): Result<Branch[]>
  getAuthors(): Result<Author[]>
  getTranslators(): Result<Translator[]>
  getStaff(): Result<StaffMember[]>
  getCategories(): Result<Category[]>
  findLibraryBookById(bookId: string): Result<Book | null>
}
