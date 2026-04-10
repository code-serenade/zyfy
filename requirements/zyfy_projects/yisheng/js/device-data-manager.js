/**
 * 医疗设备数据管理系统
 * 支持12井穴检测仪、血压计、心率监测仪、舌诊仪的数据自动导入
 * 版本: 1.0
 * 日期: 2026-01-19
 */

(function() {
    'use strict';

    /**
     * 设备数据管理类
     */
    class DeviceDataManager {
        constructor() {
            this.supportedDevices = ['well-points', 'blood-pressure', 'heart-rate', 'tongue-diagnosis'];
            this.listeners = [];
            this.init();
        }

        /**
         * 初始化
         */
        init() {
            console.log('[设备数据管理] 初始化中...');

            // 初始化LocalStorage监听（用于蓝牙设备数据传输）
            this.initLocalStorageListener();

            // 页面加载时检查是否有待导入的设备数据
            this.checkPendingDeviceData();

            console.log('[设备数据管理] 初始化完成');
        }

        /**
         * 初始化LocalStorage监听
         * 每秒检查一次是否有新的设备数据
         */
        initLocalStorageListener() {
            setInterval(() => {
                const pendingData = localStorage.getItem('device_data_pending');
                if (pendingData) {
                    try {
                        const data = JSON.parse(pendingData);
                        console.log('[设备数据管理] 检测到待处理的设备数据:', data.deviceType);
                        this.handleDeviceData(data);
                        localStorage.removeItem('device_data_pending');
                    } catch (error) {
                        console.error('[设备数据管理] 数据解析失败:', error);
                        localStorage.removeItem('device_data_pending'); // 清除错误数据
                    }
                }
            }, 1000);
        }

        /**
         * 检查待导入的设备数据
         */
        checkPendingDeviceData() {
            const currentPath = window.location.pathname;

            // 12井穴页面
            if (currentPath.includes('well-points')) {
                const data = localStorage.getItem('wellPointsDeviceData');
                if (data) {
                    this.fillWellPointsForm(JSON.parse(data));
                    localStorage.removeItem('wellPointsDeviceData');
                    this.showToast('12井穴设备数据已自动导入', 'success');
                }
            }

            // 患者信息页面
            if (currentPath.includes('patient-info')) {
                // 血压数据
                const bpData = localStorage.getItem('bloodPressureDeviceData');
                if (bpData) {
                    this.fillBloodPressureForm(JSON.parse(bpData));
                    localStorage.removeItem('bloodPressureDeviceData');
                    this.showToast('血压设备数据已自动导入', 'success');
                }

                // 心率数据
                const hrData = localStorage.getItem('heartRateDeviceData');
                if (hrData) {
                    this.fillHeartRateForm(JSON.parse(hrData));
                    localStorage.removeItem('heartRateDeviceData');
                    this.showToast('心率设备数据已自动导入', 'success');
                }
            }

            // 舌诊页面
            if (currentPath.includes('tongue-diagnosis')) {
                const data = localStorage.getItem('tongueDiagnosisDeviceData');
                if (data) {
                    this.fillTongueDiagnosisForm(JSON.parse(data));
                    localStorage.removeItem('tongueDiagnosisDeviceData');
                    this.showToast('舌诊设备数据已自动导入', 'success');
                }
            }
        }

        /**
         * 处理设备数据
         */
        handleDeviceData(deviceData) {
            console.log('[设备数据管理] 处理设备数据:', deviceData);

            // 验证数据格式
            if (!this.validateDeviceData(deviceData)) {
                console.error('[设备数据管理] 数据格式验证失败');
                this.showToast('设备数据格式不正确', 'error');
                return false;
            }

            // 根据设备类型处理数据
            switch (deviceData.deviceType) {
                case 'well-points':
                    this.handleWellPointsData(deviceData);
                    break;
                case 'blood-pressure':
                    this.handleBloodPressureData(deviceData);
                    break;
                case 'heart-rate':
                    this.handleHeartRateData(deviceData);
                    break;
                case 'tongue-diagnosis':
                    this.handleTongueDiagnosisData(deviceData);
                    break;
                default:
                    console.error('[设备数据管理] 不支持的设备类型:', deviceData.deviceType);
                    this.showToast('不支持的设备类型', 'error');
                    return false;
            }

            // 通知监听器
            this.notifyListeners(deviceData);

            // 保存到历史记录
            this.saveToHistory(deviceData);

            return true;
        }

        /**
         * 验证设备数据格式
         */
        validateDeviceData(data) {
            if (!data || typeof data !== 'object') return false;
            if (!data.version) return false;
            if (!data.deviceType || !this.supportedDevices.includes(data.deviceType)) return false;
            if (!data.deviceId) return false;
            if (!data.timestamp) return false;
            if (!data.data || typeof data.data !== 'object') return false;
            return true;
        }

        /**
         * 处理12井穴数据
         */
        handleWellPointsData(deviceData) {
            const points = deviceData.data.points;
            const currentPath = window.location.pathname;

            if (currentPath.includes('well-points')) {
                // 当前在12井穴页面，直接填充
                this.fillWellPointsForm(points);
                this.showToast('12井穴数据已自动导入', 'success');
            } else {
                // 不在页面，保存到临时存储
                localStorage.setItem('wellPointsDeviceData', JSON.stringify(points));
                this.showToast('12井穴数据已接收，请进入12井穴页面查看', 'info');
            }
        }

        /**
         * 处理血压数据
         */
        handleBloodPressureData(deviceData) {
            const bpData = deviceData.data;
            const currentPath = window.location.pathname;

            if (currentPath.includes('patient-info')) {
                this.fillBloodPressureForm(bpData);
                this.showToast('血压数据已自动导入', 'success');
            } else {
                localStorage.setItem('bloodPressureDeviceData', JSON.stringify(bpData));
                this.showToast('血压数据已接收，请进入患者信息页面查看', 'info');
            }
        }

        /**
         * 处理心率数据
         */
        handleHeartRateData(deviceData) {
            const hrData = deviceData.data;
            const currentPath = window.location.pathname;

            if (currentPath.includes('patient-info')) {
                this.fillHeartRateForm(hrData);
                this.showToast('心率数据已自动导入', 'success');
            } else {
                localStorage.setItem('heartRateDeviceData', JSON.stringify(hrData));
                this.showToast('心率数据已接收，请进入患者信息页面查看', 'info');
            }
        }

        /**
         * 处理舌诊数据
         */
        handleTongueDiagnosisData(deviceData) {
            const tongueData = deviceData.data;
            const currentPath = window.location.pathname;

            if (currentPath.includes('tongue-diagnosis')) {
                this.fillTongueDiagnosisForm(tongueData);
                this.showToast('舌诊数据已自动导入', 'success');
            } else {
                localStorage.setItem('tongueDiagnosisDeviceData', JSON.stringify(tongueData));
                this.showToast('舌诊数据已接收，请进入舌诊页面查看', 'info');
            }
        }

        /**
         * 填充12井穴表单
         */
        fillWellPointsForm(points) {
            console.log('[设备数据管理] 填充12井穴数据:', points);

            // 检查wellPointsData是否存在（页面的全局变量）
            if (typeof wellPointsData !== 'undefined') {
                Object.keys(points).forEach(pointName => {
                    if (wellPointsData[pointName]) {
                        wellPointsData[pointName].left = points[pointName].left || null;
                        wellPointsData[pointName].right = points[pointName].right || null;
                    }
                });

                // 触发页面的更新函数
                if (typeof updateAllDisplays === 'function') {
                    updateAllDisplays();
                }
            } else {
                console.warn('[设备数据管理] wellPointsData未定义，无法填充表单');
            }
        }

        /**
         * 填充血压表单
         */
        fillBloodPressureForm(bpData) {
            console.log('[设备数据管理] 填充血压数据:', bpData);

            // 尝试填充血压字段
            const bpInput = document.getElementById('bloodPressure') || document.querySelector('input[name="bloodPressure"]');
            if (bpInput) {
                bpInput.value = `${bpData.systolic}/${bpData.diastolic}`;
                bpInput.dispatchEvent(new Event('input', { bubbles: true }));
            }

            // 尝试填充脉搏字段
            const pulseInput = document.getElementById('pulse') || document.querySelector('input[name="pulse"]');
            if (pulseInput && bpData.pulse) {
                pulseInput.value = bpData.pulse;
                pulseInput.dispatchEvent(new Event('input', { bubbles: true }));
            }
        }

        /**
         * 填充心率表单
         */
        fillHeartRateForm(hrData) {
            console.log('[设备数据管理] 填充心率数据:', hrData);

            // 尝试填充心率字段
            const hrInput = document.getElementById('heartRate') || document.querySelector('input[name="heartRate"]');
            if (hrInput) {
                hrInput.value = hrData.heartRate;
                hrInput.dispatchEvent(new Event('input', { bubbles: true }));
            }
        }

        /**
         * 填充舌诊表单
         */
        fillTongueDiagnosisForm(tongueData) {
            console.log('[设备数据管理] 填充舌诊数据:', tongueData);

            // AI分析结果
            if (tongueData.aiAnalysis) {
                const analysis = tongueData.aiAnalysis;

                // 填充各个字段（需要根据实际页面ID调整）
                const fields = [
                    { id: 'tongueShape', value: analysis.tongueShape },
                    { id: 'coatingColor', value: analysis.coatingColor },
                    { id: 'coatingThickness', value: analysis.coatingThickness },
                    { id: 'coatingMoisture', value: analysis.coatingMoisture },
                    { id: 'tongueColor', value: analysis.tongueBody }
                ];

                fields.forEach(field => {
                    const element = document.getElementById(field.id);
                    if (element && field.value) {
                        element.value = field.value;
                        element.dispatchEvent(new Event('change', { bubbles: true }));
                    }
                });
            }

            // 处理图片数据
            if (tongueData.images && tongueData.images.length > 0) {
                // 预留：图片上传和显示逻辑
                console.log('[设备数据管理] 收到', tongueData.images.length, '张舌诊图片');
            }
        }

        /**
         * 显示提示消息
         */
        showToast(message, type = 'info') {
            const colors = {
                'success': '#10b981',
                'error': '#ef4444',
                'warning': '#f59e0b',
                'info': '#3b82f6'
            };

            const toast = document.createElement('div');
            toast.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 12px 24px;
                background: ${colors[type] || colors.info};
                color: white;
                border-radius: 8px;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                z-index: 9999;
                font-size: 14px;
                max-width: 300px;
                animation: slideIn 0.3s ease-out;
            `;
            toast.textContent = message;

            document.body.appendChild(toast);

            setTimeout(() => {
                toast.style.animation = 'slideOut 0.3s ease-out';
                setTimeout(() => toast.remove(), 300);
            }, 3000);

            // 添加动画样式
            if (!document.getElementById('toast-animation-styles')) {
                const style = document.createElement('style');
                style.id = 'toast-animation-styles';
                style.textContent = `
                    @keyframes slideIn {
                        from { transform: translateX(400px); opacity: 0; }
                        to { transform: translateX(0); opacity: 1; }
                    }
                    @keyframes slideOut {
                        from { transform: translateX(0); opacity: 1; }
                        to { transform: translateX(400px); opacity: 0; }
                    }
                `;
                document.head.appendChild(style);
            }
        }

        /**
         * 保存到历史记录
         */
        saveToHistory(deviceData) {
            const history = JSON.parse(localStorage.getItem('deviceDataHistory') || '[]');
            history.unshift({
                ...deviceData,
                receivedAt: new Date().toISOString()
            });

            // 只保留最近100条记录
            if (history.length > 100) {
                history.splice(100);
            }

            localStorage.setItem('deviceDataHistory', JSON.stringify(history));
        }

        /**
         * 获取历史记录
         */
        getHistory(deviceType = null, limit = 10) {
            const history = JSON.parse(localStorage.getItem('deviceDataHistory') || '[]');

            if (deviceType) {
                return history.filter(item => item.deviceType === deviceType).slice(0, limit);
            }

            return history.slice(0, limit);
        }

        /**
         * 添加数据监听器
         */
        addListener(callback) {
            if (typeof callback === 'function') {
                this.listeners.push(callback);
            }
        }

        /**
         * 移除数据监听器
         */
        removeListener(callback) {
            const index = this.listeners.indexOf(callback);
            if (index > -1) {
                this.listeners.splice(index, 1);
            }
        }

        /**
         * 通知所有监听器
         */
        notifyListeners(data) {
            this.listeners.forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error('[设备数据管理] 监听器执行错误:', error);
                }
            });
        }

        /**
         * 清除所有临时数据
         */
        clearPendingData() {
            localStorage.removeItem('device_data_pending');
            localStorage.removeItem('wellPointsDeviceData');
            localStorage.removeItem('bloodPressureDeviceData');
            localStorage.removeItem('heartRateDeviceData');
            localStorage.removeItem('tongueDiagnosisDeviceData');
        }
    }

    // 创建全局实例
    window.deviceDataManager = new DeviceDataManager();

    console.log('[设备数据管理] 全局实例已创建: window.deviceDataManager');
})();
