import type { Reserva } from './reservaService';

export const DEMO_MODE_KEY = 'tempum_demo_mode';
const DEMO_RESERVAS_KEY = 'tempum_demo_reservas';

const buildDateTime = (dayOffset: number, hour: number, minute: number): string => {
    const date = new Date();
    date.setDate(date.getDate() + dayOffset);
    date.setHours(hour, minute, 0, 0);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');

    return `${year}-${month}-${day}T${hh}:${mm}:00`;
};

const createInitialDemoReservas = (): Reserva[] => [
    {
        id: 1001,
        nameClient: 'María González',
        service: 'Consultoría Estratégica (60 min)',
        startDate: buildDateTime(0, 9, 0),
        endDate: buildDateTime(0, 10, 0),
        estado: 'CONFIRMADA',
    },
    {
        id: 1002,
        nameClient: 'Carlos Mendoza',
        service: 'Auditoría de Procesos (45 min)',
        startDate: buildDateTime(0, 11, 0),
        endDate: buildDateTime(0, 11, 45),
        estado: 'PENDIENTE',
    },
    {
        id: 1003,
        nameClient: 'Sofía Ramírez',
        service: 'Demo de Plataforma B2B (30 min)',
        startDate: buildDateTime(0, 15, 30),
        endDate: buildDateTime(0, 16, 0),
        estado: 'CONFIRMADA',
    },
    {
        id: 1004,
        nameClient: 'Andrés Herrera',
        service: 'Sesión de Onboarding (60 min)',
        startDate: buildDateTime(1, 10, 0),
        endDate: buildDateTime(1, 11, 0),
        estado: 'CONFIRMADA',
    },
    {
        id: 1005,
        nameClient: 'Lucía Fernández',
        service: 'Revisión Trimestral (45 min)',
        startDate: buildDateTime(1, 14, 0),
        endDate: buildDateTime(1, 14, 45),
        estado: 'PENDIENTE',
    },
    {
        id: 1006,
        nameClient: 'Diego Castro',
        service: 'Soporte Técnico Avanzado (60 min)',
        startDate: buildDateTime(2, 9, 30),
        endDate: buildDateTime(2, 10, 30),
        estado: 'CANCELADA',
        motivoCancelacion: 'Reprogramada por conflicto de horario del cliente.',
    },
    {
        id: 1007,
        nameClient: 'Valentina Torres',
        service: 'Evaluación Inicial (30 min)',
        startDate: buildDateTime(2, 16, 0),
        endDate: buildDateTime(2, 16, 30),
        estado: 'CONFIRMADA',
    },
    {
        id: 1008,
        nameClient: 'Javier Morales',
        service: 'Taller de Integración API (90 min)',
        startDate: buildDateTime(3, 10, 30),
        endDate: buildDateTime(3, 12, 0),
        estado: 'PENDIENTE',
    },
    {
        id: 1009,
        nameClient: 'Camila Rojas',
        service: 'Seguimiento Comercial (30 min)',
        startDate: buildDateTime(4, 11, 30),
        endDate: buildDateTime(4, 12, 0),
        estado: 'CONFIRMADA',
    },
    {
        id: 1010,
        nameClient: 'Mateo Vargas',
        service: 'Diagnóstico Operativo (60 min)',
        startDate: buildDateTime(-1, 13, 0),
        endDate: buildDateTime(-1, 14, 0),
        estado: 'CONFIRMADA',
    },
    {
        id: 1011,
        nameClient: 'Elena Navarro',
        service: 'Capacitación de Equipo (60 min)',
        startDate: buildDateTime(-2, 15, 0),
        endDate: buildDateTime(-2, 16, 0),
        estado: 'CANCELADA',
        motivoCancelacion: 'Mantenimiento programado de sala.',
    },
    {
        id: 1012,
        nameClient: 'Sebastián Ortiz',
        service: 'Planificación Mensual (45 min)',
        startDate: buildDateTime(5, 9, 0),
        endDate: buildDateTime(5, 9, 45),
        estado: 'PENDIENTE',
    },
];

let memoryDemoReservas: Reserva[] | null = null;

const loadDemoReservas = (): Reserva[] => {
    if (memoryDemoReservas) {
        return memoryDemoReservas;
    }

    const stored = localStorage.getItem(DEMO_RESERVAS_KEY);
    if (stored) {
        try {
            const parsed = JSON.parse(stored) as Reserva[];
            if (Array.isArray(parsed)) {
                memoryDemoReservas = parsed;
                return memoryDemoReservas;
            }
        } catch {
            // Si hay JSON corrupto, regeneramos datos iniciales
        }
    }

    memoryDemoReservas = createInitialDemoReservas();
    localStorage.setItem(DEMO_RESERVAS_KEY, JSON.stringify(memoryDemoReservas));
    return memoryDemoReservas;
};

const saveDemoReservas = (reservas: Reserva[]): void => {
    memoryDemoReservas = reservas;
    localStorage.setItem(DEMO_RESERVAS_KEY, JSON.stringify(reservas));
};

export const isDemoMode = (): boolean => {
    return localStorage.getItem(DEMO_MODE_KEY) === 'true';
};

export const isNetworkOrCorsError = (err: unknown): boolean => {
    if (err instanceof TypeError) {
        return true;
    }
    if (err instanceof Error) {
        const msg = err.message.toLowerCase();
        return (
            msg.includes('failed to fetch') ||
            msg.includes('networkerror') ||
            msg.includes('network error') ||
            msg.includes('load failed') ||
            msg.includes('err_failed')
        );
    }
    return false;
};

export const activateDemoSession = (): string => {
    localStorage.setItem(DEMO_MODE_KEY, 'true');
    const initial = createInitialDemoReservas();
    saveDemoReservas(initial);

    // Token JWT simulado válido para que ProtectedRoute y la decodificación de rol en App.tsx funcionen sin cambios
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(JSON.stringify({ sub: 'demo@tempum.app', rol: 'ADMIN', demo: true }));
    return `${header}.${payload}.demo-signature`;
};

export const clearDemoSession = (): void => {
    memoryDemoReservas = null;
    localStorage.removeItem(DEMO_MODE_KEY);
    localStorage.removeItem(DEMO_RESERVAS_KEY);
};

export const getDemoReservas = (): Reserva[] => {
    return [...loadDemoReservas()];
};

export const createDemoReserva = (reserva: Reserva): Reserva => {
    const current = loadDemoReservas();
    const nextId = current.reduce((max, item) => Math.max(max, item.id ?? 1000), 1000) + 1;
    const created: Reserva = {
        ...reserva,
        id: nextId,
        estado: reserva.estado || 'PENDIENTE',
    };
    saveDemoReservas([created, ...current]);
    return created;
};

export const deleteDemoReserva = (id: number): void => {
    const current = loadDemoReservas();
    saveDemoReservas(current.filter((r) => r.id !== id));
};

export const confirmDemoReserva = (id: number): Reserva | undefined => {
    const current = loadDemoReservas();
    let updatedItem: Reserva | undefined;
    const next = current.map((r) => {
        if (r.id === id) {
            updatedItem = { ...r, estado: 'CONFIRMADA', motivoCancelacion: undefined };
            return updatedItem;
        }
        return r;
    });
    saveDemoReservas(next);
    return updatedItem;
};

export const cancelDemoReserva = (id: number, motivo?: string): Reserva | undefined => {
    const current = loadDemoReservas();
    let updatedItem: Reserva | undefined;
    const next = current.map((r) => {
        if (r.id === id) {
            updatedItem = {
                ...r,
                estado: 'CANCELADA',
                motivoCancelacion: motivo?.trim() || 'Cancelada desde el panel de gestión.',
            };
            return updatedItem;
        }
        return r;
    });
    saveDemoReservas(next);
    return updatedItem;
};
