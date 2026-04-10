// 义诊药房进销存系统 JavaScript

// 全局变量
let inventory = [];
let inboundRecords = [];
let transferRecords = [];
let dispenseRecords = [];
let currentDispensePatient = null;
let dispenseQrStream = null;

// 组方数据库（与医生端保持一致）
const formulaDatabase = [
    { id: 'FG001', name: '妇科三法-月经前期', pharmacy: 'tcm', threshold: 10 },
    { id: 'FG002', name: '妇科三法-月经期', pharmacy: 'tcm', threshold: 10 },
    { id: 'FG003', name: '妇科三法-月经后期', pharmacy: 'tcm', threshold: 10 },
    { id: 'FM001', name: '男性扶阳三法-前期', pharmacy: 'tcm', threshold: 8 },
    { id: 'FM002', name: '男性扶阳三法-中期', pharmacy: 'tcm', threshold: 8 },
    { id: 'FD001', name: '健脾消食方', pharmacy: 'tcm', threshold: 15 },
    { id: 'FD002', name: '温中散寒方', pharmacy: 'tcm', threshold: 15 },
    { id: 'FD003', name: '胃肠动力药', pharmacy: 'western', threshold: 20 },
    { id: 'FR001', name: '宣肺止咳方', pharmacy: 'tcm', threshold: 15 },
    { id: 'FR002', name: '止咳糖浆', pharmacy: 'western', threshold: 20 }
];

// 页面初始化
window.onload = function() {
    initializeInventory();
    updateTime();
    setInterval(updateTime, 1000);
    loadAllData();
    renderInventoryTable();
    populateInboundForm();
    populateTransferForm();
    updateStatistics();
    document.getElementById('inboundForm').addEventListener('submit', handleInbound);
    document.getElementById('transferForm').addEventListener('submit', handleTransfer);
};

// 更新时间
function updateTime() {
    const now = new Date();
    document.getElementById('currentTime').textContent = now.toLocaleTimeString('zh-CN');
    document.getElementById('currentDate').textContent = now.toLocaleDateString('zh-CN');
}

// 初始化库存
function initializeInventory() {
    const stored = localStorage.getItem('pharmacyInventory');
    if (stored) {
        inventory = JSON.parse(stored);
    } else {
        // 初始化空库存
        inventory = formulaDatabase.map(formula => ({
            formulaId: formula.id,
            formulaName: formula.name,
            pharmacy: formula.pharmacy,
            warehouseStock: 0,  // 总仓库存
            clinicStock: 0,     // 义诊地库存
            todayDispensed: 0,  // 今日已发
            threshold: formula.threshold  // 预警阈值
        }));
        saveInventory();
    }
}

// 保存库存
function saveInventory() {
    localStorage.setItem('pharmacyInventory', JSON.stringify(inventory));
}

// 加载所有数据
function loadAllData() {
    inboundRecords = JSON.parse(localStorage.getItem('inboundRecords') || '[]');
    transferRecords = JSON.parse(localStorage.getItem('transferRecords') || '[]');
    dispenseRecords = JSON.parse(localStorage.getItem('dispenseRecords') || '[]');
}

// 切换标签页
function switchTab(tab) {
    // 更新标签按钮样式
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('text-teal-700', 'border-teal-700', 'bg-teal-50', 'border-b-4');
        btn.classList.add('text-gray-600');
    });

    const activeBtn = document.getElementById('tab' + tab.charAt(0).toUpperCase() + tab.slice(1));
    activeBtn.classList.remove('text-gray-600');
    activeBtn.classList.add('text-teal-700', 'border-teal-700', 'bg-teal-50', 'border-b-4');

    // 切换面板
    document.querySelectorAll('.tab-panel').forEach(panel => {
        panel.classList.add('hidden');
    });
    document.getElementById('panel' + tab.charAt(0).toUpperCase() + tab.slice(1)).classList.remove('hidden');

    // 刷新对应页面数据
    if (tab === 'inventory') {
        renderInventoryTable();
    } else if (tab === 'inbound') {
        renderInboundHistory();
    } else if (tab === 'dispense') {
        renderDispenseHistory();
    } else if (tab === 'transfer') {
        renderTransferHistory();
    } else if (tab === 'report') {
        renderReports();
    }
}

// 渲染库存表格
function renderInventoryTable() {
    const tbody = document.getElementById('inventoryTableBody');
    tbody.innerHTML = inventory.map(item => {
        const status = item.clinicStock === 0 ? 'out-of-stock' :
                      item.clinicStock <= item.threshold ? 'low-stock' : '';
        const statusText = item.clinicStock === 0 ? '已售罄' :
                          item.clinicStock <= item.threshold ? '库存不足' : '正常';
        const statusColor = item.clinicStock === 0 ? 'red' :
                           item.clinicStock <= item.threshold ? 'orange' : 'green';

        return `
            <tr class="border-b hover:bg-gray-50 ${status}">
                <td class="px-4 py-3 font-mono text-sm font-bold text-gray-800">${item.formulaId}</td>
                <td class="px-4 py-3 text-sm">${item.formulaName}</td>
                <td class="px-4 py-3 text-center font-bold text-blue-700">${item.warehouseStock}</td>
                <td class="px-4 py-3 text-center font-bold text-green-700">${item.clinicStock}</td>
                <td class="px-4 py-3 text-center text-gray-600">${item.todayDispensed}</td>
                <td class="px-4 py-3 text-center text-gray-600">${item.threshold}</td>
                <td class="px-4 py-3 text-center">
                    <span class="px-3 py-1 bg-${statusColor}-100 text-${statusColor}-700 rounded-full text-xs font-semibold">
                        ${statusText}
                    </span>
                </td>
                <td class="px-4 py-3 text-center">
                    <button onclick="quickTransfer('${item.formulaId}')" class="text-blue-600 hover:text-blue-800 text-sm mr-2">
                        <i class="fas fa-truck"></i> 配送
                    </button>
                </td>
            </tr>
        `;
    }).join('');

    updateStatistics();
}

// 更新统计数据
function updateStatistics() {
    const totalWarehouse = inventory.reduce((sum, item) => sum + item.warehouseStock, 0);
    const totalClinic = inventory.reduce((sum, item) => sum + item.clinicStock, 0);
    const totalDispensed = inventory.reduce((sum, item) => sum + item.todayDispensed, 0);
    const lowStockCount = inventory.filter(item => item.clinicStock <= item.threshold && item.clinicStock > 0).length;

    document.getElementById('totalWarehouseStock').textContent = totalWarehouse;
    document.getElementById('totalClinicStock').textContent = totalClinic;
    document.getElementById('todayDispensed').textContent = totalDispensed;
    document.getElementById('lowStockCount').textContent = lowStockCount;
}

// 填充入库表单
function populateInboundForm() {
    const select = document.getElementById('inboundFormulaId');
    select.innerHTML = '<option value="">请选择</option>' +
        formulaDatabase.map(f => `<option value="${f.id}">${f.id} - ${f.name}</option>`).join('');

    // 设置默认日期为今天
    document.getElementById('inboundDate').valueAsDate = new Date();
}

// 处理入库
function handleInbound(e) {
    e.preventDefault();

    const formulaId = document.getElementById('inboundFormulaId').value;
    const quantity = parseInt(document.getElementById('inboundQuantity').value);
    const date = document.getElementById('inboundDate').value;
    const notes = document.getElementById('inboundNotes').value;

    // 更新库存
    const item = inventory.find(i => i.formulaId === formulaId);
    if (item) {
        item.warehouseStock += quantity;
    }

    // 记录入库
    const record = {
        id: Date.now(),
        formulaId: formulaId,
        formulaName: item.formulaName,
        quantity: quantity,
        date: date,
        timestamp: new Date().toLocaleString('zh-CN'),
        notes: notes,
        operator: document.getElementById('staffName').textContent
    };

    inboundRecords.unshift(record);
    localStorage.setItem('inboundRecords', JSON.stringify(inboundRecords));

    saveInventory();
    renderInventoryTable();
    renderInboundHistory();

    alert(`入库成功！\n组方：${item.formulaName}\n数量：${quantity}`);

    // 重置表单
    document.getElementById('inboundForm').reset();
    document.getElementById('inboundDate').valueAsDate = new Date();
}

// 渲染入库历史
function renderInboundHistory() {
    const container = document.getElementById('inboundHistory');
    if (inboundRecords.length === 0) {
        container.innerHTML = '<p class="text-gray-500 text-sm text-center py-4">暂无入库记录</p>';
        return;
    }

    container.innerHTML = inboundRecords.slice(0, 20).map(record => `
        <div class="bg-gray-50 rounded-lg p-3 border border-gray-200">
            <div class="flex justify-between items-start">
                <div>
                    <strong class="text-gray-800">${record.formulaId}</strong>
                    <span class="text-gray-600 ml-2">${record.formulaName}</span>
                </div>
                <span class="text-blue-700 font-bold">+${record.quantity}</span>
            </div>
            <div class="text-xs text-gray-600 mt-1">
                ${record.timestamp} · ${record.operator}
                ${record.notes ? ` · ${record.notes}` : ''}
            </div>
        </div>
    `).join('');
}

// 填充配送表单
function populateTransferForm() {
    const container = document.getElementById('transferFormulaList');
    container.innerHTML = inventory.map(item => `
        <div class="border-2 border-gray-300 rounded-lg p-3 hover:border-indigo-500">
            <label class="flex items-start cursor-pointer">
                <input type="checkbox" name="transferFormula" value="${item.formulaId}" class="mr-3 mt-1" onchange="updateTransferQuantity('${item.formulaId}')">
                <div class="flex-1">
                    <div class="font-bold text-gray-800">${item.formulaId}</div>
                    <div class="text-sm text-gray-600 mb-2">${item.formulaName}</div>
                    <div class="text-xs text-gray-500">总仓：<strong class="text-blue-700">${item.warehouseStock}</strong> | 义诊地：<strong class="text-green-700">${item.clinicStock}</strong></div>
                    <div class="mt-2 flex items-center gap-2">
                        <label class="text-xs text-gray-600">配送数量：</label>
                        <input type="number" id="transferQty_${item.formulaId}" min="1" max="${item.warehouseStock}" value="10" class="w-20 px-2 py-1 border border-gray-300 rounded text-sm" disabled>
                    </div>
                </div>
            </label>
        </div>
    `).join('');
}

// 更新配送数量输入框状态
function updateTransferQuantity(formulaId) {
    const checkbox = document.querySelector(`input[value="${formulaId}"]`);
    const input = document.getElementById(`transferQty_${formulaId}`);
    input.disabled = !checkbox.checked;
}

// 处理配送
function handleTransfer(e) {
    e.preventDefault();

    const checked = Array.from(document.querySelectorAll('input[name="transferFormula"]:checked'));
    if (checked.length === 0) {
        alert('请至少选择一个组方');
        return;
    }

    const transfers = [];
    let hasError = false;

    checked.forEach(checkbox => {
        const formulaId = checkbox.value;
        const qtyInput = document.getElementById(`transferQty_${formulaId}`);
        const quantity = parseInt(qtyInput.value) || 0;

        if (quantity <= 0) {
            alert(`${formulaId}的配送数量必须大于0`);
            hasError = true;
            return;
        }

        const item = inventory.find(i => i.formulaId === formulaId);
        if (item.warehouseStock < quantity) {
            alert(`${formulaId}总仓库存不足！当前库存：${item.warehouseStock}`);
            hasError = true;
            return;
        }

        transfers.push({
            formulaId: formulaId,
            formulaName: item.formulaName,
            quantity: quantity
        });
    });

    if (hasError) return;

    // 执行配送
    transfers.forEach(transfer => {
        const item = inventory.find(i => i.formulaId === transfer.formulaId);
        item.warehouseStock -= transfer.quantity;
        item.clinicStock += transfer.quantity;
    });

    // 记录配送
    const record = {
        id: Date.now(),
        transfers: transfers,
        totalQuantity: transfers.reduce((sum, t) => sum + t.quantity, 0),
        timestamp: new Date().toLocaleString('zh-CN'),
        operator: document.getElementById('staffName').textContent,
        location: document.getElementById('clinicLocation').textContent
    };

    transferRecords.unshift(record);
    localStorage.setItem('transferRecords', JSON.stringify(transferRecords));

    saveInventory();
    renderInventoryTable();
    renderTransferHistory();
    populateTransferForm();

    alert(`配送成功！\n共配送${transfers.length}种组方，合计${record.totalQuantity}份`);
}

// 快速配送
function quickTransfer(formulaId) {
    const item = inventory.find(i => i.formulaId === formulaId);
    if (!item) return;

    if (item.warehouseStock === 0) {
        alert('总仓库存为0，无法配送');
        return;
    }

    const quantity = prompt(`请输入${item.formulaName}(${formulaId})的配送数量\n当前总仓库存：${item.warehouseStock}`, '10');
    if (!quantity) return;

    const qty = parseInt(quantity);
    if (qty <= 0 || qty > item.warehouseStock) {
        alert('配送数量无效');
        return;
    }

    item.warehouseStock -= qty;
    item.clinicStock += qty;

    const record = {
        id: Date.now(),
        transfers: [{
            formulaId: formulaId,
            formulaName: item.formulaName,
            quantity: qty
        }],
        totalQuantity: qty,
        timestamp: new Date().toLocaleString('zh-CN'),
        operator: document.getElementById('staffName').textContent,
        location: document.getElementById('clinicLocation').textContent
    };

    transferRecords.unshift(record);
    localStorage.setItem('transferRecords', JSON.stringify(transferRecords));

    saveInventory();
    renderInventoryTable();

    alert(`配送成功！`);
}

// 渲染配送历史
function renderTransferHistory() {
    const container = document.getElementById('transferHistory');
    if (transferRecords.length === 0) {
        container.innerHTML = '<p class="text-gray-500 text-sm text-center py-4">暂无配送记录</p>';
        return;
    }

    container.innerHTML = transferRecords.slice(0, 20).map(record => `
        <div class="bg-gray-50 rounded-lg p-3 border border-gray-200">
            <div class="flex justify-between items-start mb-2">
                <strong class="text-indigo-700">配送${record.transfers.length}种组方</strong>
                <span class="text-green-700 font-bold">共${record.totalQuantity}份</span>
            </div>
            <div class="text-sm text-gray-700 mb-1">
                ${record.transfers.map(t => `${t.formulaId}(${t.quantity})`).join(' · ')}
            </div>
            <div class="text-xs text-gray-600">
                ${record.timestamp} · ${record.operator} · ${record.location}
            </div>
        </div>
    `).join('');
}

// 启动配药扫码
async function startDispenseCamera() {
    try {
        const video = document.getElementById('dispenseQrVideo');
        dispenseQrStream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'environment' }
        });
        video.srcObject = dispenseQrStream;
        video.play();

        document.getElementById('startDispenseCameraBtn').classList.add('hidden');
        document.getElementById('stopDispenseCameraBtn').classList.remove('hidden');
        document.getElementById('dispenseCameraPreview').classList.remove('hidden');

        scanDispenseQRCode();
    } catch (err) {
        console.error('摄像头启动失败:', err);
        alert('无法启动摄像头');
    }
}

// 停止配药扫码
function stopDispenseCamera() {
    if (dispenseQrStream) {
        dispenseQrStream.getTracks().forEach(track => track.stop());
        dispenseQrStream = null;
    }
    document.getElementById('startDispenseCameraBtn').classList.remove('hidden');
    document.getElementById('stopDispenseCameraBtn').classList.add('hidden');
    document.getElementById('dispenseCameraPreview').classList.add('hidden');
}

// 扫描配药二维码
function scanDispenseQRCode() {
    const video = document.getElementById('dispenseQrVideo');
    const canvas = document.getElementById('dispenseQrCanvas');
    const ctx = canvas.getContext('2d');

    if (video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height);

        if (code) {
            console.log('扫描到处方二维码:', code.data);
            handleDispenseQRData(code.data);
            stopDispenseCamera();
            return;
        }
    }

    if (dispenseQrStream) {
        requestAnimationFrame(scanDispenseQRCode);
    }
}

// 处理配药二维码
function handleDispenseQRData(qrData) {
    try {
        const patient = JSON.parse(qrData);

        // 检查是否有处方
        if (!patient.prescription) {
            alert('该患者尚未开具处方');
            return;
        }

        loadDispenseInfo(patient);
    } catch (err) {
        console.error('二维码解析失败:', err);
        alert('无效的处方二维码');
    }
}

// 手动搜索处方章号
function searchByStamp() {
    const stampNo = document.getElementById('manualStampNo').value.trim();
    if (!stampNo) {
        alert('请输入处方章号');
        return;
    }

    const prescriptions = JSON.parse(localStorage.getItem('prescriptionRecords') || '[]');
    const patient = prescriptions.find(p => p.prescription && p.prescription.stamp === stampNo);

    if (patient) {
        loadDispenseInfo(patient);
    } else {
        alert('未找到该处方');
    }
}

// 加载配药信息
function loadDispenseInfo(patient) {
    currentDispensePatient = patient;

    const prescription = patient.prescription;

    document.getElementById('dispenseName').textContent = patient.name;
    document.getElementById('dispenseQueueNo').textContent = patient.queueNumber || patient.regNo;
    document.getElementById('dispenseFormulaId').textContent = prescription.formulaId;
    document.getElementById('dispenseFormulaName').textContent = prescription.formulaName;
    document.getElementById('dispensePharmacy').textContent = prescription.pharmacy === 'tcm' ? '中药房' : '西药房';
    document.getElementById('dispenseDoctor').textContent = prescription.doctor;

    // 检查库存
    const item = inventory.find(i => i.formulaId === prescription.formulaId);
    const stockResult = document.getElementById('stockCheckResult');

    if (!item || item.clinicStock === 0) {
        stockResult.innerHTML = `
            <div class="bg-red-100 border-2 border-red-500 rounded-lg p-4 text-center">
                <i class="fas fa-times-circle text-red-600 text-4xl mb-2"></i>
                <p class="font-bold text-red-700 text-lg">库存不足，无法发药</p>
                <p class="text-sm text-red-600 mt-1">请改为诊断咨询服务</p>
            </div>
        `;
        document.getElementById('confirmDispenseBtn').disabled = true;
        document.getElementById('confirmDispenseBtn').classList.add('bg-gray-400', 'cursor-not-allowed');
        document.getElementById('confirmDispenseBtn').classList.remove('bg-green-600', 'hover:bg-green-700');
    } else {
        stockResult.innerHTML = `
            <div class="bg-green-100 border-2 border-green-500 rounded-lg p-4">
                <i class="fas fa-check-circle text-green-600 text-3xl mb-2"></i>
                <p class="font-bold text-green-700">库存充足，可以发药</p>
                <p class="text-sm text-gray-700 mt-1">当前库存：<strong class="text-green-700 text-lg">${item.clinicStock}</strong> 份</p>
            </div>
        `;
        document.getElementById('confirmDispenseBtn').disabled = false;
        document.getElementById('confirmDispenseBtn').classList.remove('bg-gray-400', 'cursor-not-allowed');
        document.getElementById('confirmDispenseBtn').classList.add('bg-green-600', 'hover:bg-green-700');
    }

    document.getElementById('dispenseInfoCard').classList.remove('hidden');
}

// 取消配药
function cancelDispense() {
    currentDispensePatient = null;
    document.getElementById('dispenseInfoCard').classList.add('hidden');
    document.getElementById('manualStampNo').value = '';
}

// 确认发药
function confirmDispense() {
    if (!currentDispensePatient || !currentDispensePatient.prescription) return;

    const prescription = currentDispensePatient.prescription;
    const item = inventory.find(i => i.formulaId === prescription.formulaId);

    if (!item || item.clinicStock === 0) {
        alert('库存不足，无法发药');
        return;
    }

    // 减少库存
    item.clinicStock -= 1;
    item.todayDispensed += 1;

    // 记录发药
    const record = {
        id: Date.now(),
        patientName: currentDispensePatient.name,
        queueNumber: currentDispensePatient.queueNumber || currentDispensePatient.regNo,
        formulaId: prescription.formulaId,
        formulaName: prescription.formulaName,
        pharmacy: prescription.pharmacy,
        doctor: prescription.doctor,
        timestamp: new Date().toLocaleString('zh-CN'),
        operator: document.getElementById('staffName').textContent
    };

    dispenseRecords.unshift(record);
    localStorage.setItem('dispenseRecords', JSON.stringify(dispenseRecords));

    saveInventory();
    renderInventoryTable();
    renderDispenseHistory();

    // 检查是否售罄，显示提醒
    if (item.clinicStock === 0) {
        alert(`发药成功！\n\n⚠️ 警告：${item.formulaName}已售罄\n请停止发药，改为诊断咨询服务`);
    } else if (item.clinicStock <= item.threshold) {
        alert(`发药成功！\n\n⚠️ 提醒：${item.formulaName}库存不足（剩余${item.clinicStock}份）\n建议尽快补货`);
    } else {
        alert('发药成功！');
    }

    cancelDispense();
}

// 渲染发药历史
function renderDispenseHistory() {
    const container = document.getElementById('dispenseHistory');
    const today = new Date().toLocaleDateString('zh-CN');
    const todayRecords = dispenseRecords.filter(r => r.timestamp.startsWith(today));

    if (todayRecords.length === 0) {
        container.innerHTML = '<p class="text-gray-500 text-sm text-center py-4">今日暂无发药记录</p>';
        return;
    }

    container.innerHTML = todayRecords.map(record => `
        <div class="bg-gray-50 rounded-lg p-3 border border-gray-200">
            <div class="flex justify-between items-start">
                <div>
                    <strong class="text-gray-800">${record.patientName}</strong>
                    <span class="text-gray-600 ml-2">${record.queueNumber}</span>
                </div>
                <span class="text-purple-700 font-bold">${record.formulaId}</span>
            </div>
            <div class="text-sm text-gray-700 mt-1">${record.formulaName}</div>
            <div class="text-xs text-gray-600 mt-1">
                ${record.timestamp} · ${record.operator} · 开方医生：${record.doctor}
            </div>
        </div>
    `).join('');
}

// 渲染报表
function renderReports() {
    const today = new Date().toLocaleDateString('zh-CN');

    const todayInbound = inboundRecords.filter(r => r.timestamp.startsWith(today))
        .reduce((sum, r) => sum + r.quantity, 0);
    const todayTransfer = transferRecords.filter(r => r.timestamp.startsWith(today))
        .reduce((sum, r) => sum + r.totalQuantity, 0);
    const todayDispense = dispenseRecords.filter(r => r.timestamp.startsWith(today)).length;
    const todayRemain = inventory.reduce((sum, item) => sum + item.clinicStock, 0);

    document.getElementById('reportTodayInbound').textContent = todayInbound;
    document.getElementById('reportTodayTransfer').textContent = todayTransfer;
    document.getElementById('reportTodayDispense').textContent = todayDispense;
    document.getElementById('reportTodayRemain').textContent = todayRemain;

    // 低库存预警
    const lowStock = inventory.filter(item => item.clinicStock <= item.threshold);
    const lowStockContainer = document.getElementById('reportLowStock');

    if (lowStock.length === 0) {
        lowStockContainer.innerHTML = '<p class="text-gray-500 text-sm text-center py-4">暂无库存预警</p>';
    } else {
        lowStockContainer.innerHTML = lowStock.map(item => {
            const severity = item.clinicStock === 0 ? 'red' : 'orange';
            return `
                <div class="bg-${severity}-50 border border-${severity}-300 rounded-lg p-3 flex justify-between items-center">
                    <div>
                        <strong class="text-gray-800">${item.formulaId}</strong>
                        <span class="text-gray-600 ml-2">${item.formulaName}</span>
                    </div>
                    <div class="text-right">
                        <div class="text-${severity}-700 font-bold text-lg">${item.clinicStock}</div>
                        <div class="text-xs text-gray-600">预警值：${item.threshold}</div>
                    </div>
                </div>
            `;
        }).join('');
    }
}

// 导出报表
function exportReport() {
    const today = new Date().toLocaleDateString('zh-CN');
    let report = `义诊药房进销存报表\n日期：${today}\n\n`;

    report += `=== 库存汇总 ===\n`;
    inventory.forEach(item => {
        report += `${item.formulaId}\t${item.formulaName}\t总仓:${item.warehouseStock}\t义诊地:${item.clinicStock}\t今日已发:${item.todayDispensed}\n`;
    });

    report += `\n=== 今日发药记录 ===\n`;
    const todayDispense = dispenseRecords.filter(r => r.timestamp.startsWith(today));
    todayDispense.forEach(record => {
        report += `${record.timestamp}\t${record.patientName}\t${record.formulaId}\t${record.formulaName}\n`;
    });

    // 下载为文本文件
    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `义诊药房报表_${today}.txt`;
    link.href = url;
    link.click();

    alert('报表已导出');
}

// 刷新库存
function refreshInventory() {
    renderInventoryTable();
    alert('库存信息已刷新');
}
