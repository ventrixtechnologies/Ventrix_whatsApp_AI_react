import { AnimatePresence, motion } from "framer-motion";
import useScheduler from "../../hooks/useScheduler";

const list = { show: { transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

const card = "rounded-[20px] border border-[#DCE8E2] bg-white p-5 sm:p-6";
const field =
  "w-full rounded-xl border border-[#DCE8E2] bg-white px-4 py-3 text-sm outline-none focus:border-[#07543A] focus:ring-4 focus:ring-[#C9F5D6]";
const label = "mb-1 block text-sm font-bold";
const choice = (active) =>
  `rounded-xl border px-4 py-3 text-sm font-bold ${
    active
      ? "border-[#07543A] bg-[#07543A] text-white"
      : "border-[#DCE8E2] bg-white hover:bg-[#E8F9EE]"
  }`;

function Select({ title, value, onChange, options, placeholder }) {
  return (
    <label className="block">
      <span className={label}>{title}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={field}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function SchedulerContent() {
  const {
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
    calendarDays,
    monthName,
    calendarYear,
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
  } = useScheduler();

  return (
    <motion.section
      variants={list}
      initial="hidden"
      animate="show"
      className="space-y-6 bg-white px-4 py-6 text-[#0B2A20] sm:px-8 lg:px-10"
    >
      <motion.div
        variants={item}
        className="flex flex-col justify-between gap-4 rounded-[20px] bg-[#D8D6FF] p-6 sm:flex-row sm:items-center"
      >
        <div>
          <h2 className="text-xl font-bold">AI Best Time to Send</h2>
          <p className="mt-1 text-sm text-[#27443A]">
            Your audience is most active between 6:00 PM and 8:00 PM. Tuesday
            and Thursday perform best.
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={refreshBest}
            disabled={refreshing}
            className="min-h-11 rounded-xl bg-white px-4 text-sm font-bold disabled:opacity-50"
          >
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
          <button
            type="button"
            onClick={applyBest}
            className="min-h-11 rounded-xl bg-[#07543A] px-4 text-sm font-bold text-white"
          >
            Apply Best Time
          </button>
        </div>
      </motion.div>

      <div className="grid gap-6 xl:grid-cols-3">
        <motion.div
          variants={item}
          className={`${card} space-y-5 xl:col-span-2`}
        >
          <h2 className="text-xl font-bold">Schedule New Message</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              title="Message Template"
              placeholder="Select Template"
              value={template}
              onChange={setTemplate}
              options={[
                "Welcome Message",
                "Festival Offer",
                "Customer Follow-up",
                "Promotional Message",
              ]}
            />
            <Select
              title="Audience"
              placeholder="Select Audience"
              value={audience}
              onChange={setAudience}
              options={["All Contacts", "Customers", "Leads", "New Customers"]}
            />
            <Select
              title="Language"
              value={language}
              onChange={setLanguage}
              options={["English", "Tamil", "Hindi", "Telugu"]}
            />
            <label className="block">
              <span className={label}>Schedule Date</span>
              <input
                type="date"
                value={scheduleDate}
                min={new Date().toLocaleDateString("en-CA")}
                onChange={(event) => {
                  setScheduleDate(event.target.value);
                  selectDay(event.target.value);
                }}
                className={field}
              />
            </label>
          </div>

          <div>
            <p className={label}>Select Delivery Time</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {timeSlots.map((slot) => (
                <motion.button
                  key={slot.value}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSlot(slot.value)}
                  className={`relative ${choice(scheduleTime === slot.value)}`}
                >
                  {slot.label}
                  {slot.best && (
                    <span className="absolute -right-1 -top-2 rounded-full bg-[#FFE08A] px-2 text-xs font-bold text-[#0B2A20]">
                      Best
                    </span>
                  )}
                </motion.button>
              ))}
            </div>
            <label className="mt-3 block sm:w-56">
              <span className="mb-1 block text-sm text-[#476158]">
                Or choose a custom time
              </span>
              <input
                type="time"
                value={scheduleTime}
                onChange={(e) => setScheduleTime(e.target.value)}
                className={field}
              />
            </label>
          </div>

          <div>
            <p className={label}>Repeat</p>
            <div className="flex flex-wrap gap-2">
              {repeatOptions.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setRecur(mode)}
                  className={choice(repeatMode === mode)}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={scheduleNow}
            className="min-h-12 w-full rounded-xl bg-[#07543A] font-bold text-white hover:bg-[#053F2B]"
          >
            Schedule Message
          </button>
        </motion.div>

        <motion.div variants={item} className={card}>
          <div className="mb-4 flex items-center justify-between">
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              aria-label="Previous month"
              className="h-11 w-11 rounded-xl bg-[#EEF6F2]"
            >
              <i className="bi bi-chevron-left" />
            </button>
            <h2 className="font-bold">
              {monthName} {calendarYear}
            </h2>
            <button
              type="button"
              onClick={() => changeMonth(1)}
              aria-label="Next month"
              className="h-11 w-11 rounded-xl bg-[#EEF6F2]"
            >
              <i className="bi bi-chevron-right" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
              <span key={day} className="py-2 text-xs text-[#476158]">
                {day}
              </span>
            ))}
            {calendarDays.map((day) =>
              day.empty ? (
                <span key={day.key} className="h-10" />
              ) : (
                <button
                  key={day.key}
                  type="button"
                  onClick={() => selectDay(day.date)}
                  className={`relative h-10 rounded-xl text-sm ${
                    day.isSelected
                      ? "bg-[#07543A] font-bold text-white"
                      : day.isToday
                        ? "border-2 border-[#07543A] font-bold"
                        : "hover:bg-[#E8F9EE]"
                  }`}
                >
                  {day.day}
                  <span className="absolute inset-x-0 bottom-1 flex justify-center gap-0.5">
                    {day.hasScheduled && (
                      <span
                        className={`h-1 w-1 rounded-full ${day.isSelected ? "bg-white" : "bg-[#12723A]"}`}
                      />
                    )}
                    {day.hasPending && (
                      <span className="h-1 w-1 rounded-full bg-orange-400" />
                    )}
                  </span>
                </button>
              ),
            )}
          </div>

          <p className="mt-4 flex flex-wrap gap-4 border-t border-[#DCE8E2] pt-4 text-xs text-[#476158]">
            <span>
              <i className="bi bi-circle-fill mr-1 text-[#12723A]" />
              Scheduled
            </span>
            <span>
              <i className="bi bi-circle-fill mr-1 text-orange-400" />
              Pending
            </span>
            <span>
              <i className="bi bi-circle mr-1" />
              Today
            </span>
          </p>
        </motion.div>
      </div>

      <motion.div variants={item} className={card}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold">Scheduled Messages</h2>
            <p className="text-sm text-[#476158]">
              {selectedDate
                ? `Messages for ${selectedDate}`
                : "Manage your upcoming messages"}
            </p>
          </div>
          <span className="rounded-full bg-[#C9F5D6] px-3 py-1 text-sm font-bold">
            {selectedDate ? selectedDateSchedules.length : schedules.length}{" "}
            Messages
          </span>
        </div>

        {selectedDateSchedules.length === 0 && (
          <div className="rounded-xl border border-dashed border-[#DCE8E2] py-10 text-center">
            <p className="font-bold">No scheduled messages found</p>
            <p className="text-sm text-[#476158]">
              Select another date or schedule a new message.
            </p>
          </div>
        )}

        <AnimatePresence>
          {selectedDateSchedules.map((entry) => (
            <motion.div
              key={entry.id}
              layout
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              className="mb-3 flex flex-col justify-between gap-3 rounded-xl bg-[#F6FAF8] p-4 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <h3 className="truncate font-bold">{entry.template}</h3>
                <p className="text-sm text-[#476158]">
                  {entry.date} · {entry.time} · {entry.repeat}
                </p>
                {entry.audience && (
                  <p className="text-sm text-[#476158]">
                    Audience: {entry.audience}
                    {entry.language ? ` · ${entry.language}` : ""}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${entry.status === "Scheduled" ? "bg-[#C9F5D6]" : "bg-[#FFD0C2]"}`}
                >
                  {entry.status}
                </span>
                <button
                  type="button"
                  onClick={() => cancelSched(entry.id)}
                  className="min-h-11 rounded-xl bg-red-50 px-4 text-sm font-bold text-red-700"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </motion.section>
  );
}
export default SchedulerContent;
