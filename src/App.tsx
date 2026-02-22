import { useState, useEffect } from 'react';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const DAYS_SHORT = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

const DEFAULT_HABITS = [
  { id: 'smoking', name: 'Smoking', color: '#ef4444', icon: '🚬' },
  { id: 'workout', name: 'Workout', color: '#22c55e', icon: '💪' },
];

const PRESET_COLORS = [
  '#ef4444',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#14b8a6',
  '#3b82f6',
  '#8b5cf6',
  '#ec4899',
  '#64748b',
  '#0ea5e9',
];

const PRESET_ICONS = [
  '🚬',
  '💪',
  '🧘',
  '📚',
  '💧',
  '🥗',
  '😴',
  '🏃',
  '🎯',
  '✍️',
  '🎸',
  '🧠',
];

function getDaysInMonth(m) {
  return MONTH_DAYS[m];
}
function getFirstDay(m) {
  return new Date(2026, m, 1).getDay();
}

export default function App() {
  const [habits, setHabits] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ht_habits')) || DEFAULT_HABITS;
    } catch {
      return DEFAULT_HABITS;
    }
  });
  const [logs, setLogs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ht_logs')) || {};
    } catch {
      return {};
    }
  });
  const [activeHabit, setActiveHabit] = useState(habits[0]?.id);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [bottomTab, setBottomTab] = useState('home');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [addModal, setAddModal] = useState(false);
  const [newHabit, setNewHabit] = useState({
    name: '',
    color: '#3b82f6',
    icon: '🎯',
  });
  const [reportMonth, setReportMonth] = useState(new Date().getMonth());
  const [ripple, setRipple] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem('ht_habits', JSON.stringify(habits));
      localStorage.setItem('ht_logs', JSON.stringify(logs));
    } catch {}
  }, [habits, logs]);

  const habit = habits.find((h) => h.id === activeHabit) || habits[0];
  const activeColor = habit?.color || '#3b82f6';

  const toggle = (day) => {
    const key = `${habit.id}-${currentMonth}-${day}`;
    setLogs((l) => ({ ...l, [key]: !l[key] }));
    setRipple(day);
    setTimeout(() => setRipple(null), 300);
  };

  const isLogged = (hid, m, d) => !!logs[`${hid}-${m}-${d}`];
  const monthCount = (hid, m) =>
    Array.from({ length: getDaysInMonth(m) }, (_, i) =>
      isLogged(hid, m, i + 1)
    ).filter(Boolean).length;
  const totalCount = (hid) =>
    MONTHS.reduce((s, _, m) => s + monthCount(hid, m), 0);

  const startEdit = (h) => {
    setEditingId(h.id);
    setEditForm({ name: h.name, color: h.color, icon: h.icon });
  };
  const saveEdit = () => {
    setHabits(
      habits.map((h) => (h.id === editingId ? { ...h, ...editForm } : h))
    );
    setEditingId(null);
  };
  const deleteHabit = (id) => {
    const updated = habits.filter((h) => h.id !== id);
    setHabits(updated);
    if (activeHabit === id) setActiveHabit(updated[0]?.id);
    setLogs(
      Object.fromEntries(
        Object.entries(logs).filter(([k]) => !k.startsWith(id))
      )
    );
    setEditingId(null);
  };
  const addHabit = () => {
    if (!newHabit.name.trim()) return;
    const id = `habit_${Date.now()}`;
    const updated = [...habits, { id, ...newHabit }];
    setHabits(updated);
    setActiveHabit(id);
    setBottomTab('home');
    setNewHabit({ name: '', color: '#3b82f6', icon: '🎯' });
    setAddModal(false);
  };

  const today = new Date();
  const isCurrentMonth =
    today.getFullYear() === 2026 && today.getMonth() === currentMonth;
  const todayDate = today.getFullYear() === 2026 ? today.getDate() : null;

  // ---- HOME ----
  const HomeView = () => {
    const days = getDaysInMonth(currentMonth);
    const firstDay = getFirstDay(currentMonth);
    const cells = [
      ...Array(firstDay).fill(null),
      ...Array.from({ length: days }, (_, i) => i + 1),
    ];
    const logged = monthCount(habit?.id, currentMonth);
    const pct = Math.round((logged / days) * 100);

    return (
      <>
        <div style={{ padding: '52px 20px 12px', background: '#141414' }}>
          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: 3,
              color: '#333',
              textTransform: 'uppercase',
              marginBottom: 6,
            }}
          >
            Habit Tracker 2026
          </div>
          <div
            style={{
              fontSize: 26,
              fontWeight: 900,
              color: '#f5f5f5',
              letterSpacing: -0.5,
              marginBottom: 16,
            }}
          >
            {habit?.icon} {habit?.name}
          </div>
          <div
            style={{
              display: 'flex',
              gap: 8,
              overflowX: 'auto',
              paddingBottom: 2,
              scrollbarWidth: 'none',
            }}
          >
            {habits.map((h) => (
              <button
                key={h.id}
                onClick={() => setActiveHabit(h.id)}
                style={{
                  padding: '7px 16px',
                  borderRadius: 20,
                  border: 'none',
                  cursor: 'pointer',
                  flexShrink: 0,
                  background: activeHabit === h.id ? h.color : '#1e1e1e',
                  color: activeHabit === h.id ? '#fff' : '#555',
                  fontSize: 13,
                  fontWeight: 700,
                  fontFamily: "'Archivo', sans-serif",
                  boxShadow:
                    activeHabit === h.id ? `0 0 18px ${h.color}55` : 'none',
                  transition: 'all 0.2s',
                }}
              >
                {h.icon} {h.name}
              </button>
            ))}
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', paddingBottom: 100 }}>
          {/* Month nav */}
          <div
            style={{
              padding: '20px 20px 8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <button
              onClick={() => setCurrentMonth((m) => Math.max(0, m - 1))}
              style={monthBtn}
            >
              ‹
            </button>
            <div style={{ textAlign: 'center' }}>
              <div
                style={{
                  fontSize: 20,
                  fontWeight: 800,
                  color: '#f0f0f0',
                  fontFamily: "'Archivo', sans-serif",
                }}
              >
                {MONTHS[currentMonth]}
              </div>
              <div style={{ fontSize: 12, color: '#3a3a3a', marginTop: 2 }}>
                {logged}/{days} · {pct}%
              </div>
            </div>
            <button
              onClick={() => setCurrentMonth((m) => Math.min(11, m + 1))}
              style={monthBtn}
            >
              ›
            </button>
          </div>

          {/* Progress */}
          <div
            style={{
              margin: '8px 20px 20px',
              height: 3,
              background: '#1a1a1a',
              borderRadius: 2,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${pct}%`,
                height: '100%',
                background: activeColor,
                transition: 'width 0.4s ease',
                boxShadow: `0 0 8px ${activeColor}`,
              }}
            />
          </div>

          {/* Calendar */}
          <div style={{ padding: '0 16px' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7,1fr)',
                gap: 2,
                marginBottom: 6,
              }}
            >
              {DAYS_SHORT.map((d, i) => (
                <div
                  key={i}
                  style={{
                    textAlign: 'center',
                    fontSize: 10,
                    color: '#2a2a2a',
                    fontWeight: 700,
                    letterSpacing: 1,
                  }}
                >
                  {d}
                </div>
              ))}
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7,1fr)',
                gap: 4,
              }}
            >
              {cells.map((day, i) => {
                const logged = day && isLogged(habit?.id, currentMonth, day);
                const isToday = isCurrentMonth && day === todayDate;
                return (
                  <div
                    key={i}
                    onClick={() => day && toggle(day)}
                    style={{
                      aspectRatio: '1',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: 10,
                      cursor: day ? 'pointer' : 'default',
                      background: logged
                        ? activeColor
                        : day
                        ? '#161616'
                        : 'transparent',
                      border:
                        isToday && !logged
                          ? `2px solid ${activeColor}66`
                          : logged
                          ? 'none'
                          : day
                          ? '1px solid #1e1e1e'
                          : 'none',
                      boxShadow: logged ? `0 0 10px ${activeColor}55` : 'none',
                      transform: ripple === day ? 'scale(0.85)' : 'scale(1)',
                      transition: 'transform 0.15s, background 0.2s',
                    }}
                  >
                    {day &&
                      (logged ? (
                        <span style={{ fontSize: 15 }}>✓</span>
                      ) : (
                        <span
                          style={{
                            fontSize: 12,
                            color: isToday ? activeColor : '#2e2e2e',
                            fontWeight: isToday ? 800 : 500,
                          }}
                        >
                          {day}
                        </span>
                      ))}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Year mini grid */}
          <div
            style={{
              margin: '24px 16px 0',
              background: '#111',
              borderRadius: 16,
              padding: '16px',
              border: '1px solid #1a1a1a',
            }}
          >
            <div
              style={{
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: 2,
                color: '#2a2a2a',
                textTransform: 'uppercase',
                marginBottom: 12,
              }}
            >
              2026 at a glance
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(6,1fr)',
                gap: 4,
              }}
            >
              {MONTHS.map((m, mi) => {
                const cnt = monthCount(habit?.id, mi);
                const tot = getDaysInMonth(mi);
                const p = cnt / tot;
                const hex = Math.round(p * 220)
                  .toString(16)
                  .padStart(2, '0');
                return (
                  <div
                    key={mi}
                    onClick={() => setCurrentMonth(mi)}
                    style={{ cursor: 'pointer' }}
                  >
                    <div
                      style={{
                        height: 28,
                        borderRadius: 6,
                        background: p > 0 ? `${activeColor}${hex}` : '#161616',
                        border:
                          currentMonth === mi
                            ? `2px solid ${activeColor}`
                            : '1px solid #1e1e1e',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 9,
                        color: p > 0.4 ? '#fff' : '#2a2a2a',
                        fontWeight: 700,
                      }}
                    >
                      {cnt || ''}
                    </div>
                    <div
                      style={{
                        fontSize: 8,
                        color: '#252525',
                        textAlign: 'center',
                        marginTop: 2,
                        fontWeight: 700,
                      }}
                    >
                      {m.slice(0, 3).toUpperCase()}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </>
    );
  };

  // ---- REPORT ----
  const ReportView = () => {
    const days = getDaysInMonth(reportMonth);
    return (
      <>
        <div style={{ padding: '52px 20px 16px', background: '#141414' }}>
          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: 3,
              color: '#444',
              textTransform: 'uppercase',
              marginBottom: 6,
            }}
          >
            Report
          </div>
          <div
            style={{
              fontSize: 26,
              fontWeight: 900,
              color: '#f5f5f5',
              marginBottom: 16,
              fontFamily: "'Archivo', sans-serif",
            }}
          >
            Monthly Stats
          </div>
          <div
            style={{
              display: 'flex',
              gap: 6,
              overflowX: 'auto',
              scrollbarWidth: 'none',
            }}
          >
            {MONTHS.map((m, mi) => (
              <button
                key={mi}
                onClick={() => setReportMonth(mi)}
                style={{
                  padding: '6px 12px',
                  borderRadius: 14,
                  border: 'none',
                  cursor: 'pointer',
                  flexShrink: 0,
                  background: reportMonth === mi ? '#f5f5f5' : '#1e1e1e',
                  color: reportMonth === mi ? '#000' : '#444',
                  fontSize: 12,
                  fontWeight: 700,
                  fontFamily: "'Archivo', sans-serif",
                }}
              >
                {m.slice(0, 3)}
              </button>
            ))}
          </div>
        </div>

        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            paddingBottom: 100,
            padding: '16px 16px 100px',
          }}
        >
          <div
            style={{
              fontSize: 20,
              fontWeight: 800,
              color: '#f0f0f0',
              marginBottom: 2,
              fontFamily: "'Archivo', sans-serif",
            }}
          >
            {MONTHS[reportMonth]} 2026
          </div>
          <div style={{ fontSize: 12, color: '#333', marginBottom: 20 }}>
            {days} days total
          </div>

          {habits.map((h) => {
            const cnt = monthCount(h.id, reportMonth);
            const pct = Math.round((cnt / days) * 100);
            let streak = 0,
              best = 0;
            for (let d = 1; d <= days; d++) {
              if (isLogged(h.id, reportMonth, d)) {
                streak++;
                best = Math.max(best, streak);
              } else streak = 0;
            }
            return (
              <div
                key={h.id}
                style={{
                  background: '#111',
                  borderRadius: 20,
                  padding: 18,
                  marginBottom: 14,
                  border: '1px solid #1a1a1a',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 14,
                  }}
                >
                  <div
                    style={{ display: 'flex', alignItems: 'center', gap: 10 }}
                  >
                    <div
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 12,
                        background: h.color + '20',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 22,
                        border: `2px solid ${h.color}33`,
                      }}
                    >
                      {h.icon}
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: 15,
                          fontWeight: 800,
                          color: '#f0f0f0',
                          fontFamily: "'Archivo', sans-serif",
                        }}
                      >
                        {h.name}
                      </div>
                      <div
                        style={{ fontSize: 11, color: '#333', marginTop: 1 }}
                      >
                        {cnt} of {days} days
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      fontSize: 30,
                      fontWeight: 900,
                      color: h.color,
                      fontFamily: "'Archivo', sans-serif",
                    }}
                  >
                    {pct}%
                  </div>
                </div>
                <div
                  style={{
                    height: 5,
                    background: '#1a1a1a',
                    borderRadius: 3,
                    marginBottom: 14,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${pct}%`,
                      height: '100%',
                      background: h.color,
                      boxShadow: `0 0 8px ${h.color}88`,
                      transition: 'width 0.5s',
                    }}
                  />
                </div>
                {/* Dot calendar */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(7,1fr)',
                    gap: 3,
                    marginBottom: 14,
                  }}
                >
                  {Array.from({ length: getFirstDay(reportMonth) }).map(
                    (_, i) => (
                      <div key={`e${i}`} />
                    )
                  )}
                  {Array.from({ length: days }, (_, i) => i + 1).map((d) => (
                    <div
                      key={d}
                      style={{
                        aspectRatio: '1',
                        borderRadius: 3,
                        background: isLogged(h.id, reportMonth, d)
                          ? h.color
                          : '#1a1a1a',
                        boxShadow: isLogged(h.id, reportMonth, d)
                          ? `0 0 4px ${h.color}66`
                          : 'none',
                      }}
                    />
                  ))}
                </div>
                {/* Stats */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr 1fr',
                    gap: 6,
                  }}
                >
                  {[
                    ['Logged', cnt],
                    ['Best Streak', `${best}d`],
                    ['Missed', days - cnt],
                  ].map(([l, v]) => (
                    <div
                      key={l}
                      style={{
                        background: '#0d0d0d',
                        borderRadius: 10,
                        padding: '10px 6px',
                        textAlign: 'center',
                      }}
                    >
                      <div
                        style={{
                          fontSize: 17,
                          fontWeight: 900,
                          color: h.color,
                          fontFamily: "'Archivo', sans-serif",
                        }}
                      >
                        {v}
                      </div>
                      <div
                        style={{
                          fontSize: 9,
                          color: '#2a2a2a',
                          fontWeight: 700,
                          letterSpacing: 0.5,
                          marginTop: 2,
                        }}
                      >
                        {l.toUpperCase()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          {/* Yearly totals */}
          <div
            style={{
              background: '#111',
              borderRadius: 20,
              padding: 18,
              border: '1px solid #1a1a1a',
              marginTop: 4,
            }}
          >
            <div
              style={{
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: 2,
                color: '#2a2a2a',
                textTransform: 'uppercase',
                marginBottom: 14,
              }}
            >
              2026 Yearly Totals
            </div>
            {habits.map((h) => {
              const tot = totalCount(h.id);
              return (
                <div
                  key={h.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    marginBottom: 14,
                  }}
                >
                  <span style={{ fontSize: 18 }}>{h.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginBottom: 4,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 13,
                          fontWeight: 700,
                          color: '#555',
                          fontFamily: "'Archivo', sans-serif",
                        }}
                      >
                        {h.name}
                      </span>
                      <span
                        style={{
                          fontSize: 13,
                          fontWeight: 900,
                          color: h.color,
                          fontFamily: "'Archivo', sans-serif",
                        }}
                      >
                        {tot} days
                      </span>
                    </div>
                    <div
                      style={{
                        height: 4,
                        background: '#1a1a1a',
                        borderRadius: 2,
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${Math.round((tot / 365) * 100)}%`,
                          height: '100%',
                          background: h.color,
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </>
    );
  };

  // ---- SETTINGS ----
  const SettingsView = () => (
    <>
      <div style={{ padding: '52px 20px 16px', background: '#141414' }}>
        <div
          style={{
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: 3,
            color: '#444',
            textTransform: 'uppercase',
            marginBottom: 6,
          }}
        >
          Settings
        </div>
        <div
          style={{
            fontSize: 26,
            fontWeight: 900,
            color: '#f5f5f5',
            fontFamily: "'Archivo', sans-serif",
          }}
        >
          Your Habits
        </div>
      </div>
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          paddingBottom: 100,
          padding: '16px 16px 100px',
        }}
      >
        {habits.map((h) => (
          <div
            key={h.id}
            style={{
              background: '#111',
              borderRadius: 18,
              marginBottom: 10,
              border: '1px solid #1a1a1a',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                padding: '14px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: h.color + '20',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 22,
                  border: `2px solid ${h.color}44`,
                }}
              >
                {h.icon}
              </div>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontSize: 15,
                    fontWeight: 800,
                    color: '#f0f0f0',
                    fontFamily: "'Archivo', sans-serif",
                  }}
                >
                  {h.name}
                </div>
                <div style={{ fontSize: 11, color: '#333', marginTop: 1 }}>
                  {totalCount(h.id)} days logged · 2026
                </div>
              </div>
              <button
                onClick={() =>
                  editingId === h.id ? setEditingId(null) : startEdit(h)
                }
                style={{
                  background: '#1a1a1a',
                  border: '1px solid #222',
                  borderRadius: 10,
                  padding: '7px 14px',
                  color: editingId === h.id ? h.color : '#555',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: "'Archivo', sans-serif",
                }}
              >
                {editingId === h.id ? 'Close' : 'Edit'}
              </button>
            </div>
            {editingId === h.id && (
              <div
                style={{
                  padding: '0 16px 18px',
                  borderTop: '1px solid #161616',
                }}
              >
                <div style={{ paddingTop: 14 }}>
                  <label style={lbl}>Name</label>
                  <input
                    value={editForm.name}
                    onChange={(e) =>
                      setEditForm((f) => ({ ...f, name: e.target.value }))
                    }
                    style={inp}
                  />
                  <label style={{ ...lbl, marginTop: 14 }}>Icon</label>
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 6,
                      marginTop: 6,
                    }}
                  >
                    {PRESET_ICONS.map((ic) => (
                      <button
                        key={ic}
                        onClick={() => setEditForm((f) => ({ ...f, icon: ic }))}
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: 10,
                          border:
                            editForm.icon === ic
                              ? `2px solid ${editForm.color}`
                              : '1px solid #222',
                          background:
                            editForm.icon === ic
                              ? editForm.color + '22'
                              : '#161616',
                          fontSize: 18,
                          cursor: 'pointer',
                        }}
                      >
                        {ic}
                      </button>
                    ))}
                  </div>
                  <label style={{ ...lbl, marginTop: 14 }}>Color</label>
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 8,
                      marginTop: 6,
                    }}
                  >
                    {PRESET_COLORS.map((c) => (
                      <button
                        key={c}
                        onClick={() => setEditForm((f) => ({ ...f, color: c }))}
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: '50%',
                          background: c,
                          border:
                            editForm.color === c
                              ? '3px solid #fff'
                              : '3px solid transparent',
                          cursor: 'pointer',
                          boxShadow:
                            editForm.color === c ? `0 0 10px ${c}` : 'none',
                        }}
                      />
                    ))}
                    <input
                      type="color"
                      value={editForm.color}
                      onChange={(e) =>
                        setEditForm((f) => ({ ...f, color: e.target.value }))
                      }
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        border: '2px solid #333',
                        cursor: 'pointer',
                        padding: 2,
                        background: '#161616',
                      }}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                    <button
                      onClick={saveEdit}
                      style={{
                        flex: 1,
                        padding: '12px',
                        borderRadius: 12,
                        border: 'none',
                        background: editForm.color,
                        color: '#fff',
                        fontWeight: 800,
                        fontSize: 14,
                        cursor: 'pointer',
                        fontFamily: "'Archivo', sans-serif",
                        boxShadow: `0 0 16px ${editForm.color}55`,
                      }}
                    >
                      Save
                    </button>
                    <button
                      onClick={() => deleteHabit(h.id)}
                      style={{
                        padding: '12px 16px',
                        borderRadius: 12,
                        border: '1px solid #2a1010',
                        background: '#150a0a',
                        color: '#ef4444',
                        fontWeight: 700,
                        fontSize: 13,
                        cursor: 'pointer',
                        fontFamily: "'Archivo', sans-serif",
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
        <button
          onClick={() => setAddModal(true)}
          style={{
            width: '100%',
            padding: '16px',
            borderRadius: 16,
            border: '2px dashed #1e1e1e',
            background: 'transparent',
            color: '#333',
            fontSize: 14,
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            fontFamily: "'Archivo', sans-serif",
          }}
        >
          <span style={{ fontSize: 20 }}>+</span> Add New Habit
        </button>
      </div>
    </>
  );

  const NAV_TABS = [
    { id: 'home', icon: '⊕', label: 'Habits', color: activeColor },
    { id: 'report', icon: '⊞', label: 'Report', color: '#f59e0b' },
    { id: 'settings', icon: '⊙', label: 'Settings', color: '#8b5cf6' },
  ];

  return (
    <div
      style={{
        background: '#000',
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <link
        href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800;900&display=swap"
        rel="stylesheet"
      />
      <style>{`* { box-sizing: border-box; -webkit-tap-highlight-color: transparent; } ::-webkit-scrollbar { display: none; }`}</style>

      <div
        style={{
          width: '100%',
          maxWidth: 430,
          minHeight: '100vh',
          background: '#0d0d0d',
          display: 'flex',
          flexDirection: 'column',
          fontFamily: "'Archivo', sans-serif",
          position: 'relative',
        }}
      >
        {/* Page */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {bottomTab === 'home' && <HomeView />}
          {bottomTab === 'report' && <ReportView />}
          {bottomTab === 'settings' && <SettingsView />}
        </div>

        {/* Bottom Nav */}
        <div
          style={{
            position: 'fixed',
            bottom: 0,
            left: '50%',
            transform: 'translateX(-50%)',
            width: '100%',
            maxWidth: 430,
            background: '#0a0a0a',
            borderTop: '1px solid #161616',
            display: 'flex',
            zIndex: 50,
            paddingBottom: 8,
          }}
        >
          {NAV_TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setBottomTab(tab.id)}
              style={{
                flex: 1,
                padding: '12px 0 6px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 5,
                background: 'none',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 36,
                  borderRadius: 12,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background:
                    bottomTab === tab.id ? tab.color + '18' : 'transparent',
                  transition: 'all 0.2s',
                }}
              >
                <span
                  style={{
                    fontSize: 20,
                    color: bottomTab === tab.id ? tab.color : '#252525',
                    transition: 'color 0.2s',
                  }}
                >
                  {tab.icon}
                </span>
              </div>
              <span
                style={{
                  fontSize: 9,
                  fontWeight: 700,
                  letterSpacing: 1,
                  color: bottomTab === tab.id ? tab.color : '#252525',
                  textTransform: 'uppercase',
                  fontFamily: "'Archivo', sans-serif",
                }}
              >
                {tab.label}
              </span>
            </button>
          ))}
        </div>

        {/* Add Habit Sheet */}
        {addModal && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.9)',
              zIndex: 100,
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
            }}
            onClick={() => setAddModal(false)}
          >
            <div
              style={{
                background: '#111',
                borderRadius: '24px 24px 0 0',
                padding: '24px 20px 48px',
                width: '100%',
                maxWidth: 430,
                border: '1px solid #1e1e1e',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                style={{
                  width: 32,
                  height: 4,
                  background: '#1e1e1e',
                  borderRadius: 2,
                  margin: '0 auto 20px',
                }}
              />
              <div
                style={{
                  fontSize: 20,
                  fontWeight: 900,
                  color: '#f0f0f0',
                  marginBottom: 20,
                  fontFamily: "'Archivo', sans-serif",
                }}
              >
                New Habit
              </div>
              <label style={lbl}>Name</label>
              <input
                value={newHabit.name}
                onChange={(e) =>
                  setNewHabit((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="e.g. Meditation"
                style={inp}
              />
              <label style={{ ...lbl, marginTop: 16 }}>Icon</label>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 6,
                  marginTop: 6,
                }}
              >
                {PRESET_ICONS.map((ic) => (
                  <button
                    key={ic}
                    onClick={() => setNewHabit((f) => ({ ...f, icon: ic }))}
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 10,
                      border:
                        newHabit.icon === ic
                          ? `2px solid ${newHabit.color}`
                          : '1px solid #1e1e1e',
                      background:
                        newHabit.icon === ic
                          ? newHabit.color + '22'
                          : '#161616',
                      fontSize: 20,
                      cursor: 'pointer',
                    }}
                  >
                    {ic}
                  </button>
                ))}
              </div>
              <label style={{ ...lbl, marginTop: 16 }}>Color</label>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 8,
                  marginTop: 6,
                  marginBottom: 24,
                }}
              >
                {PRESET_COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setNewHabit((f) => ({ ...f, color: c }))}
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: '50%',
                      background: c,
                      border:
                        newHabit.color === c
                          ? '3px solid #fff'
                          : '3px solid transparent',
                      cursor: 'pointer',
                      boxShadow:
                        newHabit.color === c ? `0 0 10px ${c}` : 'none',
                    }}
                  />
                ))}
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  onClick={addHabit}
                  style={{
                    flex: 1,
                    padding: '14px',
                    borderRadius: 14,
                    border: 'none',
                    background: newHabit.color,
                    color: '#fff',
                    fontWeight: 900,
                    fontSize: 15,
                    cursor: 'pointer',
                    fontFamily: "'Archivo', sans-serif",
                    boxShadow: `0 0 20px ${newHabit.color}66`,
                  }}
                >
                  Add Habit
                </button>
                <button
                  onClick={() => setAddModal(false)}
                  style={{
                    padding: '14px 18px',
                    borderRadius: 14,
                    border: '1px solid #1e1e1e',
                    background: 'transparent',
                    color: '#444',
                    fontWeight: 700,
                    fontSize: 15,
                    cursor: 'pointer',
                    fontFamily: "'Archivo', sans-serif",
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const monthBtn = {
  width: 38,
  height: 38,
  borderRadius: 10,
  border: '1px solid #1a1a1a',
  background: '#111',
  color: '#444',
  fontSize: 22,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};
const lbl = {
  display: 'block',
  fontSize: 10,
  fontWeight: 700,
  letterSpacing: 1.5,
  color: '#333',
  textTransform: 'uppercase',
  marginBottom: 8,
  fontFamily: "'Archivo', sans-serif",
};
const inp = {
  width: '100%',
  padding: '12px 14px',
  borderRadius: 12,
  border: '1px solid #1e1e1e',
  background: '#0d0d0d',
  color: '#f0f0f0',
  fontSize: 15,
  outline: 'none',
  boxSizing: 'border-box',
  fontFamily: "'Archivo', sans-serif",
  fontWeight: 600,
};
