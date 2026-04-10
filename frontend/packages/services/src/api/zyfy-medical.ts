import { request } from "./base"

export interface QueryWithAuth {
  auth_user_id: string
}

export interface DoctorItem {
  doctor_id: string
  user_id: string
  display_name: string
  title?: string | null
  specialty?: string | null
  experience_years?: number | null
  online_enabled: boolean
  offline_enabled: boolean
  status: string
}

export interface DoctorScheduleItem {
  schedule_id: string
  mode: string
  weekday: number
  slot_start: string
  slot_end: string
  capacity: number
  status: string
}

export interface AppointmentItem {
  appointment_id: string
  patient_id: string
  doctor_id: string
  mode: string
  appointment_date: string
  appointment_time: string
  reason?: string | null
  status: string
  source: string
  created_at: string
  updated_at: string
}

export interface CreateAppointmentPayload {
  auth_user_id: string
  doctor_id: string
  mode: string
  appointment_date: string
  appointment_time: string
  reason?: string
}

export interface UpdateAppointmentStatusPayload {
  auth_user_id: string
  status: string
}

export interface UpdateDeliveryStatusPayload {
  auth_user_id: string
  status: string
  note?: string
  courier?: string
  tracking_no?: string
}

export interface MedicalCourseItem {
  course_id: string
  patient_id: string
  primary_doctor_id: string
  disease_name: string
  mode: string
  status: string
  start_date: string
  end_date?: string | null
  initial_symptoms?: string | null
  summary?: string | null
  created_at: string
  updated_at: string
}

export interface CreateMedicalCoursePayload {
  auth_user_id: string
  patient_id: string
  disease_name: string
  mode: string
  initial_symptoms?: string
}

export interface ConsultationItem {
  consultation_id: string
  course_id: string
  appointment_id?: string | null
  patient_id: string
  doctor_id: string
  consultation_type: string
  consultation_time: string
  chief_complaint?: string | null
  present_illness?: string | null
  past_history?: string | null
  tongue_exam_text?: string | null
  pulse_exam_text?: string | null
  tcm_diagnosis?: string | null
  syndrome?: string | null
  treatment_principle?: string | null
  method?: string | null
  doctor_notes?: string | null
  created_at: string
  updated_at: string
}

export interface CreateConsultationPayload {
  auth_user_id: string
  course_id: string
  appointment_id?: string
  consultation_type: string
  consultation_time?: string
  chief_complaint?: string
  present_illness?: string
  past_history?: string
  tongue_exam_text?: string
  pulse_exam_text?: string
  tcm_diagnosis?: string
  syndrome?: string
  treatment_principle?: string
  method?: string
  doctor_notes?: string
}

export interface PrescriptionMedicineItem {
  item_id: string
  item_type: string
  medicine_name: string
  dosage_text?: string | null
  unit?: string | null
  usage_text?: string | null
  sort_order: number
}

export interface PrescriptionDetail {
  prescription_id: string
  consultation_id: string
  patient_id: string
  doctor_id: string
  diagnosis?: string | null
  method?: string | null
  doses?: string | null
  cooking_method?: string | null
  precautions?: string | null
  advice?: string | null
  status: string
  issued_at?: string | null
  created_at: string
  updated_at: string
  items: PrescriptionMedicineItem[]
}

export interface CreatePrescriptionItemPayload {
  item_type: string
  medicine_name: string
  dosage_text?: string
  unit?: string
  usage_text?: string
  sort_order: number
}

export interface CreatePrescriptionPayload {
  auth_user_id: string
  diagnosis?: string
  method?: string
  doses?: string
  cooking_method?: string
  precautions?: string
  advice?: string
  items: CreatePrescriptionItemPayload[]
}

export interface AcceptPrescriptionPayload {
  auth_user_id: string
  delivery_type: string
  shipping_address?: string
  receiver_name?: string
  receiver_phone?: string
}

export interface MedicationPlanItem {
  plan_id: string
  prescription_id: string
  start_date?: string | null
  end_date?: string | null
  total_doses?: number | null
  reminder_scheme?: unknown
  status: string
}

export interface MedicationLogItem {
  log_id: string
  plan_id: string
  patient_id: string
  taken_at?: string | null
  status: string
  feedback?: string | null
  created_at: string
}

export interface CreateMedicationLogPayload {
  auth_user_id: string
  plan_id: string
  taken_at?: string
  status: string
  feedback?: string
}

export interface DeliveryOrderItem {
  order_id: string
  order_no: string
  prescription_id?: string | null
  patient_id: string
  order_type: string
  status: string
  shipping_address?: string | null
  receiver_name?: string | null
  receiver_phone?: string | null
  courier?: string | null
  tracking_no?: string | null
  estimated_delivery_date?: string | null
  actual_delivery_at?: string | null
  created_at: string
  updated_at: string
}

export interface ConversationItem {
  conversation_id: string
  course_id: string
  patient_id: string
  doctor_id: string
  status: string
  last_message_at?: string | null
  created_at: string
}

export interface MessageItem {
  message_id: string
  conversation_id: string
  sender_user_id: string
  sender_role: string
  message_type: string
  content?: string | null
  attachment_url?: string | null
  sent_at: string
  read_at?: string | null
}

export interface CreateConversationPayload {
  auth_user_id: string
  course_id: string
  patient_id: string
  doctor_id: string
}

export interface SendMessagePayload {
  auth_user_id: string
  message_type: string
  content?: string
  attachment_url?: string
}

export interface MarkChatMessageReadPayload {
  auth_user_id: string
}


export interface ReportItem {
  report_id: string
  course_id: string
  consultation_id?: string | null
  uploaded_by_user_id: string
  report_type: string
  title: string
  content_json?: unknown
  attachment_url?: string | null
  report_time: string
  created_at: string
  updated_at: string
}


export interface UploadTongueImagePayload {
  auth_user_id: string
  image_url: string
  shot_part?: string
  ai_analysis?: unknown
}

export interface TongueImageItem {
  image_id: string
  consultation_id: string
  uploaded_by_user_id: string
  image_url: string
  shot_part?: string | null
  ai_analysis?: unknown
  created_at: string
}

export interface WellPointMeasurementInput {
  meridian_code: string
  point_name: string
  side?: string
  score: number
}

export interface SubmitWellPointsPayload {
  auth_user_id: string
  measurements: WellPointMeasurementInput[]
}

export interface WellPointItem {
  measurement_id: string
  consultation_id: string
  patient_id: string
  meridian_code: string
  point_name: string
  side?: string | null
  score: number
  created_at: string
}

export interface UploadReportPayload {
  auth_user_id: string
  course_id: string
  consultation_id?: string
  report_type: string
  title: string
  content_json?: unknown
  attachment_url?: string
  report_time?: string
}

export const listDoctorsApi = async (query?: {
  mode?: string
  status?: string
}): Promise<DoctorItem[]> => {
  return request<typeof query, DoctorItem[]>({
    method: "GET",
    url: "/v1/doctors",
    body: query,
  })
}

export const getDoctorSchedulesApi = async (
  doctorId: string
): Promise<DoctorScheduleItem[]> => {
  return request<undefined, DoctorScheduleItem[]>({
    method: "GET",
    url: `/v1/doctors/${doctorId}/schedules`,
  })
}

export const createPatientAppointmentApi = async (
  payload: CreateAppointmentPayload
): Promise<AppointmentItem> => {
  return request<CreateAppointmentPayload, AppointmentItem>({
    method: "POST",
    url: "/v1/patient/appointments",
    body: payload,
  })
}

export const listPatientAppointmentsApi = async (query: QueryWithAuth & {
  status?: string
}): Promise<AppointmentItem[]> => {
  return request<typeof query, AppointmentItem[]>({
    method: "GET",
    url: "/v1/patient/appointments",
    body: query,
  })
}

export const cancelPatientAppointmentApi = async (
  appointmentId: string,
  payload: QueryWithAuth
): Promise<AppointmentItem> => {
  return request<QueryWithAuth, AppointmentItem>({
    method: "PATCH",
    url: `/v1/patient/appointments/${appointmentId}/cancel`,
    body: payload,
  })
}

export const listDoctorAppointmentsApi = async (query: QueryWithAuth & {
  status?: string
}): Promise<AppointmentItem[]> => {
  return request<typeof query, AppointmentItem[]>({
    method: "GET",
    url: "/v1/doctor/appointments",
    body: query,
  })
}

export const updateDoctorAppointmentStatusApi = async (
  appointmentId: string,
  payload: UpdateAppointmentStatusPayload
): Promise<AppointmentItem> => {
  return request<UpdateAppointmentStatusPayload, AppointmentItem>({
    method: "PATCH",
    url: `/v1/doctor/appointments/${appointmentId}/status`,
    body: payload,
  })
}

export const createDoctorCourseApi = async (
  payload: CreateMedicalCoursePayload
): Promise<MedicalCourseItem> => {
  return request<CreateMedicalCoursePayload, MedicalCourseItem>({
    method: "POST",
    url: "/v1/doctor/courses",
    body: payload,
  })
}

export const listPatientCoursesApi = async (
  query: QueryWithAuth
): Promise<MedicalCourseItem[]> => {
  return request<QueryWithAuth, MedicalCourseItem[]>({
    method: "GET",
    url: "/v1/patient/courses",
    body: query,
  })
}

export const listDoctorCoursesApi = async (query: QueryWithAuth & {
  status?: string
  keyword?: string
}): Promise<MedicalCourseItem[]> => {
  return request<typeof query, MedicalCourseItem[]>({
    method: "GET",
    url: "/v1/doctor/courses",
    body: query,
  })
}

export const getMedicalCourseDetailApi = async (
  courseId: string,
  query: QueryWithAuth
): Promise<MedicalCourseItem> => {
  return request<QueryWithAuth, MedicalCourseItem>({
    method: "GET",
    url: `/v1/courses/${courseId}`,
    body: query,
  })
}

export const createDoctorConsultationApi = async (
  payload: CreateConsultationPayload
): Promise<ConsultationItem> => {
  return request<CreateConsultationPayload, ConsultationItem>({
    method: "POST",
    url: "/v1/doctor/consultations",
    body: payload,
  })
}

export const listCourseConsultationsApi = async (
  courseId: string,
  query: QueryWithAuth
): Promise<ConsultationItem[]> => {
  return request<QueryWithAuth, ConsultationItem[]>({
    method: "GET",
    url: `/v1/courses/${courseId}/consultations`,
    body: query,
  })
}

export const getConsultationDetailApi = async (
  consultationId: string,
  query: QueryWithAuth
): Promise<ConsultationItem> => {
  return request<QueryWithAuth, ConsultationItem>({
    method: "GET",
    url: `/v1/consultations/${consultationId}`,
    body: query,
  })
}

export const createDoctorPrescriptionApi = async (
  consultationId: string,
  payload: CreatePrescriptionPayload
): Promise<PrescriptionDetail> => {
  return request<CreatePrescriptionPayload, PrescriptionDetail>({
    method: "POST",
    url: `/v1/doctor/consultations/${consultationId}/prescription`,
    body: payload,
  })
}

export const listPatientPrescriptionsApi = async (query: QueryWithAuth & {
  status?: string
}): Promise<PrescriptionDetail[]> => {
  return request<typeof query, PrescriptionDetail[]>({
    method: "GET",
    url: "/v1/patient/prescriptions",
    body: query,
  })
}

export const getPrescriptionDetailApi = async (
  prescriptionId: string,
  query: QueryWithAuth
): Promise<PrescriptionDetail> => {
  return request<QueryWithAuth, PrescriptionDetail>({
    method: "GET",
    url: `/v1/prescriptions/${prescriptionId}`,
    body: query,
  })
}

export const acceptPatientPrescriptionApi = async (
  prescriptionId: string,
  payload: AcceptPrescriptionPayload
): Promise<PrescriptionDetail> => {
  return request<AcceptPrescriptionPayload, PrescriptionDetail>({
    method: "POST",
    url: `/v1/patient/prescriptions/${prescriptionId}/accept`,
    body: payload,
  })
}

export const listMedicationPlansApi = async (query: QueryWithAuth & {
  status?: string
}): Promise<MedicationPlanItem[]> => {
  return request<typeof query, MedicationPlanItem[]>({
    method: "GET",
    url: "/v1/patient/medication-plans",
    body: query,
  })
}

export const createMedicationLogApi = async (
  payload: CreateMedicationLogPayload
): Promise<MedicationLogItem> => {
  return request<CreateMedicationLogPayload, MedicationLogItem>({
    method: "POST",
    url: "/v1/patient/medication-logs",
    body: payload,
  })
}

export const listPatientDeliveryOrdersApi = async (query: QueryWithAuth & {
  status?: string
}): Promise<DeliveryOrderItem[]> => {
  return request<typeof query, DeliveryOrderItem[]>({
    method: "GET",
    url: "/v1/patient/delivery-orders",
    body: query,
  })
}

export const listAdminDeliveryOrdersApi = async (query: QueryWithAuth & {
  order_type?: string
  status?: string
  keyword?: string
  date_from?: string
  date_to?: string
}): Promise<DeliveryOrderItem[]> => {
  return request<typeof query, DeliveryOrderItem[]>({
    method: "GET",
    url: "/v1/admin/delivery-orders",
    body: query,
  })
}

export const updateDeliveryStatusApi = async (
  orderId: string,
  payload: UpdateDeliveryStatusPayload
): Promise<DeliveryOrderItem> => {
  return request<UpdateDeliveryStatusPayload, DeliveryOrderItem>({
    method: "PATCH",
    url: `/v1/operator/delivery-orders/${orderId}/status`,
    body: payload,
  })
}

export const listChatConversationsApi = async (
  query: QueryWithAuth
): Promise<ConversationItem[]> => {
  return request<QueryWithAuth, ConversationItem[]>({
    method: "GET",
    url: "/v1/chat/conversations",
    body: query,
  })
}

export const createChatConversationApi = async (
  payload: CreateConversationPayload
): Promise<ConversationItem> => {
  return request<CreateConversationPayload, ConversationItem>({
    method: "POST",
    url: "/v1/chat/conversations",
    body: payload,
  })
}

export const listChatMessagesApi = async (
  conversationId: string,
  query: QueryWithAuth & { cursor?: string; page_size?: number }
): Promise<MessageItem[]> => {
  return request<typeof query, MessageItem[]>({
    method: "GET",
    url: `/v1/chat/conversations/${conversationId}/messages`,
    body: query,
  })
}

export const sendChatMessageApi = async (
  conversationId: string,
  payload: SendMessagePayload
): Promise<MessageItem> => {
  return request<SendMessagePayload, MessageItem>({
    method: "POST",
    url: `/v1/chat/conversations/${conversationId}/messages`,
    body: payload,
  })
}

export const markChatMessageReadApi = async (
  messageId: string,
  payload: MarkChatMessageReadPayload
): Promise<MessageItem> => {
  return request<MarkChatMessageReadPayload, MessageItem>({
    method: "POST",
    url: `/v1/chat/messages/${messageId}/read`,
    body: payload,
  })
}


export const listCourseReportsApi = async (
  courseId: string,
  query: QueryWithAuth
): Promise<ReportItem[]> => {
  return request<QueryWithAuth, ReportItem[]>({
    method: "GET",
    url: `/v1/courses/${courseId}/reports`,
    body: query,
  })
}

export const uploadTongueImageApi = async (
  consultationId: string,
  payload: UploadTongueImagePayload
): Promise<TongueImageItem> => {
  return request<UploadTongueImagePayload, TongueImageItem>({
    method: "POST",
    url: `/v1/patient/consultations/${consultationId}/tongue-images`,
    body: payload,
  })
}
export const listTongueImagesApi = async (
  consultationId: string,
  query: QueryWithAuth
): Promise<TongueImageItem[]> => {
  return request<QueryWithAuth, TongueImageItem[]>({
    method: "GET",
    url: `/v1/consultations/${consultationId}/tongue-images`,
    body: query,
  })
}
export const submitWellPointsApi = async (
  consultationId: string,
  payload: SubmitWellPointsPayload
): Promise<WellPointItem[]> => {
  return request<SubmitWellPointsPayload, WellPointItem[]>({
    method: "POST",
    url: `/v1/patient/consultations/${consultationId}/well-points`,
    body: payload,
  })
}
export const listWellPointsApi = async (
  consultationId: string,
  query: QueryWithAuth
): Promise<WellPointItem[]> => {
  return request<QueryWithAuth, WellPointItem[]>({
    method: "GET",
    url: `/v1/consultations/${consultationId}/well-points`,
    body: query,
  })
}
export const uploadReportApi = async (
  payload: UploadReportPayload
): Promise<ReportItem> => {
  return request<UploadReportPayload, ReportItem>({
    method: "POST",
    url: "/v1/reports",
    body: payload,
  })
}
