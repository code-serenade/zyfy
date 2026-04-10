-- ZYFY local demo seed (idempotent by fixed UUID checks)
BEGIN;

-- users
INSERT INTO users (id, auth_user_id, display_name, avatar_url, phone, status)
SELECT '11111111-1111-1111-1111-111111111111'::uuid, 'admin-001', '系统管理员', NULL, '13800000001', 'active'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE id = '11111111-1111-1111-1111-111111111111'::uuid);

INSERT INTO users (id, auth_user_id, display_name, avatar_url, phone, status)
SELECT '22222222-2222-2222-2222-222222222222'::uuid, 'doctor-001', '卢医生', NULL, '13800000002', 'active'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE id = '22222222-2222-2222-2222-222222222222'::uuid);

INSERT INTO users (id, auth_user_id, display_name, avatar_url, phone, status)
SELECT '33333333-3333-3333-3333-333333333333'::uuid, 'patient-001', '张患者', NULL, '13800000003', 'active'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE id = '33333333-3333-3333-3333-333333333333'::uuid);

-- roles
INSERT INTO user_roles (id, user_id, role_code)
SELECT '41111111-1111-1111-1111-111111111111'::uuid, '11111111-1111-1111-1111-111111111111'::uuid, 'admin'
WHERE NOT EXISTS (SELECT 1 FROM user_roles WHERE id = '41111111-1111-1111-1111-111111111111'::uuid);

INSERT INTO user_roles (id, user_id, role_code)
SELECT '42222222-2222-2222-2222-222222222222'::uuid, '22222222-2222-2222-2222-222222222222'::uuid, 'doctor'
WHERE NOT EXISTS (SELECT 1 FROM user_roles WHERE id = '42222222-2222-2222-2222-222222222222'::uuid);

INSERT INTO user_roles (id, user_id, role_code)
SELECT '43333333-3333-3333-3333-333333333333'::uuid, '33333333-3333-3333-3333-333333333333'::uuid, 'patient'
WHERE NOT EXISTS (SELECT 1 FROM user_roles WHERE id = '43333333-3333-3333-3333-333333333333'::uuid);

-- profiles
INSERT INTO doctor_profiles (id, user_id, title, specialty, experience_years, online_enabled, offline_enabled, intro, status)
SELECT '52222222-2222-2222-2222-222222222222'::uuid, '22222222-2222-2222-2222-222222222222'::uuid, '主治医师', '扶阳医学', 12, true, true, '擅长扶阳派辨证施治', 'active'
WHERE NOT EXISTS (SELECT 1 FROM doctor_profiles WHERE id = '52222222-2222-2222-2222-222222222222'::uuid);

INSERT INTO patient_profiles (id, user_id, real_name, gender, birthday, phone, id_card, address, medical_allergy, history_summary)
SELECT '63333333-3333-3333-3333-333333333333'::uuid, '33333333-3333-3333-3333-333333333333'::uuid, '张三', 'male', '1990-01-01', '13800000003', NULL, '郑州市', '无', '疲乏、畏寒、睡眠差'
WHERE NOT EXISTS (SELECT 1 FROM patient_profiles WHERE id = '63333333-3333-3333-3333-333333333333'::uuid);

INSERT INTO doctor_schedules (id, doctor_id, mode, weekday, slot_start, slot_end, capacity, status)
SELECT '72222222-2222-2222-2222-222222222222'::uuid, '52222222-2222-2222-2222-222222222222'::uuid, 'online', 3, '09:00', '12:00', 10, 'active'
WHERE NOT EXISTS (SELECT 1 FROM doctor_schedules WHERE id = '72222222-2222-2222-2222-222222222222'::uuid);

INSERT INTO clinics (id, name, contact_phone, address, status)
SELECT '81111111-1111-1111-1111-111111111111'::uuid, '中原扶阳示范诊所', '0371-1234567', '郑州市金水区', 'active'
WHERE NOT EXISTS (SELECT 1 FROM clinics WHERE id = '81111111-1111-1111-1111-111111111111'::uuid);

INSERT INTO doctor_subscriptions (id, doctor_id, plan_name, status, start_date, end_date)
SELECT '82222222-2222-2222-2222-222222222222'::uuid, '52222222-2222-2222-2222-222222222222'::uuid, '年度标准版', 'active', CURRENT_DATE - INTERVAL '30 days', CURRENT_DATE + INTERVAL '335 days'
WHERE NOT EXISTS (SELECT 1 FROM doctor_subscriptions WHERE id = '82222222-2222-2222-2222-222222222222'::uuid);

INSERT INTO import_jobs (id, created_by_user_id, job_type, file_name, status, total_count, success_count, failed_count, error_message)
SELECT '83333333-3333-3333-3333-333333333333'::uuid, '11111111-1111-1111-1111-111111111111'::uuid, 'patient', 'patients.xlsx', 'success', 120, 118, 2, NULL
WHERE NOT EXISTS (SELECT 1 FROM import_jobs WHERE id = '83333333-3333-3333-3333-333333333333'::uuid);

INSERT INTO appointments (id, patient_id, doctor_id, mode, appointment_date, appointment_time, reason, status, source)
SELECT '91111111-1111-1111-1111-111111111111'::uuid, '63333333-3333-3333-3333-333333333333'::uuid, '52222222-2222-2222-2222-222222222222'::uuid, 'online', CURRENT_DATE, '10:00', '畏寒乏力', 'confirmed', 'patient'
WHERE NOT EXISTS (SELECT 1 FROM appointments WHERE id = '91111111-1111-1111-1111-111111111111'::uuid);

INSERT INTO medical_courses (id, patient_id, primary_doctor_id, disease_name, mode, status, start_date, end_date, initial_symptoms, summary)
SELECT '92222222-2222-2222-2222-222222222222'::uuid, '63333333-3333-3333-3333-333333333333'::uuid, '52222222-2222-2222-2222-222222222222'::uuid, '阳虚证', 'online', 'ongoing', CURRENT_DATE - INTERVAL '14 days', NULL, '畏寒、四肢不温', '稳步改善中'
WHERE NOT EXISTS (SELECT 1 FROM medical_courses WHERE id = '92222222-2222-2222-2222-222222222222'::uuid);

INSERT INTO consultations (id, course_id, appointment_id, patient_id, doctor_id, consultation_type, consultation_time, chief_complaint, present_illness, past_history, tongue_exam_text, pulse_exam_text, tcm_diagnosis, syndrome, treatment_principle, method, doctor_notes)
SELECT '93333333-3333-3333-3333-333333333333'::uuid, '92222222-2222-2222-2222-222222222222'::uuid, '91111111-1111-1111-1111-111111111111'::uuid, '63333333-3333-3333-3333-333333333333'::uuid, '52222222-2222-2222-2222-222222222222'::uuid, 'first_visit', NOW() - INTERVAL '7 days', '畏寒明显', '晨起乏力', '无重大病史', '舌淡苔白', '脉沉细', '脾肾阳虚', '阳虚内寒', '温阳扶正', '附子理中法', '建议规律作息'
WHERE NOT EXISTS (SELECT 1 FROM consultations WHERE id = '93333333-3333-3333-3333-333333333333'::uuid);

INSERT INTO prescriptions (id, consultation_id, patient_id, doctor_id, diagnosis, method, doses, cooking_method, precautions, advice, status, issued_at)
SELECT '94444444-4444-4444-4444-444444444444'::uuid, '93333333-3333-3333-3333-333333333333'::uuid, '63333333-3333-3333-3333-333333333333'::uuid, '52222222-2222-2222-2222-222222222222'::uuid, '阳虚内寒', '温中扶阳', '7', '文火煎煮40分钟', '忌生冷', '三餐规律', 'issued', NOW() - INTERVAL '6 days'
WHERE NOT EXISTS (SELECT 1 FROM prescriptions WHERE id = '94444444-4444-4444-4444-444444444444'::uuid);

INSERT INTO prescription_items (id, prescription_id, item_type, medicine_name, dosage_text, unit, usage_text, sort_order)
SELECT '95555555-5555-5555-5555-555555555555'::uuid, '94444444-4444-4444-4444-444444444444'::uuid, 'herb', '附子', '10', 'g', '每日一剂', 1
WHERE NOT EXISTS (SELECT 1 FROM prescription_items WHERE id = '95555555-5555-5555-5555-555555555555'::uuid);

INSERT INTO medication_plans (id, prescription_id, start_date, end_date, total_doses, reminder_scheme, status)
SELECT '96666666-6666-6666-6666-666666666666'::uuid, '94444444-4444-4444-4444-444444444444'::uuid, CURRENT_DATE - INTERVAL '6 days', CURRENT_DATE + INTERVAL '1 days', 7, '{"times":["08:00","20:00"]}'::jsonb, 'active'
WHERE NOT EXISTS (SELECT 1 FROM medication_plans WHERE id = '96666666-6666-6666-6666-666666666666'::uuid);

INSERT INTO delivery_orders (id, order_no, prescription_id, patient_id, order_type, status, shipping_address, receiver_name, receiver_phone, courier, tracking_no, estimated_delivery_date, actual_delivery_at)
SELECT '97777777-7777-7777-7777-777777777777'::uuid, 'ZYFY20260407001', '94444444-4444-4444-4444-444444444444'::uuid, '63333333-3333-3333-3333-333333333333'::uuid, 'pharmacy', 'shipped', '郑州市金水区xx路', '张三', '13800000003', '顺丰', 'SF1234567890', CURRENT_DATE + INTERVAL '1 day', NULL
WHERE NOT EXISTS (SELECT 1 FROM delivery_orders WHERE id = '97777777-7777-7777-7777-777777777777'::uuid);

INSERT INTO chat_conversations (id, course_id, patient_id, doctor_id, status, last_message_at)
SELECT '98888888-8888-8888-8888-888888888888'::uuid, '92222222-2222-2222-2222-222222222222'::uuid, '63333333-3333-3333-3333-333333333333'::uuid, '52222222-2222-2222-2222-222222222222'::uuid, 'active', NOW() - INTERVAL '1 day'
WHERE NOT EXISTS (SELECT 1 FROM chat_conversations WHERE id = '98888888-8888-8888-8888-888888888888'::uuid);

INSERT INTO chat_messages (id, conversation_id, sender_user_id, sender_role, message_type, content, attachment_url, sent_at, read_at)
SELECT '99999999-9999-9999-9999-999999999999'::uuid, '98888888-8888-8888-8888-888888888888'::uuid, '22222222-2222-2222-2222-222222222222'::uuid, 'doctor', 'text', '请继续按时服药，注意保暖。', NULL, NOW() - INTERVAL '1 day', NOW() - INTERVAL '23 hours'
WHERE NOT EXISTS (SELECT 1 FROM chat_messages WHERE id = '99999999-9999-9999-9999-999999999999'::uuid);

INSERT INTO patient_reports (id, course_id, consultation_id, uploaded_by_user_id, report_type, title, content_json, attachment_url, report_time)
SELECT 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'::uuid, '92222222-2222-2222-2222-222222222222'::uuid, '93333333-3333-3333-3333-333333333333'::uuid, '22222222-2222-2222-2222-222222222222'::uuid, 'followup', '首诊随访报告', '{"summary":"症状减轻"}'::jsonb, NULL, NOW() - INTERVAL '5 days'
WHERE NOT EXISTS (SELECT 1 FROM patient_reports WHERE id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'::uuid);

INSERT INTO tongue_exam_images (id, consultation_id, uploaded_by_user_id, image_url, shot_part, ai_analysis)
SELECT 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'::uuid, '93333333-3333-3333-3333-333333333333'::uuid, '33333333-3333-3333-3333-333333333333'::uuid, 'https://example.com/tongue.jpg', 'tongue_body', '{"score":78}'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM tongue_exam_images WHERE id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'::uuid);

INSERT INTO well_point_measurements (id, consultation_id, patient_id, meridian_code, point_name, side, score)
SELECT 'cccccccc-cccc-cccc-cccc-cccccccccccc'::uuid, '93333333-3333-3333-3333-333333333333'::uuid, '63333333-3333-3333-3333-333333333333'::uuid, 'LU', '少商', 'left', 62
WHERE NOT EXISTS (SELECT 1 FROM well_point_measurements WHERE id = 'cccccccc-cccc-cccc-cccc-cccccccccccc'::uuid);

INSERT INTO learning_courses (id, title, course_type, category_id, cover_url, summary, status)
SELECT 'dddddddd-dddd-dddd-dddd-dddddddddddd'::uuid, '扶阳医学基础', 'premium', 'fy-base', NULL, '扶阳核心理论入门', 'published'
WHERE NOT EXISTS (SELECT 1 FROM learning_courses WHERE id = 'dddddddd-dddd-dddd-dddd-dddddddddddd'::uuid);

INSERT INTO learning_courses (id, title, course_type, category_id, cover_url, summary, status)
SELECT 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee'::uuid, '舌诊与脉诊实操', 'resource', 'diagnosis', NULL, '舌脉联合辨证训练', 'published'
WHERE NOT EXISTS (SELECT 1 FROM learning_courses WHERE id = 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee'::uuid);

INSERT INTO activities (id, title, category, start_at, end_at, location, capacity, registered_count, status)
SELECT 'f0f0f0f0-f0f0-f0f0-f0f0-f0f0f0f0f0f0'::uuid, '扶阳经典读书会', 'learning', NOW() + INTERVAL '3 day', NOW() + INTERVAL '3 day 2 hours', '线上会议室', 100, 12, 'published'
WHERE NOT EXISTS (SELECT 1 FROM activities WHERE id = 'f0f0f0f0-f0f0-f0f0-f0f0-f0f0f0f0f0f0'::uuid);

INSERT INTO point_accounts (id, user_id, balance)
SELECT '12121212-1212-1212-1212-121212121212'::uuid, '33333333-3333-3333-3333-333333333333'::uuid, 360
WHERE NOT EXISTS (SELECT 1 FROM point_accounts WHERE id = '12121212-1212-1212-1212-121212121212'::uuid);

INSERT INTO point_ledger (id, account_id, change_amount, biz_type, biz_id, remark)
SELECT '13131313-1313-1313-1313-131313131313'::uuid, '12121212-1212-1212-1212-121212121212'::uuid, 500, 'recharge', 'init', '初始积分'
WHERE NOT EXISTS (SELECT 1 FROM point_ledger WHERE id = '13131313-1313-1313-1313-131313131313'::uuid);

INSERT INTO point_ledger (id, account_id, change_amount, biz_type, biz_id, remark)
SELECT '14141414-1414-1414-1414-141414141414'::uuid, '12121212-1212-1212-1212-121212121212'::uuid, -140, 'mall_order', 'demo-order', '兑换课程资料'
WHERE NOT EXISTS (SELECT 1 FROM point_ledger WHERE id = '14141414-1414-1414-1414-141414141414'::uuid);

INSERT INTO mall_products (id, name, category, points_cost, stock, is_virtual, status, cover_url, description)
SELECT '15151515-1515-1515-1515-151515151515'::uuid, '扶阳经典课程包', 'course', 120, 999, true, 'active', NULL, '线上课程权益包'
WHERE NOT EXISTS (SELECT 1 FROM mall_products WHERE id = '15151515-1515-1515-1515-151515151515'::uuid);

INSERT INTO user_messages (id, user_id, title, content, message_type, is_read, read_at)
SELECT '16161616-1616-1616-1616-161616161616'::uuid, '33333333-3333-3333-3333-333333333333'::uuid, '复诊提醒', '请于本周三完成复诊登记', 'system', false, NULL
WHERE NOT EXISTS (SELECT 1 FROM user_messages WHERE id = '16161616-1616-1616-1616-161616161616'::uuid);

COMMIT;
