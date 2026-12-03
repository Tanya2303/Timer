import { useEffect, useRef, useState } from 'react'

const MODES = {
  idle: 'idle',
  running: 'running',
  stopped: 'stopped',
  reverse: 'reverse',
  done: 'done',
}

function formatTime(milliseconds) {
  const totalSeconds = Math.floor(Math.max(0, milliseconds) / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return [hours, minutes, seconds]
    .map((unit) => String(unit).padStart(2, '0'))
    .join(':')
}

function displayHeading(mode) {
  if (mode === MODES.reverse) return 'Stopwatch'
  if (mode === MODES.done) return "Time's Up"
  return 'Timer'
}

function timerModeLabel(mode) {
  if (mode === MODES.running) return 'Running'
  if (mode === MODES.stopped || mode === MODES.reverse || mode === MODES.done) {
    return 'Stopped'
  }
  return 'Ready'
}

function stopwatchModeLabel(mode) {
  if (mode === MODES.reverse) return 'Running'
  if (mode === MODES.done) return "Time's Up"
  if (mode === MODES.stopped) return 'Ready'
  return 'Off'
}

function DeviceButton({ children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-xl border-[3px] border-ink bg-teal px-4 py-2 font-label text-sm font-semibold tracking-[0.12em] text-ink uppercase shadow-[0_4px_0_#1c1c1c] transition-[transform,background-color,box-shadow] duration-150 hover:bg-teal-hover active:translate-y-[3px] active:shadow-[0_1px_0_#1c1c1c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
    >
      {children}
    </button>
  )
}

function ModePanel({ label, value }) {
  return (
    <div className="rounded-2xl border-[4px] border-ink bg-sage px-2 pt-2 pb-3">
      <div className="flex min-h-16 items-center justify-center rounded-xl border-[4px] border-ink bg-teal px-2 py-3 shadow-[inset_0_-3px_0_rgba(0,0,0,0.08)]">
        <span className="text-center font-label text-lg font-bold tracking-[0.08em] text-ink uppercase">
          {value}
        </span>
      </div>
      <p className="mt-2 text-center font-label text-sm font-semibold tracking-[0.12em] text-ink uppercase sm:text-[0.95rem]">
        {label}
      </p>
    </div>
  )
}

function App() {
  const [mode, setMode] = useState(MODES.idle)
  const [elapsed, setElapsed] = useState(0)
  const [remaining, setRemaining] = useState(0)

  const elapsedRef = useRef(0)
  const originRef = useRef(0)
  const reverseFromRef = useRef(0)
  const reverseOriginRef = useRef(0)

  useEffect(() => {
    if (mode !== MODES.running) return

    const tick = () => {
      const next = Date.now() - originRef.current
      elapsedRef.current = next
      setElapsed(next)
    }

    const id = setInterval(tick, 100)
    return () => clearInterval(id)
  }, [mode])

  useEffect(() => {
    if (mode !== MODES.reverse) return

    const id = setInterval(() => {
      const left = reverseFromRef.current - (Date.now() - reverseOriginRef.current)
      if (left <= 0) {
        clearInterval(id)
        setRemaining(0)
        setMode(MODES.done)
        return
      }
      setRemaining(left)
    }, 100)

    return () => clearInterval(id)
  }, [mode])

  function handleStart() {
    originRef.current = Date.now()
    elapsedRef.current = 0
    setElapsed(0)
    setRemaining(0)
    setMode(MODES.running)
  }

  function handleStop() {
    const next = Date.now() - originRef.current
    elapsedRef.current = next
    setElapsed(next)
    setMode(MODES.stopped)
  }

  function handleRestart() {
    handleStart()
  }

  function handleReverse() {
    const startFrom = elapsedRef.current
    if (startFrom <= 0) {
      setRemaining(0)
      setMode(MODES.done)
      return
    }
    reverseFromRef.current = startFrom
    reverseOriginRef.current = Date.now()
    setRemaining(startFrom)
    setMode(MODES.reverse)
  }

  const shownTime = mode === MODES.reverse || mode === MODES.done ? remaining : elapsed

  return (
    <main className="flex min-h-svh items-center justify-center bg-coral px-4 py-8">
      <section
        className="w-full max-w-[26.5rem] rounded-[1.75rem] border-[5px] border-ink bg-sage p-4 shadow-[0_16px_28px_rgba(90,40,36,0.28),inset_0_2px_0_rgba(255,255,255,0.45)] sm:p-5"
        aria-label="Digital timer"
      >
        <div className="rounded-[1.35rem] border-[4px] border-ink bg-screen px-4 pt-5 pb-5 text-center">
          <p className="font-label text-sm font-semibold tracking-[0.32em] text-ink uppercase">
            {displayHeading(mode)}
          </p>
          <p
            className="my-4 font-digital text-[clamp(2.35rem,8.5vw,3.85rem)] leading-none font-black tracking-[-0.04em] text-ink whitespace-nowrap tabular-nums"
            aria-live="polite"
          >
            {formatTime(shownTime)}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {mode === MODES.idle || mode === MODES.done ? (
              <DeviceButton onClick={handleStart}>Start</DeviceButton>
            ) : null}
            {mode === MODES.running ? (
              <DeviceButton onClick={handleStop}>Stop</DeviceButton>
            ) : null}
            {mode === MODES.stopped ? (
              <>
                <DeviceButton onClick={handleRestart}>Restart</DeviceButton>
                <DeviceButton onClick={handleReverse}>Reverse Stopwatch</DeviceButton>
              </>
            ) : null}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 max-[380px]:grid-cols-1">
          <ModePanel label="Timer Mode" value={timerModeLabel(mode)} />
          <ModePanel label="Stopwatch Mode" value={stopwatchModeLabel(mode)} />
        </div>
      </section>
    </main>
  )
}

export default App
