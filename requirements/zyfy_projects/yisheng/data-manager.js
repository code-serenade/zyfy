// 简化的数据管理器
const dataManager = {
    // 获取诊疗模式
    getConsultationMode() {
        return localStorage.getItem('consultationMode') || 'online';
    },

    // 设置诊疗模式
    setConsultationMode(mode) {
        localStorage.setItem('consultationMode', mode);
        return true;
    },

    // 获取统计数据
    getStatistics() {
        return {
            activeCourses: 0,
            pendingFollowUps: 0,
            todayConsultations: 0,
            totalPatients: 0
        };
    },

    // 获取待办列表
    getTodoList() {
        return [];
    },

    // 获取病程信息
    getCourseById(id) {
        return null;
    },

    // 更新病程
    updateCourse(course) {
        return true;
    }
};
