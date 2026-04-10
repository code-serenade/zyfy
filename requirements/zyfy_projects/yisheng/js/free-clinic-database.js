/**
 * 扶阳义诊系统数据库
 * 管理义诊活动、患者排队、分诊、统计等功能
 */

// ========== 义诊活动管理 ==========

// 创建义诊活动
function createFreeClinic(clinicData) {
    const clinics = getFreeClinicList();

    const newClinic = {
        id: 'fc-' + Date.now(),
        name: clinicData.name || '扶阳义诊活动',
        location: clinicData.location || '',
        date: clinicData.date || new Date().toISOString().split('T')[0],
        startTime: clinicData.startTime || '08:00',
        endTime: clinicData.endTime || '17:00',
        doctors: clinicData.doctors || [],
        maxPatients: clinicData.maxPatients || 100,
        description: clinicData.description || '',
        qrCode: null, // QR码数据，后续生成
        status: 'active', // active, paused, completed
        createdAt: new Date().toISOString(),
        patients: [], // 患者列表
        statistics: {
            totalPatients: 0,
            completedPatients: 0,
            waitingPatients: 0,
            syndromeStats: {},
            treatmentStats: {}
        }
    };

    clinics.push(newClinic);
    localStorage.setItem('freeClinics', JSON.stringify(clinics));

    return newClinic;
}

// 获取所有义诊活动
function getFreeClinicList() {
    return JSON.parse(localStorage.getItem('freeClinics') || '[]');
}

// 获取单个义诊活动
function getFreeClinicById(clinicId) {
    const clinics = getFreeClinicList();
    return clinics.find(c => c.id === clinicId);
}

// 更新义诊活动
function updateFreeClinic(clinicId, updates) {
    const clinics = getFreeClinicList();
    const index = clinics.findIndex(c => c.id === clinicId);

    if (index !== -1) {
        clinics[index] = { ...clinics[index], ...updates };
        localStorage.setItem('freeClinics', JSON.stringify(clinics));
        return clinics[index];
    }

    return null;
}

// 删除义诊活动
function deleteFreeClinic(clinicId) {
    let clinics = getFreeClinicList();
    clinics = clinics.filter(c => c.id !== clinicId);
    localStorage.setItem('freeClinics', JSON.stringify(clinics));
}

// ========== 患者排队管理 ==========

// 添加患者到义诊队列
function addPatientToQueue(clinicId, patientInfo) {
    const clinic = getFreeClinicById(clinicId);

    if (!clinic) {
        return { success: false, error: '义诊活动不存在' };
    }

    if (clinic.status !== 'active') {
        return { success: false, error: '义诊活动未开始或已结束' };
    }

    if (clinic.patients.length >= clinic.maxPatients) {
        return { success: false, error: '今日义诊名额已满' };
    }

    // 生成排队号
    const queueNumber = clinic.patients.length + 1;

    const patient = {
        id: 'fp-' + Date.now() + '-' + queueNumber,
        clinicId: clinicId,
        queueNumber: queueNumber,
        name: patientInfo.name || '',
        gender: patientInfo.gender || '',
        age: patientInfo.age || '',
        phone: patientInfo.phone || '',
        symptoms: patientInfo.symptoms || '',
        priority: patientInfo.priority || 'normal', // normal, urgent
        status: 'waiting', // waiting, diagnosing, completed, cancelled
        assignedDoctor: null,
        arrivalTime: new Date().toISOString(),
        startTime: null,
        endTime: null,
        diagnosis: null,
        notes: ''
    };

    clinic.patients.push(patient);
    clinic.statistics.totalPatients++;
    clinic.statistics.waitingPatients++;

    updateFreeClinic(clinicId, clinic);

    return { success: true, patient: patient };
}

// 获取义诊患者列表
function getFreeClinicPatients(clinicId, filters = {}) {
    const clinic = getFreeClinicById(clinicId);

    if (!clinic) {
        return [];
    }

    let patients = clinic.patients;

    // 应用过滤器
    if (filters.status) {
        patients = patients.filter(p => p.status === filters.status);
    }

    if (filters.doctor) {
        patients = patients.filter(p => p.assignedDoctor === filters.doctor);
    }

    if (filters.priority) {
        patients = patients.filter(p => p.priority === filters.priority);
    }

    return patients;
}

// 分配医生
function assignDoctorToPatient(clinicId, patientId, doctorId) {
    const clinic = getFreeClinicById(clinicId);

    if (!clinic) {
        return { success: false, error: '义诊活动不存在' };
    }

    const patientIndex = clinic.patients.findIndex(p => p.id === patientId);

    if (patientIndex === -1) {
        return { success: false, error: '患者不存在' };
    }

    clinic.patients[patientIndex].assignedDoctor = doctorId;
    clinic.patients[patientIndex].status = 'diagnosing';
    clinic.patients[patientIndex].startTime = new Date().toISOString();

    // 更新统计
    clinic.statistics.waitingPatients--;

    updateFreeClinic(clinicId, clinic);

    return { success: true, patient: clinic.patients[patientIndex] };
}

// 完成诊断
function completePatientDiagnosis(clinicId, patientId, diagnosisData) {
    const clinic = getFreeClinicById(clinicId);

    if (!clinic) {
        return { success: false, error: '义诊活动不存在' };
    }

    const patientIndex = clinic.patients.findIndex(p => p.id === patientId);

    if (patientIndex === -1) {
        return { success: false, error: '患者不存在' };
    }

    clinic.patients[patientIndex].status = 'completed';
    clinic.patients[patientIndex].endTime = new Date().toISOString();
    clinic.patients[patientIndex].diagnosis = diagnosisData;

    // 更新统计
    clinic.statistics.completedPatients++;

    // 更新证型统计
    if (diagnosisData.syndrome) {
        if (!clinic.statistics.syndromeStats[diagnosisData.syndrome]) {
            clinic.statistics.syndromeStats[diagnosisData.syndrome] = 0;
        }
        clinic.statistics.syndromeStats[diagnosisData.syndrome]++;
    }

    // 更新治法统计
    if (diagnosisData.method) {
        if (!clinic.statistics.treatmentStats[diagnosisData.method]) {
            clinic.statistics.treatmentStats[diagnosisData.method] = 0;
        }
        clinic.statistics.treatmentStats[diagnosisData.method]++;
    }

    updateFreeClinic(clinicId, clinic);

    return { success: true, patient: clinic.patients[patientIndex] };
}

// 取消排队
function cancelPatientQueue(clinicId, patientId) {
    const clinic = getFreeClinicById(clinicId);

    if (!clinic) {
        return { success: false, error: '义诊活动不存在' };
    }

    const patientIndex = clinic.patients.findIndex(p => p.id === patientId);

    if (patientIndex === -1) {
        return { success: false, error: '患者不存在' };
    }

    const oldStatus = clinic.patients[patientIndex].status;
    clinic.patients[patientIndex].status = 'cancelled';

    // 更新统计
    if (oldStatus === 'waiting') {
        clinic.statistics.waitingPatients--;
    }

    updateFreeClinic(clinicId, clinic);

    return { success: true };
}

// ========== 排队叫号系统 ==========

// 获取下一个等待患者
function getNextWaitingPatient(clinicId, doctorId = null) {
    const clinic = getFreeClinicById(clinicId);

    if (!clinic) {
        return null;
    }

    let waitingPatients = clinic.patients.filter(p => p.status === 'waiting');

    // 优先处理紧急患者
    waitingPatients.sort((a, b) => {
        if (a.priority === 'urgent' && b.priority !== 'urgent') return -1;
        if (a.priority !== 'urgent' && b.priority === 'urgent') return 1;
        return a.queueNumber - b.queueNumber;
    });

    return waitingPatients.length > 0 ? waitingPatients[0] : null;
}

// 获取当前诊断中的患者（按医生）
function getDiagnosingPatients(clinicId, doctorId = null) {
    const clinic = getFreeClinicById(clinicId);

    if (!clinic) {
        return [];
    }

    let diagnosingPatients = clinic.patients.filter(p => p.status === 'diagnosing');

    if (doctorId) {
        diagnosingPatients = diagnosingPatients.filter(p => p.assignedDoctor === doctorId);
    }

    return diagnosingPatients;
}

// ========== 义诊统计 ==========

// 获取义诊统计数据
function getFreeClinicStatistics(clinicId) {
    const clinic = getFreeClinicById(clinicId);

    if (!clinic) {
        return null;
    }

    const stats = {
        basic: {
            totalPatients: clinic.statistics.totalPatients,
            completedPatients: clinic.statistics.completedPatients,
            waitingPatients: clinic.statistics.waitingPatients,
            cancelledPatients: clinic.patients.filter(p => p.status === 'cancelled').length,
            diagnosingPatients: clinic.patients.filter(p => p.status === 'diagnosing').length
        },
        syndromes: clinic.statistics.syndromeStats,
        treatments: clinic.statistics.treatmentStats,
        doctors: {},
        timeline: []
    };

    // 统计各医生诊断数量
    clinic.patients.forEach(patient => {
        if (patient.assignedDoctor && patient.status === 'completed') {
            if (!stats.doctors[patient.assignedDoctor]) {
                stats.doctors[patient.assignedDoctor] = {
                    total: 0,
                    avgTime: 0,
                    times: []
                };
            }
            stats.doctors[patient.assignedDoctor].total++;

            // 计算诊断时长
            if (patient.startTime && patient.endTime) {
                const duration = (new Date(patient.endTime) - new Date(patient.startTime)) / 1000 / 60; // 分钟
                stats.doctors[patient.assignedDoctor].times.push(duration);
            }
        }
    });

    // 计算平均时长
    Object.keys(stats.doctors).forEach(doctorId => {
        const times = stats.doctors[doctorId].times;
        if (times.length > 0) {
            stats.doctors[doctorId].avgTime = (times.reduce((a, b) => a + b, 0) / times.length).toFixed(1);
        }
    });

    // 生成时间线（每小时统计）
    const completedPatients = clinic.patients.filter(p => p.status === 'completed' && p.endTime);
    const hourlyStats = {};

    completedPatients.forEach(patient => {
        const hour = new Date(patient.endTime).getHours();
        if (!hourlyStats[hour]) {
            hourlyStats[hour] = 0;
        }
        hourlyStats[hour]++;
    });

    for (let hour = 8; hour <= 17; hour++) {
        stats.timeline.push({
            hour: hour + ':00',
            count: hourlyStats[hour] || 0
        });
    }

    return stats;
}

// 生成义诊报告数据
function generateFreeClinicReport(clinicId) {
    const clinic = getFreeClinicById(clinicId);

    if (!clinic) {
        return null;
    }

    const stats = getFreeClinicStatistics(clinicId);

    const report = {
        clinicInfo: {
            name: clinic.name,
            location: clinic.location,
            date: clinic.date,
            duration: `${clinic.startTime} - ${clinic.endTime}`
        },
        summary: {
            totalPatients: stats.basic.totalPatients,
            completedPatients: stats.basic.completedPatients,
            completionRate: ((stats.basic.completedPatients / stats.basic.totalPatients) * 100).toFixed(1) + '%',
            avgPatientsPerHour: (stats.basic.completedPatients / 9).toFixed(1) // 假设9小时
        },
        syndromeAnalysis: [],
        treatmentAnalysis: [],
        doctorPerformance: [],
        recommendations: []
    };

    // 证型分析（前5名）
    const syndromeEntries = Object.entries(stats.syndromes)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);

    syndromeEntries.forEach(([syndrome, count]) => {
        report.syndromeAnalysis.push({
            syndrome: syndrome,
            count: count,
            percentage: ((count / stats.basic.completedPatients) * 100).toFixed(1) + '%'
        });
    });

    // 治法分析
    const treatmentEntries = Object.entries(stats.treatments);
    treatmentEntries.forEach(([method, count]) => {
        const methodNames = {
            'guizhi': '桂枝法',
            'fuzi': '附子法',
            'feifugui': '非附桂法'
        };
        report.treatmentAnalysis.push({
            method: methodNames[method] || method,
            count: count,
            percentage: ((count / stats.basic.completedPatients) * 100).toFixed(1) + '%'
        });
    });

    // 医生表现
    Object.entries(stats.doctors).forEach(([doctorId, data]) => {
        report.doctorPerformance.push({
            doctorId: doctorId,
            totalPatients: data.total,
            avgTime: data.avgTime + '分钟'
        });
    });

    // 生成建议
    if (syndromeEntries.length > 0) {
        const topSyndrome = syndromeEntries[0][0];
        report.recommendations.push(`本次义诊最常见证型为"${topSyndrome}"，建议在下次义诊中准备相应的宣教资料。`);
    }

    if (stats.basic.completedPatients < stats.basic.totalPatients * 0.8) {
        report.recommendations.push('完成率低于80%，建议增加医生数量或延长义诊时间。');
    }

    const guizhiCount = stats.treatments['guizhi'] || 0;
    const fuziCount = stats.treatments['fuzi'] || 0;
    const total = guizhiCount + fuziCount;

    if (total > 0 && fuziCount / total > 0.7) {
        report.recommendations.push('超过70%患者需要附子法治疗，提示本地区阳虚体质较多，建议加强扶阳养生宣传。');
    }

    report.generatedAt = new Date().toISOString();

    return report;
}

// ========== QR码相关 ==========

// 生成义诊二维码数据
function generateFreeClinicQRData(clinicId) {
    const clinic = getFreeClinicById(clinicId);

    if (!clinic) {
        return null;
    }

    // 生成访问URL（实际应用中应该是真实的服务器地址）
    const baseUrl = window.location.origin + window.location.pathname.replace(/[^/]*$/, '');
    const qrData = {
        url: `${baseUrl}free-clinic-register.html?id=${clinicId}`,
        clinicId: clinicId,
        clinicName: clinic.name,
        date: clinic.date,
        location: clinic.location
    };

    return qrData;
}

// ========== 导出功能 ==========

// 导出义诊数据为CSV
function exportFreeClinicToCSV(clinicId) {
    const clinic = getFreeClinicById(clinicId);

    if (!clinic) {
        return null;
    }

    let csv = '排队号,姓名,性别,年龄,电话,症状,状态,医生,到达时间,开始时间,结束时间,证型,治法\n';

    clinic.patients.forEach(patient => {
        const row = [
            patient.queueNumber,
            patient.name,
            patient.gender === 'male' ? '男' : '女',
            patient.age,
            patient.phone,
            `"${patient.symptoms}"`,
            patient.status === 'completed' ? '已完成' : patient.status === 'waiting' ? '等待中' : patient.status === 'diagnosing' ? '诊断中' : '已取消',
            patient.assignedDoctor || '',
            patient.arrivalTime ? new Date(patient.arrivalTime).toLocaleString('zh-CN') : '',
            patient.startTime ? new Date(patient.startTime).toLocaleString('zh-CN') : '',
            patient.endTime ? new Date(patient.endTime).toLocaleString('zh-CN') : '',
            patient.diagnosis?.syndrome || '',
            patient.diagnosis?.method || ''
        ];
        csv += row.join(',') + '\n';
    });

    return csv;
}

// 下载CSV文件
function downloadCSV(clinicId) {
    const csv = exportFreeClinicToCSV(clinicId);

    if (!csv) {
        alert('导出失败：义诊活动不存在');
        return;
    }

    const clinic = getFreeClinicById(clinicId);
    const filename = `${clinic.name}_${clinic.date}.csv`;

    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
}

// 导出义诊报告为JSON
function exportFreeClinicReport(clinicId) {
    const report = generateFreeClinicReport(clinicId);

    if (!report) {
        alert('生成报告失败：义诊活动不存在');
        return;
    }

    const clinic = getFreeClinicById(clinicId);
    const filename = `${clinic.name}_报告_${clinic.date}.json`;

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
}
