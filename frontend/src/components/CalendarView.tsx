import { useState } from "react";
import { Calendar, momentLocalizer, type View } from "react-big-calendar";
import moment from "moment";
// @ts-ignore
import 'moment/locale/es';
import "react-big-calendar/lib/css/react-big-calendar.css";

// Inicializamos moment en español
moment.locale('es');
const localizer = momentLocalizer(moment);

interface Evento {
    id?: number;
    title: string;
    start: Date;
    end: Date;
    estado?: string;
}

interface Props {
    events: Evento[];
    onSelectEvent: (event: any) => void;
}

function CalendarView({ events, onSelectEvent }: Props) {
    // Definimos el estado para la fecha y vista actuales
    const [currentDate, setCurrentDate] = useState<Date>(new Date());
    const [currentView, setCurrentView] = useState<View>("month");

    return (
        <div className="h-[580px] w-full text-slate-900 tabular-nums">
            <Calendar
                localizer={localizer}
                events={events}
                startAccessor="start"
                endAccessor="end"
                onSelectEvent={onSelectEvent}
                views={['month', 'week', 'day']}
                
                // Conectamos el estado controlado del calendario
                date={currentDate}
                onNavigate={(newDate) => setCurrentDate(newDate)}
                view={currentView}
                onView={(newView) => setCurrentView(newView)}

                messages={{
                    next: "Sig.",
                    previous: "Ant.",
                    today: "Hoy",
                    month: "Mes",
                    week: "Semana",
                    day: "Día",
                    showMore: (total: number) => `+${total} más`
                }}
                eventPropGetter={(event: any) => {
                    // Configuración por defecto (Royal Blue pastel)
                    let backgroundColor = '#eff6ff';
                    let borderColor = '#bfdbfe';
                    let borderLeft = '3px solid #2563eb';
                    let color = '#1d4ed8';

                    if (event.estado === 'PENDIENTE') {
                        backgroundColor = '#fffbeb';
                        borderColor = '#fde68a';
                        borderLeft = '3px solid #d97706';
                        color = '#b45309';
                    }
                    if (event.estado === 'CONFIRMADA') {
                        backgroundColor = '#ecfdf5';
                        borderColor = '#a7f3d0';
                        borderLeft = '3px solid #059669';
                        color = '#047857';
                    }
                    if (event.estado === 'CANCELADA') {
                        backgroundColor = '#fff1f2';
                        borderColor = '#fecdd3';
                        borderLeft = '3px solid #e11d48';
                        color = '#be123c';
                    }

                    return {
                        style: {
                            backgroundColor,
                            borderTop: `1px solid ${borderColor}`,
                            borderRight: `1px solid ${borderColor}`,
                            borderBottom: `1px solid ${borderColor}`,
                            borderLeft,
                            color,
                            borderRadius: '6px',
                            padding: '3px 8px',
                            display: 'block'
                        }
                    };
                }}
                components={{
                    event: ({ event }: any) => (
                        <div className="flex flex-col h-full justify-center">
                            <span className="font-medium truncate text-xs leading-tight">
                                {event.title}
                            </span>
                        </div>
                    )
                }}
            />
        </div>
    );
}

export default CalendarView;