import { Bot, MicOff, RotateCcw, Send, ShieldCheck, User } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useLanguage } from '../../app/LanguageContext';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/StateViews';
import { StatusBanner } from '../../components/common/StatusBanner';
import { INITIAL_ASSISTANT_MESSAGES, SAMPLE_STARTER_PROMPTS } from '../../data/sampleData';
import type { ChatMessageItem } from '../../types';

export function AssistantPage() {
  const { language, dict, format } = useLanguage();
  const [messages, setMessages] = useState<ChatMessageItem[]>(INITIAL_ASSISTANT_MESSAGES);
  const [draft, setDraft] = useState('');

  const appendPreviewExchange = (rawQuery: string) => {
    const query = rawQuery.trim();
    if (!query) return;

    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const userMsg: ChatMessageItem = {
      id: `user-${Date.now()}`,
      sender: 'user',
      textEn: query,
      textKn: query,
      timestampLabel: now,
    };

    const replyMsg: ChatMessageItem = {
      id: `assistant-${Date.now() + 1}`,
      sender: 'assistant',
      textEn: format(dict.assistant.stubReplyEn, { query }),
      textKn: format(dict.assistant.stubReplyKn, { query }),
      timestampLabel: now,
      isPreviewStub: true,
    };

    setMessages((prev) => [...prev, userMsg, replyMsg]);
    setDraft('');
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    appendPreviewExchange(draft);
  };

  const handleReset = () => {
    setMessages([]);
    setDraft('');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5 sm:space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-agri-ink sm:text-3xl">
            {dict.assistant.title}
          </h1>
          <p className="text-sm text-agri-muted sm:text-base">{dict.assistant.subtitle}</p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-agri-border bg-white px-3 py-1.5 text-xs font-semibold text-agri-muted">
          <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{dict.assistant.voiceDeferredBadge}</span>
        </span>
      </div>

      <StatusBanner
        tone="notice"
        title={dict.assistant.notConnectedBannerTitle}
        body={dict.assistant.notConnectedBannerBody}
      />

      <Card className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-agri-border pb-3">
          <span className="text-xs font-semibold text-agri-primaryDark">
            {dict.assistant.languageNotice}
          </span>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold text-agri-muted hover:bg-agri-bg hover:text-agri-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{dict.assistant.clearChat}</span>
          </button>
        </div>

        <div className="max-h-[380px] space-y-3 overflow-y-auto pr-1">
          {messages.length === 0 ? (
            <EmptyState
              icon={<Bot className="h-6 w-6" aria-hidden="true" />}
              title={dict.assistant.emptyChatTitle}
              body={dict.assistant.emptyChatBody}
            />
          ) : (
            messages.map((msg) => {
              const isUser = msg.sender === 'user';
              const displayText = language === 'kn' ? msg.textKn : msg.textEn;

              return (
                <div
                  key={msg.id}
                  className={[
                    'flex items-start gap-2.5',
                    isUser ? 'flex-row-reverse' : 'flex-row',
                  ].join(' ')}
                >
                  <div
                    className={[
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                      isUser
                        ? 'bg-agri-primary text-white'
                        : 'bg-agri-secondary text-agri-primaryDark',
                    ].join(' ')}
                  >
                    {isUser ? (
                      <User className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Bot className="h-4 w-4" aria-hidden="true" />
                    )}
                  </div>

                  <div
                    className={[
                      'max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed',
                      isUser
                        ? 'bg-agri-primary text-white'
                        : 'border border-agri-border bg-agri-bg text-agri-ink',
                    ].join(' ')}
                  >
                    <p>{displayText}</p>
                    <p
                      className={[
                        'mt-1.5 text-[11px]',
                        isUser ? 'text-agri-tint' : 'text-agri-muted',
                      ].join(' ')}
                    >
                      {language === 'kn' && msg.timestampLabelKn
                        ? msg.timestampLabelKn
                        : msg.timestampLabel}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="space-y-2 border-t border-agri-border pt-3">
          <p className="text-xs font-semibold text-agri-muted">
            {dict.assistant.starterPromptsLabel}
          </p>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_STARTER_PROMPTS.map((prompt) => {
              const label = language === 'kn' ? prompt.textKn : prompt.textEn;
              return (
                <button
                  key={prompt.id}
                  type="button"
                  onClick={() => appendPreviewExchange(label)}
                  className="min-h-[38px] rounded-xl border border-agri-tint bg-agri-secondary/50 px-3 py-1.5 text-left text-xs font-medium text-agri-primaryDark transition-colors hover:bg-agri-secondary"
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-2.5 pt-1 sm:flex-row">
          <label htmlFor="assistant-input" className="sr-only">
            {dict.assistant.inputPlaceholder}
          </label>
          <input
            id="assistant-input"
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={dict.assistant.inputPlaceholder}
            className="min-h-[50px] flex-1 rounded-xl border border-agri-border bg-white px-4 py-3 text-base text-agri-ink placeholder:text-agri-muted/70 focus:border-agri-primary focus:outline-none focus:ring-2 focus:ring-agri-primary/20"
          />
          <Button type="submit" disabled={!draft.trim()} className="sm:w-auto">
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{dict.assistant.sendButton}</span>
          </Button>
        </form>
      </Card>

      <Card className="border-agri-tint bg-agri-secondary/40">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-agri-primary" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-agri-primaryDark">
              {dict.common.safetyDisclaimerTitle}
            </h2>
            <p className="text-sm leading-relaxed text-agri-ink/90">
              {dict.common.safetyDisclaimerBody}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
