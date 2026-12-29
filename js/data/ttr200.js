export const MOTO_CATALOG = {
    AKT_TTR_200_EURO3: {
        id: "AKT_TTR_200_EURO3",
        brand: "AKT Motores",
        model: "TTR 200",
        spec: "Euro 3",
        engine: "4T OHC Monocilíndrico 197 cc",
        power: "16.5 HP @ 8500 RPM",
        torque: "15.5 N·m @ 6500 RPM",
        oilCapacity: "1200 cc SAE 20W-50 API SN",
        tires: "Del. 90/90-19 (30 PSI) / Tras. 110/90-17 (32 PSI)",
        battery: "Gel 12N7B-BS 12V 7Ah",
        warrantyMonths: 24,
        warrantyKm: 24000
    }
};

export const INITIAL_TASKS_DATABASE = [
    // 1. MOTOR Y ACEITE
    {
        id: "mot_aceite_nivel",
        nombre: "Revisión Nivel de Aceite 4T",
        categoria: "Motor y Aceite",
        intervaloKm: 500,
        intervaloDias: 15,
        notaTecnica: "Revisar con motor frío, moto vertical en superficie plana. Limpiar varilla y verificar sin roscar. Mantener entre marcas MIN y MAX.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 0
    },
    {
        id: "mot_aceite_cambio",
        nombre: "Cambio de Aceite de Motor 4T",
        categoria: "Motor y Aceite",
        primerServicioKm: 500,
        intervaloKm: 2000,
        intervaloDias: 90,
        notaTecnica: "Capacidad: 1200 cc (1.2 Litros). Usar SAE 20W-50 API SN o superior (Recomendado Castrol Power 1 4T). Cambiar con motor tibio.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 45000
    },
    {
        id: "mot_filtro_aire_limpieza",
        nombre: "Limpieza de Filtro de Aire",
        categoria: "Motor y Aceite",
        intervaloKm: 2000,
        intervaloDias: 60,
        notaTecnica: "Retirar la silla y tapa de caja de aire. Lavar elemento con solvente no inflamable, secar y lubricar ligeramente con aceite. Más seguido en polvo.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 10000
    },
    {
        id: "mot_filtro_aire_cambio",
        nombre: "Cambio de Filtro de Aire",
        categoria: "Motor y Aceite",
        intervaloKm: 6000,
        intervaloDias: 180,
        notaTecnica: "Reemplazo por filtro de espuma de alta densidad original AKT.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 25000
    },
    {
        id: "mot_cedazo_aceite",
        nombre: "Limpieza de Cedazo y Filtro Centrífugo de Aceite",
        categoria: "Motor y Aceite",
        intervaloKm: 4000,
        intervaloDias: null,
        notaTecnica: "Drenar aceite, retirar tapa derecha del motor y limpiar cedazo de mallas retenedoras de impurezas metálicas.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 35000
    },
    {
        id: "mot_bujia_calibracion",
        nombre: "Revisión y Calibración de Bujía",
        categoria: "Motor y Aceite",
        intervaloKm: 4000,
        intervaloDias: null,
        notaTecnica: "Inspeccionar electrodo y calibrar luz entre 0.6 mm y 0.7 mm. Usar gasolina corriente sin plomo (compresión 9.2:1).",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 8000
    },
    {
        id: "mot_bujia_cambio",
        nombre: "Cambio de Bujía",
        categoria: "Motor y Aceite",
        intervaloKm: 8000,
        intervaloDias: null,
        notaTecnica: "Sustitución de bujía por especificada en el manual.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 22000
    },
    {
        id: "mot_valvulas",
        nombre: "Calibración de Válvulas / Culata",
        categoria: "Motor y Aceite",
        intervaloKm: 5000,
        intervaloDias: null,
        notaTecnica: "Calibrar holgura de válvulas de admisión y escape en frío según especificación de taller.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 40000
    },
    {
        id: "mot_carburador",
        nombre: "Limpieza y Sincronización de Carburador / Ralentí",
        categoria: "Motor y Aceite",
        intervaloKm: 6000,
        intervaloDias: 180,
        notaTecnica: "Limpiar chicleres, vaso de flotación y ajustar ralentí a 1400 ± 100 RPM.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 45000
    },
    {
        id: "mot_llave_gasolina",
        nombre: "Revisión Llave de Gasolina (ON/OFF/RES) y Mangueras",
        categoria: "Motor y Aceite",
        intervaloKm: 2000,
        intervaloDias: null,
        notaTecnica: "Verificar ausencias de fisuras en mangueras. Mantener la llave en OFF cuando la moto esté parqueada.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 0
    },

    // 2. TRANSMISIÓN Y CADENA
    {
        id: "trans_cadena_tension",
        nombre: "Revisión Semanal de Tensión de Cadena",
        categoria: "Transmisión y Cadena",
        intervaloKm: 300,
        intervaloDias: 7,
        notaTecnica: "Con moto en gato central, girar rueda y buscar el punto más tenso. Holgura vertical debe ser entre 1.5 y 2.5 cm.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 0
    },
    {
        id: "trans_cadena_lubricacion",
        nombre: "Limpieza, Tensión y Lubricación de Cadena",
        categoria: "Transmisión y Cadena",
        intervaloKm: 500,
        intervaloDias: 15,
        notaTecnica: "Recomendación oficial del manual AKT cada 500 km. Desengrasar con cepillo suave y aplicar lubricante especial para cadenas.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 12000
    },
    {
        id: "trans_arrastre_inspeccion",
        nombre: "Inspección de Kit de Arrastre",
        categoria: "Transmisión y Cadena",
        intervaloKm: 2000,
        intervaloDias: null,
        notaTecnica: "Inspeccionar desgaste de dientes en piñón de salida y sprocket trasero. Revisar desgaste de empalmes.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 0
    },
    {
        id: "trans_arrastre_cambio",
        nombre: "Cambio de Kit de Arrastre Completo",
        categoria: "Transmisión y Cadena",
        intervaloKm: 15000,
        intervaloDias: null,
        notaTecnica: "Reemplazo de cadena 428, piñón y sprocket.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 140000
    },

    // 3. FRENOS
    {
        id: "fre_pastillas_insp",
        nombre: "Inspección Pastillas del/tras y Líneas de Freno",
        categoria: "Frenos",
        intervaloKm: 1000,
        intervaloDias: 30,
        notaTecnica: "Verificar ranuras límites de desgaste en pastillas lobuladas. Comprobar dureza de manigueta y recorrido del pedal.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 0
    },
    {
        id: "fre_pastillas_del_cambio",
        nombre: "Cambio Pastillas de Freno Delanteras",
        categoria: "Frenos",
        intervaloKm: 6000,
        intervaloDias: null,
        notaTecnica: "Sustitución de pastillas de disco delantero por orgánicas o semimetálicas.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 32000
    },
    {
        id: "fre_pastillas_tras_cambio",
        nombre: "Cambio Pastillas de Freno Traseras",
        categoria: "Frenos",
        intervaloKm: 6000,
        intervaloDias: null,
        notaTecnica: "Sustitución de pastillas de disco trasero.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 32000
    },
    {
        id: "fre_liquido_revision",
        nombre: "Revisión Nivel y Color de Líquido de Frenos",
        categoria: "Frenos",
        intervaloKm: 2000,
        intervaloDias: 60,
        notaTecnica: "Revisar visor en depósitos delantero y trasero. Si el nivel cae o se oscurece, verificar desgaste de pastillas o fugas.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 0
    },
    {
        id: "fre_liquido_cambio",
        nombre: "Cambio Total de Líquido de Frenos",
        categoria: "Frenos",
        intervaloKm: 20000,
        intervaloDias: 365,
        notaTecnica: "Manual pág. 21: Sustitución completa y purgado del sistema DOT 4 cada 1 año o 20,000 km.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 30000
    },

    // 4. LLANTAS Y RINES
    {
        id: "llan_presion",
        nombre: "Calibración de Presión de Aire en Frío",
        categoria: "Llantas y Rines",
        intervaloKm: 500,
        intervaloDias: 7,
        notaTecnica: "Delantera 90/90-19 a 30 PSI; Trasera 110/90-17 a 32 PSI (con neumático). Medir siempre con llantas frías.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 0
    },
    {
        id: "llan_inspeccion_radios",
        nombre: "Inspección Desgaste, Radios y Rines",
        categoria: "Llantas y Rines",
        intervaloKm: 1000,
        intervaloDias: 30,
        notaTecnica: "Revisar labrado de llanta, grietas y tensión de radios de ruedas de alambre. Evitar contacto con derivados del petróleo.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 15000
    },

    // 5. GUAYAS Y CONTROLES
    {
        id: "guaya_lubricacion",
        nombre: "Revisión, Tensión y Lubricación de Guayas (Clutch y Acelerador)",
        categoria: "Guayas y Controles",
        intervaloKm: 2000,
        intervaloDias: 60,
        notaTecnica: "Lubricar guayas con lubricante especial en aerosol. Dejar holgura libre de 2-3 mm en manigueta de clutch.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 10000
    },
    {
        id: "guaya_pivotes",
        nombre: "Lubricación de Pivotes, Soporte Lateral y Palanca Cambios",
        categoria: "Guayas y Controles",
        intervaloKm: 2000,
        intervaloDias: null,
        notaTecnica: "Aplicar grasa en articulación del gato lateral, pedal de cambio y pivotes de maniguetas.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 5000
    },
    {
        id: "guaya_cambio_preventivo",
        nombre: "Cambio Preventivo de Guayas",
        categoria: "Guayas y Controles",
        intervaloKm: 12000,
        intervaloDias: null,
        notaTecnica: "Reemplazo preventivo de guaya de clutch y guaya de acelerador para prevenir rupturas en ruta.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 28000
    },

    // 6. SUSPENSIÓN, DIRECCIÓN Y CHASIS
    {
        id: "susp_reapriete",
        nombre: "Reapriete General de Tornillería y Tuercas con Torque",
        categoria: "Suspensión, Dirección y Chasis",
        primerServicioKm: 500,
        intervaloKm: 2000,
        intervaloDias: null,
        notaTecnica: "Revisar pasadores de motor, tijera, soporte de posapiés y tornillos de manubrio con torquímetro.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 20000
    },
    {
        id: "susp_cunas_direccion",
        nombre: "Revisión y Ajuste de Cunas de Dirección",
        categoria: "Suspensión, Dirección y Chasis",
        intervaloKm: 4000,
        intervaloDias: null,
        notaTecnica: "Verificar holgura en el tren delantero. Engrasar y ajustar cunas para suavidad en el giro.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 25000
    },
    {
        id: "susp_barras_unishock",
        nombre: "Inspección de Suspensión Delantera y Unishock Trasero",
        categoria: "Suspensión, Dirección y Chasis",
        intervaloKm: 2000,
        intervaloDias: null,
        notaTecnica: "Inspeccionar retenedores de barras telescópicas en busca de fugas de aceite y rigidez de Unishock.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 0
    },
    {
        id: "susp_aceite_barras",
        nombre: "Cambio de Aceite de Barras Delanteras y Retenedores",
        categoria: "Suspensión, Dirección y Chasis",
        intervaloKm: 10000,
        intervaloDias: 365,
        notaTecnica: "Drenar fluido hidráulico de barras delanteras y remplazar sellos retenedores.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 75000
    },
    {
        id: "susp_engrase_tijera",
        nombre: "Engrase de Eje de Tijera y Ejes de Ruedas",
        categoria: "Suspensión, Dirección y Chasis",
        intervaloKm: 6000,
        intervaloDias: null,
        notaTecnica: "Desmontar eje de tijera trasera y ejes de ruedas para aplicar grasa de alta temperatura.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 35000
    },

    // 7. SISTEMA ELÉCTRICO Y BATERÍA
    {
        id: "elec_luces_general",
        nombre: "Revisión de Sistema Eléctrico (AHO, Stop, Puerto USB 5V)",
        categoria: "Sistema Eléctrico y Batería",
        intervaloKm: 1000,
        intervaloDias: 30,
        notaTecnica: "Verificar luces encendidas automáticas AHO Euro 3, altas/bajas, direccionales, pito y voltaje en toma USB.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 0
    },
    {
        id: "elec_bateria_limpieza",
        nombre: "Limpieza y Mantenimiento de Bornes de Batería Gel",
        categoria: "Sistema Eléctrico y Batería",
        intervaloKm: 4000,
        intervaloDias: 120,
        notaTecnica: "Batería Gel 12N7B-BS libre de mantenimiento. Desconectar polo negativo (-) primero. Limpiar bornes, aplicar grasa protectora y conectar positivo (+) primero.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 5000
    },

    // 8. LAVADO Y ANTICORROSIÓN
    {
        id: "lav_general",
        nombre: "Lavado General Preventivo",
        categoria: "Lavado y Anticorrosión",
        intervaloKm: null,
        intervaloDias: 7,
        notaTecnica: "Jabón de pH neutro y agua. NO usar chorros de agua a alta presión directamente en rodamientos, carburador ni tablero.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 15000
    },
    {
        id: "lav_anticorrosivo",
        nombre: "Aplicación de Protección Anticorrosiva / Anti-Óxido",
        categoria: "Lavado y Anticorrosión",
        intervaloKm: 1000,
        intervaloDias: 30,
        notaTecnica: "Aplicar lubricante dieléctrico / anticorrosivo en tornillería del chasis y partes expuestas a humedad.",
        ultimoKm: null,
        ultimaFecha: null,
        costoEstimado: 12000
    },

    // 9. DOCUMENTACIÓN Y LEGAL
    {
        id: "doc_soat",
        nombre: "Renovación de Seguro Obligatorio SOAT",
        categoria: "Documentación y Legal",
        intervaloKm: null,
        intervaloDias: 365,
        notaTecnica: "Obligatorio para circular. Renovación anual.",
        ultimoKm: null,
        ultimaFecha: "2026-09-08",
        costoEstimado: 700000
    },
    {
        id: "doc_tecnomecanica",
        nombre: "Revisión Técnico-Mecánica y de Gases",
        categoria: "Documentación y Legal",
        intervaloKm: null,
        intervaloDias: 730,
        notaTecnica: "Moto nueva exenta por 2 años desde la fecha de matrícula/compra (08/09/2026). Luego anual.",
        ultimoKm: null,
        ultimaFecha: "2026-09-08",
        costoEstimado: 210000
    }
];

export const TORQUE_DATA = [
    { rosca: "M4", g46: "1.2 - 1.5", g56: "1.5 - 2.0", g88: "2.8 - 3.2", g109: "4.0 - 4.5", g129: "4.8 - 5.2" },
    { rosca: "M5", g46: "2.5 - 3.0", g56: "3.2 - 3.8", g88: "5.5 - 6.2", g109: "8.0 - 8.8", g129: "9.5 - 10.5" },
    { rosca: "M6", g46: "4.5 - 5.2", g56: "5.5 - 6.5", g88: "9.5 - 10.5", g109: "14.0 - 15.5", g129: "16.5 - 18.0" },
    { rosca: "M8", g46: "11.0 - 12.5", g56: "14.0 - 15.5", g88: "23.0 - 25.0", g109: "33.0 - 36.0", g129: "39.0 - 42.0" },
    { rosca: "M10", g46: "22.0 - 25.0", g56: "28.0 - 31.0", g88: "46.0 - 50.0", g109: "65.0 - 72.0", g129: "78.0 - 85.0" },
    { rosca: "M12", g46: "38.0 - 43.0", g56: "48.0 - 54.0", g88: "80.0 - 88.0", g109: "115 - 125", g129: "135 - 145" },
    { rosca: "M14", g46: "60.0 - 68.0", g56: "75.0 - 85.0", g88: "128 - 140", g109: "185 - 200", g129: "215 - 235" },
    { rosca: "M16", g46: "95.0 - 105", g56: "120 - 132", g88: "200 - 220", g109: "285 - 310", g129: "340 - 370" },
    { rosca: "M18", g46: "130 - 145", g56: "165 - 180", g88: "275 - 300", g109: "390 - 425", g129: "470 - 510" },
    { rosca: "M20", g46: "185 - 205", g56: "230 - 255", g88: "390 - 430", g109: "550 - 600", g129: "660 - 720" },
    { rosca: "M24", g46: "320 - 355", g56: "400 - 440", g88: "670 - 740", g109: "950 - 1040", g129: "1140 - 1250" },
    { rosca: "M30", g46: "640 - 710", g56: "800 - 880", g88: "1350 - 1480", g109: "1900 - 2100", g129: "2300 - 2500" },
    { rosca: "M36", g46: "1100 - 1220", g56: "1400 - 1550", g88: "2350 - 2600", g109: "3300 - 3600", g129: "3900 - 4300" }
];

export const TRIP_CHECKLIST_ITEMS = [
    "1. Presión de aire en llantas en frío (30 PSI Del / 32 PSI Tras)",
    "2. Nivel de aceite 4T entre marcas MAX y MIN (1200 cc)",
    "3. Holgura vertical y lubricación de cadena (1.5 - 2.5 cm)",
    "4. Estado y grosor de pastillas de freno delanteras y traseras",
    "5. Funcionamiento de luces AHO, direccionales, freno y pito",
    "6. Juego libre de manigueta de clutch (2-3 mm) y guaya acelerador",
    "7. Ajuste de espejos retrovisores y tornillería de manubrio",
    "8. Kit de herramientas oficial bajo el sillín completo",
    "9. Bujía de repuesto y llave de bujía",
    "10. Guayas de repuesto (clutch y acelerador)",
    "11. Bombillos/Fusibles de repuesto para luces",
    "12. Tanque de combustible lleno y verificación de llave de paso (ON)",
    "13. Ausencia de fugas de aceite en barras delanteras o motor",
    "14. Documentos vigentes (SOAT, Licencia de Conducción, Tarjeta)",
    "15. Impermeable y equipo de seguridad en carretera"
];