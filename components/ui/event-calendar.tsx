/*
 * EventCalendar
 * Adapted from mors-component-library (https://github.com/murad-sinatra/mors-component-library)
 * Original author: Murad — MIT License
 *
 * MIT License
 * Copyright (c) 2026 Murad
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { styles } from '../../design/styles/eventCalendarStyles';
import { colors } from '../../design/theme';

export type EventTone = 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export interface CalendarEvent {
  id: string;
  title: string;
  date: Date;
  time?: string;
  description?: string;
  tone?: EventTone;
}

export interface EventCalendarProps {
  events?: CalendarEvent[];
  month?: Date;
  defaultMonth?: Date;
  maxMonth?: Date;
  onMonthChange?: (month: Date) => void;
  selectedDate?: Date | null;
  defaultSelectedDate?: Date;
  onSelectedDateChange?: (date: Date | null) => void;
  locale?: string;
  weekStartsOn?: 0 | 1;
  readOnly?: boolean;
}

const weekdayAnchor = new Date(2023, 0, 1, 12);
const toneColors: Record<EventTone, string> = {
  accent: colors.primary,
  success: colors.green,
  warning: '#B7791F',
  danger: '#D92B2B',
  info: '#6B46E5',
  neutral: colors.muted,
};

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1, 12);
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
}

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function getMonthCells(month: Date, weekStartsOn: 0 | 1): Array<Date | null> {
  const first = startOfMonth(month);
  const leadingCells = (first.getDay() - weekStartsOn + 7) % 7;
  const dayCount = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const cellCount = Math.ceil((leadingCells + dayCount) / 7) * 7;

  return Array.from({ length: cellCount }, (_, index) => {
    const day = index - leadingCells + 1;
    return day > 0 && day <= dayCount
      ? new Date(first.getFullYear(), first.getMonth(), day, 12)
      : null;
  });
}

function getWeekdays(locale: string | undefined, weekStartsOn: 0 | 1) {
  return Array.from({ length: 7 }, (_, index) => {
    const offset = (weekStartsOn + index) % 7;
    const date = new Date(weekdayAnchor.getFullYear(), weekdayAnchor.getMonth(), weekdayAnchor.getDate() + offset, 12);
    return new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(date);
  });
}

function groupEvents(events: CalendarEvent[]) {
  const grouped = new Map<string, CalendarEvent[]>();
  events.forEach((event) => {
    const key = dateKey(event.date);
    grouped.set(key, [...(grouped.get(key) ?? []), event]);
  });
  return grouped;
}

export default function EventCalendar({
  events = [],
  month,
  defaultMonth,
  maxMonth,
  onMonthChange,
  selectedDate,
  defaultSelectedDate,
  onSelectedDateChange,
  locale,
  weekStartsOn = 1,
}: EventCalendarProps) {
  const [internalMonth, setInternalMonth] = useState(() => startOfMonth(
    defaultMonth ?? selectedDate ?? defaultSelectedDate ?? new Date(),
  ));
  const [internalSelectedDate, setInternalSelectedDate] = useState<Date | null>(() =>
    startOfDay(defaultSelectedDate ?? new Date()),
  );
  const visibleMonth = month === undefined ? internalMonth : startOfMonth(month);
  const selected = selectedDate === undefined ? internalSelectedDate : selectedDate;
  const cells = getMonthCells(visibleMonth, weekStartsOn);
  const weekdayLabels = getWeekdays(locale, weekStartsOn);
  const eventsByDay = useMemo(() => groupEvents(events), [events]);
  const selectedEvents = selected ? eventsByDay.get(dateKey(selected)) ?? [] : [];
  const monthLabel = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(visibleMonth);
  const selectedLabel = selected
    ? new Intl.DateTimeFormat(locale, { weekday: 'long', month: 'long', day: 'numeric' }).format(selected)
    : 'Choose a day';
  const nextMonthDisabled = maxMonth !== undefined && (
    visibleMonth.getFullYear() > maxMonth.getFullYear()
    || (visibleMonth.getFullYear() === maxMonth.getFullYear() && visibleMonth.getMonth() >= maxMonth.getMonth())
  );

  function chooseDate(date: Date | null) {
    if (selectedDate === undefined) setInternalSelectedDate(date ? startOfDay(date) : null);
    onSelectedDateChange?.(date ? startOfDay(date) : null);
  }

  function changeMonth(offset: number) {
    const nextMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + offset, 1, 12);
    if (month === undefined) setInternalMonth(nextMonth);
    onMonthChange?.(nextMonth);
    chooseDate(new Date(nextMonth.getFullYear(), nextMonth.getMonth(), 1, 12));
  }

  function goToToday() {
    const today = startOfDay(new Date());
    const todayMonth = startOfMonth(today);
    if (month === undefined) setInternalMonth(todayMonth);
    onMonthChange?.(todayMonth);
    chooseDate(today);
  }

  return (
    <View style={styles.card} testID="event-calendar">
      <View style={styles.toolbar}>
        <Pressable
          accessibilityLabel="Previous month"
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => changeMonth(-1)}
          style={styles.monthButton}
        >
          <ChevronLeft color={colors.text} size={19} />
        </Pressable>
        <Text accessibilityRole="header" style={styles.monthTitle}>{monthLabel}</Text>
        <Pressable
          accessibilityLabel="Next month"
          accessibilityRole="button"
          accessibilityState={{ disabled: nextMonthDisabled }}
          disabled={nextMonthDisabled}
          hitSlop={8}
          onPress={() => changeMonth(1)}
          style={[styles.monthButton, nextMonthDisabled && styles.monthButtonDisabled]}
        >
          <ChevronRight color={nextMonthDisabled ? colors.placeholder : colors.text} size={19} />
        </Pressable>
        <Pressable accessibilityRole="button" onPress={goToToday} style={styles.todayButton}>
          <Text style={styles.todayButtonText}>Today</Text>
        </Pressable>
      </View>

      <View style={styles.weekdayRow}>
        {weekdayLabels.map((label, index) => (
          <Text key={`${label}-${index}`} style={styles.weekday}>{label}</Text>
        ))}
      </View>

      <View style={styles.daysGrid}>
        {cells.map((date, index) => {
          if (!date) {
            return <View key={`empty-${index}`} style={styles.emptyDay} testID={`calendar-empty-${index}`} />;
          }

          const key = dateKey(date);
          const dayEvents = eventsByDay.get(key) ?? [];
          const isSelected = selected !== null && selected !== undefined && dateKey(selected) === key;
          const isToday = dateKey(new Date()) === key;
          const accessibleDate = new Intl.DateTimeFormat(locale, {
            weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
          }).format(date);

          return (
            <Pressable
              accessibilityLabel={`${accessibleDate}${dayEvents.length ? `, ${dayEvents.length} habit completions` : ', no habit completions'}`}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              key={key}
              onPress={() => chooseDate(date)}
              style={[styles.dayButton, isSelected && styles.daySelected, isToday && !isSelected && styles.dayToday]}
              testID={`calendar-day-${date.getDate()}`}
            >
              <Text style={[styles.dayNumber, isSelected && styles.dayNumberSelected, isToday && !isSelected && styles.dayNumberToday]}>
                {date.getDate()}
              </Text>
              <View style={styles.eventDots}>
                {dayEvents.slice(0, 3).map((event) => (
                  <View key={event.id} style={[styles.eventDot, { backgroundColor: isSelected ? colors.white : toneColors[event.tone ?? 'accent'] }]} />
                ))}
              </View>
            </Pressable>
          );
        })}
      </View>

      <View accessibilityLabel="Selected date completions" style={styles.selectedDayPanel}>
        <View style={styles.selectedDayHeader}>
          <View style={styles.selectedDayCopy}>
            <Text style={styles.selectedDayTitle}>{selectedLabel}</Text>
            <Text style={styles.selectedDaySubtitle}>
              {selectedEvents.length === 0
                ? 'A quiet day in your habit history'
                : `${selectedEvents.length} ${selectedEvents.length === 1 ? 'habit completion' : 'habit completions'}`}
            </Text>
          </View>
          <View style={styles.completionCount}>
            <Text style={styles.completionCountText}>{selectedEvents.length}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

