import { TORQUE_DATA, TRIP_CHECKLIST_ITEMS } from './data/ttr200.js';
import { state } from './state.js';
import {
    parseLocalDate,
    formatDateISO,
    getTodayLocal,
    calculateAverageDailyKm,
    getTaskCalculatedStatus
} from './calculator.js';
import { updateNotificationUI } from './alerts.js';

export function openModal(id) {
    document.getElementById(id)?.classList.remove('hidden');
}

export function closeModal(id) {
    document.getElementById(id)?.classList.add('hidden');
}

export function renderHeaderTelemetry() {
    const { userBike } = state;
    document.getElementById('currentOdoDisplay').textContent = userBike.odometroActual.toLocaleString();
    document.getElementById('avgKmDayDisplay').textContent = calculateAverageDailyKm();
    document.getElementById('headerPlate').textContent = userBike.placa ? `PLACA: ${userBike.placa.toUpperCase()}` : 'PLACA: AKT-200';
    document.getElementById('headerCondition').textContent = `Modo: ${userBike.condicion === 'nueva' ? 'Nueva' : 'Usada'}`;
}

export function renderBreakInAndWarranty() {
    const { userBike } = state;
    const currentKm = userBike.odometroActual;
    const breakinCard = document.getElementById('breakinCard');
    const breakinKmBadge = document.getElementById('breakinKmBadge');
    const breakinProgressBar = document.getElementById('breakinProgressBar');

    breakinKmBadge.textContent = `${currentKm} / 1000 km`;
    const breakinPct = Math.min(100, (currentKm / 1000) * 100);
    breakinProgressBar.style.width = `${breakinPct}%`;

    if (userBike.condicion === 'usada' && currentKm >= 1000) {
        breakinCard.classList.add('hidden');
    } else {
        breakinCard.classList.remove('hidden');
    }

    const startDate = parseLocalDate(userBike.fechaCompra || "2026-09-08");
    const endDate = new Date(startDate);
    endDate.setFullYear(endDate.getFullYear() + 2);

    const endLabel = `${String(endDate.getDate()).padStart(2, '0')}/${String(endDate.getMonth() + 1).padStart(2, '0')}/${endDate.getFullYear()}`;
    document.getElementById('warrantyEndDateLabel').textContent = `Límite Tiempo: ${endLabel}`;

    const today = getTodayLocal();
    const totalDays = (endDate - startDate) / (1000 * 60 * 60 * 24);
    const elapsedDays = (today - startDate) / (1000 * 60 * 60 * 24);

    const daysPct = Math.min(100, Math.max(0, Math.round((elapsedDays / totalDays) * 100)));
    const kmPct = Math.min(100, Math.max(0, Math.round((currentKm / 24000) * 100)));

    document.getElementById('warrantyDaysPercent').textContent = `${daysPct}%`;
    document.getElementById('warrantyDaysBar').style.width = `${daysPct}%`;

    document.getElementById('warrantyKmPercent').textContent = `${kmPct}%`;
    document.getElementById('warrantyKmBar').style.width = `${kmPct}%`;

    const warrantyStatusText = document.getElementById('warrantyStatusText');
    if (daysPct >= 100 || kmPct >= 100) {
        warrantyStatusText.textContent = "EXPIRADA";
        warrantyStatusText.className = "text-xs font-mono text-red-500 font-bold";
    } else {
        warrantyStatusText.textContent = "VIGENTE";
        warrantyStatusText.className = "text-xs font-mono text-emerald-400 font-bold";
    }

    for (let i = 0; i < 5; i++) {
        const btn = document.getElementById(`revBtn${i}`);
        const icon = document.getElementById(`revIcon${i}`);
        const isChecked = userBike.revisionesGarantia[i];

        if (isChecked) {
            btn.className = "p-1.5 rounded-lg border border-ttr-lime bg-ttr-lime/20 text-ttr-lime text-center font-mono font-semibold text-xs flex flex-col items-center";
            icon.className = "fa-solid fa-square-check text-ttr-lime mt-1";
        } else {
            btn.className = "p-1.5 rounded-lg border border-graphite-700 bg-graphite-900 text-gray-400 hover:border-gray-500 text-center font-mono font-semibold text-xs flex flex-col items-center";
            icon.className = "fa-regular fa-square mt-1";
        }
    }
}

export function renderMaintenanceList() {
    const grid = document.getElementById('maintenanceCardsGrid');
    const searchVal = document.getElementById('searchInput').value.toLowerCase();
    const catVal = document.getElementById('categoryFilter').value;
    const statusVal = document.getElementById('statusFilter').value;

    const counts = { vencidos: 0, proximos: 0, aldia: 0, sinregistro: 0 };
    grid.innerHTML = '';

    state.tasks.forEach(task => {
        const calc = getTaskCalculatedStatus(task);
        counts[calc.estado]++;

        if (catVal !== 'todas' && task.categoria !== catVal) return;
        if (statusVal !== 'todos' && calc.estado !== statusVal) return;
        if (state.currentFilterStatus !== 'todos' && calc.estado !== state.currentFilterStatus) return;

        if (searchVal) {
            const matchName = task.nombre.toLowerCase().includes(searchVal);
            const matchNote = task.notaTecnica.toLowerCase().includes(searchVal);
            const matchCat = task.categoria.toLowerCase().includes(searchVal);
            if (!matchName && !matchNote && !matchCat) return;
        }

        const cardHtml = `
            <div class="bg-graphite-800 border ${calc.colorClass.split(' ')[0]} rounded-2xl p-4 flex flex-col justify-between shadow-lg relative group transition hover:border-ttr-lime">
                <div>
                    <div class="flex items-start justify-between gap-2 mb-2">
                        <div>
                            <span class="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider block">${task.categoria}</span>
                            <h3 class="font-bold text-white text-base leading-snug">${task.nombre}</h3>
                        </div>
                        <span class="${calc.badgeColor} text-[10px] font-bold px-2 py-0.5 rounded-full font-mono uppercase whitespace-nowrap">
                            ${calc.label}
                        </span>
                    </div>

                    <div class="my-3 bg-graphite-900/80 p-3 rounded-xl border border-graphite-700/60 font-mono text-xs">
                        ${calc.estado === 'sinregistro' ? `
                            <p class="text-ttr-blue font-bold flex items-center gap-1.5">
                                <i class="fa-solid fa-circle-info"></i> Modo Moto Usada: Sin historial
                            </p>
                            <p class="text-gray-400 text-[11px] mt-0.5">Se recomienda inspección preventiva inicial.</p>
                        ` : `
                            <div class="flex justify-between items-center mb-1">
                                <span class="text-gray-400">Progreso / Intervalo:</span>
                                <span class="font-bold text-white">${calc.porcentaje}%</span>
                            </div>
                            <div class="w-full bg-graphite-800 h-2 rounded-full overflow-hidden border border-graphite-700 mb-2">
                                <div class="h-full ${calc.estado === 'vencidos' ? 'bg-red-500' : (calc.estado === 'proximos' ? 'bg-amber-500' : 'bg-emerald-500')}" style="width: ${calc.porcentaje}%"></div>
                            </div>

                            <div class="grid grid-cols-2 gap-2 text-[11px]">
                                <div>
                                    <span class="text-gray-500 block">Km Restantes:</span>
                                    <span class="font-bold ${calc.kmRestantes !== null && calc.kmRestantes <= 0 ? 'text-red-400' : 'text-gray-200'}">
                                        ${calc.kmRestantes !== null ? (calc.kmRestantes <= 0 ? `Pasado ${Math.abs(calc.kmRestantes)} km` : `${calc.kmRestantes} km`) : 'N/A'}
                                    </span>
                                </div>
                                <div>
                                    <span class="text-gray-500 block">Fecha Estimada:</span>
                                    <span class="font-bold text-gray-200">${calc.fechaEstimada || 'Por KM'}</span>
                                </div>
                            </div>
                        `}
                    </div>

                    <details class="text-xs text-gray-400 mb-3 bg-graphite-900/40 p-2.5 rounded-xl border border-graphite-700/40">
                        <summary class="font-bold text-ttr-lime cursor-pointer flex items-center justify-between">
                            <span><i class="fa-solid fa-book-bookmark mr-1"></i> Nota del Manual AKT</span>
                            <i class="fa-solid fa-chevron-down text-[10px]"></i>
                        </summary>
                        <p class="mt-2 text-[11px] leading-relaxed text-gray-300 font-sans border-t border-graphite-700/40 pt-2">${task.notaTecnica}</p>
                    </details>
                </div>

                <div class="flex items-center justify-between pt-2 border-t border-graphite-700/60 gap-2">
                    <div class="text-[10px] text-gray-500 font-mono">
                        Último: ${task.ultimoKm !== null ? `${task.ultimoKm} km` : 'Sin datos'}
                    </div>
                    <div class="flex items-center space-x-1.5">
                        ${calc.estado !== 'sinregistro' ? `
                            <button onclick="openGoogleCalendarTask('${task.id}')" class="bg-graphite-900 hover:bg-graphite-700 border border-graphite-600 text-gray-200 text-xs px-2 py-1.5 rounded-lg transition" title="Programar alerta en Google Calendar">
                                <i class="fa-regular fa-calendar-plus text-ttr-blue"></i>
                            </button>
                            <button onclick="downloadTaskICS('${task.id}')" class="bg-graphite-900 hover:bg-graphite-700 border border-graphite-600 text-gray-200 text-xs px-2 py-1.5 rounded-lg transition" title="Descargar alerta .ics (avisos 7 y 2 días antes)">
                                <i class="fa-solid fa-bell text-amber-400"></i>
                            </button>
                        ` : ''}
                        <button onclick="openLogServiceModal('${task.id}')" class="bg-ttr-lime hover:bg-lime-400 text-black font-extrabold text-xs px-3 py-1.5 rounded-lg transition flex items-center gap-1 shadow">
                            <i class="fa-solid fa-check"></i> Registrar
                        </button>
                    </div>
                </div>
            </div>
        `;
        grid.innerHTML += cardHtml;
    });

    document.getElementById('countVencidos').textContent = counts.vencidos;
    document.getElementById('countProximos').textContent = counts.proximos;
    document.getElementById('countAlDia').textContent = counts.aldia;
    document.getElementById('countSinRegistro').textContent = counts.sinregistro;
    updateNotificationUI();
}

export function renderCalendar() {
    const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
    document.getElementById('calendarMonthYear').textContent = `${monthNames[state.calendarMonth]} ${state.calendarYear}`;

    const daysGrid = document.getElementById('calendarDaysGrid');
    daysGrid.innerHTML = '';

    const firstDayIndex = new Date(state.calendarYear, state.calendarMonth, 1).getDay();
    const startingDay = (firstDayIndex === 0) ? 6 : firstDayIndex - 1;
    const daysInMonth = new Date(state.calendarYear, state.calendarMonth + 1, 0).getDate();

    for (let i = 0; i < startingDay; i++) {
        daysGrid.innerHTML += `<div class="h-16 bg-graphite-900/30 rounded-xl border border-graphite-800/40"></div>`;
    }

    const todayStr = formatDateISO(getTodayLocal());

    for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${state.calendarYear}-${String(state.calendarMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

        const dayLogs = state.serviceLogs.filter(l => l.fecha === dateStr);
        const dayOdoLogs = state.odometerHistory.filter(o => o.fecha === dateStr);
        const dueTasks = state.tasks.filter(t => getTaskCalculatedStatus(t).fechaEstimada === dateStr);

        let dots = '';
        if (dayLogs.length > 0) dots += `<span class="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>`;
        if (dayOdoLogs.length > 0) dots += `<span class="w-2 h-2 rounded-full bg-ttr-blue inline-block"></span>`;

        dueTasks.forEach(t => {
            const calc = getTaskCalculatedStatus(t);
            if (calc.estado === 'vencidos') dots += `<span class="w-2 h-2 rounded-full bg-red-500 inline-block"></span>`;
            else dots += `<span class="w-2 h-2 rounded-full bg-amber-500 inline-block"></span>`;
        });

        const isToday = (todayStr === dateStr);

        daysGrid.innerHTML += `
            <div onclick="selectCalendarDate('${dateStr}')" class="h-16 bg-graphite-900 border ${isToday ? 'border-ttr-lime bg-ttr-lime/5' : 'border-graphite-700/60'} hover:border-ttr-lime rounded-xl p-1.5 flex flex-col justify-between cursor-pointer transition relative group">
                <span class="font-mono text-xs font-bold ${isToday ? 'text-ttr-lime' : 'text-gray-300'}">${day}</span>
                <div class="flex items-center space-x-1 flex-wrap gap-0.5">
                    ${dots}
                </div>
            </div>
        `;
    }
}

export function selectCalendarDate(dateStr) {
    const container = document.getElementById('selectedDateEvents');
    const title = document.getElementById('selectedDateTitle');

    title.textContent = `Detalles: ${dateStr}`;
    container.innerHTML = '';

    const dayLogs = state.serviceLogs.filter(l => l.fecha === dateStr);
    const dayOdo = state.odometerHistory.filter(o => o.fecha === dateStr);
    const dueTasks = state.tasks.filter(t => getTaskCalculatedStatus(t).fechaEstimada === dateStr);

    if (dayLogs.length === 0 && dayOdo.length === 0 && dueTasks.length === 0) {
        container.innerHTML = `<p class="text-xs text-gray-400 text-center py-6">Sin eventos o mantenimientos programados para este día.</p>`;
        return;
    }

    dayLogs.forEach(log => {
        container.innerHTML += `
            <div class="bg-graphite-900 p-3 rounded-xl border border-emerald-500/40 text-xs">
                <div class="flex items-center justify-between font-bold text-emerald-400 mb-1">
                    <span><i class="fa-solid fa-check-circle"></i> ${log.taskNombre}</span>
                    <span class="font-mono">$${(log.costo || 0).toLocaleString()} COP</span>
                </div>
                <p class="text-gray-300 font-mono text-[11px]">Realizado a los ${log.km} KM</p>
                ${log.taller ? `<p class="text-gray-400 text-[10px] mt-0.5">Lugar: ${log.taller}</p>` : ''}
                ${log.notas ? `<p class="text-gray-400 text-[10px] italic mt-1">"${log.notas}"</p>` : ''}
            </div>
        `;
    });

    dayOdo.forEach(odo => {
        container.innerHTML += `
            <div class="bg-graphite-900 p-3 rounded-xl border border-ttr-blue/40 text-xs">
                <div class="flex items-center justify-between font-bold text-ttr-blue mb-1">
                    <span><i class="fa-solid fa-gauge-high"></i> Registro de Odómetro</span>
                    <span class="font-mono text-white font-bold">${odo.km} KM</span>
                </div>
                ${odo.nota ? `<p class="text-gray-400 text-[10px] italic">"${odo.nota}"</p>` : ''}
            </div>
        `;
    });

    dueTasks.forEach(t => {
        const calc = getTaskCalculatedStatus(t);
        container.innerHTML += `
            <div class="bg-graphite-900 p-3 rounded-xl border ${calc.colorClass.split(' ')[0]} text-xs">
                <div class="flex items-center justify-between font-bold text-white mb-1">
                    <span><i class="fa-solid fa-clock"></i> ${t.nombre}</span>
                    <span class="${calc.badgeColor} text-[9px] px-1.5 py-0.5 rounded font-mono">${calc.label}</span>
                </div>
                <p class="text-gray-400 text-[11px] mb-2">Categoría: ${t.categoria}</p>
                <div class="flex gap-1.5">
                    <button onclick="openGoogleCalendarTask('${t.id}')" class="bg-graphite-800 hover:bg-graphite-700 border border-graphite-600 text-ttr-blue font-bold px-2.5 py-1.5 rounded-lg" title="Google Calendar">
                        <i class="fa-regular fa-calendar-plus"></i>
                    </button>
                    <button onclick="downloadTaskICS('${t.id}')" class="bg-graphite-800 hover:bg-graphite-700 border border-graphite-600 text-amber-400 font-bold px-2.5 py-1.5 rounded-lg" title="Descargar .ics">
                        <i class="fa-solid fa-bell"></i>
                    </button>
                    <button onclick="openLogServiceModal('${t.id}')" class="flex-1 bg-ttr-lime text-black font-extrabold py-1.5 rounded-lg text-center text-xs">
                        Registrar Realizado
                    </button>
                </div>
            </div>
        `;
    });
}

export function renderTorqueTable() {
    const tbody = document.getElementById('torqueTableBody');
    const query = document.getElementById('torqueSearch').value.toLowerCase();
    tbody.innerHTML = '';

    TORQUE_DATA.forEach(row => {
        if (query && !row.rosca.toLowerCase().includes(query)) return;
        tbody.innerHTML += `
            <tr class="hover:bg-graphite-700/40">
                <td class="p-2.5 font-bold text-ttr-lime">${row.rosca}</td>
                <td class="p-2.5">${row.g46}</td>
                <td class="p-2.5">${row.g56}</td>
                <td class="p-2.5 font-bold text-white bg-graphite-900/60">${row.g88}</td>
                <td class="p-2.5">${row.g109}</td>
                <td class="p-2.5 text-ttr-blue">${row.g129}</td>
            </tr>
        `;
    });
}

export function renderTripChecklist() {
    const container = document.getElementById('tripChecklistGrid');
    container.innerHTML = '';

    TRIP_CHECKLIST_ITEMS.forEach((item, idx) => {
        const isChecked = !!state.tripChecklistState[idx];
        container.innerHTML += `
            <label onclick="toggleTripCheckitem(${idx})" class="p-3 rounded-xl border ${isChecked ? 'border-ttr-lime bg-ttr-lime/10 text-white' : 'border-graphite-700 bg-graphite-900 text-gray-400'} flex items-start space-x-3 cursor-pointer transition hover:border-ttr-lime">
                <i class="${isChecked ? 'fa-solid fa-square-check text-ttr-lime' : 'fa-regular fa-square text-gray-500'} text-base mt-0.5"></i>
                <span class="font-medium leading-tight">${item}</span>
            </label>
        `;
    });
}

export function renderHistoryTab() {
    const totalCost = state.serviceLogs.reduce((acc, curr) => acc + (parseFloat(curr.costo) || 0), 0);
    document.getElementById('totalCostDisplay').textContent = `$${totalCost.toLocaleString()} COP`;
    document.getElementById('totalLogsDisplay').textContent = state.serviceLogs.length;
    document.getElementById('totalOdoLogsDisplay').textContent = state.odometerHistory.length;

    const timeline = document.getElementById('historyTimelineList');
    timeline.innerHTML = '';

    const combined = [
        ...state.serviceLogs.map(l => ({ ...l, type: 'service' })),
        ...state.odometerHistory.map(o => ({ ...o, type: 'odometer' }))
    ].sort((a, b) => parseLocalDate(b.fecha) - parseLocalDate(a.fecha));

    if (combined.length === 0) {
        timeline.innerHTML = `<p class="text-xs text-gray-400 text-center py-8">Aún no hay registros guardados en la bitácora.</p>`;
        return;
    }

    combined.forEach(item => {
        if (item.type === 'service') {
            timeline.innerHTML += `
                <div class="bg-graphite-900 border border-graphite-700 p-4 rounded-xl flex items-start justify-between gap-3 text-xs">
                    <div class="flex items-start space-x-3">
                        <div class="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 flex items-center justify-center font-bold">
                            <i class="fa-solid fa-wrench"></i>
                        </div>
                        <div>
                            <h4 class="font-bold text-white text-sm">${item.taskNombre}</h4>
                            <span class="text-[10px] text-ttr-lime font-mono">${item.categoria}</span>
                            <p class="text-gray-400 font-mono text-[11px] mt-1">Fecha: ${item.fecha} • Kilometraje: ${item.km} KM</p>
                            ${item.taller ? `<p class="text-gray-400 text-[10px]">Taller: ${item.taller}</p>` : ''}
                            ${item.notas ? `<p class="text-gray-300 italic text-[11px] mt-1">"${item.notas}"</p>` : ''}
                        </div>
                    </div>
                    <div class="text-right flex flex-col justify-between items-end h-full">
                        <span class="font-mono font-bold text-emerald-400 text-sm">$${(item.costo || 0).toLocaleString()} COP</span>
                        <button onclick="deleteServiceLog('${item.id}')" class="text-gray-500 hover:text-red-400 text-xs mt-2 transition" title="Eliminar registro">
                            <i class="fa-solid fa-trash-can"></i>
                        </button>
                    </div>
                </div>
            `;
        } else {
            timeline.innerHTML += `
                <div class="bg-graphite-900 border border-graphite-700 p-4 rounded-xl flex items-start justify-between gap-3 text-xs">
                    <div class="flex items-start space-x-3">
                        <div class="w-8 h-8 rounded-lg bg-ttr-blue/10 border border-ttr-blue/40 text-ttr-blue flex items-center justify-center font-bold">
                            <i class="fa-solid fa-gauge-high"></i>
                        </div>
                        <div>
                            <h4 class="font-bold text-white text-sm">Actualización de Odómetro</h4>
                            <p class="text-gray-400 font-mono text-[11px] mt-1">Fecha: ${item.fecha} • Lectura: ${item.km} KM</p>
                            ${item.nota ? `<p class="text-gray-300 italic text-[11px] mt-1">"${item.nota}"</p>` : ''}
                        </div>
                    </div>
                    <div class="text-right">
                        <span class="font-mono font-bold text-ttr-blue text-sm">${item.km} KM</span>
                    </div>
                </div>
            `;
        }
    });
}

export function renderAll() {
    renderHeaderTelemetry();
    renderBreakInAndWarranty();
    renderMaintenanceList();
    renderCalendar();
    renderTorqueTable();
    renderTripChecklist();
    renderHistoryTab();
    updateNotificationUI();
}