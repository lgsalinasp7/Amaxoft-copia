/**
 * Barrel export para repositorios core
 */

export {
  BaseRepository,
  type FindManyOptions,
  type PaginatedResult,
} from "./base.repository";

export {
  UserRepository,
  type CreateUserDTO,
  type UpdateUserDTO,
} from "./user.repository";

export {
  QuotationRepository,
  type CreateQuotationDTO,
  type UpdateQuotationDTO,
} from "./quotation.repository";

export {
  ProductRepository,
  productRepository,
  type CreateProductDTO,
  type UpdateProductDTO,
  type ProductFilters,
  type ProductWithCategory,
  type ProductWithDetails,
} from "./product.repository";

export {
  ServiceRepository,
  serviceRepository,
  type CreateServiceDTO,
  type UpdateServiceDTO,
  type ServiceFilters,
  type ServiceWithCategory,
  type TransformedServiceCategory,
} from "./service.repository";

export {
  ProjectRepository,
  projectRepository,
  type CreateProjectDTO as CreateProjectRepoDTO,
  type UpdateProjectDTO as UpdateProjectRepoDTO,
  type CreateMilestoneDTO,
  type UpdateMilestoneDTO,
  type CreateMeetingDTO,
  type ProjectFilters,
  type ProjectWithRelations,
  type ProjectWithDetails,
} from "./project.repository";

