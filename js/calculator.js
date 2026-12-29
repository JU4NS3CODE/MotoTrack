import { state } from './state.js';

export function parseLocalDate(dateStr) {
    if (!dateStr) return new Date();
    const parts = dateStr.split('-').map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]);
}

export function formatDateISO(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

export function getTodayLocal() {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), n.getDate());
}

export function calculateAverageDailyKm() {
    const { userBike, odometerHistory } = state;

    if (userBike.promedioKmDiaManual && userBike.promedioKmDiaManual > 0) {
        return parseFloat(userBike.promedioKmDiaManual);
    }

    if (!odometerHistory || odometerHistory.length < 1) return 15.0;

    const firstReading = odometerHistory[0];
    const currentKm = userBike.odometroActual;

    const firstDate = parseLocalDate(firstReading.fecha);
    const today = getTodayLocal();

    const diffTime = Math.max(1, today - firstDate);
    const diffDays = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

    const kmDiff = Math.max(0, currentKm - firstReading.km);
    const avg = kmDiff / diffDays;

    return avg > 0 ? parseFloat(avg.toFixed(1)) : 15.0;
}

export function getTaskCalculatedStatus(task) {
    const { userBike, alertsConfig } = state;
    const currentKm = userBike.odometroActual;
    const isUsada = userBike.condicion === 'usada';
    const hasLastKm = task.ultimoKm !== null && task.ultimoKm !== undefined;
    const hasLastDate = !!task.ultimaFecha;

    if (isUsada && !hasLastKm && !hasLastDate) {
        return {
            estado: "sinregistro",
            label: "Sin Registro — Inspeccionar",
            colorClass: "border-ttr-blue text-ttr-blue bg-ttr-blue/10",
            badgeColor: "bg-ttr-blue text-black",
            kmRestantes: null,
            proximoKmTarget: null,
            diasRestantes: null,
            fechaEstimada: null,
            porcentaje: 0
        };
    }

    const lastKm = hasLastKm ? task.ultimoKm : 0;
    const lastDateStr = hasLastDate ? task.ultimaFecha : (userBike.fechaCompra || formatDateISO(getTodayLocal()));

    const targetKmInterval = (task.primerServicioKm && !hasLastKm)
        ? task.primerServicioKm
        : task.intervaloKm;

    const today = getTodayLocal();
    let kmRestantes = null;
    let proximoKmTarget = null;
    let fechaPorKm = null;
    let diasPorKm = null;

    if (targetKmInterval) {
        proximoKmTarget = lastKm + targetKmInterval;
        kmRestantes = proximoKmTarget - currentKm;
        const avgKmDay = calculateAverageDailyKm();
        diasPorKm = Math.ceil(kmRestantes / Math.max(1, avgKmDay));
        const dKm = new Date(today);
        dKm.setDate(dKm.getDate() + diasPorKm);
        fechaPorKm = formatDateISO(dKm);
    }

    let fechaPorDias = null;
    let diasPorFecha = null;

    if (task.intervaloDias && lastDateStr) {
        const lastDateObj = parseLocalDate(lastDateStr);
        const targetDateObj = new Date(lastDateObj);
        targetDateObj.setDate(targetDateObj.getDate() + task.intervaloDias);

        const diffTime = targetDateObj - today;
        diasPorFecha = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        fechaPorDias = formatDateISO(targetDateObj);
    }

    let diasRestantes = null;
    let fechaEstimada = null;

    if (diasPorKm !== null && diasPorFecha !== null) {
        if (diasPorKm <= diasPorFecha) {
            diasRestantes = diasPorKm;
            fechaEstimada = fechaPorKm;
        } else {
            diasRestantes = diasPorFecha;
            fechaEstimada = fechaPorDias;
        }
    } else if (diasPorFecha !== null) {
        diasRestantes = diasPorFecha;
        fechaEstimada = fechaPorDias;
    } else if (diasPorKm !== null) {
        diasRestantes = diasPorKm;
        fechaEstimada = fechaPorKm;
    }

    let estado = "aldia";
    let label = "Al Día";
    let colorClass = "border-emerald-500/50 text-emerald-400 bg-emerald-500/10";
    let badgeColor = "bg-emerald-500 text-black";

    const umbralKm = Math.max(50, parseInt(alertsConfig.umbralKm) || 300);
    const umbralDias = Math.max(1, parseInt(alertsConfig.umbralDias) || 7);

    const esVencidoKm = (kmRestantes !== null && kmRestantes <= 0);
    const esVencidoDias = (diasPorFecha !== null && diasPorFecha <= 0);

    const esProximoKm = (kmRestantes !== null && kmRestantes > 0 && kmRestantes <= umbralKm);
    const esProximoDias = (diasRestantes !== null && diasRestantes > 0 && diasRestantes <= umbralDias);

    if (esVencidoKm || esVencidoDias) {
        estado = "vencidos";
        label = "¡Vencido / Atrasado!";
        colorClass = "border-red-500/50 text-red-400 bg-red-500/10";
        badgeColor = "bg-red-500 text-white animate-pulse";
    } else if (esProximoKm || esProximoDias) {
        estado = "proximos";
        label = "Próximo Servicio";
        colorClass = "border-amber-500/50 text-amber-400 bg-amber-500/10";
        badgeColor = "bg-amber-500 text-black";
    }

    let pctKm = 0;
    let pctDias = 0;
    if (targetKmInterval && kmRestantes !== null) {
        const transcurrido = targetKmInterval - kmRestantes;
        pctKm = Math.min(100, Math.max(0, Math.round((transcurrido / targetKmInterval) * 100)));
    }
    if (task.intervaloDias && diasPorFecha !== null) {
        const transcurridoDias = task.intervaloDias - diasPorFecha;
        pctDias = Math.min(100, Math.max(0, Math.round((transcurridoDias / task.intervaloDias) * 100)));
    }

    return {
        estado,
        label,
        colorClass,
        badgeColor,
        kmRestantes,
        proximoKmTarget,
        diasRestantes,
        fechaEstimada,
        porcentaje: Math.max(pctKm, pctDias)
    };
}

export function getUrgentTasks() {
    return state.tasks
        .map(t => ({ task: t, calc: getTaskCalculatedStatus(t) }))
        .filter(item => item.calc.estado === 'vencidos' || item.calc.estado === 'proximos');
}