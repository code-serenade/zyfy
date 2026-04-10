import { request } from "./base"

export interface QueryWithAuth {
  auth_user_id: string
}

export interface ClinicItem {
  clinic_id: string
  name: string
  contact_phone?: string | null
  address?: string | null
  status: string
  created_at: string
  updated_at: string
}

export interface SubscriptionItem {
  subscription_id: string
  doctor_id: string
  plan_name: string
  status: string
  start_date: string
  end_date?: string | null
  created_at: string
  updated_at: string
}

export interface ImportJobItem {
  import_job_id: string
  created_by_user_id: string
  job_type: string
  file_name: string
  status: string
  total_count: number
  success_count: number
  failed_count: number
  error_message?: string | null
  created_at: string
  updated_at: string
}

export interface CreateClinicPayload {
  auth_user_id: string
  name: string
  contact_phone?: string
  address?: string
  status?: string
}

export interface UpdateClinicPayload {
  auth_user_id: string
  name?: string
  contact_phone?: string
  address?: string
  status?: string
}

export interface UpdateSubscriptionPayload {
  auth_user_id: string
  status?: string
  end_date?: string
}

export interface CreateImportJobPayload {
  auth_user_id: string
  job_type: string
  file_name: string
}

export interface CourseListQuery {
  course_type?: string
  category_id?: string
  keyword?: string
  page?: number
  page_size?: number
}

export interface LearningCourseItem {
  course_id: string
  title: string
  course_type: string
  category_id?: string | null
  cover_url?: string | null
  summary?: string | null
  status: string
}

export interface LearningProgressItem {
  progress_id: string
  course_id: string
  progress_percent: number
  last_position_sec: number
  updated_at: string
}

export interface UpdateLearningProgressPayload {
  auth_user_id: string
  progress_percent: number
  last_position_sec: number
}

export interface ActivityItem {
  activity_id: string
  title: string
  category?: string | null
  start_at?: string | null
  end_at?: string | null
  location?: string | null
  capacity?: number | null
  registered_count: number
  status: string
}

export interface ActivityRegistrationItem {
  registration_id: string
  activity_id: string
  user_id: string
  status: string
  created_at: string
}

export interface FavoriteItem {
  favorite_id: string
  resource_type: string
  resource_id: string
  title?: string | null
  created_at: string
}

export interface AddFavoritePayload {
  auth_user_id: string
  resource_type: string
  resource_id: string
  title?: string
}

export interface PointsAccountItem {
  account_id: string
  balance: number
  updated_at: string
}

export interface PointsLedgerItem {
  ledger_id: string
  change_amount: number
  biz_type: string
  biz_id?: string | null
  remark?: string | null
  created_at: string
}

export interface MallProductItem {
  product_id: string
  name: string
  category?: string | null
  points_cost: number
  stock: number
  is_virtual: boolean
  status: string
  cover_url?: string | null
  description?: string | null
}

export interface MallOrderLine {
  product_id: string
  quantity: number
}

export interface CreateMallOrderPayload {
  auth_user_id: string
  shipping_address?: string
  items: MallOrderLine[]
}

export interface MallOrderItemDetail {
  product_id: string
  product_name: string
  points_cost: number
  quantity: number
  subtotal_points: number
}

export interface MallOrderItem {
  order_id: string
  order_no: string
  status: string
  total_points: number
  shipping_address?: string | null
  created_at: string
  updated_at: string
  items: MallOrderItemDetail[]
}

export interface UserMessageItem {
  message_id: string
  title: string
  content: string
  message_type: string
  is_read: boolean
  read_at?: string | null
  created_at: string
}

export interface MarkMessageReadPayload {
  auth_user_id: string
}

export interface CreateFeedbackPayload {
  auth_user_id: string
  source_module: string
  content: string
  contact?: string
}

export interface FeedbackItem {
  feedback_id: string
  source_module: string
  content: string
  contact?: string | null
  status: string
  created_at: string
}


export interface DashboardStatusCount {
  status: string
  count: number
}

export interface DashboardStatisticsItem {
  total_patients: number
  total_doctors: number
  active_courses: number
  pending_appointments: number
  delivery_status_distribution: DashboardStatusCount[]
}

export interface AdminDoctorItem {
  doctor_id: string
  user_id: string
  display_name: string
  title?: string | null
  specialty?: string | null
  experience_years?: number | null
  intro?: string | null
  phone?: string | null
  online_enabled: boolean
  offline_enabled: boolean
  status: string
}

export interface UpdateAdminDoctorPayload {
  auth_user_id: string
  title?: string
  specialty?: string
  online_enabled?: boolean
  offline_enabled?: boolean
  status?: string
}

export interface AdminPatientItem {
  patient_id: string
  user_id: string
  auth_user_id: string
  display_name: string
  real_name?: string | null
  gender?: string | null
  phone?: string | null
}

export interface AdminRecordItem {
  course_id: string
  patient_id: string
  doctor_id: string
  disease_name: string
  status: string
  consultation_count: number
  prescription_count: number
  start_date: string
  updated_at: string
}

export const listAdminClinicsApi = async (
  query: QueryWithAuth & { status?: string }
): Promise<ClinicItem[]> => {
  return request<typeof query, ClinicItem[]>({
    method: "GET",
    url: "/v1/admin/clinics",
    body: query,
  })
}

export const createAdminClinicApi = async (
  payload: CreateClinicPayload
): Promise<ClinicItem> => {
  return request<CreateClinicPayload, ClinicItem>({
    method: "POST",
    url: "/v1/admin/clinics",
    body: payload,
  })
}

export const updateAdminClinicApi = async (
  clinicId: string,
  payload: UpdateClinicPayload
): Promise<ClinicItem> => {
  return request<UpdateClinicPayload, ClinicItem>({
    method: "PATCH",
    url: `/v1/admin/clinics/${clinicId}`,
    body: payload,
  })
}

export const listAdminSubscriptionsApi = async (
  query: QueryWithAuth & { status?: string }
): Promise<SubscriptionItem[]> => {
  return request<typeof query, SubscriptionItem[]>({
    method: "GET",
    url: "/v1/admin/subscriptions",
    body: query,
  })
}

export const updateAdminSubscriptionApi = async (
  subscriptionId: string,
  payload: UpdateSubscriptionPayload
): Promise<SubscriptionItem> => {
  return request<UpdateSubscriptionPayload, SubscriptionItem>({
    method: "PATCH",
    url: `/v1/admin/subscriptions/${subscriptionId}`,
    body: payload,
  })
}

export const createAdminImportJobApi = async (
  payload: CreateImportJobPayload
): Promise<ImportJobItem> => {
  return request<CreateImportJobPayload, ImportJobItem>({
    method: "POST",
    url: "/v1/admin/import-jobs",
    body: payload,
  })
}

export const getAdminImportJobApi = async (
  importJobId: string,
  query: QueryWithAuth
): Promise<ImportJobItem> => {
  return request<QueryWithAuth, ImportJobItem>({
    method: "GET",
    url: `/v1/admin/import-jobs/${importJobId}`,
    body: query,
  })
}

export const listLearningCoursesApi = async (
  query: CourseListQuery
): Promise<LearningCourseItem[]> => {
  return request<CourseListQuery, LearningCourseItem[]>({
    method: "GET",
    url: "/v1/courses",
    body: query,
  })
}

export const getLearningCourseApi = async (
  courseId: string
): Promise<LearningCourseItem> => {
  return request<undefined, LearningCourseItem>({
    method: "GET",
    url: `/v1/learning/courses/${courseId}`,
  })
}

export const enrollLearningCourseApi = async (
  courseId: string,
  payload: QueryWithAuth
): Promise<LearningProgressItem> => {
  return request<QueryWithAuth, LearningProgressItem>({
    method: "POST",
    url: `/v1/courses/${courseId}/enroll`,
    body: payload,
  })
}

export const updateLearningProgressApi = async (
  lessonId: string,
  payload: UpdateLearningProgressPayload
): Promise<LearningProgressItem> => {
  return request<UpdateLearningProgressPayload, LearningProgressItem>({
    method: "POST",
    url: `/v1/lessons/${lessonId}/progress`,
    body: payload,
  })
}

export const listMyLearningProgressApi = async (
  query: QueryWithAuth
): Promise<LearningProgressItem[]> => {
  return request<QueryWithAuth, LearningProgressItem[]>({
    method: "GET",
    url: "/v1/me/learning-progress",
    body: query,
  })
}

export const listActivitiesApi = async (): Promise<ActivityItem[]> => {
  return request<undefined, ActivityItem[]>({
    method: "GET",
    url: "/v1/activities",
  })
}

export const registerActivityApi = async (
  activityId: string,
  payload: QueryWithAuth
): Promise<ActivityRegistrationItem> => {
  return request<QueryWithAuth, ActivityRegistrationItem>({
    method: "POST",
    url: `/v1/activities/${activityId}/register`,
    body: payload,
  })
}

export const listFavoritesApi = async (
  query: QueryWithAuth
): Promise<FavoriteItem[]> => {
  return request<QueryWithAuth, FavoriteItem[]>({
    method: "GET",
    url: "/v1/me/favorites",
    body: query,
  })
}

export const addFavoriteApi = async (
  payload: AddFavoritePayload
): Promise<FavoriteItem> => {
  return request<AddFavoritePayload, FavoriteItem>({
    method: "POST",
    url: "/v1/me/favorites",
    body: payload,
  })
}

export const deleteFavoriteApi = async (
  favoriteId: string,
  query: QueryWithAuth
): Promise<string> => {
  return request<QueryWithAuth, string>({
    method: "DELETE",
    url: `/v1/me/favorites/${favoriteId}`,
    body: query,
  })
}

export const getMyPointsApi = async (
  query: QueryWithAuth
): Promise<PointsAccountItem> => {
  return request<QueryWithAuth, PointsAccountItem>({
    method: "GET",
    url: "/v1/me/points",
    body: query,
  })
}

export const listPointsLedgerApi = async (
  query: QueryWithAuth
): Promise<PointsLedgerItem[]> => {
  return request<QueryWithAuth, PointsLedgerItem[]>({
    method: "GET",
    url: "/v1/me/points/ledger",
    body: query,
  })
}

export const listMallProductsApi = async (query?: {
  category?: string
  sort?: string
  page?: number
  page_size?: number
}): Promise<MallProductItem[]> => {
  return request<typeof query, MallProductItem[]>({
    method: "GET",
    url: "/v1/mall/products",
    body: query,
  })
}

export const createMallOrderApi = async (
  payload: CreateMallOrderPayload
): Promise<MallOrderItem> => {
  return request<CreateMallOrderPayload, MallOrderItem>({
    method: "POST",
    url: "/v1/mall/orders",
    body: payload,
  })
}

export const listMyMallOrdersApi = async (
  query: QueryWithAuth
): Promise<MallOrderItem[]> => {
  return request<QueryWithAuth, MallOrderItem[]>({
    method: "GET",
    url: "/v1/me/mall/orders",
    body: query,
  })
}

export const listSiteMessagesApi = async (
  query: QueryWithAuth
): Promise<UserMessageItem[]> => {
  return request<QueryWithAuth, UserMessageItem[]>({
    method: "GET",
    url: "/v1/messages",
    body: query,
  })
}

export const markSiteMessageReadApi = async (
  messageId: string,
  payload: MarkMessageReadPayload
): Promise<UserMessageItem> => {
  return request<MarkMessageReadPayload, UserMessageItem>({
    method: "POST",
    url: `/v1/messages/${messageId}/read`,
    body: payload,
  })
}

export const createFeedbackApi = async (
  payload: CreateFeedbackPayload
): Promise<FeedbackItem> => {
  return request<CreateFeedbackPayload, FeedbackItem>({
    method: "POST",
    url: "/v1/feedbacks",
    body: payload,
  })
}

export const getAdminDashboardStatisticsApi = async (
  query: QueryWithAuth
): Promise<DashboardStatisticsItem> => {
  return request<QueryWithAuth, DashboardStatisticsItem>({
    method: "GET",
    url: "/v1/admin/dashboard/statistics",
    body: query,
  })
}
export const listAdminDoctorsApi = async (
  query: QueryWithAuth
): Promise<AdminDoctorItem[]> => {
  return request<QueryWithAuth, AdminDoctorItem[]>({
    method: "GET",
    url: "/v1/admin/doctors",
    body: query,
  })
}
export const getAdminDoctorDetailApi = async (
  doctorId: string,
  query: QueryWithAuth
): Promise<AdminDoctorItem> => {
  return request<QueryWithAuth, AdminDoctorItem>({
    method: "GET",
    url: `/v1/admin/doctors/${doctorId}`,
    body: query,
  })
}

export const updateAdminDoctorApi = async (
  doctorId: string,
  payload: UpdateAdminDoctorPayload
): Promise<AdminDoctorItem> => {
  return request<UpdateAdminDoctorPayload, AdminDoctorItem>({
    method: "PATCH",
    url: `/v1/admin/doctors/${doctorId}`,
    body: payload,
  })
}
export const listAdminPatientsApi = async (
  query: QueryWithAuth
): Promise<AdminPatientItem[]> => {
  return request<QueryWithAuth, AdminPatientItem[]>({
    method: "GET",
    url: "/v1/admin/patients",
    body: query,
  })
}
export const getAdminPatientDetailApi = async (
  patientId: string,
  query: QueryWithAuth
): Promise<AdminPatientItem> => {
  return request<QueryWithAuth, AdminPatientItem>({
    method: "GET",
    url: `/v1/admin/patients/${patientId}`,
    body: query,
  })
}
export const listAdminRecordsApi = async (
  query: QueryWithAuth & { status?: string }
): Promise<AdminRecordItem[]> => {
  return request<typeof query, AdminRecordItem[]>({
    method: "GET",
    url: "/v1/admin/records",
    body: query,
  })
}
export const getAdminRecordDetailApi = async (
  courseId: string,
  query: QueryWithAuth
): Promise<AdminRecordItem> => {
  return request<QueryWithAuth, AdminRecordItem>({
    method: "GET",
    url: `/v1/admin/records/${courseId}`,
    body: query,
  })
}






