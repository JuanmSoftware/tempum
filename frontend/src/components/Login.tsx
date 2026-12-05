import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login, register } from '../services/authService';
import { activateDemoSession, clearDemoSession, isNetworkOrCorsError } from '../services/demoService';
import { Mail, Lock, CalendarDays, Loader2, AlertCircle, User, Shield } from 'lucide-react';

/**
 * Página de Login 
 * Permite a los usuarios autenticarse o registrarse.
 */
const Login = () => {
    const [isRegister, setIsRegister] = useState(false);
    const [nombre, setNombre] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rol, setRol] = useState('USER');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleDemoLogin = () => {
        const demoToken = activateDemoSession();
        localStorage.setItem('token', demoToken);
        navigate('/');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (isRegister) {
                // Registrar nuevo usuario
                await register({ nombre, email, password, rol });
            }

            // Iniciar sesión automáticamente después de registrarse o iniciar sesión directamente
            const token = await login({ email, password });

            // Limpiamos cualquier sesión demo previa si el backend respondió correctamente
            clearDemoSession();

            // 1. Guardamos el token en localStorage con la clave "token"
            localStorage.setItem('token', token);

            // 2. Redirigimos al usuario a la página de inicio protegida
            navigate('/');
        } catch (err: any) {
            if (isNetworkOrCorsError(err)) {
                handleDemoLogin();
                return;
            }
            setError(err.message || 'Ocurrió un error inesperado.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full flex flex-col justify-center items-center bg-[#F8FAFC] px-4 py-12">
            {/* Brand Header */}
            <div className="flex items-center gap-2.5 mb-8">
                <div className="w-9 h-9 rounded-lg bg-[#2563EB] flex items-center justify-center text-white shadow-xs">
                    <CalendarDays className="w-5 h-5" />
                </div>
                <span className="text-xl font-semibold tracking-tight text-[#0F172A]">
                    Tempum
                </span>
            </div>

            {/* Minimalist Auth Card */}
            <div className="w-full max-w-[400px] bg-white border border-[#E2E8F0] rounded-xl shadow-xs p-7 sm:p-8">
                <div className="mb-6">
                    <h1 className="text-xl font-semibold tracking-tight text-[#0F172A]">
                        {isRegister ? 'Crear una cuenta' : 'Inicia sesión en Tempum'}
                    </h1>
                    <p className="text-sm text-[#64748B] mt-1">
                        {isRegister
                            ? 'Completa tus datos para comenzar a agendar.'
                            : 'Ingresa tus credenciales para acceder a tu panel.'}
                    </p>
                </div>

                {/* Formulario */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Alerta de Error */}
                    {error && (
                        <div className="flex items-start gap-2.5 bg-rose-50 border border-rose-200 text-rose-700 p-3.5 rounded-lg text-sm">
                            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                            <div>
                                <span className="font-medium">Error: </span>
                                {error}
                            </div>
                        </div>
                    )}

                    {/* Campo de Nombre (solo en registro) */}
                    {isRegister && (
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-[#0F172A] block">
                                Nombre completo
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <User className="h-4 w-4 text-[#64748B]" />
                                </div>
                                <input
                                    type="text"
                                    required
                                    value={nombre}
                                    onChange={(e) => setNombre(e.target.value)}
                                    className="block w-full pl-9 pr-3 py-2 bg-white border border-[#E2E8F0] rounded-lg text-sm text-[#0F172A] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/15 focus:border-[#2563EB] transition-colors"
                                    placeholder="Tu nombre completo"
                                />
                            </div>
                        </div>
                    )}

                    {/* Campo de Correo Electrónico */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-[#0F172A] block">
                            Correo electrónico
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Mail className="h-4 w-4 text-[#64748B]" />
                            </div>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="block w-full pl-9 pr-3 py-2 bg-white border border-[#E2E8F0] rounded-lg text-sm text-[#0F172A] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/15 focus:border-[#2563EB] transition-colors"
                                placeholder="nombre@empresa.com"
                            />
                        </div>
                    </div>

                    {/* Campo de Contraseña */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-[#0F172A] block">
                            Contraseña
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Lock className="h-4 w-4 text-[#64748B]" />
                            </div>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="block w-full pl-9 pr-3 py-2 bg-white border border-[#E2E8F0] rounded-lg text-sm text-[#0F172A] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/15 focus:border-[#2563EB] transition-colors"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    {/* Campo de Rol (solo en registro) */}
                    {isRegister && (
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-[#0F172A] block">
                                Rol
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Shield className="h-4 w-4 text-[#64748B]" />
                                </div>
                                <select
                                    value={rol}
                                    onChange={(e) => setRol(e.target.value)}
                                    className="block w-full pl-9 pr-3 py-2 bg-white border border-[#E2E8F0] rounded-lg text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-blue-600/15 focus:border-[#2563EB] transition-colors"
                                >
                                    <option value="USER">Usuario (Cliente)</option>
                                    <option value="ADMIN">Administrador</option>
                                </select>
                            </div>
                        </div>
                    )}

                    {/* Botón de envío */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full mt-2 flex justify-center items-center py-2.5 px-4 rounded-lg text-sm font-medium text-white bg-[#2563EB] hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#2563EB] disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-xs"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="animate-spin -ml-1 mr-2 h-4 w-4" />
                                {isRegister ? 'Registrando usuario...' : 'Validando credenciales...'}
                            </>
                        ) : (
                            isRegister ? 'Crear Cuenta' : 'Iniciar Sesión'
                        )}
                    </button>

                    {/* Botón secundario para Demo Interactiva */}
                    <button
                        type="button"
                        onClick={handleDemoLogin}
                        disabled={loading}
                        className="w-full flex justify-center items-center py-2.5 px-4 rounded-lg text-sm font-medium text-[#0F172A] bg-white hover:bg-slate-50 border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        Explorar Demo Interactiva
                    </button>
                </form>

                {/* Enlace para alternar entre Login y Registro */}
                <div className="mt-6 pt-5 border-t border-[#E2E8F0] text-center">
                    <button
                        type="button"
                        onClick={() => {
                            setIsRegister(!isRegister);
                            setError('');
                        }}
                        className="text-sm font-medium text-[#2563EB] hover:text-blue-700 transition-colors"
                    >
                        {isRegister ? '¿Ya tienes cuenta? Inicia sesión' : '¿No tienes cuenta? Regístrate'}
                    </button>
                </div>
            </div>

            <p className="mt-6 text-xs text-[#64748B]">
                Tempum Scheduling Platform
            </p>
        </div>
    );
};

export default Login;

