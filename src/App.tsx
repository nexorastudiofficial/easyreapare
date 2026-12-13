import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ImageIcon,
  MapPin,
  Package,
  Phone,
  QrCode,
  RefreshCw,
  Search,
  ShieldCheck,
  Smartphone,
  User,
  Wrench,
  X,
} from 'lucide-react'
import { detectInitialLang, STATUS_STEPS, TEXT, type Lang } from './i18n'
import {
  fetchStorePublicInfo,
  fetchTrackedRepair,
  parseCombinedTrackingId,
  type RepairPhotoItem,
  type RepairTimelineEntry,
  type StorePublicInfo,
  type TrackedRepairResult,
} from './lib/trackerApi'

function formatDateTime(value?: string | null, lang: Lang = 'en'): string {
  if (!value) return '—'
  const date = new Date(value)
  if (isNaN(date.getTime())) return value
  const locale = lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-FR' : 'en-US'
  return date.toLocaleString(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatMoney(val: number): string {
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number(val) || 0)
}

function getStatusBadgeClasses(status: string): string {
  switch (status) {
    case 'ready':
    case 'delivered':
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
    case 'repairing':
    case 'testing':
      return 'bg-blue-500/15 text-blue-300 border-blue-500/30'
    case 'diagnosing':
      return 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30'
    case 'waiting_parts':
      return 'bg-amber-500/15 text-amber-300 border-amber-500/30'
    case 'cancelled':
    case 'unrepairable':
      return 'bg-rose-500/15 text-rose-300 border-rose-500/30'
    default:
      return 'bg-slate-700/40 text-slate-200 border-slate-600/50'
  }
}

function pickLocalizedStoreField(
  lang: Lang,
  fallback?: string,
  ar?: string,
  fr?: string,
  en?: string
): string {
  const byLang = lang === 'ar' ? ar : lang === 'fr' ? fr : en
  return (byLang && byLang.trim()) || (fallback && fallback.trim()) || ''
}

export default function App() {
  const [lang, setLang] = useState<Lang>(detectInitialLang)
  const t = TEXT[lang]
  const isRtl = lang === 'ar'

  const initialQuery = useMemo(() => {
    const sp = new URLSearchParams(window.location.search)
    const idParam = (sp.get('id') || '').trim()
    const parsed = idParam ? parseCombinedTrackingId(idParam) : null
    const shopSeries = (parsed?.shopSeries || sp.get('shop') || sp.get('s') || '').trim()
    const deviceSeries = (parsed?.deviceSeries || sp.get('device') || sp.get('k') || '').trim().toUpperCase()
    const ticketNumber = (sp.get('t') || '').trim()
    const combinedId = idParam || (shopSeries && deviceSeries ? `${shopSeries}-${deviceSeries}` : '')
    return { combinedId, shopSeries, deviceSeries, ticketNumber }
  }, [])

  const [idInput, setIdInput] = useState(initialQuery.combinedId)

  const hasInitialLookup = Boolean(
    initialQuery.combinedId || (initialQuery.deviceSeries && (initialQuery.shopSeries || initialQuery.ticketNumber))
  )
  const [activeQuery, setActiveQuery] = useState<{
    combinedId?: string
    shopSeries: string
    deviceSeries: string
    ticketNumber: string
  } | null>(hasInitialLookup ? initialQuery : null)

  const [storePreview, setStorePreview] = useState<StorePublicInfo | null>(null)
  const [data, setData] = useState<TrackedRepairResult | null>(null)
  const [loading, setLoading] = useState(hasInitialLookup)
  const [refreshing, setRefreshing] = useState(false)
  const [notFound, setNotFound] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null)

  const changeLang = (next: Lang) => {
    setLang(next)
    window.localStorage.setItem('easyrepair_web_lang', next)
  }

  useEffect(() => {
    if (!initialQuery.shopSeries) return
    fetchStorePublicInfo(initialQuery.shopSeries).then((info) => {
      if (info) setStorePreview(info)
    })
  }, [initialQuery.shopSeries])

  const loadRepair = useCallback(
    async (query: { combinedId?: string; shopSeries: string; deviceSeries: string; ticketNumber: string }, silent = false) => {
      if (!silent) {
        setLoading(true)
        setNotFound(false)
        setErrorMsg('')
      } else {
        setRefreshing(true)
      }

      try {
        const res = await fetchTrackedRepair(query)
        if (!res) {
          setData(null)
          setNotFound(true)
        } else {
          setData(res)
          if (res.store) setStorePreview(res.store)
          setNotFound(false)
          setErrorMsg('')
        }
      } catch (err: any) {
        console.error('Track lookup failed:', err)
        if (!silent) {
          setErrorMsg(err?.message || 'Failed to load repair status')
        }
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    []
  )

  useEffect(() => {
    if (!activeQuery) return
    loadRepair(activeQuery, false)
    const interval = window.setInterval(() => {
      loadRepair(activeQuery, true)
    }, 20000)
    return () => window.clearInterval(interval)
  }, [activeQuery, loadRepair])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (lightboxIdx === null || !data?.photos.length) return
      if (e.key === 'Escape') setLightboxIdx(null)
      if (e.key === 'ArrowRight') setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % data.photos.length))
      if (e.key === 'ArrowLeft')
        setLightboxIdx((prev) => (prev === null ? null : (prev - 1 + data.photos.length) % data.photos.length))
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lightboxIdx, data?.photos.length])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const cleanId = idInput.trim()
    const parsed = parseCombinedTrackingId(cleanId)
    if (!parsed) {
      setNotFound(true)
      setActiveQuery({ combinedId: cleanId, shopSeries: '', deviceSeries: '', ticketNumber: '' })
      return
    }

    const nextUrl = new URL(window.location.href)
    nextUrl.searchParams.delete('s')
    nextUrl.searchParams.delete('t')
    nextUrl.searchParams.delete('k')
    nextUrl.searchParams.delete('shop')
    nextUrl.searchParams.delete('device')
    nextUrl.searchParams.set('id', `${parsed.shopSeries}-${parsed.deviceSeries}`)
    window.history.replaceState({}, '', nextUrl.toString())

    setActiveQuery({
      combinedId: `${parsed.shopSeries}-${parsed.deviceSeries}`,
      shopSeries: parsed.shopSeries,
      deviceSeries: parsed.deviceSeries,
      ticketNumber: '',
    })
  }

  const handleResetLookup = () => {
    const nextUrl = new URL(window.location.href)
    nextUrl.searchParams.delete('id')
    nextUrl.searchParams.delete('s')
    nextUrl.searchParams.delete('t')
    nextUrl.searchParams.delete('k')
    nextUrl.searchParams.delete('shop')
    nextUrl.searchParams.delete('device')
    window.history.replaceState({}, '', nextUrl.toString())
    setActiveQuery(null)
    setIdInput('')
    setData(null)
    setNotFound(false)
    setErrorMsg('')
  }

  const fallbackTimeline = useMemo<RepairTimelineEntry[]>(() => {
    if (!data?.ticket) return []
    if (data.timeline.length > 0) return data.timeline

    const rows: RepairTimelineEntry[] = []
    const tk = data.ticket
    const pushIf = (id: number, status: string, ts?: string) => {
      if (!ts) return
      rows.push({
        id,
        ticket_id: tk.id,
        status,
        notes: t.statusDescriptions[status] || '',
        user_name: tk.assigned_to_name || '',
        created_at: ts,
      })
    }
    pushIf(5, 'delivered', tk.delivered_at)
    pushIf(4, 'ready', tk.completed_at)
    pushIf(3, 'repairing', tk.repair_started_at)
    pushIf(2, 'diagnosing', tk.diagnosed_at)
    pushIf(1, 'received', tk.received_at || tk.created_at)
    return rows
  }, [data, t.statusDescriptions])

  const ticket = data?.ticket
  const store = data?.store || storePreview
  const photos: RepairPhotoItem[] = data?.photos || []

  const shopDisplayName = useMemo(() => {
    if (!store) return ''
    return pickLocalizedStoreField(lang, store.store_name, store.store_name_ar, store.store_name_fr, store.store_name_en)
  }, [store, lang])

  const shopDisplayAddress = useMemo(() => {
    if (!store) return ''
    return pickLocalizedStoreField(
      lang,
      store.store_address,
      store.store_address_ar,
      store.store_address_fr,
      store.store_address_en
    )
  }, [store, lang])

  useEffect(() => {
    if (shopDisplayName) {
      document.title = ticket
        ? `${shopDisplayName} — #${ticket.ticket_number}`
        : `${shopDisplayName} — ${t.appTitle}`
    } else {
      document.title = t.appTitle
    }
  }, [shopDisplayName, ticket, t.appTitle])

  const totalCost = ticket ? ticket.total_cost || ticket.estimated_cost || 0 : 0
  const paidAmount = ticket ? ticket.paid_amount || 0 : 0
  const remainingAmount = Math.max(0, totalCost - paidAmount)
  const deviceLabel = ticket
    ? [ticket.device_brand_name, ticket.device_model_name || (ticket.device_type ? ticket.device_type.toUpperCase() : '')]
        .filter(Boolean)
        .join(' ')
    : ''

  const currentStepIdx = ticket ? STATUS_STEPS.indexOf(ticket.status as any) : -1
  const isTerminalFailure = ticket?.status === 'cancelled' || ticket?.status === 'unrepairable'

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="min-h-screen flex flex-col text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20 shrink-0">
              <Wrench className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-sm sm:text-base text-white truncate">
                {shopDisplayName || t.appTitle}
              </div>
              <div className="text-xs text-slate-400 truncate">
                {shopDisplayAddress || store?.store_phone || t.appTagline}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex rounded-lg bg-slate-900 border border-slate-800 p-0.5 text-xs font-semibold">
              {(['en', 'fr', 'ar'] as Lang[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => changeLang(l)}
                  className={`px-2 py-1 rounded-md uppercase transition-colors cursor-pointer ${
                    lang === l ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 sm:py-8 space-y-6">
        {/* Lookup Form when no ticket is active OR when not found / error */}
        {(!activeQuery || notFound || (errorMsg && !ticket)) && !loading && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center shrink-0">
                <QrCode className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-white">{t.lookupTitle}</h1>
                <p className="text-sm text-slate-400 mt-1">{t.lookupDesc}</p>
              </div>
            </div>

            {notFound && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-sm text-amber-200">{t.notFoundTitle}</div>
                  <div className="text-xs text-amber-300/80 mt-0.5">{t.notFoundDesc}</div>
                </div>
              </div>
            )}

            {errorMsg && !notFound && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div className="text-sm text-rose-200">{t.errorDesc}</div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">{t.trackingIdLabel}</label>
                <input
                  type="text"
                  required
                  value={idInput}
                  onChange={(e) => setIdInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div className="pt-1">
                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-colors cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                  {t.trackBtn}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Loading Spinner */}
        {loading && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-12 flex flex-col items-center justify-center gap-3 text-slate-300">
            <RefreshCw className="w-8 h-8 text-blue-400 animate-spin" />
            <div className="text-sm font-medium">{t.searching}</div>
          </div>
        )}

        {/* Live Repair Dashboard */}
        {!loading && ticket && (
          <>
            {/* Controls Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {t.autoLive}
                </span>
                {store?.updated_at && (
                  <span className="hidden sm:inline">
                    • {t.lastSynced}: {formatDateTime(store.updated_at, lang)}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {store?.store_phone && (
                  <a
                    href={`tel:${store.store_phone}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    {t.callShop}
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => activeQuery && loadRepair(activeQuery, true)}
                  disabled={refreshing}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-blue-400' : ''}`} />
                  {t.refresh}
                </button>
                <button
                  type="button"
                  onClick={handleResetLookup}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950 hover:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                  {t.trackAnother}
                </button>
              </div>
            </div>

            {/* Hero Status Card + Progress Stepper */}
            <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 sm:p-7 shadow-xl space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-800 text-blue-300 border border-slate-700">
                      #{ticket.ticket_number}
                    </span>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full border ${getStatusBadgeClasses(ticket.status)}`}>
                      {t.statusLabels[ticket.status] || ticket.status}
                    </span>
                  </div>
                  <h1 className="text-xl sm:text-2xl font-bold text-white pt-1">
                    {deviceLabel || t.device}
                  </h1>
                  <p className="text-sm text-slate-300">
                    {t.statusDescriptions[ticket.status] || ''}
                  </p>
                </div>

                {ticket.estimated_completion && (
                  <div className="rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-3 shrink-0">
                    <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-blue-400" />
                      {t.estCompletion}
                    </div>
                    <div className="text-sm font-bold text-white mt-0.5">{ticket.estimated_completion}</div>
                  </div>
                )}
              </div>

              {isTerminalFailure ? (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 flex items-center gap-3 text-sm text-rose-200">
                  <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
                  <span>{ticket.status === 'cancelled' ? t.cancelledNotice : t.unrepairableNotice}</span>
                </div>
              ) : (
                <div className="pt-2">
                  <div className="grid grid-cols-2 sm:grid-cols-7 gap-2.5">
                    {STATUS_STEPS.map((stepKey, idx) => {
                      const isDone = currentStepIdx >= 0 && idx < currentStepIdx
                      const isCurrent = idx === currentStepIdx
                      return (
                        <div
                          key={stepKey}
                          className={`rounded-xl border p-2.5 flex sm:flex-col items-center sm:items-center gap-2 sm:text-center transition-all ${
                            isCurrent
                              ? 'border-blue-500/60 bg-blue-500/15 shadow-md shadow-blue-500/10'
                              : isDone
                              ? 'border-emerald-500/30 bg-emerald-500/10'
                              : 'border-slate-800/80 bg-slate-950/50 opacity-55'
                          }`}
                        >
                          <div
                            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                              isCurrent
                                ? 'bg-blue-500 text-white ring-4 ring-blue-500/20'
                                : isDone
                                ? 'bg-emerald-500 text-slate-950'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {isDone ? <Check className="w-4 h-4 stroke-[3]" /> : idx + 1}
                          </div>
                          <span
                            className={`text-xs font-semibold leading-tight ${
                              isCurrent ? 'text-blue-200' : isDone ? 'text-emerald-200' : 'text-slate-400'
                            }`}
                          >
                            {t.statusLabels[stepKey]}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </section>

            {/* Two-Column Info Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Device & Intake Details */}
              <section className="md:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-blue-400" />
                  {t.deviceDetails}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div className="rounded-xl bg-slate-950/70 border border-slate-800/80 p-3">
                    <div className="text-xs text-slate-400 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5" /> {t.customer}
                    </div>
                    <div className="font-semibold text-white mt-0.5">{ticket.customer_name || '—'}</div>
                  </div>

                  <div className="rounded-xl bg-slate-950/70 border border-slate-800/80 p-3">
                    <div className="text-xs text-slate-400 flex items-center gap-1.5">
                      <Wrench className="w-3.5 h-3.5" /> {t.technician}
                    </div>
                    <div className="font-semibold text-white mt-0.5">{ticket.assigned_to_name || '—'}</div>
                  </div>

                  {ticket.device_color && (
                    <div className="rounded-xl bg-slate-950/70 border border-slate-800/80 p-3">
                      <div className="text-xs text-slate-400">{t.color}</div>
                      <div className="font-semibold text-white mt-0.5">{ticket.device_color}</div>
                    </div>
                  )}

                  {ticket.accessories_received && (
                    <div className="rounded-xl bg-slate-950/70 border border-slate-800/80 p-3">
                      <div className="text-xs text-slate-400 flex items-center gap-1.5">
                        <Package className="w-3.5 h-3.5" /> {t.accessories}
                      </div>
                      <div className="font-semibold text-white mt-0.5">{ticket.accessories_received}</div>
                    </div>
                  )}

                  {ticket.condition_at_intake && (
                    <div className="sm:col-span-2 rounded-xl bg-slate-950/70 border border-slate-800/80 p-3">
                      <div className="text-xs text-slate-400">{t.conditionIntake}</div>
                      <div className="font-medium text-slate-200 mt-0.5">{ticket.condition_at_intake}</div>
                    </div>
                  )}
                </div>

                {ticket.problem_description && (
                  <div className="rounded-xl bg-slate-950/70 border border-slate-800/80 p-3.5">
                    <div className="text-xs font-semibold text-slate-400 mb-1">{t.reportedIssue}</div>
                    <div className="text-sm text-slate-100 whitespace-pre-wrap">{ticket.problem_description}</div>
                  </div>
                )}

                {ticket.diagnosis && (
                  <div className="rounded-xl bg-indigo-500/10 border border-indigo-500/25 p-3.5">
                    <div className="text-xs font-semibold text-indigo-300 mb-1">{t.diagnosisTitle}</div>
                    <div className="text-sm text-indigo-100 whitespace-pre-wrap">{ticket.diagnosis}</div>
                  </div>
                )}

                {ticket.repair_notes && (
                  <div className="rounded-xl bg-blue-500/10 border border-blue-500/25 p-3.5">
                    <div className="text-xs font-semibold text-blue-300 mb-1">{t.repairNotesTitle}</div>
                    <div className="text-sm text-blue-100 whitespace-pre-wrap">{ticket.repair_notes}</div>
                  </div>
                )}
              </section>

              {/* Financial & Warranty Summary */}
              <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 space-y-4 flex flex-col justify-between">
                <div className="space-y-4">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    {t.paymentSummary}
                  </h2>

                  <div className="space-y-2.5 text-sm">
                    <div className="flex items-center justify-between py-2 border-b border-slate-800/80">
                      <span className="text-slate-400">{t.totalCost}</span>
                      <span className="font-bold text-white">{formatMoney(totalCost)}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-slate-800/80">
                      <span className="text-slate-400">{t.paidAmount}</span>
                      <span className="font-semibold text-emerald-300">{formatMoney(paidAmount)}</span>
                    </div>
                    <div className="flex items-center justify-between py-2">
                      <span className="text-slate-300 font-medium">{t.remainingBalance}</span>
                      <span className={`font-bold text-base ${remainingAmount > 0 ? 'text-amber-300' : 'text-emerald-300'}`}>
                        {formatMoney(remainingAmount)}
                      </span>
                    </div>
                  </div>
                </div>

                {ticket.warranty_days > 0 && (
                  <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3.5 flex items-center gap-3">
                    <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                    <div>
                      <div className="text-xs text-emerald-300/80 font-medium">{t.warranty}</div>
                      <div className="text-sm font-bold text-emerald-200">{t.warrantyDays(ticket.warranty_days)}</div>
                      {ticket.warranty_expires && (
                        <div className="text-[11px] text-emerald-300/70">{ticket.warranty_expires}</div>
                      )}
                    </div>
                  </div>
                )}

                {shopDisplayAddress && (
                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 flex items-start gap-2.5 text-xs text-slate-400">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <span>{shopDisplayAddress}</span>
                  </div>
                )}
              </section>
            </div>

            {/* Activity & Status Timeline */}
            <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-blue-400" />
                  {t.timelineTitle}
                </h2>
                <span className="text-xs text-slate-400">{fallbackTimeline.length}</span>
              </div>

              {fallbackTimeline.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-800 p-6 text-center text-sm text-slate-400">
                  {t.timelineEmpty}
                </div>
              ) : (
                <div className="relative space-y-4 before:absolute before:top-2 before:bottom-2 before:start-3.5 before:w-px before:bg-slate-800">
                  {fallbackTimeline.map((entry, idx) => (
                    <div key={`${entry.id}-${idx}`} className="relative ps-10">
                      <div
                        className={`absolute start-1.5 top-1.5 w-4 h-4 rounded-full border-2 ${
                          idx === 0
                            ? 'bg-blue-500 border-blue-200 shadow-sm shadow-blue-500/60'
                            : 'bg-slate-900 border-slate-600'
                        }`}
                      />
                      <div className="rounded-xl border border-slate-800/90 bg-slate-950/75 p-3.5 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${getStatusBadgeClasses(entry.status)}`}>
                            {t.statusLabels[entry.status] || entry.status}
                          </span>
                          <span className="text-xs text-slate-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatDateTime(entry.created_at, lang)}
                          </span>
                        </div>
                        {entry.notes && (
                          <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">{entry.notes}</p>
                        )}
                        {entry.user_name && (
                          <div className="text-[11px] text-slate-400 flex items-center gap-1">
                            <User className="w-3 h-3" />
                            {entry.user_name}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Inspection & Repair Photos */}
            <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                  <Camera className="w-4 h-4 text-blue-400" />
                  {t.photosTitle}
                </h2>
                <span className="text-xs font-medium text-slate-400">{t.photoCount(photos.length)}</span>
              </div>

              {photos.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-800 p-8 flex flex-col items-center justify-center gap-2 text-center text-slate-500">
                  <ImageIcon className="w-8 h-8 opacity-60" />
                  <p className="text-sm">{t.photosEmpty}</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {photos.map((photo, idx) => (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() => setLightboxIdx(idx)}
                      className="group relative aspect-square rounded-xl overflow-hidden border border-slate-800 bg-slate-950 text-start cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <img
                        src={photo.src}
                        alt={photo.notes || `Repair photo ${idx + 1}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-transparent p-2">
                        <div className="text-[11px] font-semibold text-white truncate">
                          {t.photoTypes[photo.photo_type] || photo.photo_type}
                        </div>
                        {photo.notes && (
                          <div className="text-[10px] text-slate-300 truncate">{photo.notes}</div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-5 text-center text-xs text-slate-500">
        {shopDisplayName
          ? [shopDisplayName, store?.store_phone, shopDisplayAddress].filter(Boolean).join(' • ')
          : t.poweredBy}
      </footer>

      {/* Photo Lightbox Modal */}
      {lightboxIdx !== null && photos[lightboxIdx] && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="relative max-w-4xl w-full flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between text-slate-200 px-1">
              <div className="text-sm font-semibold">
                {t.photoTypes[photos[lightboxIdx].photo_type] || photos[lightboxIdx].photo_type}{' '}
                <span className="text-slate-400">
                  ({lightboxIdx + 1} / {photos.length})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative w-full flex items-center justify-center bg-slate-900/80 rounded-2xl border border-slate-800 overflow-hidden max-h-[75vh]">
              {photos.length > 1 && (
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx - 1 + photos.length) % photos.length)}
                  className="absolute start-3 z-10 p-2 rounded-full bg-slate-950/80 hover:bg-slate-800 text-white border border-slate-700 cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}

              <img
                src={photos[lightboxIdx].src}
                alt={photos[lightboxIdx].notes || 'Repair inspection photo'}
                className="max-h-[72vh] w-auto object-contain"
              />

              {photos.length > 1 && (
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % photos.length)}
                  className="absolute end-3 z-10 p-2 rounded-full bg-slate-950/80 hover:bg-slate-800 text-white border border-slate-700 cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>

            {(photos[lightboxIdx].notes || photos[lightboxIdx].created_at) && (
              <div className="text-center text-xs text-slate-300 space-y-0.5">
                {photos[lightboxIdx].notes && <p className="text-sm text-white">{photos[lightboxIdx].notes}</p>}
                {photos[lightboxIdx].created_at && (
                  <p className="text-slate-400">{formatDateTime(photos[lightboxIdx].created_at, lang)}</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
