'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Send, Copy, RefreshCw } from 'lucide-react'

interface Message {
  id: string
  type: 'user' | 'bot'
  content: string
  timestamp: Date
  sourceReferences?: Array<{
    document: string
    section: string
    relevance: string
  }>
}

const SAMPLE_QUESTIONS = [
  'What is Lyzr\'s data encryption policy?',
  'How does Lyzr handle customer data?',
  'What is your data retention policy?',
  'What compliance standards does Lyzr follow?',
]

export default function SecurityChatbot() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const copyToClipboard = (text: string, messageId: string) => {
    navigator.clipboard.writeText(text)
    setCopied(messageId)
    setTimeout(() => setCopied(null), 2000)
  }

  const handleSubmit = async (e: React.FormEvent, questionText?: string) => {
    e.preventDefault()
    const queryText = questionText || input.trim()

    if (!queryText) return

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: queryText,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: queryText,
          agent_id: '691c94ad8909926a9de5e992',
        }),
      })

      const data = await response.json()

      let botContent = 'Unable to process your request. Please try again.'
      let sourceReferences: Message['sourceReferences'] = []

      if (data.success && data.response) {
        // Extract result from response
        const result =
          data.response?.result ??
          (typeof data.response === 'string' ? data.response : null) ??
          'No information found about this security policy.'

        botContent = result

        // Extract source references
        if (data.response?.source_references) {
          sourceReferences = data.response.source_references
        }
      }

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        content: botContent,
        timestamp: new Date(),
        sourceReferences: sourceReferences,
      }

      setMessages((prev) => [...prev, botMessage])
    } catch (error) {
      console.error('Error calling agent:', error)

      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        content:
          'Error communicating with the security policy database. Please try again later.',
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  const handleNewConversation = () => {
    setMessages([])
    setInput('')
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-blue-200 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center text-white font-bold text-lg">
              L
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                Lyzr Security Policy Assistant
              </h1>
              <p className="text-xs text-gray-500">
                Instant answers about security policies and compliance
              </p>
            </div>
          </div>
          {messages.length > 0 && (
            <Button
              onClick={handleNewConversation}
              variant="outline"
              size="sm"
              className="gap-2 text-gray-700 border-gray-300 hover:bg-gray-50"
            >
              <RefreshCw className="w-4 h-4" />
              New Conversation
            </Button>
          )}
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          <div className="max-w-4xl mx-auto px-4 py-6">
            {messages.length === 0 ? (
              // Welcome State
              <div className="flex flex-col items-center justify-center min-h-96 text-center">
                <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mb-4 opacity-80">
                  <div className="text-2xl text-white font-bold">?</div>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  Security Policy Questions?
                </h2>
                <p className="text-gray-600 mb-8 max-w-md">
                  Ask anything about Lyzr's security policies, compliance standards, and data
                  protection measures. Get instant, accurate answers from our policy database.
                </p>

                {/* Sample Questions */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-2xl">
                  {SAMPLE_QUESTIONS.map((question, index) => (
                    <button
                      key={index}
                      onClick={(e) => {
                        e.preventDefault()
                        handleSubmit(e, question)
                      }}
                      className="p-4 bg-white border border-blue-200 rounded-lg text-left hover:border-blue-400 hover:bg-blue-50 transition-all text-sm text-gray-700 font-medium hover:text-blue-700"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              // Messages List
              <div className="space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-2xl ${
                        message.type === 'user'
                          ? 'bg-blue-600 text-white rounded-t-2xl rounded-bl-2xl'
                          : 'bg-white text-gray-900 rounded-t-2xl rounded-br-2xl border border-blue-100'
                      } px-4 py-3 shadow-sm`}
                    >
                      <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">
                        {message.content}
                      </p>

                      {/* Source References */}
                      {message.sourceReferences && message.sourceReferences.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-opacity-20 border-gray-400">
                          <p className="text-xs font-semibold text-gray-600 mb-2 opacity-75">
                            Sources:
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {message.sourceReferences.map((ref, idx) => (
                              <span
                                key={idx}
                                className="inline-block bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs font-medium"
                              >
                                {ref.document}
                                {ref.section && ` - ${ref.section}`}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="mt-2 flex items-center justify-between text-xs opacity-60">
                        <span>{formatTime(message.timestamp)}</span>
                        {message.type === 'bot' && (
                          <button
                            onClick={() => copyToClipboard(message.content, message.id)}
                            className="hover:opacity-100 transition-opacity"
                            title="Copy response"
                          >
                            {copied === message.id ? (
                              <span className="text-xs">Copied!</span>
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {loading && (
                  <div className="flex justify-start">
                    <div className="bg-white text-gray-900 rounded-t-2xl rounded-br-2xl px-4 py-3 border border-blue-100 shadow-sm">
                      <div className="flex gap-2 items-center">
                        <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-100"></div>
                        <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-200"></div>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-blue-200">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <form onSubmit={handleSubmit} className="flex gap-3">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about Lyzr's security policies..."
              disabled={loading}
              className="flex-1 border-blue-200 focus:border-blue-600 focus:ring-blue-600 text-gray-900 placeholder-gray-500"
            />
            <Button
              type="submit"
              disabled={loading || !input.trim()}
              className="bg-blue-600 hover:bg-blue-700 text-white gap-2 px-6"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </Button>
          </form>
          <p className="text-xs text-gray-500 mt-2">
            Press Enter to send • Shift+Enter for new line
          </p>
        </div>
      </div>
    </div>
  )
}
