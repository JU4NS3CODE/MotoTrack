import { INITIAL_TASKS_DATABASE } from './data/ttr200.js';

const now = new Date();

export const state = {
    userBike: {
        modelId: "AKT_TTR_200_EURO3",
        condicion: "nueva",
        fechaCompra: "2026-09-08",
        odometroActual: 0,
        odometroInicial: 0,
        placa: "",
        promedioKmDiaManual: null,
        revisionesGarantia: [false, false, false, false, false]
    },
    alertsConfig: {
        umbralKm: 300,
        umbralDias: 7,
        diaSemanal: "SU",
        horaSemanal: "18:00",
        ultimaNotificacionFecha: null
    },
    tasks: [],
    odometerHistory: [],
    serviceLogs: [],
    tripChecklistState: {},
    currentTab: "mantenimientos",
    currentFilterStatus: "todos",
    calendarYear: now.getFullYear(),
    calendarMonth: now.getMonth()
};

export function loadState() {
    try {
        const savedBike = localStorage.getItem('mototrack_userBike');
        if (savedBike) state.userBike = { ...state.userBike, ...JSON.parse(savedBike) };

        const savedTasks = localStorage.getItem('mototrack_tasks');
        if (savedTasks) state.tasks = JSON.parse(savedTasks);

        const savedOdoHistory = localStorage.getItem('mototrack_odoHistory');
        if (savedOdoHistory) state.odometerHistory = JSON.parse(savedOdoHistory);

        const savedLogs = localStorage.getItem('mototrack_logs');
        if (savedLogs) state.serviceLogs = JSON.parse(savedLogs);

        const savedChecklist = localStorage.getItem('mototrack_checklist');
        if (savedChecklist) state.tripChecklistState = JSON.parse(savedChecklist);

        const savedAlerts = localStorage.getItem('mototrack_alerts_config');
        if (savedAlerts) state.alertsConfig = { ...state.alertsConfig, ...JSON.parse(savedAlerts) };
    } catch (e) {
        console.error("Error al cargar localStorage:", e);
    }

    if (!state.tasks || state.tasks.length === 0) {
        state.tasks = JSON.parse(JSON.stringify(INITIAL_TASKS_DATABASE));
    }

    if (!state.odometerHistory || state.odometerHistory.length === 0) {
        state.odometerHistory = [{
            fecha: state.userBike.fechaCompra || "2026-09-08",
            km: state.userBike.odometroInicial || 0,
            nota: "Odómetro inicial de entrega"
        }];
    }
}

export function saveState() {
    localStorage.setItem('mototrack_userBike', JSON.stringify(state.userBike));
    localStorage.setItem('mototrack_tasks', JSON.stringify(state.tasks));
    localStorage.setItem('mototrack_odoHistory', JSON.stringify(state.odometerHistory));
    localStorage.setItem('mototrack_logs', JSON.stringify(state.serviceLogs));
    localStorage.setItem('mototrack_checklist', JSON.stringify(state.tripChecklistState));
    localStorage.setItem('mototrack_alerts_config', JSON.stringify(state.alertsConfig));
}

export function exportBackupJSON(todayStr) {
    const dataObj = {
        userBike: state.userBike,
        tasks: state.tasks,
        odometerHistory: state.odometerHistory,
        serviceLogs: state.serviceLogs,
        tripChecklistState: state.tripChecklistState,
        alertsConfig: state.alertsConfig,
        exportDate: new Date().toISOString()
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(dataObj, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `MotoTrack_AKT_TTR200_Respaldo_${todayStr}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
}

export function importBackupJSON(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
        try {
            const imported = JSON.parse(e.target.result);
            if (imported.userBike && imported.tasks) {
                state.userBike = imported.userBike;
                state.tasks = imported.tasks;
                state.odometerHistory = imported.odometerHistory || [];
                state.serviceLogs = imported.serviceLogs || [];
                state.tripChecklistState = imported.tripChecklistState || {};
                if (imported.alertsConfig) {
                    state.alertsConfig = { ...state.alertsConfig, ...imported.alertsConfig };
                }

                saveState();
                alert("¡Respaldo importado con éxito!");
                window.location.reload();
            } else {
                alert("El archivo no contiene un formato de respaldo válido para MotoTrack.");
            }
        } catch (err) {
            alert("Error al procesar el archivo JSON: " + err.message);
        }
    };
    reader.readAsText(file);
}

export function resetToFactoryData() {
    if (confirm("¿Estás seguro de restablecer todos los datos a los de fábrica? Se borrará el historial guardado en este navegador.")) {
        localStorage.clear();
        window.location.reload();
    }
}