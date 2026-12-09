import { useState, type FormEvent, type RefObject } from 'react';
import { Loader2, MessageSquareText, Send } from 'lucide-react';

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface AssistantSectionProps {
  inputRef: RefObject<HTMLInputElement | null>;
  basketSummary: string;
}

const QUICK_QUESTIONS = [
  'بكام الجبن الرومي القديم واللبن الطازج النهاردة؟',
  'إيه عروض وبوكسات التوفير المتاحة دلوقتي؟',
  'عنوان فرع النصر ومواعيد العمل والخط الساخن إيه؟',
  'لو حجزت بضاعة، الاستلام والتوصيل بياخدوا قد إيه وبكام؟',
];

export function AssistantSection({
  inputRef,
  basketSummary,
}: AssistantSectionProps) {
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'welcome-msg',
      role: 'assistant',
      text: 'أهلاً بك في فتح الله ماركت فرع النصر (سموحة). أنا مساعدك الذكي للرد الفوري على كل أسئلتك حول أسعار المنتجات، التوفر، عروض التوفير، أو خطوات حجز البضاعة بدون أي انتظار.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFailedQuestion, setLastFailedQuestion] = useState<string | null>(null);

  async function sendQuestion(questionText: string, isRetry = false) {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    setError(null);
    setLastFailedQuestion(null);

    if (!isRetry) {
      const userMsg: AssistantMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        text: trimmed,
      };
      setMessages((prev) => [...prev, userMsg]);
      setInput('');
    }
    setLoading(true);

    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: messages
            .filter((m) => m.id !== 'welcome-msg')
            .map((m) => ({ role: m.role, text: m.text })),
          basketSummary,
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };
      if (!response.ok || !data.reply) {
        throw new Error(
          data.error || 'تعذر الاتصال بالمساعد الذكي، يرجى المحاولة مرة أخرى.'
        );
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          text: data.reply!,
        },
      ]);
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error ? err.message : 'حدث خطأ أثناء إرسال السؤال.';
      setError(errMsg);
      setLastFailedQuestion(trimmed);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void sendQuestion(input);
  }

  return (
    <section id="assistant" className="py-14 lg:py-20 bg-white border-b border-[#E2E7E4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-[#526059] mb-1.5">
              خدمة العملاء الآلية على مدار الساعة
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#121815]">
              اسأل عن أي سعر أو منتج بدون انتظار موظف
            </h2>
            <p className="text-base text-[#4A5750] mt-3 leading-relaxed">
              المساعد الذكي مربوط مباشرة بدليل أسعار ومخزون فرع النصر المحدث؛ يحسب لك
              تكلفة طلبك، يقترح بدائل التوفير، ويجيب عن مواعيد التجهيز والتوصيل فوراً.
            </p>

            <div className="mt-7">
              <p className="text-xs font-semibold text-[#526059] mb-3">
                أسئلة شائعة بضغطة واحدة
              </p>
              <div className="flex flex-col gap-2.5">
                {QUICK_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={loading}
                    onClick={() => void sendQuestion(q)}
                    className="text-right px-4 py-3 rounded-lg border border-[#E2E7E4] bg-[#FAFAF8] text-sm text-[#121815] hover:border-[#0F5C3E] hover:bg-white transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-xl border border-[#E2E7E4] bg-[#FAFAF8] overflow-hidden flex flex-col h-[500px]">
              <div className="px-5 py-4 bg-white border-b border-[#E2E7E4] flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <MessageSquareText
                    className="w-5 h-5 text-[#0F5C3E]"
                    aria-hidden="true"
                  />
                  <span className="font-display font-bold text-[#121815] text-base">
                    المساعد الذكي لفرع النصر
                  </span>
                </div>
                <span className="text-xs text-[#526059]">
                  متصل بأسعار اليوم
                </span>
              </div>

              <div
                data-testid="assistant-messages"
                className="flex-1 overflow-y-auto p-5 flex flex-col gap-4"
              >
                {messages.map((msg) => {
                  const formattedText =
                    msg.role === 'assistant'
                      ? msg.text
                          .replace(/\*\*(.*?)\*\*/g, '$1')
                          .replace(/^\*\s+/gm, '• ')
                      : msg.text;
                  return (
                    <div
                      key={msg.id}
                      className={`max-w-[88%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                        msg.role === 'user'
                          ? 'self-start bg-[#0F5C3E] text-white'
                          : 'self-end bg-white border border-[#E2E7E4] text-[#121815]'
                      }`}
                    >
                      {formattedText}
                    </div>
                  );
                })}

                {loading && (
                  <div className="self-end bg-white border border-[#E2E7E4] text-[#4A5750] rounded-xl px-4 py-3 text-sm inline-flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-[#0F5C3E]" aria-hidden="true" />
                    <span>جاري مراجعة الأسعار والمخزون...</span>
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    className="rounded-lg border border-[#F5C2C7] bg-[#FDF2F2] text-[#991B1B] px-4 py-3 text-sm flex flex-wrap items-center justify-between gap-3"
                  >
                    <span>{error}</span>
                    {lastFailedQuestion && (
                      <button
                        type="button"
                        onClick={() => void sendQuestion(lastFailedQuestion, true)}
                        className="px-3 py-1 rounded-md bg-[#991B1B] text-white text-xs font-medium hover:bg-[#7F1D1D] cursor-pointer"
                      >
                        إعادة المحاولة
                      </button>
                    )}
                  </div>
                )}
              </div>

              <form
                onSubmit={handleSubmit}
                className="p-4 bg-white border-t border-[#E2E7E4] flex items-center gap-3"
              >
                <label htmlFor="assistant-input" className="sr-only">
                  اكتب سؤالك عن الأسعار أو البضاعة
                </label>
                <input
                  ref={inputRef}
                  id="assistant-input"
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="اكتب سؤالك هنا... (مثال: بكام كيلو اللحمة البلدي؟)"
                  className="flex-1 px-4 py-2.5 rounded-lg border border-[#CBD4CF] bg-[#FAFAF8] text-sm text-[#121815] placeholder:text-[#6E7C74] focus:outline-none focus:border-[#0F5C3E] focus:bg-white"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0F5C3E] text-white text-sm font-medium hover:bg-[#0B4730] disabled:bg-[#B8C2BD] disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>إرسال</span>
                  <Send className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
