import { state, saveState } from './state.js';
import {
    parseLocalDate,
    formatDateISO,
    getTodayLocal,
    getTaskCalculatedStatus,
    getUrgentTasks
} from './calculator.js';

export function updateNotificationUI() {
    const urgent = getUrgentTasks();
    const vencidosCount = urgent.filter(u => u.calc.estado === 'vencidos').length;
    const proximosCount = urgent.filter(u => u.calc.estado === 'proximos').length;
    const totalUrgent = urgent.length;

    ['alertBadgeMobile', 'alertBadgeDesktop'].forEach(id => {
        const badge = document.getElementById(id);
        if (!badge) return;
        if (totalUrgent > 0) {
            badge.textContent = totalUrgent;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    });

    const summaryEl = document.getElementById('alertsQuickSummary');
    if (summaryEl) {
        if (vencidosCount > 0) {
            summaryEl.innerHTML = `<span class="text-red-400 font-bold">Tienes ${vencidosCount} mantenimiento(s) vencido(s)</span> y ${proximosCount} próximo(s) (umbral: ${state.alertsConfig.umbralKm} km / ${state.alertsConfig.umbralDias} días).`;
        } else if (proximosCount > 0) {
            summaryEl.innerHTML = `<span class="text-amber-400 font-bold">Tienes ${proximosCount} mantenimiento(s) próximo(s)</span> dentro de los próximos ${state.alertsConfig.umbralKm} km o ${state.alertsConfig.umbralDias} días.`;
        } else {
            summaryEl.textContent = `Todo al día. Umbral activo: avisar a menos de ${state.alertsConfig.umbralKm} km o ${state.alertsConfig.umbralDias} días.`;
        }
    }

    let statusText = "No soportado";
    let statusClass = "text-[10px] font-mono px-2 py-0.5 rounded-full bg-graphite-700 text-gray-400";

    if ('Notification' in window) {
        if (Notification.permission === 'granted') {
            statusText = "Avisos Activos";
            statusClass = "text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold";
        } else if (Notification.permission === 'denied') {
            statusText = "Bloqueadas";
            statusClass = "text-[10px] font-mono px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 font-bold";
        } else {
            statusText = "Sin activar";
            statusClass = "text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold";
        }
    }

    ['notifStatusPill', 'modalNotifPermBadge'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.textContent = statusText;
            el.className = statusClass;
        }
    });
}

async function sendLocalNotification(title, body, tag = 'mototrack-alert') {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const options = {
        body,
        icon: 'icon.svg',
        badge: 'icon.svg',
        tag,
        renotify: true
    };
    try {
        if ('serviceWorker' in navigator) {
            const reg = await navigator.serviceWorker.ready;
            if (reg && reg.showNotification) {
                await reg.showNotification(title, options);
                return;
            }
        }
        new Notification(title, options);
    } catch (err) {
        console.warn('No se pudo mostrar la notificación nativa:', err);
    }
}

export async function requestBrowserNotifications() {
    if (!('Notification' in window)) {
        alert('Tu navegador no soporta notificaciones nativas. Usa las alertas de Google Calendar o .ics.');
        return;
    }
    const permission = await Notification.requestPermission();
    updateNotificationUI();

    if (permission === 'granted') {
        await sendLocalNotification(
            'MotoTrack — Alertas Activadas',
            `Te avisaremos cuando falten menos de ${state.alertsConfig.umbralKm} km o ${state.alertsConfig.umbralDias} días para un mantenimiento.`,
            'mototrack-welcome'
        );
    } else if (permission === 'denied') {
        alert('Las notificaciones están bloqueadas para este sitio. Habilítalas en el candado junto a la barra de dirección del navegador.');
    }
}

export function checkAndTriggerAlerts(force = false) {
    updateNotificationUI();
    if (!('Notification' in window) || Notification.permission !== 'granted') {
        if (force) requestBrowserNotifications();
        return;
    }

    const todayStr = formatDateISO(getTodayLocal());
    if (!force && state.alertsConfig.ultimaNotificacionFecha === todayStr) return;

    const urgent = getUrgentTasks();
    if (urgent.length === 0) {
        if (force) {
            sendLocalNotification(
                'MotoTrack — Todo al día',
                `Tu AKT TTR 200 (${state.userBike.odometroActual.toLocaleString()} km) no tiene mantenimientos vencidos ni próximos.`,
                'mototrack-status'
            );
        }
        return;
    }

    const top = urgent.slice(0, 3).map(u => {
        const kmTxt = u.calc.kmRestantes !== null
            ? (u.calc.kmRestantes <= 0 ? `pasado ${Math.abs(u.calc.kmRestantes)} km` : `faltan ${u.calc.kmRestantes} km`)
            : (u.calc.diasRestantes <= 0 ? 'vencido' : `en ${u.calc.diasRestantes} días`);
        return `• ${u.task.nombre} (${kmTxt})`;
    }).join('\n');

    const extra = urgent.length > 3 ? `\n+ ${urgent.length - 3} proceso(s) adicional(es).` : '';
    sendLocalNotification(
        `MotoTrack: ${urgent.length} alerta(s) en tu TTR 200`,
        top + extra,
        'mototrack-daily'
    );

    state.alertsConfig.ultimaNotificacionFecha = todayStr;
    saveState();
}

function escapeICS(str) {
    return String(str || '')
        .replace(/\\/g, '\\\\')
        .replace(/;/g, '\\;')
        .replace(/,/g, '\\,')
        .replace(/\n/g, '\\n');
}

function formatICSAllDay(dateObj) {
    return `${dateObj.getFullYear()}${String(dateObj.getMonth() + 1).padStart(2, '0')}${String(dateObj.getDate()).padStart(2, '0')}`;
}

function formatICSDateTimeLocal(d) {
    return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}00`;
}

function getNextWeekdayDate(dayCode, timeStr) {
    const map = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 };
    const targetDay = map[dayCode] ?? 0;
    const [hh, mm] = (timeStr || '18:00').split(':').map(Number);
    const now = new Date();
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh || 18, mm || 0, 0);
    let diff = (targetDay - d.getDay() + 7) % 7;
    if (diff === 0 && d <= now) diff = 7;
    d.setDate(d.getDate() + diff);
    return d;
}

function downloadICSFile(filename, content) {
    const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function getTargetDateForCalendar(calc) {
    const today = getTodayLocal();
    if (!calc.fechaEstimada) {
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        return tomorrow;
    }
    const est = parseLocalDate(calc.fechaEstimada);
    if (est < today) {
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        return tomorrow;
    }
    return est;
}

function buildTaskVEvent(task, calc) {
    const startDate = getTargetDateForCalendar(calc);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 1);

    const summary = `MotoTrack TTR 200: ${task.nombre}`;
    const desc = [
        `Categoría: ${task.categoria}`,
        calc.proximoKmTarget ? `KM objetivo: ${calc.proximoKmTarget} km` : '',
        `Nota técnica: ${task.notaTecnica}`,
        `App: ${window.location.href}`
    ].filter(Boolean).join('\n');

    return [
        'BEGIN:VEVENT',
        `UID:mototrack-${task.id}-${formatICSAllDay(startDate)}@mototrack.local`,
        `DTSTAMP:${formatICSDateTimeLocal(new Date())}Z`,
        `DTSTART;VALUE=DATE:${formatICSAllDay(startDate)}`,
        `DTEND;VALUE=DATE:${formatICSAllDay(endDate)}`,
        `SUMMARY:${escapeICS(summary)}`,
        `DESCRIPTION:${escapeICS(desc)}`,
        'BEGIN:VALARM',
        'TRIGGER:-P7D',
        'ACTION:DISPLAY',
        `DESCRIPTION:${escapeICS('Faltan 7 días: ' + task.nombre)}`,
        'END:VALARM',
        'BEGIN:VALARM',
        'TRIGGER:-P2D',
        'ACTION:DISPLAY',
        `DESCRIPTION:${escapeICS('Faltan 2 días: ' + task.nombre)}`,
        'END:VALARM',
        'END:VEVENT'
    ].join('\r\n');
}

export function openGoogleCalendarTask(taskId) {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return;
    const calc = getTaskCalculatedStatus(task);
    const startDate = getTargetDateForCalendar(calc);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 1);

    const title = `🏍️ MotoTrack TTR 200: ${task.nombre}`;
    const details = [
        `Categoría: ${task.categoria}`,
        calc.proximoKmTarget
            ? `Kilometraje objetivo: ${calc.proximoKmTarget.toLocaleString()} km (Actual: ${state.userBike.odometroActual.toLocaleString()} km)`
            : `Odómetro actual: ${state.userBike.odometroActual.toLocaleString()} km`,
        task.costoEstimado ? `Costo estimado: $${task.costoEstimado.toLocaleString()} COP` : '',
        `Nota técnica: ${task.notaTecnica}`,
        `Abrir MotoTrack: ${window.location.href}`
    ].filter(Boolean).join('\n');

    const dates = `${formatICSAllDay(startDate)}/${formatICSAllDay(endDate)}`;
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${dates}&details=${encodeURIComponent(details)}`;
    window.open(url, '_blank', 'noopener');
}

export function downloadTaskICS(taskId) {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return;
    const calc = getTaskCalculatedStatus(task);
    const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//MotoTrack//AKT TTR 200//ES',
        'CALSCALE:GREGORIAN',
        buildTaskVEvent(task, calc),
        'END:VCALENDAR'
    ].join('\r\n');

    downloadICSFile(`MotoTrack_${task.id}.ics`, ics);
}

export function openGoogleCalendarWeeklyOdo() {
    const start = getNextWeekdayDate(state.alertsConfig.diaSemanal, state.alertsConfig.horaSemanal);
    const end = new Date(start.getTime() + 15 * 60000);
    const title = `🏍️ MotoTrack: Actualizar odómetro AKT TTR 200`;
    const details = `Revisa el tablero de tu moto y registra el kilometraje actual en MotoTrack para mantener al día tus mantenimientos y no pasarte de ningún corte.\n\nAbrir MotoTrack: ${window.location.href}`;
    const dates = `${formatICSDateTimeLocal(start)}/${formatICSDateTimeLocal(end)}`;
    const recur = `RRULE:FREQ=WEEKLY;BYDAY=${state.alertsConfig.diaSemanal}`;

    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${dates}&recur=${encodeURIComponent(recur)}&details=${encodeURIComponent(details)}`;
    window.open(url, '_blank', 'noopener');
}

export function downloadWeeklyOdoICS() {
    const start = getNextWeekdayDate(state.alertsConfig.diaSemanal, state.alertsConfig.horaSemanal);
    const end = new Date(start.getTime() + 15 * 60000);
    const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//MotoTrack//AKT TTR 200//ES',
        'BEGIN:VEVENT',
        `UID:mototrack-weekly-odo-${Date.now()}@mototrack.local`,
        `DTSTAMP:${formatICSDateTimeLocal(new Date())}Z`,
        `DTSTART:${formatICSDateTimeLocal(start)}`,
        `DTEND:${formatICSDateTimeLocal(end)}`,
        `RRULE:FREQ=WEEKLY;BYDAY=${state.alertsConfig.diaSemanal}`,
        'SUMMARY:MotoTrack: Actualizar odómetro AKT TTR 200',
        `DESCRIPTION:${escapeICS('Registra el kilometraje semanal en MotoTrack: ' + window.location.href)}`,
        'BEGIN:VALARM',
        'TRIGGER:-PT15M',
        'ACTION:DISPLAY',
        'DESCRIPTION:Hora de anotar el kilometraje de tu TTR 200',
        'END:VALARM',
        'END:VEVENT',
        'END:VCALENDAR'
    ].join('\r\n');

    downloadICSFile('MotoTrack_Recordatorio_Semanal_Odometro.ics', ics);
}

export function downloadAllUpcomingICS() {
    const events = [];
    state.tasks.forEach(task => {
        const calc = getTaskCalculatedStatus(task);
        if (calc.estado === 'sinregistro' || !calc.fechaEstimada) return;
        if (calc.diasRestantes !== null && calc.diasRestantes <= 180) {
            events.push(buildTaskVEvent(task, calc));
        }
    });

    if (events.length === 0) {
        alert('No hay mantenimientos proyectados para los próximos 6 meses.');
        return;
    }

    const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//MotoTrack//AKT TTR 200//ES',
        'CALSCALE:GREGORIAN',
        ...events,
        'END:VCALENDAR'
    ].join('\r\n');

    downloadICSFile(`MotoTrack_Agenda_TTR200_${formatDateISO(getTodayLocal())}.ics`, ics);
}