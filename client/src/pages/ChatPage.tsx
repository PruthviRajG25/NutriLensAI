import {
  Mic,
  MicOff,
  Send,
  Sprout,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useWorkspace } from '../context/WorkspaceContext'
import {
  askVoiceNutritionAgent,
  type VoiceLang,
} from '../services/voiceAgentService'
import { cn } from '../utils/cn'

interface AssistantMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  latencyMs?: number
  language?: VoiceLang
}

const PROMPT_CHIPS = [
  '2 idlis and 1 bowl sambar',
  'Is this snack a good everyday choice?',
  'Why did Honey Nut Granola receive 49/100?',
  'Compare these two breakfast cereals.',
  'Explain the ingredients in simple terms.',
  'Suggest a healthier alternative.',
]

interface BrowserSpeechRecognition {
  lang: string
  interimResults: boolean
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: (() => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

export function ChatPage() {
  const [searchParams] = useSearchParams()
  const { profile, settings, updateSettings } = useWorkspace()
  const firstName = profile.fullName.split(' ')[0] || 'Ananya'

  const [language, setLanguage] = useState<VoiceLang>(settings.voiceLanguage)
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [listening, setListening] = useState(false)
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'nutri-welcome',
      role: 'assistant',
      content: `Hi ${firstName}! I’m Nutri with NutriVoice enabled. Ask me by voice or text about any meal, food label score, or lab marker—in English, Hindi, or Kannada.`,
    },
  ])

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null)
  const endRef = useRef<HTMLDivElement>(null)
  const handledQueryRef = useRef<string | null>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  function speakReply(text: string, lang: VoiceLang) {
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = lang === 'hi' ? 'hi-IN' : lang === 'kn' ? 'kn-IN' : 'en-IN'
    utter.rate = 1.05
    window.speechSynthesis.speak(utter)
  }

  async function submitPrompt(rawText: string, viaVoice = false) {
    const trimmed = rawText.trim()
    if (!trimmed || sending) return

    const userMsg: AssistantMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
    }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setSending(true)

    const res = await askVoiceNutritionAgent(trimmed, language)
    const assistantMsg: AssistantMessage = {
      id: `ai-${Date.now()}`,
      role: 'assistant',
      content: res.reply,
      latencyMs: res.latencyMs,
      language: res.language,
    }
    setMessages((prev) => [...prev, assistantMsg])
    setSending(false)

    if ((viaVoice || settings.voiceAutoSpeak) && settings.voiceAutoSpeak) {
      speakReply(res.reply, res.language)
    }
  }

  // Handle ?q=... deep links (e.g. from NutriScan "Ask Nutri" button)
  useEffect(() => {
    const q = searchParams.get('q')
    if (q && handledQueryRef.current !== q) {
      handledQueryRef.current = q
      void submitPrompt(q)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  function toggleMic() {
    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognition
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition
    }
    const SpeechRecognition =
      win.SpeechRecognition || win.webkitSpeechRecognition

    if (!SpeechRecognition) {
      setMessages((prev) => [
        ...prev,
        {
          id: `sys-${Date.now()}`,
          role: 'assistant',
          content:
            'Voice microphone input requires Chrome or Edge Web Speech API. You can still type below for an instant response!',
        },
      ])
      return
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop()
      setListening(false)
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang =
      language === 'hi' ? 'hi-IN' : language === 'kn' ? 'kn-IN' : 'en-IN'
    recognition.interimResults = false
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? ''
      setListening(false)
      if (transcript.trim()) {
        void submitPrompt(transcript, true)
      }
    }
    recognition.onerror = () => setListening(false)
    recognition.onend = () => setListening(false)

    recognitionRef.current = recognition
    setListening(true)
    recognition.start()
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    void submitPrompt(input, false)
  }

  return (
    <div className="space-y-5 pb-6">
      <section className="animate-rise">
        <p className="eyebrow-label">
          <span className="h-1.5 w-1.5 rounded-full bg-green" />
          AI NUTRITION ASSISTANT
        </p>
        <h1 className="font-serif-display mt-1.5 text-[clamp(30px,3vw,42px)] leading-tight tracking-[-0.025em] text-heading">
          Ask Nutri
        </h1>
        <p className="mt-1 text-sm text-muted">
          A friendly place to ask by voice or text—quick, verified nutrition answers in English, Hindi, or Kannada.
        </p>
      </section>

      <div className="animate-rise stagger-1 panel flex h-[68vh] min-h-[480px] flex-col overflow-hidden">
        {/* Chat Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-bg text-sage-ink">
              <Sprout className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">Nutri</p>
              <p className="flex items-center gap-1.5 text-[11px] text-muted">
                <span className="animate-blink inline-block h-1.5 w-1.5 rounded-full bg-green" />
                <span>NutriVoice assistant · instant response</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                updateSettings({ voiceAutoSpeak: !settings.voiceAutoSpeak })
              }
              title={
                settings.voiceAutoSpeak
                  ? 'Auto-speak replies ON'
                  : 'Auto-speak replies OFF'
              }
              className={cn(
                'inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors',
                settings.voiceAutoSpeak
                  ? 'border-sage-bg bg-sage-bg text-sage-ink'
                  : 'border-line bg-subtle text-muted',
              )}
            >
              {settings.voiceAutoSpeak ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">
                {settings.voiceAutoSpeak ? 'Voice On' : 'Muted'}
              </span>
            </button>

            <select
              aria-label="Voice assistant language"
              value={language}
              onChange={(e) => {
                const next = e.target.value as VoiceLang
                setLanguage(next)
                updateSettings({ voiceLanguage: next })
              }}
              className="h-8 rounded-lg border border-line bg-subtle px-2.5 text-xs font-medium text-ink outline-none"
            >
              <option value="en">English</option>
              <option value="hi">हिंदी (Hindi)</option>
              <option value="kn">ಕನ್ನಡ (Kannada)</option>
            </select>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                'animate-rise-fast flex',
                msg.role === 'user' ? 'justify-end' : 'justify-start',
              )}
            >
              <div
                className={cn(
                  'max-w-[82%] rounded-2xl px-4 py-3 text-[13.5px] leading-relaxed',
                  msg.role === 'user'
                    ? 'bg-green text-white'
                    : 'border border-line bg-subtle/80 text-ink',
                )}
              >
                <p>{msg.content}</p>
                {msg.role === 'assistant' ? (
                  <div className="mt-2 flex items-center gap-3 text-[11px] text-muted">
                    <button
                      type="button"
                      onClick={() =>
                        speakReply(msg.content, msg.language ?? language)
                      }
                      className="inline-flex items-center gap-1 font-medium text-sage-ink hover:underline"
                    >
                      <Volume2 className="h-3 w-3" />
                      <span>Listen</span>
                    </button>
                    {typeof msg.latencyMs === 'number' ? (
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Zap className="h-3 w-3 text-green" />
                        {msg.latencyMs} ms
                      </span>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>

        {/* Prompt Chips */}
        <div className="flex gap-2 overflow-x-auto border-t border-line/60 px-5 py-2.5">
          {PROMPT_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => void submitPrompt(chip)}
              className="shrink-0 rounded-lg border border-line bg-subtle/70 px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-green/40 hover:bg-sage-bg/50"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Input + Mic + Send */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-line bg-surface px-5 py-3.5"
        >
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleMic}
              aria-label={listening ? 'Stop voice input' : 'Start voice input'}
              className={cn(
                'inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-all',
                listening
                  ? 'border-clay-ink bg-clay-bg text-clay-ink'
                  : 'border-line bg-subtle text-ink hover:bg-sage-bg/60 hover:text-sage-ink',
              )}
            >
              {listening ? (
                <>
                  <MicOff className="h-4 w-4" />
                  <span className="flex h-3.5 items-end gap-0.5">
                    <span className="voice-bar h-3 w-0.5 rounded-full bg-clay-ink" />
                    <span
                      className="voice-bar h-3 w-0.5 rounded-full bg-clay-ink"
                      style={{ animationDelay: '0.15s' }}
                    />
                    <span
                      className="voice-bar h-3 w-0.5 rounded-full bg-clay-ink"
                      style={{ animationDelay: '0.3s' }}
                    />
                  </span>
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4" />
                  <span className="hidden sm:inline">Speak</span>
                </>
              )}
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about food, labels, or speak your meal..."
              className="h-10 flex-1 rounded-lg border border-line bg-subtle/60 px-3.5 text-sm text-ink outline-none focus:border-green"
            />

            <button
              type="submit"
              disabled={!input.trim() || sending}
              aria-label="Send message"
              className="btn-primary-forest h-10 w-10 shrink-0 px-0 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2 text-[11px] text-muted">
            Instant nutrition guidance powered by NutriVoice. Chat history stays on this device.
          </p>
        </form>
      </div>
    </div>
  )
}
