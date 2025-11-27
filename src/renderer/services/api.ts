/**
 * API 服务层
 * 封装所有后端API调用
 */

import http from './http'
import config from '@/config'
import type {
  User,
  UserListResponse,
  UserListParams,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  SendCodeRequest,
  SendCodeResponse,
  Ticket,
  CreateTicketRequest,
  UpdateTicketRequest,
  ReplyTicketRequest,
  TicketListResponse,
  TicketListParams,
  OAuthCallbackRequest,
  OAuthCallbackResponse,
  OAuthClient,
  OAuthClientListParams,
  OAuthClientListResponse,
  CreateOAuthClientRequest,
  UpdateOAuthClientRequest,
  UpdateProfileRequest,
  ChangePasswordRequest,
  UserActionResponse,
  BusinessAccount,
  BusinessAccountApplyRequest,
  BusinessAccountUpdateRequest,
  BusinessAccountAdminUpdateRequest,
  BusinessAccountListResponse,
  BusinessAccountStatus,
  Contract,
  ContractListResponse,
  ContractCreateRequest,
  ContractUpdateRequest,
  Project,
  ProjectListResponse,
  ProjectCreateRequest,
  ProjectUpdateRequest,
  ProjectResponsibleTagUpdateRequest,
  ProjectRatingUpdateRequest,
  ProjectFile,
  ProjectFileListResponse,
  ProjectFileUploadUrlResponse,
  ProjectFileDownloadUrlResponse,
  ProjectFileCreateRequest,
  ProjectFileUpdateRequest,
  ProjectLink,
  ProjectLinkListResponse,
  ProjectLinkCreateRequest,
  ProjectLinkUpdateRequest,
  ProjectTask,
  ProjectTaskListResponse,
  ProjectTaskCreateRequest,
  ProjectTaskUpdateRequest,
  ProjectFinanceEntry,
  ProjectFinanceEntryListResponse,
  ProjectFinanceEntryCreateRequest,
  ProjectFinanceEntryUpdateRequest,
  ResponsibleTag,
  ResponsibleTagCreateRequest,
  ResponsibleTagListResponse,
  ResponsibleTagUpdateRequest,
  AdminUpdateUserRequest,
  AdminResetPasswordRequest,
} from '@/types/api'

// ==================== 认证模块 ====================

/**
 * 发送邮箱验证码
 */
export const sendVerificationCode = (data: SendCodeRequest) => {
  return http.post<SendCodeResponse>('/auth/send-code', data, { auth: false })
}

/**
 * 用户注册
 */
export const register = (data: RegisterRequest) => {
  return http.post<User>('/auth/register', data, { auth: false })
}

/**
 * 用户登录
 */
export const login = (data: LoginRequest) => {
  return http.post<LoginResponse>('/auth/login', data, { auth: false })
}

/**
 * 获取当前用户信息
 */
export const getCurrentUser = () => {
  return http.get<User>('/auth/me')
}

/**
 * 更新当前用户的基础资料
 */
export const updateCurrentUser = (data: UpdateProfileRequest) => {
  return http.patch<User>('/users/me', data)
}

/**
 * 修改当前用户密码
 */
export const changeCurrentUserPassword = (data: ChangePasswordRequest) => {
  return http.post<UserActionResponse>('/users/me/change-password', data)
}

/**
 * 管理员获取用户列表
 */
export const listUsers = (params?: UserListParams) => {
  return http.get<UserListResponse>('/users', { query: params as any })
}

/**
 * 管理员获取单个用户
 */
export const getUser = (userId: string) => {
  return http.get<User>(`/users/${userId}`)
}

/**
 * 管理员更新用户档案
 */
export const adminUpdateUser = (userId: string, data: AdminUpdateUserRequest) => {
  return http.patch<User>(`/users/${userId}`, data)
}

/**
 * 管理员重置用户密码
 */
export const adminResetUserPassword = (userId: string, data: AdminResetPasswordRequest) => {
  return http.post<UserActionResponse>(`/users/${userId}/reset-password`, data)
}

// ==================== 业务账号模块 ====================

/**
 * 获取当前用户的业务账号
 */
export const getMyBusinessAccount = () => {
  return http.get<BusinessAccount>('/business-accounts/me')
}

/**
 * 申请创建业务账号
 */
export const applyBusinessAccount = (data: BusinessAccountApplyRequest) => {
  return http.post<BusinessAccount>('/business-accounts/me/apply', data)
}

/**
 * 更新当前用户的业务账号资料
 */
export const updateMyBusinessAccount = (data: BusinessAccountUpdateRequest) => {
  return http.patch<BusinessAccount>('/business-accounts/me', data)
}

/**
 * 管理员获取业务账号列表
 */
export const listBusinessAccounts = (params?: {
  skip?: number
  limit?: number
  status_filter?: BusinessAccountStatus
}) => {
  return http.get<BusinessAccountListResponse>('/business-accounts', {
    query: params as any,
  })
}

/**
 * 获取业务账号详情（管理员或账号所属用户）
 */
export const getBusinessAccount = (accountId: string) => {
  return http.get<BusinessAccount>(`/business-accounts/${accountId}`)
}

/**
 * 管理员更新业务账号
 */
export const adminUpdateBusinessAccount = (
  accountId: string,
  data: BusinessAccountAdminUpdateRequest,
) => {
  return http.put<BusinessAccount>(`/business-accounts/${accountId}`, data)
}

// ==================== 合同模块 ====================

/**
 * 管理员获取合同列表
 */
export const listContracts = (params?: {
  skip?: number
  limit?: number
  owner_email?: string
}) => {
  return http.get<ContractListResponse>('/contracts', {
    query: params as any,
  })
}

/**
 * 管理员创建合同
 */
export const createContract = (data: ContractCreateRequest) => {
  return http.post<Contract>('/contracts', data)
}

/**
 * 管理员更新合同
 */
export const updateContract = (contractId: string, data: ContractUpdateRequest) => {
  return http.put<Contract>(`/contracts/${contractId}`, data)
}

/**
 * 管理员删除合同
 */
export const deleteContract = (contractId: string) => {
  return http.delete<void>(`/contracts/${contractId}`)
}

/**
 * 获取当前用户的合同列表
 */
export const getMyContracts = (params?: { skip?: number; limit?: number }) => {
  return http.get<ContractListResponse>('/contracts/me', {
    query: params as any,
  })
}

/**
 * 获取合同详情（管理员或所属用户）
 */
export const getContract = (contractId: string) => {
  return http.get<Contract>(`/contracts/${contractId}`)
}

/**
 * 更新合同签署状态（用户或管理员）
 */
export const updateContractSignStatus = (contractId: string, isSigned: boolean) => {
  return http.patch<Contract>(`/contracts/${contractId}/sign-status`, {
    is_signed: isSigned,
  })
}

// ==================== 用户搜索（管理员） ====================

/**
 * 管理员按邮箱关键字搜索用户（用于选择合同所属用户）
 */
export const searchUsers = (query: string) => {
  return http.get<User[]>('/users/search', {
    query: { query },
  })
}

/**
 * 创建OAuth授权流程的会话（设置跨域Cookie）
 */
export const createOAuthSession = () => {
  return http.post<{ message: string }>(config.oauth.sessionEndpoint, undefined, {
    withCredentials: true,
  })
}

/**
 * 兑换授权码，建立本地会话
 */
export const exchangeOAuthCode = (data: OAuthCallbackRequest) => {
  return http.post<OAuthCallbackResponse>('/auth/oauth/callback', data, {
    auth: false,
    withCredentials: true,
  })
}

// ==================== OAuth 客户端管理 ====================

export const listOAuthClients = (params?: OAuthClientListParams) => {
  return http.get<OAuthClientListResponse>('/oauth/clients', { query: params as any })
}

export const createOAuthClient = (data: CreateOAuthClientRequest) => {
  return http.post<OAuthClient>('/oauth/clients', data)
}

export const updateOAuthClient = (clientId: string, data: UpdateOAuthClientRequest) => {
  return http.put<OAuthClient>(`/oauth/clients/${clientId}`, data)
}

export const deleteOAuthClient = (clientId: string) => {
  return http.delete<void>(`/oauth/clients/${clientId}`)
}

// ==================== 工单模块 ====================

/**
 * 创建工单
 */
export const createTicket = (data: CreateTicketRequest) => {
  return http.post<Ticket>('/tickets', data)
}

/**
 * 获取工单列表
 */
export const getTickets = (params?: TicketListParams) => {
  return http.get<TicketListResponse>('/tickets', { query: params as any })
}

/**
 * 获取工单详情
 */
export const getTicket = (ticketId: string) => {
  return http.get<Ticket>(`/tickets/${ticketId}`)
}

/**
 * 更新工单
 */
export const updateTicket = (ticketId: string, data: UpdateTicketRequest) => {
  return http.put<Ticket>(`/tickets/${ticketId}`, data)
}

/**
 * 回复工单（管理员）
 */
export const replyTicket = (ticketId: string, data: ReplyTicketRequest) => {
  return http.post<Ticket>(`/tickets/${ticketId}/reply`, data)
}

/**
 * 删除工单
 */
export const deleteTicket = (ticketId: string) => {
  return http.delete<void>(`/tickets/${ticketId}`)
}

// ==================== 项目管理模块 ====================

/**
 * 管理员获取项目列表
 */
export const listProjects = (params?: {
  skip?: number
  limit?: number
  owner_email?: string
}) => {
  return http.get<ProjectListResponse>('/projects', {
    query: params as any,
  })
}

/**
 * 管理员创建项目
 */
export const createProject = (data: ProjectCreateRequest) => {
  return http.post<Project>('/projects', data)
}

/**
 * 管理员更新项目
 */
export const updateProject = (projectId: string, data: ProjectUpdateRequest) => {
  return http.put<Project>(`/projects/${projectId}`, data)
}

/**
 * 管理员删除项目
 */
export const deleteProject = (projectId: string) => {
  return http.delete<void>(`/projects/${projectId}`)
}

/**
 * 获取当前用户的项目列表
 */
export const getMyProjects = (params?: { skip?: number; limit?: number }) => {
  return http.get<ProjectListResponse>('/projects/me', {
    query: params as any,
  })
}

/**
 * 获取项目详情（管理员或所属用户）
 */
export const getProject = (projectId: string) => {
  return http.get<Project>(`/projects/${projectId}`)
}

/**
 * 设置项目负责人（管理员或项目所属用户）
 */
export const updateProjectResponsibleTag = (
  projectId: string,
  data: ProjectResponsibleTagUpdateRequest,
) => {
  return http.put<Project>(`/projects/${projectId}/responsible-tag`, data)
}

/**
 * 设置项目评分（管理员或项目所属用户）
 */
export const updateProjectRating = (
  projectId: string,
  data: ProjectRatingUpdateRequest,
) => {
  return http.put<Project>(`/projects/${projectId}/rating`, data)
}

/**
 * 获取文件上传预签名URL（管理员）
 */
export const getFileUploadUrl = (
  projectId: string,
  filename: string,
  contentType?: string,
) => {
  const query: Record<string, string> = { filename }
  if (contentType) {
    query.content_type = contentType
  }
  return http.post<ProjectFileUploadUrlResponse>(
    `/projects/${projectId}/files/upload-url`,
    undefined,
    {
      query,
    },
  )
}

/**
 * 创建项目文件记录（管理员）
 */
export const createProjectFile = (data: ProjectFileCreateRequest) => {
  return http.post<ProjectFile>(
    `/projects/${data.project_id}/files`,
    data,
  )
}

/**
 * 获取项目文件列表
 */
export const listProjectFiles = (
  projectId: string,
  params?: {
    skip?: number
    limit?: number
    filename?: string
    tag?: string
  },
) => {
  return http.get<ProjectFileListResponse>(
    `/projects/${projectId}/files`,
    {
      query: params as any,
    },
  )
}

/**
 * 获取文件下载预签名URL
 */
export const getFileDownloadUrl = (fileId: string) => {
  return http.post<ProjectFileDownloadUrlResponse>(
    `/projects/files/${fileId}/download-url`,
  )
}

/**
 * 更新项目文件（管理员）
 */
export const updateProjectFile = (
  fileId: string,
  data: ProjectFileUpdateRequest,
) => {
  return http.put<ProjectFile>(`/projects/files/${fileId}`, data)
}

/**
 * 删除项目文件（管理员）
 */
export const deleteProjectFile = (fileId: string) => {
  return http.delete<void>(`/projects/files/${fileId}`)
}

/**
 * 创建项目链接（管理员）
 */
export const createProjectLink = (data: ProjectLinkCreateRequest) => {
  return http.post<ProjectLink>(
    `/projects/${data.project_id}/links`,
    data,
  )
}

/**
 * 获取项目链接列表
 */
export const listProjectLinks = (
  projectId: string,
  params?: { skip?: number; limit?: number },
) => {
  return http.get<ProjectLinkListResponse>(
    `/projects/${projectId}/links`,
    {
      query: params as any,
    },
  )
}

/**
 * 更新项目链接（管理员）
 */
export const updateProjectLink = (
  linkId: string,
  data: ProjectLinkUpdateRequest,
) => {
  return http.put<ProjectLink>(`/projects/links/${linkId}`, data)
}

/**
 * 删除项目链接（管理员）
 */
export const deleteProjectLink = (linkId: string) => {
  return http.delete<void>(`/projects/links/${linkId}`)
}

/**
 * 创建项目任务（管理员）
 */
export const createProjectTask = (data: ProjectTaskCreateRequest) => {
  return http.post<ProjectTask>(
    `/projects/${data.project_id}/tasks`,
    data,
  )
}

/**
 * 获取项目任务列表
 */
export const listProjectTasks = (
  projectId: string,
  params?: { skip?: number; limit?: number; status?: string },
) => {
  return http.get<ProjectTaskListResponse>(
    `/projects/${projectId}/tasks`,
    {
      query: params,
    },
  )
}

/**
 * 更新项目任务（管理员）
 */
export const updateProjectTask = (
  taskId: string,
  data: ProjectTaskUpdateRequest,
) => {
  return http.put<ProjectTask>(`/projects/tasks/${taskId}`, data)
}

/**
 * 删除项目任务（管理员）
 */
export const deleteProjectTask = (taskId: string) => {
  return http.delete<void>(`/projects/tasks/${taskId}`)
}

export const listProjectFinanceEntries = (
  projectId: string,
  params?: {
    skip?: number
    limit?: number
    status?: 'verified' | 'unverified'
    entry_type?: 'income' | 'expense'
  },
) => {
  return http.get<ProjectFinanceEntryListResponse>(`/projects/${projectId}/finances`, {
    query: params as any,
  })
}

export const createProjectFinanceEntry = (data: ProjectFinanceEntryCreateRequest) => {
  return http.post<ProjectFinanceEntry>(`/projects/${data.project_id}/finances`, data)
}

export const updateProjectFinanceEntry = (
  entryId: string,
  data: ProjectFinanceEntryUpdateRequest,
) => {
  return http.put<ProjectFinanceEntry>(`/projects/finances/${entryId}`, data)
}

export const deleteProjectFinanceEntry = (entryId: string) => {
  return http.delete<void>(`/projects/finances/${entryId}`)
}

// ==================== 负责人 ====================

export const listResponsibleTags = (params?: {
  skip?: number
  limit?: number
  include_inactive?: boolean
}) => {
  return http.get<ResponsibleTagListResponse>('/responsible-tags', {
    query: params as any,
  })
}

export const createResponsibleTag = (data: ResponsibleTagCreateRequest) => {
  return http.post<ResponsibleTag>('/responsible-tags', data)
}

export const updateResponsibleTag = (tagId: string, data: ResponsibleTagUpdateRequest) => {
  return http.put<ResponsibleTag>(`/responsible-tags/${tagId}`, data)
}

export const deleteResponsibleTag = (tagId: string) => {
  return http.delete<void>(`/responsible-tags/${tagId}`)
}

// 导出所有API
export default {
  // 认证
  sendVerificationCode,
  register,
  login,
  getCurrentUser,
  updateCurrentUser,
  changeCurrentUserPassword,
  listUsers,
  getUser,
  adminUpdateUser,
  adminResetUserPassword,
  createOAuthSession,
  exchangeOAuthCode,
  // 业务账号
  getMyBusinessAccount,
  applyBusinessAccount,
  updateMyBusinessAccount,
  listBusinessAccounts,
  getBusinessAccount,
  adminUpdateBusinessAccount,
  // OAuth 客户端管理
  listOAuthClients,
  createOAuthClient,
  updateOAuthClient,
  deleteOAuthClient,
  // 工单
  createTicket,
  getTickets,
  getTicket,
  updateTicket,
  replyTicket,
  deleteTicket,
  // 项目管理
  listProjects,
  createProject,
  updateProject,
  deleteProject,
  getMyProjects,
  getProject,
  updateProjectResponsibleTag,
  updateProjectRating,
  getFileUploadUrl,
  createProjectFile,
  listProjectFiles,
  getFileDownloadUrl,
  updateProjectFile,
  deleteProjectFile,
  createProjectLink,
  listProjectLinks,
  updateProjectLink,
  deleteProjectLink,
  createProjectTask,
  listProjectTasks,
  updateProjectTask,
  deleteProjectTask,
  listProjectFinanceEntries,
  createProjectFinanceEntry,
  updateProjectFinanceEntry,
  deleteProjectFinanceEntry,
  // 负责人
  listResponsibleTags,
  createResponsibleTag,
  updateResponsibleTag,
  deleteResponsibleTag,
}

