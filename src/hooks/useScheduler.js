import { useMemo, useState } from "react";

const initialSchedules = [
  {
    id: 1,
    template: "Welcome Message",
    date: "2026-10-18",
    time: "18:00",
    repeat: "One Time",
    status: "Scheduled",
  },
  {
    id: 2,
    template: "Festival Offer",
    date: "2026-10-17",
    time: "12:00",
    repeat: "One Time",
    status: "Pending",
  },
  {
    id: 3,
    template: "Customer Follow-up",
    date: "2026-10-20",
    time: "09:00",
    repeat: "Weekly",
    status: "Scheduled",
  },
];

const timeSlots = [
  { label: "9 AM", value: "09:00" },
  { label: "12 PM", value: "12:00" },
  { label: "3 PM", value: "15:00" },
  { label: "6 PM", value: "18:00", best: true },
  { label: "8 PM", value: "20:00" },
];

const repeatOptions = ["One Time", "Daily", "Weekly", "Monthly"];

export default function useScheduler() {
  const today = new Date();

  const [schedules, setSchedules] = useState(initialSchedules);

  const [template, setTemplate] = useState("");
  const [audience, setAudience] = useState("");
  const [language, setLanguage] = useState("English");

  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleTime, setScheduleTime] = useState("18:00");
  const [repeatMode, setRepeatMode] = useState("One Time");

  const [calendarMonth, setCalendarMonth] = useState(9);
  const [calendarYear, setCalendarYear] = useState(2026);

  const [selectedDate, setSelectedDate] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();

  const firstDay = new Date(calendarYear, calendarMonth, 1).getDay();

  const monthName = new Date(calendarYear, calendarMonth).toLocaleString(
    "en-US",
    {
      month: "long",
    },
  );

  const calendarDays = useMemo(() => {
    const days = [];

    for (let i = 0; i < firstDay; i++) {
      days.push({
        key: `empty-${i}`,
        empty: true,
      });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const date = [
        calendarYear,
        String(calendarMonth + 1).padStart(2, "0"),
        String(day).padStart(2, "0"),
      ].join("-");

      const daySchedules = schedules.filter((item) => item.date === date);

      days.push({
        key: date,
        day,
        date,
        isToday:
          date ===
          [
            today.getFullYear(),
            String(today.getMonth() + 1).padStart(2, "0"),
            String(today.getDate()).padStart(2, "0"),
          ].join("-"),
        isSelected: selectedDate === date,
        hasScheduled: daySchedules.some((item) => item.status === "Scheduled"),
        hasPending: daySchedules.some((item) => item.status === "Pending"),
      });
    }

    return days;
  }, [
    calendarMonth,
    calendarYear,
    daysInMonth,
    firstDay,
    schedules,
    selectedDate,
    today,
  ]);

  const selectedDateSchedules = useMemo(() => {
    if (!selectedDate) return schedules;

    return schedules.filter((item) => item.date === selectedDate);
  }, [schedules, selectedDate]);

  const changeMonth = (direction) => {
    setCalendarMonth((currentMonth) => {
      let nextMonth = currentMonth + direction;

      if (nextMonth > 11) {
        setCalendarYear((year) => year + 1);
        nextMonth = 0;
      } else if (nextMonth < 0) {
        setCalendarYear((year) => year - 1);
        nextMonth = 11;
      }

      return nextMonth;
    });
  };

  const selectDay = (date) => {
    setSelectedDate(date);
    setScheduleDate(date);
  };

  const setSlot = (time) => {
    setScheduleTime(time);
  };

  const setRecur = (mode) => {
    setRepeatMode(mode);
  };

  const refreshBest = () => {
    setRefreshing(true);

    // Demo simulation. Replace this with your AI API call.
    setTimeout(() => {
      setRefreshing(false);

      window.alert(
        "AI refreshed: Best time is 6:00 PM – 8:00 PM. Tuesday and Thursday perform best.",
      );
    }, 800);
  };

  const applyBest = () => {
    setScheduleTime("18:00");

    window.alert("AI best time (6:00 PM) applied.");
  };

  const scheduleNow = () => {
    if (!scheduleDate) {
      window.alert("Please select a date.");
      return;
    }

    if (!scheduleTime) {
      window.alert("Please select a time.");
      return;
    }

    if (!template) {
      window.alert("Please select a message template.");
      return;
    }

    const selectedDateTime = new Date(`${scheduleDate}T${scheduleTime}:00`);

    if (selectedDateTime <= new Date()) {
      window.alert("Please select a future date and time.");
      return;
    }

    const newSchedule = {
      id: Date.now(),
      template,
      audience,
      language,
      date: scheduleDate,
      time: scheduleTime,
      repeat: repeatMode,
      status: "Scheduled",
    };

    setSchedules((previous) => [newSchedule, ...previous]);

    setSelectedDate(scheduleDate);

    window.alert(
      `Message scheduled for ${scheduleDate} at ${scheduleTime} (${repeatMode}).`,
    );
  };

  const cancelSched = (id) => {
    const confirmed = window.confirm("Cancel this scheduled message?");

    if (!confirmed) return;

    setSchedules((previous) => previous.filter((item) => item.id !== id));
  };

  const resetForm = () => {
    setTemplate("");
    setAudience("");
    setLanguage("English");
    setScheduleDate("");
    setScheduleTime("18:00");
    setRepeatMode("One Time");
  };

  return {
    schedules,
    template,
    setTemplate,
    audience,
    setAudience,
    language,
    setLanguage,
    scheduleDate,
    setScheduleDate,
    scheduleTime,
    setScheduleTime,
    repeatMode,
    setRepeatMode,
    calendarMonth,
    calendarYear,
    monthName,
    calendarDays,
    selectedDate,
    selectedDateSchedules,
    timeSlots,
    repeatOptions,
    refreshing,
    changeMonth,
    selectDay,
    setSlot,
    setRecur,
    refreshBest,
    applyBest,
    scheduleNow,
    cancelSched,
    resetForm,
  };
}
