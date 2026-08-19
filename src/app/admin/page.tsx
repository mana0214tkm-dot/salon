"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

type Booking = {
  id: string;
  scheduledAt: string;
  status: string;
  service?: { name: string };
  user?: { email: string; name?: string | null };
  payment?: { amountCents: number; paid: boolean };
};

const statusStyle: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-900',
  CONFIRMED: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-red-100 text-red-700',
  COMPLETED: 'bg-slate-200 text-slate-700',
};

const statusLabel: Record<string, string> = {
  PENDING: '未確認',
  CONFIRMED: '確認済み',
  CANCELLED: 'キャンセル',
  COMPLETED: '完了',
};

export default function AdminPage() {
  const router = useRouter();
  const [list, setList] = useState<Booking[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED'>('ALL');
  const [keyword, setKeyword] = useState('');

  useEffect(() => {
    let isMounted = true;

    const fetchBookings = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/admin/bookings');
        const rawText = await res.text();
        let data: { list?: Booking[]; error?: string } = {};

        if (rawText) {
          try {
            data = JSON.parse(rawText);
          } catch {
            data = {};
          }
        }

        if (!res.ok) {
          if (res.status === 401 || res.redirected) {
            router.push('/admin/login');
            return;
          }
          if (rawText.includes('<!DOCTYPE html>') || rawText.includes('<html') || !rawText.trim()) {
            throw new Error('予約を取得できませんでした。データベース接続を確認してください。');
          }
          throw new Error(data?.error || '取得に失敗しました');
        }
        if (isMounted) {
          setList((data.list || []) as Booking[]);
          setError(null);
        }
      } catch (e) {
        if (isMounted) {
          setError(e instanceof Error ? e.message : 'エラー');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    void fetchBookings();

    return () => {
      isMounted = false;
    };
  }, [router]);

  const confirmBooking = async (id: string) => {
    try {
      const res = await fetch('/api/admin/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId: id }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          router.push('/admin/login');
          return;
        }
        throw new Error(data?.error || '確認失敗');
      }
      setList((prev) => prev?.map((b) => (b.id === id ? data.booking : b)) || null);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'エラー';
      alert(message);
    }
  };

  const cancelBooking = async (id: string) => {
    if (!window.confirm('この予約をキャンセルしますか？')) return;

    try {
      const res = await fetch('/api/admin/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId: id }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          router.push('/admin/login');
          return;
        }
        throw new Error(data?.error || 'キャンセル失敗');
      }
      setList((prev) => prev?.map((b) => (b.id === id ? data.booking : b)) || null);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'エラー';
      alert(message);
    }
  };

  const completeBooking = async (id: string) => {
    try {
      const res = await fetch('/api/admin/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId: id }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          router.push('/admin/login');
          return;
        }
        throw new Error(data?.error || '完了処理に失敗しました');
      }
      setList((prev) => prev?.map((b) => (b.id === id ? data.booking : b)) || null);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'エラー';
      alert(message);
    }
  };

  const rescheduleBooking = async (id: string, scheduledAt: string) => {
    try {
      const res = await fetch('/api/admin/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId: id, scheduledAt }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          router.push('/admin/login');
          return;
        }
        throw new Error(data?.error || '予約変更に失敗しました');
      }
      setList((prev) => prev?.map((b) => (b.id === id ? data.booking : b)) || null);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'エラー';
      alert(message);
    }
  };

  const logout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
  };

  const filteredList = (list || []).filter((b) => {
    const matchesStatus = filter === 'ALL' || b.status === filter;
    const q = keyword.trim().toLowerCase();
    const matchesKeyword = !q || [b.user?.name, b.user?.email, b.service?.name, b.id].some((value) => String(value || '').toLowerCase().includes(q));
    return matchesStatus && matchesKeyword;
  });

  const summary = {
    total: list?.length ?? 0,
    confirmed: list?.filter((b) => b.status === 'CONFIRMED').length ?? 0,
    pending: list?.filter((b) => b.status === 'PENDING').length ?? 0,
    revenue: (list || []).reduce((sum, b) => sum + (b.payment?.amountCents || 0), 0),
  };

  return (
    <div className="min-h-screen bg-[#f8f3ee] text-stone-900">
      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-6 sm:py-10">
        <div className="mb-6 flex flex-col gap-4 rounded-[30px] bg-[radial-gradient(circle_at_top_left,_#f7e8d2,_#f8f3ee_35%,_#efe2d5_100%)] p-6 shadow-[0_25px_50px_rgba(45,37,31,0.08)] ring-1 ring-stone-200 sm:p-8 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-amber-800">ADMIN PANEL</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">予約一覧</h2>
          </div>
          <button
            type="button"
            onClick={logout}
            className="rounded-full border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 transition hover:border-stone-400 hover:text-stone-900"
          >
            ログアウト
          </button>
          <button
            type="button"
            onClick={() => router.push('/admin/password')}
            className="rounded-full border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 transition hover:border-stone-400 hover:text-stone-900"
          >
            パスワード変更
          </button>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-[24px] bg-white p-4 shadow-[0_20px_35px_rgba(45,37,31,0.05)] ring-1 ring-stone-200">
            <p className="text-xs font-semibold tracking-[0.18em] text-stone-500">TOTAL</p>
            <p className="mt-3 text-3xl font-semibold">{summary.total}</p>
            <p className="mt-1 text-sm text-stone-500">本日の予約件数</p>
          </div>
          <div className="rounded-[24px] bg-white p-4 shadow-[0_20px_35px_rgba(45,37,31,0.05)] ring-1 ring-stone-200">
            <p className="text-xs font-semibold tracking-[0.18em] text-stone-500">CONFIRMED</p>
            <p className="mt-3 text-3xl font-semibold text-emerald-700">{summary.confirmed}</p>
            <p className="mt-1 text-sm text-stone-500">確認済み</p>
          </div>
          <div className="rounded-[24px] bg-white p-4 shadow-[0_20px_35px_rgba(45,37,31,0.05)] ring-1 ring-stone-200">
            <p className="text-xs font-semibold tracking-[0.18em] text-stone-500">PENDING</p>
            <p className="mt-3 text-3xl font-semibold text-amber-700">{summary.pending}</p>
            <p className="mt-1 text-sm text-stone-500">未確認</p>
          </div>
          <div className="rounded-[24px] bg-[#1b1714] p-4 text-white shadow-[0_20px_35px_rgba(45,37,31,0.15)]">
            <p className="text-xs font-semibold tracking-[0.18em] text-amber-300">REVENUE</p>
            <p className="mt-3 text-3xl font-semibold">¥{Math.round(summary.revenue / 100).toLocaleString()}</p>
            <p className="mt-1 text-sm text-stone-300">集計売上</p>
          </div>
        </div>

        <div className="mb-6 flex flex-col gap-3 rounded-[26px] bg-white p-4 shadow-[0_20px_35px_rgba(45,37,31,0.05)] ring-1 ring-stone-200 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            {(['ALL', 'PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED'] as const).map((value) => (
              <button
                key={value}
                type="button"
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${filter === value ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'}`}
                onClick={() => setFilter(value)}
              >
                {value === 'ALL' ? '全件' : statusLabel[value]}
              </button>
            ))}
          </div>

          <input
            type="search"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="名前・メール・予約IDで検索"
            className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2.5 text-sm outline-none transition focus:border-amber-700 focus:bg-white focus:ring-2 focus:ring-amber-100 md:max-w-xs"
          />
        </div>

        {loading && <div className="rounded-[24px] bg-white p-6 text-center shadow-[0_20px_35px_rgba(45,37,31,0.05)] ring-1 ring-stone-200">読み込み中…</div>}
        {error && <div className="rounded-[24px] border border-red-200 bg-red-50 p-4 text-red-700 shadow-[0_20px_35px_rgba(45,37,31,0.05)]">{error}</div>}

        {!loading && !error && filteredList.length === 0 && (
          <div className="rounded-[24px] bg-white p-8 text-center shadow-[0_20px_35px_rgba(45,37,31,0.05)] ring-1 ring-stone-200">
            <p className="text-lg font-semibold">該当する予約はありません</p>
          </div>
        )}

        <div className="space-y-4">
          {filteredList.map((b) => {
            const amount = Math.round((b.payment?.amountCents || 0) / 100);
            const status = statusStyle[b.status] || 'bg-slate-100 text-slate-700';
            return (
              <div key={b.id} className="rounded-[28px] bg-white p-5 shadow-[0_20px_35px_rgba(45,37,31,0.05)] ring-1 ring-stone-200">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0">
                    <div className="mb-3 flex items-center gap-2">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${status}`}>
                        {statusLabel[b.status] || b.status}
                      </span>
                      <span className="text-xs text-stone-500">予約ID: {b.id}</span>
                    </div>
                    <div className="text-xl font-semibold text-stone-900">{b.service?.name || 'サービス'}</div>
                    <div className="mt-2 text-sm text-stone-600">{new Date(b.scheduledAt).toLocaleString('ja-JP')}</div>
                    <div className="mt-1 text-sm text-stone-600">{b.user?.name || 'お客様'} / {b.user?.email || 'メール未登録'}</div>
                  </div>

                  <div className="flex flex-col items-start gap-3 lg:items-end">
                    <div>
                      <div className="text-sm font-medium text-stone-500">料金</div>
                      <div className="text-xl font-semibold">¥{amount.toLocaleString()}</div>
                    </div>
                    <div className="text-xs text-stone-500">{b.payment?.paid ? '入金確認済み' : '入金待ち'}</div>
                    <div className="flex w-full flex-col gap-2 lg:w-auto">
                      <input
                        type="datetime-local"
                        defaultValue={new Date(b.scheduledAt).toISOString().slice(0, 16)}
                        className="w-full rounded-lg border border-stone-300 bg-stone-50 px-2.5 py-2 text-sm outline-none transition focus:border-amber-700 focus:bg-white focus:ring-2 focus:ring-amber-100 lg:w-60"
                        onChange={(event) => {
                          if (event.target.value) {
                            void rescheduleBooking(b.id, event.target.value);
                          }
                        }}
                      />
                      <div className="flex flex-wrap gap-2">
                        {b.status !== 'CONFIRMED' && b.status !== 'CANCELLED' && (
                          <button
                            type="button"
                            className="rounded-full bg-stone-900 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-amber-800"
                            onClick={() => confirmBooking(b.id)}
                          >
                            入金確認
                          </button>
                        )}
                        {b.status !== 'CANCELLED' && b.status !== 'COMPLETED' && (
                          <button
                            type="button"
                            className="rounded-full border border-red-300 bg-red-50 px-3.5 py-2 text-sm font-medium text-red-700 transition hover:bg-red-100"
                            onClick={() => cancelBooking(b.id)}
                          >
                            キャンセル
                          </button>
                        )}
                        {b.status === 'CONFIRMED' && (
                          <button
                            type="button"
                            className="rounded-full border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-sm font-medium text-emerald-700 transition hover:bg-emerald-100"
                            onClick={() => completeBooking(b.id)}
                          >
                            完了
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
