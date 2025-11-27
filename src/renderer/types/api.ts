/**
 * API 数据类型定义
 * 根据后端API文档定义的数据结构
 */

// ==================== 用户相关 ====================

/**
 * 用户角色
 */
export type UserRole = 'user' | 'admin'

/**
 * 用户信息
 */
export interface User {
  id: string
  email: string
  role: UserRole
  is_active: boolean
  created_at: string
  updated_at: string | null
  full_name: string | null
  phone_number: string | null
  avatar_url: string | null
  bio: string | null
}

export interface UserListResponse {
  total: number
  items: User[]
}

export interface UserListParams {
  skip?: number
  limit?: number
  keyword?: string
  role?: UserRole
  is_active?: boolean
}

export interface AdminUpdateUserRequest {
  full_name?: string | null
  phone_number?: string | null
  avatar_url?: string | null
  bio?: string | null
  role?: UserRole
  is_active?: boolean
}

export interface AdminResetPasswordRequest {
  new_password: string
}

/**
 * 登录请求参数
 */
export interface LoginRequest {
  email: string
  password: string
}

/**
 * 登录响应
 */
export interface LoginResponse {
  access_token: string
  token_type: 'bearer'
  expires_in: number
}

// ==================== OAuth 集成 ====================

export interface OAuthTokenSet {
  access_token: string
  token_type: 'Bearer' | 'bearer'
  expires_in: number
  refresh_token?: string
  scope?: string
  id_token?: string
}

export interface OAuthCallbackRequest {
  code: string
  state: string
  code_verifier: string
  redirect_uri?: string
}

export interface OAuthCallbackResponse {
  app_token: string
  token_type: 'Bearer' | 'bearer'
  expires_in: number
  user: User
  oauth: OAuthTokenSet
  state: string
}

export interface OAuthClient {
  id: string
  client_id: string
  name: string | null
  redirect_uris: string[]
  grant_types: string[]
  scopes: string[]
  is_confidential: boolean
  is_enabled: boolean
  created_at: string
  updated_at: string | null
  owner_id?: string | null
  owner_email?: string | null
  has_client_secret: boolean
  client_secret_plain?: string | null
}

export interface CreateOAuthClientRequest {
  name?: string | null
  redirect_uris: string[]
  grant_types: string[]
  scopes: string[]
  is_confidential: boolean
  is_enabled: boolean
}

export interface UpdateOAuthClientRequest {
  client_secret?: string
  name?: string | null
  redirect_uris?: string[]
  grant_types?: string[]
  scopes?: string[]
  is_confidential?: boolean
  is_enabled?: boolean
}

export interface OAuthClientListResponse {
  total: number
  items: OAuthClient[]
}

export interface OAuthClientListParams {
  skip?: number
  limit?: number
  scope?: 'mine' | 'all'
}

/**
 * 注册请求参数
 */
export interface RegisterRequest {
  email: string
  password: string
  verification_code: string
}

/**
 * 发送验证码请求参数
 */
export interface SendCodeRequest {
  email: string
}

/**
 * 发送验证码响应
 */
export interface SendCodeResponse {
  message: string
  email: string
}

export interface UpdateProfileRequest {
  full_name?: string | null
  phone_number?: string | null
  avatar_url?: string | null
  bio?: string | null
}

export interface ChangePasswordRequest {
  old_password: string
  new_password: string
}

export interface UserActionResponse {
  message: string
}

// ==================== 业务账号相关 ====================

export type BusinessAccountStatus = 'pending' | 'active' | 'disabled'

export interface BusinessAccount {
  id: string
  status: BusinessAccountStatus
  owner_id: string
  owner_email: string
  assigned_email: string | null
  user_code: string | null
  company_name: string | null
  tax_number: string | null
  certification_info: string | null
  communication_address: string | null
  contact_person_name: string | null
  contact_phone: string | null
  created_at: string
  updated_at: string | null
}

export interface BusinessAccountApplyRequest {
  company_name?: string | null
  tax_number?: string | null
  certification_info?: string | null
  communication_address?: string | null
  contact_person_name?: string | null
  contact_phone?: string | null
}

export interface BusinessAccountUpdateRequest {
  company_name?: string | null
  tax_number?: string | null
  certification_info?: string | null
  communication_address?: string | null
  contact_person_name?: string | null
  contact_phone?: string | null
}

export interface BusinessAccountAdminUpdateRequest {
  assigned_email?: string | null
  user_code?: string | null
  status?: BusinessAccountStatus
  company_name?: string | null
  tax_number?: string | null
  certification_info?: string | null
  communication_address?: string | null
  contact_person_name?: string | null
  contact_phone?: string | null
}

export interface BusinessAccountListResponse {
  total: number
  items: BusinessAccount[]
}

// ==================== 合同相关 ====================

export interface Contract {
  id: string
  owner_id: string
  owner_email: string
  title: string
  content_markdown: string
  is_signed: boolean
  created_at: string
  updated_at: string | null
}

export interface ContractListResponse {
  total: number
  items: Contract[]
}

export interface ContractCreateRequest {
  owner_email: string
  title: string
  content_markdown: string
}

export interface ContractUpdateRequest {
  title?: string
  content_markdown?: string
}
// ==================== 工单相关 ====================

/**
 * 工单类型
 */
export type TicketType = 'financial' | 'technical' | 'business'

/**
 * 工单状态
 */
export type TicketStatus = 'pending' | 'replied'

/**
 * 工单信息
 */
export interface Ticket {
  id: string
  title: string
  ticket_type: TicketType
  content: string
  status: TicketStatus
  feedback: string | null
  creator_email: string
  responder_email: string | null
  created_at: string
  updated_at: string | null
  replied_at: string | null
}

/**
 * 创建工单请求参数
 */
export interface CreateTicketRequest {
  title: string
  ticket_type: TicketType
  content: string
}

/**
 * 更新工单请求参数
 */
export interface UpdateTicketRequest {
  title?: string
  content?: string
}

/**
 * 回复工单请求参数
 */
export interface ReplyTicketRequest {
  feedback: string
}

/**
 * 工单列表响应
 */
export interface TicketListResponse {
  total: number
  items: Ticket[]
}

/**
 * 工单列表查询参数
 */
export interface TicketListParams {
  skip?: number
  limit?: number
  status_filter?: TicketStatus
}

// ==================== 项目管理相关 ====================

export interface ProjectResponsibleTagSummary {
  id: string
  label: string
}

export interface Project {
  id: string
  owner_id: string
  owner_email: string
  name: string
  description: string | null
  overview_markdown: string
  completion_rate: number
  rating: number
  responsible_tag?: ProjectResponsibleTagSummary | null
  created_at: string
  updated_at: string | null
}

export interface ProjectListResponse {
  total: number
  items: Project[]
}

export interface ProjectCreateRequest {
  owner_email: string
  name: string
  description?: string | null
  overview_markdown?: string
  responsible_tag_id?: string | null
  rating?: number
}

export interface ProjectUpdateRequest {
  name?: string
  description?: string | null
  overview_markdown?: string
  responsible_tag_id?: string | null
  rating?: number
}

export interface ProjectResponsibleTagUpdateRequest {
  responsible_tag_id?: string | null
}

export interface ProjectRatingUpdateRequest {
  rating: number
}

export interface ProjectFile {
  id: string
  project_id: string
  filename: string
  original_filename: string
  file_size: number
  mime_type: string | null
  tags: string[]
  created_at: string
}

export interface ProjectFileListResponse {
  total: number
  items: ProjectFile[]
}

export interface ProjectFileUploadUrlResponse {
  upload_url: string
  oss_key: string
  expires_in: number
}

export interface ProjectFileDownloadUrlResponse {
  download_url: string
  filename: string
  expires_in: number
}

export interface ProjectFileCreateRequest {
  project_id: string
  filename: string
  original_filename: string
  oss_key: string
  file_size: number
  mime_type?: string | null
  tags?: string[]
}

export interface ProjectFileUpdateRequest {
  filename?: string
  tags?: string[]
}

export interface ProjectLink {
  id: string
  project_id: string
  name: string
  url: string
  description: string | null
  created_at: string
  updated_at: string | null
}

export interface ProjectLinkListResponse {
  total: number
  items: ProjectLink[]
}

export interface ProjectLinkCreateRequest {
  project_id: string
  name: string
  url: string
  description?: string | null
}

export interface ProjectLinkUpdateRequest {
  name?: string
  url?: string
  description?: string | null
}

export interface ProjectTask {
  id: string
  project_id: string
  title: string
  description: string | null
  status: 'pending' | 'completed'
  created_at: string
  updated_at: string | null
}

export interface ProjectTaskListResponse {
  total: number
  items: ProjectTask[]
}

export interface ProjectTaskCreateRequest {
  project_id: string
  title: string
  description?: string | null
}

export interface ProjectTaskUpdateRequest {
  title?: string
  description?: string | null
  status?: 'pending' | 'completed'
}

export type ProjectFinanceEntryStatus = 'verified' | 'unverified'
export type ProjectFinanceEntryType = 'income' | 'expense'

export interface ProjectFinanceEntry {
  id: string
  project_id: string
  name: string
  status: ProjectFinanceEntryStatus
  tags: string[]
  amount: number
  entry_type: ProjectFinanceEntryType
  note: string | null
  date: string
  created_at: string
  updated_at: string | null
  created_by_id: string | null
  verified_by_id: string | null
  verified_at: string | null
}

export interface ProjectFinanceEntryListResponse {
  total: number
  items: ProjectFinanceEntry[]
  total_income: number
  total_expense: number
  balance: number
}

// ==================== 负责人 ====================

export interface ResponsibleTag {
  id: string
  label: string
  description: string | null
  is_active: boolean
  created_at: string
  updated_at: string | null
}

export interface ResponsibleTagListResponse {
  total: number
  items: ResponsibleTag[]
}

export interface ResponsibleTagCreateRequest {
  label: string
  description?: string | null
}

export interface ResponsibleTagUpdateRequest {
  label?: string
  description?: string | null
  is_active?: boolean
}

export interface ProjectFinanceEntryCreateRequest {
  project_id: string
  name: string
  tags?: string[]
  amount: number
  entry_type: ProjectFinanceEntryType
  note?: string | null
  date?: string
  status?: ProjectFinanceEntryStatus
}

export interface ProjectFinanceEntryUpdateRequest {
  name?: string
  tags?: string[]
  amount?: number
  entry_type?: ProjectFinanceEntryType
  note?: string | null
  date?: string
  status?: ProjectFinanceEntryStatus
}

// ==================== 错误响应 ====================

/**
 * 错误响应
 */
export interface ErrorResponse {
  detail: string
}

