"use client";

import { useState, useMemo } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { EventDialog } from "@/components/event/EventDialog";
import { useEvents } from "@/hooks/use-events";
import { format, startOfMonth, endOfMonth, isSameDay } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { Event } from "@shared/schema";

const WEEKDAYS = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];

function getDaysInMonth(year: number, month: number) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const days: (Date | null)[] = [];
  for (let i = 0; i < firstDay.getDay(); i++) days.push(null);
  for (let d = 1; d <= lastDay.getDate(); d++) days.push(new Date(year, month, d));
  // pad to complete last row
  while (days.length % 7 !== 0) days.push(null);
  return days;
}

// pill color based on event type
function getPillColor(eventType: string | null | undefined) {
  switch (eventType) {
    case "concert": return "bg-purple-600";
    case "festival": return "bg-violet-500";
    case "movie": return "bg-indigo-500";
    case "pop-culture": return "bg-fuchsia-500";
    case "social": return "bg-purple-500";
    default: return "bg-purple-600";
  }
}

function getDotColors(event: Event) {
  const base = ["bg-pink-400", "bg-blue-400", "bg-green-400"];
  if (event.intents?.includes("gifting")) return ["bg-pink-400", "bg-purple-400"];
  if (event.intents?.includes("party")) return ["bg-pink-400", "bg-blue-400"];
  if (event.intents?.includes("festive")) return ["bg-yellow-400", "bg-orange-400"];
  return base;
}

export default function HomePage() {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedEvents, setSelectedEvents] = useState<Event[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const monthStart = startOfMonth(new Date(viewYear, viewMonth));
  const monthEnd = endOfMonth(new Date(viewYear, viewMonth));

  const { data: allEvents = [] } = useEvents({
    start: format(monthStart, "yyyy-MM-dd"),
    end: format(monthEnd, "yyyy-MM-dd"),
  });

  // Group events by date
  const eventsByDate = useMemo(() => {
    const map: Record<string, Event[]> = {};
    for (const e of allEvents) {
      if (!map[e.date]) map[e.date] = [];
      map[e.date].push(e);
    }
    return map;
  }, [allEvents]);

  const calendarDays = useMemo(
    () => getDaysInMonth(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const prevMonth = () => {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0); }
    else setViewMonth(m => m + 1);
  };

  const handleDayClick = (date: Date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    const evts = eventsByDate[dateStr] ?? [];
    if (evts.length === 0) return; // don't open empty days
    setSelectedDate(dateStr);
    setSelectedEvents(evts);
    setIsDialogOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#f8f7ff]">
      <Navbar />

      <main className="container mx-auto px-4 py-10 max-w-6xl">
        {/* Centered heading */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <h1 className="text-5xl font-display font-bold tracking-tight text-gray-900 mb-3">
            Your Fashion Calendar
          </h1>
          <p className="text-muted-foreground max-w-lg mx-auto text-base">
            Plan your year and let our AI curate the perfect look for every occasion.
            Navigate to future months to see upcoming festivals and movies.
          </p>
        </motion.div>

        {/* Calendar card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden"
        >
          {/* Month nav */}
          <div className="flex items-center justify-between px-8 py-5 border-b border-gray-100">
            <button
              onClick={prevMonth}
              className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors text-gray-500"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-display font-semibold text-xl text-gray-900">
              {format(new Date(viewYear, viewMonth), "MMMM yyyy")}
            </span>
            <button
              onClick={nextMonth}
              className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors text-gray-500"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Weekday headers */}
          <div className="grid grid-cols-7 border-b border-gray-100">
            {WEEKDAYS.map(d => (
              <div key={d} className="py-3 text-center text-xs font-semibold text-gray-500 tracking-wider">
                {d}
              </div>
            ))}
          </div>

          {/* Day cells */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${viewYear}-${viewMonth}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="grid grid-cols-7"
            >
              {calendarDays.map((day, idx) => {
                if (!day) return (
                  <div
                    key={`empty-${idx}`}
                    className="min-h-[100px] border-b border-r border-gray-100 bg-gray-50/40"
                  />
                );

                const dateStr = format(day, "yyyy-MM-dd");
                const dayEvents = eventsByDate[dateStr] ?? [];
                const isToday = isSameDay(day, today);
                const isLastCol = (idx % 7 === 6);

                const visibleEvents = dayEvents.slice(0, 3);
                const extra = dayEvents.length - 3;

                return (
                  <div
                    key={dateStr}
                    onClick={() => dayEvents.length > 0 && handleDayClick(day)}
                    className={`
                                            min-h-[100px] p-2 border-b border-r border-gray-100 flex flex-col
                                            ${isLastCol ? "border-r-0" : ""}
                                            ${dayEvents.length > 0 ? "cursor-pointer hover:bg-purple-50/40 transition-colors" : ""}
                                        `}
                  >
                    {/* Date number */}
                    <div className={`
                                            w-7 h-7 rounded-full flex items-center justify-center text-sm font-medium mb-1.5 self-center
                                            ${isToday
                        ? "bg-purple-600 text-white"
                        : "text-gray-700"}
                                        `}>
                      {day.getDate()}
                    </div>

                    {/* Event pills */}
                    <div className="flex flex-col gap-[5px] flex-1">
                      {visibleEvents.map(event => {
                        const dots = getDotColors(event);
                        return (
                          <div key={event.id} className="flex flex-col gap-[3px]">
                            <div className={`
                                                            ${getPillColor(event.eventType)}
                                                            text-white rounded-full px-2 py-0.5 text-[10px] font-semibold
                                                            leading-tight truncate flex items-center gap-1
                                                        `} title={event.name}>
                              {event.name}
                            </div>
                            <div className="flex gap-1 pl-1">
                              {dots.map((c, i) => (
                                <span key={i} className={`w-1.5 h-1.5 rounded-full ${c}`} />
                              ))}
                            </div>
                          </div>
                        );
                      })}
                      {extra > 0 && (
                        <div className="text-[9px] font-semibold text-purple-600 pl-1">
                          +{extra} more
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </main>

      <EventDialog
        dateStr={selectedDate}
        events={selectedEvents}
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
      />
    </div>
  );
}
