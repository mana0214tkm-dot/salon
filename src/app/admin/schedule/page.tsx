"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Schedule = {
  openingHours: string[];
  closedWeekdays: number[];
  holidays: string[];
};

const weekdayLabels = ["日", "月", "火", "水", "木", "金", "土"];
const defaultHours = ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];

export default function AdminSchedulePage() {
  const router = useRouter();
  const [schedule, setSchedule] = useState<Schedule>({ openingHours: defaultHours, closedWeekdays: [1], holidays: [] });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/schedule')
      .then(async (response) => {
        const rawText = await response.text();
        let data: { schedule?: Schedule; error?: string } = {};

        if (rawText) {
          try {
            data = JSON.parse(rawText);
          } catch {
            data = {};
          }
        }

        if (!response.ok) {
          if (response.status === 401 || response.redirected) {
            router.push('/admin/login');
            return;
          }
          if (rawText.includes('<!DOCTYPE html>') || rawText.includes('<html') || !rawText.trim()) {
            setSchedule({ openingHours: defaultHours, closedWeekdays: [1], holidays: [] });
            setError(null);
            return;
          }
          throw new Error(data?.error || '取得に失敗しました');
        }
        setSchedule({
          openingHours: data.schedule?.openingHours?.length ? data.schedule.openingHours : defaultHours,
          closedWeekdays: data.schedule?.closedWeekdays || [1],
          holidays: data.schedule?.holidays || [],
        });
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'エラー'))
      .finally(() => setLoading(false));
  }, [router]);

  const toggleClosedWeekday = (weekday: number) => {
    setSchedule((current) => {
      const closedWeekdays = current.closedWeekdays.includes(weekday)
        ? current.closedWeekdays.filter((value) => value !== weekday)
        : [...current.closedWeekdays, weekday].sort((a, b) => a - b);

      return { ...current, closedWeekdays };
    });
  };

  const toggleOpeningHour = (hour: string) => {
    setSchedule((current) => {
      const openingHours = current.openingHours.includes(hour)
        ? current.openingHours.filter((value) => value !== hour)
        : [...current.openingHours, hour].sort();
      return { ...current, openingHours };
    });
  };

  const onSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const response = await fetch('/api/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(schedule),
      });
      const rawText = await response.text();
      let data: { schedule?: Schedule; error?: string } = {};

      if (rawText) {
        try {
          data = JSON.parse(rawText);
        } catch {
          data = {};
        }
      }

      if (!response.ok) {
        if (response.status === 401 || rawText.includes('<!DOCTYPE html>') || response.redirected) {
          router.push('/admin/login');
          return;
        }
        throw new Error(data?.error || '保存に失敗しました');
      }
      setSchedule(data.schedule || schedule);
    } catch (err) {
      setError(err instanceof Error ? err.message : '保存に失敗しました');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-amber-800">SCHEDULE</p>
          <h1 className="mt-2 text-3xl font-semibold">営業時間設定</h1>
        </div>
        <button
          type="button"
          onClick={() => router.push('/admin')}
          className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-700"
        >
          予約一覧へ戻る
        </button>
      </div>

      {loading && <div className="rounded-xl bg-white p-5 shadow-sm">読み込み中…</div>}
      {error && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      {!loading && (
        <div className="space-y-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-stone-200">
          <section>
            <h2 className="mb-3 text-lg font-semibold">営業曜日</h2>
            <div className="flex flex-wrap gap-2">
              {weekdayLabels.map((label, index) => {
                const selected = schedule.closedWeekdays.includes(index);
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => toggleClosedWeekday(index)}
                    className={`rounded-full px-3 py-2 text-sm font-medium ${selected ? 'bg-red-100 text-red-700' : 'bg-stone-100 text-stone-700'}`}
                  >
                    {label}曜休み
                  </button>
                );
              })}
            </div>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-semibold">営業時間</h2>
            <div className="flex flex-wrap gap-2">
              {defaultHours.map((hour) => {
                const selected = schedule.openingHours.includes(hour);
                return (
                  <button
                    key={hour}
                    type="button"
                    onClick={() => toggleOpeningHour(hour)}
                    className={`rounded-full px-3 py-2 text-sm font-medium ${selected ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-100 text-stone-700'}`}
                  >
                    {hour}
                  </button>
                );
              })}
            </div>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-semibold">休業日（YYYY-MM-DD）</h2>
            <textarea
              value={schedule.holidays.join('\n')}
              onChange={(event) => setSchedule((current) => ({ ...current, holidays: event.target.value.split(/\n|,/) .map((v) => v.trim()).filter(Boolean) }))}
              rows={6}
              placeholder="2026-09-15
2026-10-03"
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none transition focus:border-amber-700 focus:ring-2 focus:ring-amber-100"
            />
          </section>

          <button
            type="button"
            onClick={() => void onSave()}
            disabled={saving}
            className="rounded-lg bg-stone-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-amber-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? '保存中...' : '設定を保存'}
          </button>
        </div>
      )}
    </main>
  );
}
