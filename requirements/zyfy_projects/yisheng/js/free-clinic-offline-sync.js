// 义诊系统断网应急方案
// 使用IndexedDB进行离线数据存储，支持网络恢复后同步

const OFFLINE_DB_NAME = 'FreeClinicOfflineDB';
const DB_VERSION = 1;
let db = null;
let isOnline = navigator.onLine;
let syncInProgress = false;

// 初始化离线数据库
function initOfflineDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(OFFLINE_DB_NAME, DB_VERSION);

        request.onerror = () => {
            console.error('IndexedDB打开失败:', request.error);
            reject(request.error);
        };

        request.onsuccess = () => {
            db = request.result;
            console.log('IndexedDB已就绪');
            resolve(db);
        };

        request.onupgradeneeded = (event) => {
            const db = event.target.result;

            // 创建各个表（ObjectStore）
            if (!db.objectStoreNames.contains('registrations')) {
                const registrationStore = db.createObjectStore('registrations', { keyPath: 'regNo' });
                registrationStore.createIndex('timestamp', 'timestamp', { unique: false });
                registrationStore.createIndex('synced', 'synced', { unique: false });
            }

            if (!db.objectStoreNames.contains('triages')) {
                const triageStore = db.createObjectStore('triages', { keyPath: 'id' });
                triageStore.createIndex('timestamp', 'timestamp', { unique: false });
                triageStore.createIndex('synced', 'synced', { unique: false });
            }

            if (!db.objectStoreNames.contains('prescriptions')) {
                const prescriptionStore = db.createObjectStore('prescriptions', { keyPath: 'id' });
                prescriptionStore.createIndex('timestamp', 'timestamp', { unique: false });
                prescriptionStore.createIndex('synced', 'synced', { unique: false });
            }

            if (!db.objectStoreNames.contains('dispenses')) {
                const dispenseStore = db.createObjectStore('dispenses', { keyPath: 'id' });
                dispenseStore.createIndex('timestamp', 'timestamp', { unique: false });
                dispenseStore.createIndex('synced', 'synced', { unique: false });
            }

            if (!db.objectStoreNames.contains('inventory')) {
                const inventoryStore = db.createObjectStore('inventory', { keyPath: 'formulaId' });
                inventoryStore.createIndex('lastUpdated', 'lastUpdated', { unique: false });
            }

            console.log('IndexedDB表结构创建完成');
        };
    });
}

// 保存离线数据
async function saveOfflineData(storeName, data) {
    if (!db) {
        await initOfflineDB();
    }

    return new Promise((resolve, reject) => {
        const transaction = db.transaction([storeName], 'readwrite');
        const store = transaction.objectStore(storeName);

        // 添加同步标记
        const dataWithSync = {
            ...data,
            synced: false,
            timestamp: data.timestamp || new Date().toISOString(),
            offlineSaved: true
        };

        const request = store.put(dataWithSync);

        request.onsuccess = () => {
            console.log(`离线数据已保存到${storeName}:`, data);
            resolve(request.result);
        };

        request.onerror = () => {
            console.error(`离线数据保存失败:`, request.error);
            reject(request.error);
        };
    });
}

// 获取所有未同步数据
async function getUnsyncedData(storeName) {
    if (!db) {
        await initOfflineDB();
    }

    return new Promise((resolve, reject) => {
        const transaction = db.transaction([storeName], 'readonly');
        const store = transaction.objectStore(storeName);
        const index = store.index('synced');
        const request = index.getAll(false);  // 获取所有synced=false的记录

        request.onsuccess = () => {
            resolve(request.result);
        };

        request.onerror = () => {
            reject(request.error);
        };
    });
}

// 标记数据为已同步
async function markAsSynced(storeName, key) {
    if (!db) {
        await initOfflineDB();
    }

    return new Promise((resolve, reject) => {
        const transaction = db.transaction([storeName], 'readwrite');
        const store = transaction.objectStore(storeName);
        const request = store.get(key);

        request.onsuccess = () => {
            const data = request.result;
            if (data) {
                data.synced = true;
                data.syncedAt = new Date().toISOString();
                const updateRequest = store.put(data);

                updateRequest.onsuccess = () => {
                    resolve();
                };

                updateRequest.onerror = () => {
                    reject(updateRequest.error);
                };
            } else {
                resolve();
            }
        };

        request.onerror = () => {
            reject(request.error);
        };
    });
}

// 同步数据到服务器（模拟）
async function syncToServer(storeName, data) {
    // 实际应用中，这里应该调用真实的API
    console.log(`正在同步${storeName}数据到服务器:`, data);

    // 模拟网络请求
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            // 模拟成功
            if (Math.random() > 0.1) {  // 90%成功率
                console.log(`${storeName}数据同步成功`);
                resolve({ success: true, data: data });
            } else {
                console.error(`${storeName}数据同步失败`);
                reject(new Error('同步失败'));
            }
        }, 500);  // 模拟网络延迟
    });
}

// 执行数据同步
async function performSync() {
    if (syncInProgress) {
        console.log('同步正在进行中，跳过本次同步');
        return;
    }

    if (!isOnline) {
        console.log('网络离线，无法同步');
        return;
    }

    syncInProgress = true;
    console.log('开始数据同步...');

    try {
        const stores = ['registrations', 'triages', 'prescriptions', 'dispenses'];
        let totalSynced = 0;
        let totalFailed = 0;

        for (const storeName of stores) {
            const unsyncedData = await getUnsyncedData(storeName);
            console.log(`${storeName}有${unsyncedData.length}条待同步数据`);

            for (const data of unsyncedData) {
                try {
                    await syncToServer(storeName, data);

                    // 同步成功，标记为已同步
                    const key = data.regNo || data.id;
                    await markAsSynced(storeName, key);
                    totalSynced++;
                } catch (err) {
                    console.error(`同步${storeName}数据失败:`, err);
                    totalFailed++;
                }
            }
        }

        console.log(`同步完成！成功：${totalSynced}条，失败：${totalFailed}条`);

        // 显示同步结果提示
        if (totalSynced > 0 || totalFailed > 0) {
            showSyncNotification(totalSynced, totalFailed);
        }

    } catch (err) {
        console.error('数据同步过程出错:', err);
    } finally {
        syncInProgress = false;
    }
}

// 显示同步通知
function showSyncNotification(synced, failed) {
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-white rounded-lg shadow-2xl p-4 z-50 border-l-4 ' +
        (failed === 0 ? 'border-green-500' : 'border-orange-500');
    notification.innerHTML = `
        <div class="flex items-start">
            <i class="fas fa-sync-alt text-${failed === 0 ? 'green' : 'orange'}-600 text-2xl mr-3"></i>
            <div>
                <h4 class="font-bold text-gray-800 mb-1">数据同步${failed === 0 ? '完成' : '部分完成'}</h4>
                <p class="text-sm text-gray-600">成功：${synced}条 ${failed > 0 ? `| 失败：${failed}条` : ''}</p>
            </div>
            <button onclick="this.parentElement.parentElement.remove()" class="ml-4 text-gray-400 hover:text-gray-600">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;

    document.body.appendChild(notification);

    // 5秒后自动消失
    setTimeout(() => {
        notification.remove();
    }, 5000);
}

// 显示离线状态指示器
function showOfflineIndicator() {
    let indicator = document.getElementById('offlineIndicator');
    if (!indicator) {
        indicator = document.createElement('div');
        indicator.id = 'offlineIndicator';
        indicator.className = 'fixed top-4 left-4 bg-red-600 text-white px-4 py-2 rounded-lg shadow-lg z-50 flex items-center';
        indicator.innerHTML = `
            <i class="fas fa-wifi-slash mr-2 pulse"></i>
            <span class="font-bold">离线模式</span>
            <span class="ml-2 text-sm opacity-90">(数据将在网络恢复后自动同步)</span>
        `;
        document.body.appendChild(indicator);
    }
}

// 隐藏离线状态指示器
function hideOfflineIndicator() {
    const indicator = document.getElementById('offlineIndicator');
    if (indicator) {
        indicator.remove();
    }
}

// 监听网络状态变化
window.addEventListener('online', async () => {
    console.log('网络已恢复');
    isOnline = true;
    hideOfflineIndicator();

    // 显示恢复通知
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-green-600 text-white px-6 py-3 rounded-lg shadow-2xl z-50 flex items-center';
    notification.innerHTML = `
        <i class="fas fa-wifi mr-3 text-2xl"></i>
        <span class="font-bold">网络已恢复，正在同步数据...</span>
    `;
    document.body.appendChild(notification);

    // 执行同步
    await performSync();

    // 移除通知
    setTimeout(() => {
        notification.remove();
    }, 3000);
});

window.addEventListener('offline', () => {
    console.log('网络已断开');
    isOnline = false;
    showOfflineIndicator();

    // 显示离线提示
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-orange-600 text-white px-6 py-3 rounded-lg shadow-2xl z-50 flex items-center';
    notification.innerHTML = `
        <i class="fas fa-exclamation-triangle mr-3 text-2xl"></i>
        <span class="font-bold">网络已断开，进入离线模式</span>
    `;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 5000);
});

// 页面加载时初始化
window.addEventListener('load', async () => {
    console.log('初始化离线应急系统...');

    // 初始化数据库
    await initOfflineDB();

    // 检查初始网络状态
    if (!isOnline) {
        showOfflineIndicator();
    }

    // 如果在线，检查是否有未同步数据
    if (isOnline) {
        const stores = ['registrations', 'triages', 'prescriptions', 'dispenses'];
        let hasUnsyncedData = false;

        for (const storeName of stores) {
            const unsynced = await getUnsyncedData(storeName);
            if (unsynced.length > 0) {
                hasUnsyncedData = true;
                break;
            }
        }

        if (hasUnsyncedData) {
            console.log('发现未同步数据，准备同步...');
            // 延迟1秒后开始同步，确保页面完全加载
            setTimeout(() => {
                performSync();
            }, 1000);
        }
    }

    // 定期检查并同步（每5分钟）
    setInterval(() => {
        if (isOnline && !syncInProgress) {
            performSync();
        }
    }, 5 * 60 * 1000);

    console.log('离线应急系统已就绪');
});

// 导出函数供其他模块使用
window.OfflineSync = {
    saveData: saveOfflineData,
    getUnsyncedData: getUnsyncedData,
    performSync: performSync,
    isOnline: () => isOnline
};

// 集成到现有系统 - 包装localStorage操作
const originalSetItem = localStorage.setItem.bind(localStorage);
localStorage.setItem = function(key, value) {
    // 先保存到localStorage
    originalSetItem(key, value);

    // 如果是重要数据，同时保存到IndexedDB
    if (key === 'freeClinicRecords') {
        try {
            const records = JSON.parse(value);
            records.forEach(record => {
                saveOfflineData('registrations', record);
            });
        } catch (err) {
            console.error('保存登记数据到离线数据库失败:', err);
        }
    } else if (key === 'triageHistory') {
        try {
            const records = JSON.parse(value);
            records.forEach(record => {
                saveOfflineData('triages', record);
            });
        } catch (err) {
            console.error('保存分诊数据到离线数据库失败:', err);
        }
    } else if (key === 'prescriptionRecords') {
        try {
            const records = JSON.parse(value);
            records.forEach(record => {
                saveOfflineData('prescriptions', record);
            });
        } catch (err) {
            console.error('保存处方数据到离线数据库失败:', err);
        }
    } else if (key === 'dispenseRecords') {
        try {
            const records = JSON.parse(value);
            records.forEach(record => {
                saveOfflineData('dispenses', record);
            });
        } catch (err) {
            console.error('保存发药数据到离线数据库失败:', err);
        }
    }
};

console.log('离线应急方案已加载');
