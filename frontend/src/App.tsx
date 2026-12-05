import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    getReservas, 
    crearReserva, 
    eliminarReserva, 
    confirmarReserva, 
    cancelarReserva, 
    type Reserva 
} from './services/reservaService';
import { clearDemoSession, isDemoMode } from './services/demoService';
import CalendarView from './components/CalendarView';
import { 
    Calendar as CalendarIcon, 
    LogOut, 
    Plus, 
    Trash2, 
    Check, 
    X, 
    Clock, 
    CalendarDays, 
    User, 
    Briefcase, 
    AlertCircle, 
    ListFilter,
    TrendingUp,
    Shield,
    Loader2 
} from 'lucide-react';

function App() {
    const [reservas, setReservas] = useState<Reserva[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
    const [motivoCancelacionText, setMotivoCancelacionText] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [error, setError] = useState('');
    const [eventoSeleccionado, setEventoSeleccionado] = useState<any>(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [reservaIdParaEliminar, setReservaIdParaEliminar] = useState<number | null>(null);

    const [form, setForm] = useState({
        nameClient: '',
        startDate: '',
        endDate: '',
        service: ''
    });

    const navigate = useNavigate();

    // Obtener el rol del usuario decodificando el token JWT (Base64)
    const token = localStorage.getItem('token');
    let userRole = 'USER';

    if (token) {
        try {
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(
                window.atob(base64)
                    .split('')
                    .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                    .join('')
            );
            const decoded = JSON.parse(jsonPayload);
            userRole = decoded.rol || 'USER';
        } catch (e) {
            console.error('Error al decodificar el token:', e);
        }
    }

    useEffect(() => {
        cargarReservas();
    }, []);

    // Desvanecer mensaje de éxito automáticamente
    useEffect(() => {
        if (successMessage) {
            const timer = setTimeout(() => setSuccessMessage(''), 4000);
            return () => clearTimeout(timer);
        }
    }, [successMessage]);

    // Desvanecer mensaje de error automáticamente
    useEffect(() => {
        if (error) {
            const timer = setTimeout(() => setError(''), 6000);
            return () => clearTimeout(timer);
        }
    }, [error]);

    const cargarReservas = async () => {
        setLoading(true);
        try {
            const data = await getReservas();
            setReservas(data);
            setError('');
        } catch (err: any) {
            setError(err.message || 'Error al conectar con el servidor.');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');
        try {
            await crearReserva(form);
            setSuccessMessage("¡Reserva creada correctamente!");
            setForm({
                nameClient: '',
                startDate: '',
                endDate: '',
                service: ''
            });
            setIsCreateModalOpen(false);
            cargarReservas();
        } catch (err: any) {
            setError(err.message || 'Error al guardar la reserva.');
            setIsCreateModalOpen(false); // Cerramos el modal para que el error sea visible en el Dashboard
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = (id: number) => {
        setReservaIdParaEliminar(id);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmarEliminacion = async () => {
        if (reservaIdParaEliminar === null) return;
        try {
            await eliminarReserva(reservaIdParaEliminar);
            setSuccessMessage("Reserva eliminada con éxito.");
            setIsDeleteModalOpen(false);
            setReservaIdParaEliminar(null);
            setEventoSeleccionado(null);
            cargarReservas();
        } catch (err: any) {
            setError(err.message || 'Error al eliminar la reserva.');
            setIsDeleteModalOpen(false);
            setReservaIdParaEliminar(null);
        }
    };

    const handleCancelarEliminacion = () => {
        setIsDeleteModalOpen(false);
        setReservaIdParaEliminar(null);
    };

    const handleConfirmar = async () => {
        if (!eventoSeleccionado) return;
        try {
            await confirmarReserva(eventoSeleccionado.id);
            setSuccessMessage("Reserva confirmada con éxito.");
            setEventoSeleccionado(null);
            cargarReservas();
        } catch (err: any) {
            setError(err.message || 'Error al confirmar la reserva.');
        }
    };

    const handleCancelar = () => {
        if (!eventoSeleccionado) return;
        setMotivoCancelacionText('');
        setIsCancelModalOpen(true); // Abrimos nuestro modal personalizado de cancelación
    };

    const handleConfirmarCancelacion = async () => {
        if (!eventoSeleccionado) return;
        try {
            await cancelarReserva(eventoSeleccionado.id, motivoCancelacionText);
            setSuccessMessage("Reserva cancelada correctamente.");
            setIsCancelModalOpen(false);
            setEventoSeleccionado(null);
            cargarReservas();
        } catch (err: any) {
            setError(err.message || 'Error al cancelar la reserva.');
            setIsCancelModalOpen(false);
        }
    };

    const handleLogout = () => {
        clearDemoSession();
        localStorage.removeItem('token');
        navigate('/login');
    };

    const demoModeActive = isDemoMode();

    // Mapeo para react-big-calendar
    const eventos = reservas.map((r) => ({
        title: `${r.nameClient} - ${r.service}`,
        start: new Date(r.startDate),
        end: new Date(r.endDate),
        estado: r.estado,
        id: r.id,
        motivoCancelacion: r.motivoCancelacion, // Cargamos el motivo en el evento
    }));

    // Estadísticas rápidas para el dashboard (SaaS)
    const totalReservas = reservas.length;
    const confirmadasCount = reservas.filter(r => r.estado === 'CONFIRMADA').length;
    const pendientesCount = reservas.filter(r => r.estado === 'PENDIENTE').length;
    const canceladasCount = reservas.filter(r => r.estado === 'CANCELADA').length;

    const getStatusBadgeClasses = (estado?: string) => {
        if (estado === 'CONFIRMADA') {
            return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
        }
        if (estado === 'CANCELADA') {
            return 'bg-rose-50 text-rose-700 border border-rose-200';
        }
        return 'bg-amber-50 text-amber-700 border border-amber-200';
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex font-sans">
            
            {/* SIDEBAR IZQUIERDO MINIMALISTA */}
            <aside className="hidden lg:flex lg:w-60 lg:flex-col bg-white border-r border-[#E2E8F0] shrink-0 sticky top-0 h-screen">
                <div className="h-14 px-5 border-b border-[#E2E8F0] flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[#2563EB] flex items-center justify-center text-white shadow-xs">
                        <CalendarDays className="w-4 h-4" />
                    </div>
                    <span className="text-base font-semibold tracking-tight text-[#0F172A]">
                        Tempum
                    </span>
                </div>

                <nav className="flex-1 p-3 space-y-1">
                    <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                        Gestión
                    </div>
                    <button
                        type="button"
                        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm bg-slate-100 text-slate-900 font-medium transition-colors"
                    >
                        <CalendarDays className="w-4 h-4 text-[#2563EB]" />
                        <span>Calendario y Citas</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setError('');
                            setIsCreateModalOpen(true);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[#64748B] hover:bg-slate-50 hover:text-[#0F172A] font-medium transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Nueva Reserva</span>
                    </button>
                </nav>

                <div className="p-3 border-t border-[#E2E8F0] space-y-2">
                    <div className="px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Shield className="w-4 h-4 text-[#64748B]" />
                            <span className="text-xs font-medium text-[#64748B]">Rol</span>
                        </div>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-white border border-[#E2E8F0] text-[#0F172A]">
                            {userRole}
                        </span>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[#64748B] hover:text-rose-700 hover:bg-rose-50 font-medium transition-colors"
                    >
                        <LogOut className="w-4 h-4" />
                        <span>Cerrar sesión</span>
                    </button>
                </div>
            </aside>

            {/* COLUMNA PRINCIPAL */}
            <div className="flex-1 flex flex-col min-w-0">
                
                {/* BANNER SUTIL DE MODO DEMO */}
                {demoModeActive && (
                    <div className="bg-blue-50 border-b border-blue-200 px-4 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between text-xs text-blue-800">
                        <div className="flex items-center gap-2 font-medium">
                            <span className="inline-block w-2 h-2 rounded-full bg-[#2563EB]" />
                            <span>Demo Mode (Preview Data)</span>
                        </div>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="font-medium text-[#2563EB] hover:text-blue-800 transition-colors"
                        >
                            Salir de Demo
                        </button>
                    </div>
                )}

                {/* 1. BARRA SUPERIOR COMPACTA (NAVBAR) */}
                <header className="sticky top-0 z-30 h-14 w-full border-b border-[#E2E8F0] bg-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="lg:hidden flex items-center gap-2">
                                <div className="w-8 h-8 rounded-lg bg-[#2563EB] flex items-center justify-center text-white shadow-xs">
                                    <CalendarDays className="w-4 h-4" />
                                </div>
                                <span className="text-base font-semibold tracking-tight text-[#0F172A]">
                                    Tempum
                                </span>
                            </div>
                            <div className="hidden lg:flex items-center gap-2">
                                <h1 className="text-sm font-semibold text-[#0F172A]">
                                    Panel de Reservas
                                </h1>
                                <span className="text-slate-300">/</span>
                                <span className="text-sm text-[#64748B]">
                                    Vista General
                                </span>
                            </div>
                        </div>
                        
                        <div className="flex items-center gap-2.5">
                            <button
                                onClick={() => {
                                    setError('');
                                    setIsCreateModalOpen(true);
                                }}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#2563EB] hover:bg-blue-700 text-white rounded-lg text-sm font-medium shadow-xs transition-colors"
                            >
                                <Plus className="w-4 h-4" />
                                <span>Nueva Reserva</span>
                            </button>
                            
                            <button
                                onClick={handleLogout}
                                className="lg:hidden inline-flex items-center justify-center p-2 text-[#64748B] hover:text-rose-700 hover:bg-rose-50 rounded-lg border border-[#E2E8F0] transition-colors"
                                title="Cerrar sesión"
                            >
                                <LogOut className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </header>

                {/* CONTENIDO PRINCIPAL */}
                <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
                    
                    {/* ALERTAS DE ESTADO */}
                    {successMessage && (
                        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl flex items-center gap-3 shadow-xs animate-fade-in">
                            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span className="text-sm font-medium">{successMessage}</span>
                        </div>
                    )}

                    {error && (
                        <div className="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-xl flex items-center justify-between gap-3 shadow-xs animate-fade-in">
                            <div className="flex items-center gap-3">
                                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                                <span className="text-sm font-medium">{error}</span>
                            </div>
                            <button
                                onClick={() => setError('')}
                                className="text-rose-600 hover:text-rose-800 hover:bg-rose-100 p-1 rounded-md transition-colors"
                                title="Cerrar"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    )}

                    {/* TARJETAS DE MÉTRICAS (KPI STATS ROW) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                        <div className="bg-white p-5 rounded-xl border border-[#E2E8F0] shadow-xs flex flex-col justify-between gap-3">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-medium text-[#64748B]">Total Reservas</span>
                                <div className="p-2 bg-slate-50 text-[#64748B] rounded-lg border border-[#E2E8F0]">
                                    <CalendarIcon className="w-4 h-4" />
                                </div>
                            </div>
                            <div className="flex items-baseline justify-between">
                                <h3 className="text-2xl font-bold text-[#0F172A] tabular-nums tracking-tight">
                                    {loading ? '—' : totalReservas}
                                </h3>
                                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#64748B] bg-slate-50 border border-[#E2E8F0] px-2 py-0.5 rounded-full">
                                    <TrendingUp className="w-3 h-3 text-[#2563EB]" />
                                    Activas
                                </span>
                            </div>
                        </div>

                        <div className="bg-white p-5 rounded-xl border border-[#E2E8F0] shadow-xs flex flex-col justify-between gap-3">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-medium text-[#64748B]">Confirmadas</span>
                                <div className="p-2 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-200">
                                    <Check className="w-4 h-4" />
                                </div>
                            </div>
                            <div className="flex items-baseline justify-between">
                                <h3 className="text-2xl font-bold text-[#0F172A] tabular-nums tracking-tight">
                                    {loading ? '—' : confirmadasCount}
                                </h3>
                                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 tabular-nums">
                                    {totalReservas > 0 ? `${Math.round((confirmadasCount / totalReservas) * 100)}%` : '0%'}
                                </span>
                            </div>
                        </div>

                        <div className="bg-white p-5 rounded-xl border border-[#E2E8F0] shadow-xs flex flex-col justify-between gap-3">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-medium text-[#64748B]">Pendientes</span>
                                <div className="p-2 bg-amber-50 text-amber-700 rounded-lg border border-amber-200">
                                    <Clock className="w-4 h-4" />
                                </div>
                            </div>
                            <div className="flex items-baseline justify-between">
                                <h3 className="text-2xl font-bold text-[#0F172A] tabular-nums tracking-tight">
                                    {loading ? '—' : pendientesCount}
                                </h3>
                                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                                    Por revisar
                                </span>
                            </div>
                        </div>

                        <div className="bg-white p-5 rounded-xl border border-[#E2E8F0] shadow-xs flex flex-col justify-between gap-3">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-medium text-[#64748B]">Canceladas</span>
                                <div className="p-2 bg-rose-50 text-rose-700 rounded-lg border border-rose-200">
                                    <X className="w-4 h-4" />
                                </div>
                            </div>
                            <div className="flex items-baseline justify-between">
                                <h3 className="text-2xl font-bold text-[#0F172A] tabular-nums tracking-tight">
                                    {loading ? '—' : canceladasCount}
                                </h3>
                                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 tabular-nums">
                                    {totalReservas > 0 ? `${Math.round((canceladasCount / totalReservas) * 100)}%` : '0%'}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* FILA DEL CALENDARIO + LISTADO */}
                    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                        
                        {/* CALENDARIO */}
                        <div className="xl:col-span-8 bg-white p-5 sm:p-6 rounded-xl border border-[#E2E8F0] shadow-xs flex flex-col">
                            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E2E8F0]">
                                <div>
                                    <h2 className="text-base font-semibold text-[#0F172A] flex items-center gap-2">
                                        <CalendarDays className="w-4 h-4 text-[#2563EB]" />
                                        <span>Calendario de Citas</span>
                                    </h2>
                                    <p className="text-xs text-[#64748B] mt-0.5">
                                        Haz clic sobre cualquier evento para ver detalles o gestionar su estado.
                                    </p>
                                </div>
                            </div>

                            {loading && reservas.length === 0 ? (
                                <div className="flex-1 flex flex-col items-center justify-center py-24 space-y-3">
                                    <Loader2 className="w-8 h-8 text-[#2563EB] animate-spin" />
                                    <p className="text-[#64748B] text-sm font-medium">Cargando tus citas del mes...</p>
                                </div>
                            ) : (
                                <div className="flex-1">
                                    <CalendarView
                                        events={eventos}
                                        onSelectEvent={(event) => setEventoSeleccionado(event)}
                                    />
                                </div>
                            )}
                        </div>

                        {/* PANEL DE RESERVAS LATERAL */}
                        <div className="xl:col-span-4 bg-white p-5 sm:p-6 rounded-xl border border-[#E2E8F0] shadow-xs flex flex-col h-[690px]">
                            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E2E8F0]">
                                <h2 className="text-base font-semibold text-[#0F172A] flex items-center gap-2">
                                    <ListFilter className="w-4 h-4 text-[#64748B]" />
                                    <span>Listado de Citas</span>
                                </h2>
                                <span className="text-xs font-medium text-[#64748B] bg-[#F8FAFC] border border-[#E2E8F0] px-2 py-0.5 rounded-full tabular-nums">
                                    {reservas.length}
                                </span>
                            </div>
                            
                            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                                {loading && reservas.length === 0 ? (
                                    Array.from({ length: 4 }).map((_, i) => (
                                        <div key={i} className="border border-[#E2E8F0] p-4 rounded-lg space-y-2.5 animate-pulse bg-white">
                                            <div className="h-4 bg-slate-100 rounded w-2/3"></div>
                                            <div className="h-3 bg-slate-100 rounded w-1/2"></div>
                                            <div className="h-3 bg-slate-100 rounded w-1/3"></div>
                                        </div>
                                    ))
                                ) : reservas.length === 0 ? (
                                    <div className="h-full flex flex-col items-center justify-center text-center p-6">
                                        <div className="w-12 h-12 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#64748B] mb-3">
                                            <CalendarIcon className="w-5 h-5" />
                                        </div>
                                        <h4 className="text-sm font-semibold text-[#0F172A]">Sin reservas registradas</h4>
                                        <p className="text-xs text-[#64748B] mt-1 max-w-[200px]">
                                            Comienza creando una nueva cita con el botón "Nueva Reserva".
                                        </p>
                                    </div>
                                ) : (
                                    reservas.map((r) => (
                                        <div 
                                            key={r.id} 
                                            className="p-3.5 rounded-lg border border-[#E2E8F0] bg-white hover:border-slate-300 transition-colors flex flex-col justify-between gap-2.5"
                                        >
                                            <div>
                                                <div className="flex items-start justify-between gap-2 mb-1.5">
                                                    <span className="font-semibold text-[#0F172A] text-sm leading-snug">
                                                        {r.nameClient}
                                                    </span>
                                                    <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full shrink-0 ${getStatusBadgeClasses(r.estado)}`}>
                                                        {r.estado}
                                                    </span>
                                                </div>
                                                
                                                <div className="space-y-1 text-xs text-[#64748B]">
                                                    <div className="flex items-center gap-1.5">
                                                        <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                        <span className="truncate">{r.service}</span>
                                                    </div>
                                                    <div className="flex items-center gap-1.5 tabular-nums">
                                                        <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                        <span>
                                                            {new Date(r.startDate).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                                                        </span>
                                                    </div>
                                                    {r.estado === 'CANCELADA' && r.motivoCancelacion && (
                                                        <div className="text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded-md px-2.5 py-1.5 mt-2">
                                                            <span className="font-medium">Motivo:</span> "{r.motivoCancelacion}"
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-end border-t border-slate-100 pt-2">
                                                <button 
                                                    onClick={() => handleDelete(r.id!)}
                                                    className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] hover:text-rose-700 px-2 py-1 hover:bg-rose-50 rounded-md transition-colors"
                                                    title="Eliminar cita"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                    <span>Eliminar</span>
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </main>
            </div>

            {/* 4. MODAL DE CREACIÓN DE RESERVAS */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px] animate-fade-in">
                    <div className="w-full max-w-lg bg-white border border-[#E2E8F0] rounded-xl shadow-lg overflow-hidden animate-scale-up">
                        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
                            <h3 className="text-base font-semibold text-[#0F172A] flex items-center gap-2">
                                <CalendarDays className="w-4 h-4 text-[#2563EB]" />
                                <span>Crear Nueva Reserva</span>
                            </h3>
                            <button 
                                onClick={() => setIsCreateModalOpen(false)}
                                className="text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100 p-1.5 rounded-lg transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-[#0F172A] block">
                                    Nombre del Cliente
                                </label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <User className="w-4 h-4 text-[#64748B]" />
                                    </div>
                                    <input
                                        required
                                        name="nameClient"
                                        type="text"
                                        value={form.nameClient}
                                        onChange={handleChange}
                                        placeholder="Ej. Juan Pérez"
                                        className="block w-full pl-9 pr-3 py-2 bg-white border border-[#E2E8F0] rounded-lg text-sm text-[#0F172A] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/15 focus:border-[#2563EB] transition-colors"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-[#0F172A] block">
                                    Servicio
                                </label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Briefcase className="w-4 h-4 text-[#64748B]" />
                                    </div>
                                    <input
                                        required
                                        name="service"
                                        type="text"
                                        value={form.service}
                                        onChange={handleChange}
                                        placeholder="Ej. Consulta Médica, Asesoría..."
                                        className="block w-full pl-9 pr-3 py-2 bg-white border border-[#E2E8F0] rounded-lg text-sm text-[#0F172A] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/15 focus:border-[#2563EB] transition-colors"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium text-[#0F172A] block">
                                        Fecha de Inicio
                                    </label>
                                    <input
                                        required
                                        name="startDate"
                                        type="datetime-local"
                                        value={form.startDate}
                                        onChange={handleChange}
                                        className="block w-full px-3 py-2 bg-white border border-[#E2E8F0] rounded-lg text-sm text-[#0F172A] tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600/15 focus:border-[#2563EB] transition-colors"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-xs font-medium text-[#0F172A] block">
                                        Fecha de Fin
                                    </label>
                                    <input
                                        required
                                        name="endDate"
                                        type="datetime-local"
                                        value={form.endDate}
                                        onChange={handleChange}
                                        className="block w-full px-3 py-2 bg-white border border-[#E2E8F0] rounded-lg text-sm text-[#0F172A] tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600/15 focus:border-[#2563EB] transition-colors"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-2.5 justify-end pt-4 border-t border-[#E2E8F0]">
                                <button
                                    type="button"
                                    onClick={() => setIsCreateModalOpen(false)}
                                    className="px-4 py-2 bg-white hover:bg-slate-50 text-[#0F172A] border border-[#E2E8F0] rounded-lg text-sm font-medium transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#2563EB] hover:bg-blue-700 text-white rounded-lg text-sm font-medium shadow-xs disabled:opacity-50 transition-colors"
                                >
                                    {submitting ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            <span>Guardando...</span>
                                        </>
                                    ) : (
                                        <span>Crear Reserva</span>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* 5. MODAL DE GESTIÓN DE EVENTOS SELECCIONADOS */}
            {eventoSeleccionado && !isCancelModalOpen && !isDeleteModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px] animate-fade-in">
                    <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-xl shadow-lg overflow-hidden animate-scale-up">
                        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
                            <h3 className="text-base font-semibold text-[#0F172A]">Detalles de la Cita</h3>
                            <button 
                                onClick={() => setEventoSeleccionado(null)}
                                className="text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100 p-1.5 rounded-lg transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            <div className="space-y-4">
                                <div>
                                    <p className="text-xs font-medium text-[#64748B]">Cliente y Servicio</p>
                                    <h4 className="text-base font-semibold text-[#0F172A] mt-0.5">{eventoSeleccionado.title}</h4>
                                </div>

                                <div className="grid grid-cols-2 gap-4 p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                                    <div>
                                        <p className="text-xs font-medium text-[#64748B]">Inicio</p>
                                        <p className="text-xs font-semibold text-[#0F172A] mt-0.5 tabular-nums">
                                            {new Date(eventoSeleccionado.start).toLocaleString()}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium text-[#64748B]">Fin</p>
                                        <p className="text-xs font-semibold text-[#0F172A] mt-0.5 tabular-nums">
                                            {new Date(eventoSeleccionado.end).toLocaleString()}
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <p className="text-xs font-medium text-[#64748B]">Estado Actual</p>
                                    <span className={`inline-block text-xs font-medium px-2.5 py-0.5 rounded-full mt-1.5 ${getStatusBadgeClasses(eventoSeleccionado.estado)}`}>
                                        {eventoSeleccionado.estado}
                                    </span>
                                    {eventoSeleccionado.estado === 'CANCELADA' && eventoSeleccionado.motivoCancelacion && (
                                        <div className="mt-3 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs leading-relaxed">
                                            <span className="font-semibold block text-[11px] text-rose-700 mb-0.5">
                                                Motivo de Cancelación
                                            </span>
                                            "{eventoSeleccionado.motivoCancelacion}"
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-[#E2E8F0]">
                                {userRole === 'ADMIN' && eventoSeleccionado.estado !== 'CONFIRMADA' && (
                                    <button
                                        onClick={handleConfirmar}
                                        className="inline-flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-medium transition-colors shadow-xs"
                                    >
                                        <Check className="w-3.5 h-3.5" />
                                        Confirmar
                                    </button>
                                )}

                                {userRole === 'ADMIN' && eventoSeleccionado.estado !== 'CANCELADA' && (
                                    <button
                                        onClick={handleCancelar}
                                        className="inline-flex items-center gap-1.5 px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg text-xs font-medium transition-colors"
                                    >
                                        <X className="w-3.5 h-3.5" />
                                        Cancelar Cita
                                    </button>
                                )}

                                <button
                                    onClick={() => handleDelete(eventoSeleccionado.id)}
                                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-medium transition-colors ml-auto"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    Eliminar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* 6. MODAL DE MOTIVO DE CANCELACIÓN (CUSTOM REACT MODAL) */}
            {isCancelModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px] animate-fade-in">
                    <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-xl shadow-lg overflow-hidden animate-scale-up">
                        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
                            <h3 className="text-base font-semibold text-[#0F172A] flex items-center gap-2">
                                <AlertCircle className="w-4 h-4 text-amber-600" />
                                <span>Cancelar Cita</span>
                            </h3>
                            <button 
                                onClick={() => setIsCancelModalOpen(false)}
                                className="text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100 p-1.5 rounded-lg transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            <p className="text-sm text-[#64748B]">
                                Por favor, ingresa el motivo por el cual cancelas esta cita. Esta nota se le mostrará al cliente.
                            </p>
                            
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-[#0F172A] block">
                                    Motivo de Cancelación
                                </label>
                                <textarea
                                    value={motivoCancelacionText}
                                    onChange={(e) => setMotivoCancelacionText(e.target.value)}
                                    placeholder="Ej. No estaré disponible en ese horario / Mantenimiento de equipo..."
                                    className="block w-full px-3 py-2 bg-white border border-[#E2E8F0] rounded-lg text-sm text-[#0F172A] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/15 focus:border-[#2563EB] h-28 resize-none transition-colors"
                                />
                            </div>

                            <div className="flex gap-2.5 justify-end pt-4 border-t border-[#E2E8F0]">
                                <button
                                    onClick={() => setIsCancelModalOpen(false)}
                                    className="px-4 py-2 bg-white hover:bg-slate-50 text-[#0F172A] border border-[#E2E8F0] rounded-lg text-sm font-medium transition-colors"
                                >
                                    Atrás
                                </button>
                                <button
                                    onClick={handleConfirmarCancelacion}
                                    className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-sm font-medium shadow-xs transition-colors"
                                >
                                    Confirmar Cancelación
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* 7. MODAL DE CONFIRMACIÓN DE ELIMINACIÓN (CUSTOM REACT MODAL) */}
            {isDeleteModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px] animate-fade-in">
                    <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-xl shadow-lg overflow-hidden animate-scale-up">
                        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
                            <h3 className="text-base font-semibold text-[#0F172A] flex items-center gap-2">
                                <Trash2 className="w-4 h-4 text-rose-600" />
                                <span>Eliminar Reserva</span>
                            </h3>
                            <button 
                                onClick={handleCancelarEliminacion}
                                className="text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100 p-1.5 rounded-lg transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            <p className="text-sm text-[#64748B]">
                                ¿Estás seguro de que deseas eliminar esta reserva? Esta acción no se puede deshacer y liberará el horario seleccionado.
                            </p>

                            <div className="flex gap-2.5 justify-end pt-4 border-t border-[#E2E8F0]">
                                <button
                                    type="button"
                                    onClick={handleCancelarEliminacion}
                                    className="px-4 py-2 bg-white hover:bg-slate-50 text-[#0F172A] border border-[#E2E8F0] rounded-lg text-sm font-medium transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="button"
                                    onClick={handleConfirmarEliminacion}
                                    className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-sm font-medium shadow-xs transition-colors"
                                >
                                    Confirmar Eliminación
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default App;