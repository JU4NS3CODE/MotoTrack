import {
    state,
    loadState,
    saveState,
    exportBackupJSON,
    importBackupJSON,
    resetToFactoryData
} from './state.js';
import { formatDateISO, getTodayLocal, getUrgentTasks } from './calculator.js';
import {
    updateNotificationUI,
    requestBrowserNotifications,
    checkAndTriggerAlerts,
    openGoogleCalendarTask,
    downloadTaskICS,
    openGoogleCalendarWeeklyOdo,
    downloadWeeklyOdoICS,
    downloadAllUpcomingICS
} from './alerts.js';
import {
    openModal,
    closeModal,
    renderAll,
    renderHeaderTelemetry,
    renderBreakInAndWarranty,
    renderMaintenanceList,
    renderCalendar,
    selectCalendarDate,
    renderTorqueTable,
    renderTripChecklist,
    renderHistoryTab
} from './ui.js';

let deferredInstallPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    const btn = document.getElementById('btnInstallPwa');
    if (btn) {
        btn.classList.remove('hidden');
        btn.classList.add('flex');
    }
});

window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    document.getElementById('btnInstallPwa')?.classList.add('hidden');
});

async function triggerInstallPwa() {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    document.getElementById('btnInstallPwa')?.classList.add('hidden');
}

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(() => console.log('MotoTrack PWA lista'))
            .catch((err) => console.error('Error registrando SW:', err));
    });
}

function toggleWarrantyRevision(index) {
    state.userBike.revisionesGarantia[index] = !state.userBike.revisionesGarantia[index];
    saveState();
    renderBreakInAndWarranty();
}

function setFilterStatus(status) {
    state.currentFilterStatus = (state.currentFilterStatus === status) ? 'todos' : status;
    document.getElementById('statusFilter').value = 'todos';
    renderMaintenanceList();
}

function switchTab(tabName) {
    state.currentTab = tabName;
    document.querySelectorAll('.tab-pane').forEach(el => el.classList.add('hidden'));

    ['Mantenimientos', 'Calendario', 'Manual', 'Historial'].forEach(t => {
        const btn = document.getElementById(`tabBtn${t}`);
        if (btn) {
            btn.className = "py-3 px-5 text-sm font-bold border-b-2 border-transparent text-gray-400 hover:text-white flex items-center space-x-2 whitespace-nowrap transition";
        }
    });

    const capitalized = tabName.charAt(0).toUpperCase() + tabName.slice(1);
    const activeBtn = document.getElementById(`tabBtn${capitalized}`);
    if (activeBtn) {
        activeBtn.className = "py-3 px-5 text-sm font-bold border-b-2 border-ttr-lime text-ttr-lime flex items-center space-x-2 whitespace-nowrap transition";
    }

    document.getElementById(`tabContent${capitalized}`)?.classList.remove('hidden');

    if (tabName === 'calendario') renderCalendar();
    if (tabName === 'historial') renderHistoryTab();
}

function changeMonth(delta) {
    state.calendarMonth += delta;
    if (state.calendarMonth < 0) {
        state.calendarMonth = 11;
        state.calendarYear--;
    } else if (state.calendarMonth > 11) {
        state.calendarMonth = 0;
        state.calendarYear++;
    }
    renderCalendar();
}

function goToCurrentMonth() {
    const now = new Date();
    state.calendarYear = now.getFullYear();
    state.calendarMonth = now.getMonth();
    renderCalendar();
}

function toggleTripCheckitem(idx) {
    state.tripChecklistState[idx] = !state.tripChecklistState[idx];
    saveState();
    renderTripChecklist();
}

function resetTripChecklist() {
    state.tripChecklistState = {};
    saveState();
    renderTripChecklist();
}

function deleteServiceLog(logId) {
    state.serviceLogs = state.serviceLogs.filter(l => l.id !== logId);
    saveState();
    renderHistoryTab();
    renderMaintenanceList();
}

function openLogServiceModal(taskId) {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return;

    document.getElementById('modalTaskId').value = task.id;
    document.getElementById('modalLogTitle').textContent = `Registrar: ${task.nombre}`;
    document.getElementById('modalLogCategory').textContent = task.categoria;
    document.getElementById('modalLogKm').value = state.userBike.odometroActual;
    document.getElementById('modalLogDate').value = formatDateISO(getTodayLocal());
    document.getElementById('modalLogCost').value = task.costoEstimado || 0;
    document.getElementById('modalLogShop').value = '';
    document.getElementById('modalLogNotes').value = '';

    openModal('modalLogService');
}

function saveServiceLog(e) {
    e.preventDefault();
    const taskId = document.getElementById('modalTaskId').value;
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return;

    const date = document.getElementById('modalLogDate').value;
    const km = parseInt(document.getElementById('modalLogKm').value);
    const cost = parseFloat(document.getElementById('modalLogCost').value) || 0;
    const shop = document.getElementById('modalLogShop').value;
    const notes = document.getElementById('modalLogNotes').value;

    task.ultimoKm = km;
    task.ultimaFecha = date;

    if (km > state.userBike.odometroActual) {
        state.userBike.odometroActual = km;
        state.odometerHistory.push({ fecha: date, km, nota: `Actualizado por mantenimiento: ${task.nombre}` });
    }

    state.serviceLogs.push({
        id: 'log_' + Date.now(),
        taskId: task.id,
        taskNombre: task.nombre,
        categoria: task.categoria,
        fecha: date,
        km,
        costo: cost,
        taller: shop,
        notas: notes
    });

    saveState();
    closeModal('modalLogService');
    renderHeaderTelemetry();
    renderBreakInAndWarranty();
    renderMaintenanceList();
    if (state.currentTab === 'calendario') renderCalendar();
}

function openOdometerModal() {
    document.getElementById('modalOdoInput').value = state.userBike.odometroActual;
    document.getElementById('modalOdoDate').value = formatDateISO(getTodayLocal());
    document.getElementById('modalOdoNote').value = '';
    openModal('modalOdometer');
}

function saveOdometerLog(e) {
    e.preventDefault();
    const km = parseInt(document.getElementById('modalOdoInput').value);
    const date = document.getElementById('modalOdoDate').value;
    const note = document.getElementById('modalOdoNote').value;

    state.userBike.odometroActual = km;
    state.odometerHistory.push({ fecha: date, km, nota: note || 'Lectura manual de odómetro' });

    saveState();
    closeModal('modalOdometer');
    renderHeaderTelemetry();
    renderBreakInAndWarranty();
    renderMaintenanceList();
    if (state.currentTab === 'calendario') renderCalendar();

    if (getUrgentTasks().length > 0 && 'Notification' in window && Notification.permission === 'granted') {
        checkAndTriggerAlerts(true);
    }
}

function openBikeConfigModal() {
    if (state.userBike.condicion === 'nueva') document.getElementById('condNueva').checked = true;
    else document.getElementById('condUsada').checked = true;

    document.getElementById('configPurchaseDate').value = state.userBike.fechaCompra || "2026-09-08";
    document.getElementById('configPlate').value = state.userBike.placa || "";
    document.getElementById('configInitialOdo').value = state.userBike.odometroInicial || 0;
    document.getElementById('configManualAvg').value = state.userBike.promedioKmDiaManual || "";

    openModal('modalBikeConfig');
}

function saveBikeConfig(e) {
    e.preventDefault();
    state.userBike.condicion = document.getElementById('condNueva').checked ? 'nueva' : 'usada';
    state.userBike.fechaCompra = document.getElementById('configPurchaseDate').value;
    state.userBike.placa = document.getElementById('configPlate').value.trim();
    state.userBike.odometroInicial = parseInt(document.getElementById('configInitialOdo').value) || 0;

    const manualAvg = parseFloat(document.getElementById('configManualAvg').value);
    state.userBike.promedioKmDiaManual = isNaN(manualAvg) ? null : manualAvg;

    saveState();
    closeModal('modalBikeConfig');
    renderHeaderTelemetry();
    renderBreakInAndWarranty();
    renderMaintenanceList();
}

function openNewTaskModal() {
    document.getElementById('newTaskName').value = '';
    document.getElementById('newTaskIntervalKm').value = '';
    document.getElementById('newTaskIntervalDays').value = '';
    document.getElementById('newTaskCost').value = '';
    document.getElementById('newTaskTechnicalNote').value = '';
    openModal('modalNewTask');
}

function saveNewCustomTask(e) {
    e.preventDefault();
    state.tasks.push({
        id: 'cust_' + Date.now(),
        nombre: document.getElementById('newTaskName').value,
        categoria: document.getElementById('newTaskCategory').value,
        intervaloKm: parseInt(document.getElementById('newTaskIntervalKm').value) || null,
        intervaloDias: parseInt(document.getElementById('newTaskIntervalDays').value) || null,
        notaTecnica: document.getElementById('newTaskTechnicalNote').value || 'Mantenimiento personalizado creado por el usuario.',
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: parseFloat(document.getElementById('newTaskCost').value) || 0
    });

    saveState();
    closeModal('modalNewTask');
    renderMaintenanceList();
}

function openAlertsModal() {
    document.getElementById('alertUmbralKm').value = state.alertsConfig.umbralKm;
    document.getElementById('alertUmbralDias').value = state.alertsConfig.umbralDias;
    document.getElementById('alertDiaSemanal').value = state.alertsConfig.diaSemanal;
    document.getElementById('alertHoraSemanal').value = state.alertsConfig.horaSemanal;
    updateNotificationUI();
    openModal('modalAlerts');
}

function saveAlertsConfig(e) {
    e.preventDefault();
    state.alertsConfig.umbralKm = Math.max(50, parseInt(document.getElementById('alertUmbralKm').value) || 300);
    state.alertsConfig.umbralDias = Math.max(1, parseInt(document.getElementById('alertUmbralDias').value) || 7);
    state.alertsConfig.diaSemanal = document.getElementById('alertDiaSemanal').value;
    state.alertsConfig.horaSemanal = document.getElementById('alertHoraSemanal').value || "18:00";

    saveState();
    renderMaintenanceList();
    updateNotificationUI();
    closeModal('modalAlerts');
}

// Puente global para los botones del HTML
Object.assign(window, {
    triggerInstallPwa,
    openAlertsModal,
    saveAlertsConfig,
    requestBrowserNotifications,
    checkAndTriggerAlerts,
    openGoogleCalendarTask,
    downloadTaskICS,
    openGoogleCalendarWeeklyOdo,
    downloadWeeklyOdoICS,
    downloadAllUpcomingICS,
    openBikeConfigModal,
    saveBikeConfig,
    openOdometerModal,
    saveOdometerLog,
    openLogServiceModal,
    saveServiceLog,
    openNewTaskModal,
    saveNewCustomTask,
    closeModal,
    toggleWarrantyRevision,
    setFilterStatus,
    switchTab,
    renderMaintenanceList,
    filterTorqueTable: renderTorqueTable,
    changeMonth,
    goToCurrentMonth,
    selectCalendarDate,
    toggleTripCheckitem,
    resetTripChecklist,
    deleteServiceLog,
    exportBackupJSON: () => exportBackupJSON(formatDateISO(getTodayLocal())),
    importBackupJSON,
    resetToFactoryData
});

document.addEventListener('DOMContentLoaded', () => {
    loadState();
    renderAll();
    checkAndTriggerAlerts(false);
});