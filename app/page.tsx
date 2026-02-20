'use client'

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import { Progress } from '@/components/ui/progress'
import {
  FiGrid,
  FiCalendar,
  FiSettings,
  FiPlus,
  FiClock,
  FiHash,
  FiEdit3,
  FiCheck,
  FiX,
  FiChevronLeft,
  FiChevronRight,
  FiRefreshCw,
  FiSend,
  FiTrendingUp,
  FiFilm,
  FiLayers,
  FiImage,
  FiLoader,
  FiAlertCircle,
  FiTrash2,
  FiBookOpen
} from 'react-icons/fi'

// --- Constants ---
const MANAGER_AGENT_ID = '6998529fd64492098049cb47'
const SCHEDULING_AGENT_ID = '69985284df489db34d9e6dd7'

const AGENTS = [
  { id: MANAGER_AGENT_ID, name: 'Content Pipeline Manager', role: 'Coordinates research & writing' },
  { id: SCHEDULING_AGENT_ID, name: 'Scheduling Agent', role: 'Organizes content calendar' },
]

const CONTENT_TYPES = [
  { id: 'reels', label: 'Reels', icon: FiFilm, color: 'bg-blue-500' },
  { id: 'carousel', label: 'Carousel', icon: FiLayers, color: 'bg-green-500' },
  { id: 'stories', label: 'Stories', icon: FiImage, color: 'bg-purple-500' },
]

const TONES = ['Educational', 'Casual', 'Motivational', 'Professional']

const GENERATION_STEPS = [
  'Initializing pipeline...',
  'Researching trending topics...',
  'Analyzing viral hooks...',
  'Writing reel scripts...',
  'Creating carousel slides...',
  'Drafting stories copy...',
  'Finalizing content package...',
]

// --- Types ---
interface TrendingTopic {
  topic: string
  relevance_score: string
  why_trending: string
}

interface ViralHook {
  hook: string
  format: string
  example: string
}

interface ContentAngle {
  angle: string
  description: string
  content_type: string
}

interface ReelsScript {
  title: string
  hook: string
  body: string
  cta: string
  visual_notes: string
  estimated_duration: string
}

interface CarouselSlide {
  slide_number: number
  heading: string
  body: string
}

interface CarouselContent {
  slides: CarouselSlide[]
  main_caption: string
  hashtags: string
}

interface StoryFrame {
  frame_number: number
  text: string
  sticker_suggestion: string
  engagement_prompt: string
}

interface ResearchData {
  trending_topics: TrendingTopic[]
  viral_hooks: ViralHook[]
  hashtags: string[]
  content_angles: ContentAngle[]
  trending_formats: string[]
}

interface ContentData {
  reels_script: ReelsScript
  carousel: CarouselContent
  stories: StoryFrame[]
  tone_used: string
  topic_focus: string
}

interface ContentPackage {
  research: ResearchData
  content: ContentData
}

interface ScheduledPost {
  id: string
  post_id: string
  title: string
  content_type: string
  scheduled_date: string
  scheduled_time: string
  content_preview: string
  hashtags: string
  status: string
  day_of_week: string
  week_number: string
  conflicts: string
  confirmation_message: string
}

interface BriefForm {
  topic: string
  contentTypes: string[]
  tone: string
}

// --- Sample Data ---
const SAMPLE_CONTENT_PACKAGE: ContentPackage = {
  research: {
    trending_topics: [
      { topic: 'Pomodoro Technique for Deep Focus', relevance_score: '9.2/10', why_trending: 'Study influencers are sharing productivity hacks with massive engagement rates this semester' },
      { topic: 'Digital Note-Taking vs Handwriting', relevance_score: '8.7/10', why_trending: 'A viral debate between tech-savvy students and traditional learners is driving engagement' },
      { topic: 'Exam Season Self-Care Routines', relevance_score: '8.5/10', why_trending: 'Mental health awareness among students is peaking as finals approach' },
    ],
    viral_hooks: [
      { hook: 'POV: You just discovered the study hack that saved your GPA', format: 'Reel - Talking Head', example: 'Start with a shocked reaction, then reveal the technique step by step' },
      { hook: 'Stop making this mistake when studying for exams', format: 'Carousel - Educational', example: 'Slide 1: The common mistake. Slides 2-5: The correct approach with examples' },
    ],
    hashtags: ['#StudyTok', '#StudentLife', '#ProductivityHacks', '#StudyTips', '#ExamSeason', '#FocusMode', '#AcademicSuccess'],
    content_angles: [
      { angle: 'Science-Backed Study Methods', description: 'Present research-backed techniques with data visualizations', content_type: 'Carousel' },
      { angle: 'Day in My Study Life', description: 'Behind-the-scenes of an effective study routine', content_type: 'Reels' },
      { angle: 'Quick Study Tips', description: 'Bite-sized actionable tips for immediate impact', content_type: 'Stories' },
    ],
    trending_formats: ['Before/After transformations', 'POV storytelling', 'Tutorial with text overlay', 'Duet with experts'],
  },
  content: {
    reels_script: {
      title: 'The 2-Minute Rule That Changed My Study Game',
      hook: 'I went from barely passing to straight A\'s with ONE simple technique...',
      body: 'Here\'s the thing about studying: it\'s not about how long you study, it\'s about how you start. The 2-minute rule says: if you don\'t feel like studying, commit to just 2 minutes. Set a timer. Open your book. Start reading. 90% of the time, you\'ll keep going because starting is the hardest part. This is backed by behavioral psychology -- once you start an action, your brain creates momentum.',
      cta: 'Save this for your next study session and tell me in the comments: what\'s YOUR go-to study trick?',
      visual_notes: 'Film in a clean desk setup. Use timer overlay graphic. Cut between talking head and study footage. Add motivational background music at low volume.',
      estimated_duration: '45-60 seconds',
    },
    carousel: {
      slides: [
        { slide_number: 1, heading: '5 Study Mistakes You\'re Probably Making', body: 'Swipe to fix them before exam season hits' },
        { slide_number: 2, heading: 'Highlighting Everything', body: 'Your brain can\'t prioritize when everything is highlighted. Instead, write margin notes in your own words.' },
        { slide_number: 3, heading: 'Studying for Hours Straight', body: 'Research shows 25-minute focused sessions (Pomodoro) beat 3-hour marathons. Take a 5-minute break between each.' },
        { slide_number: 4, heading: 'Re-Reading Notes Passively', body: 'Active recall beats passive review. Close your notes and try to write everything you remember from memory.' },
        { slide_number: 5, heading: 'Cramming the Night Before', body: 'Spaced repetition over 3-5 days locks information into long-term memory. Start early, study less each day.' },
      ],
      main_caption: 'Which one of these are you guilty of? Be honest. Drop a number in the comments and I\'ll share specific fixes for YOUR biggest study struggle.',
      hashtags: '#StudyTips #StudentLife #ProductivityHacks #ExamSeason #StudyTok #AcademicSuccess',
    },
    stories: [
      { frame_number: 1, text: 'Quick poll: How many hours do you study per day?', sticker_suggestion: 'Poll sticker: 1-2hrs / 3-4hrs / 5+ hrs / What is studying?', engagement_prompt: 'Tap to vote!' },
      { frame_number: 2, text: 'Hot take: Studying LESS can actually get you BETTER grades', sticker_suggestion: 'Question sticker: Agree or disagree?', engagement_prompt: 'Share your thoughts' },
      { frame_number: 3, text: 'New carousel just dropped with 5 study fixes. Link in bio.', sticker_suggestion: 'Link sticker to latest post', engagement_prompt: 'Tap to read' },
    ],
    tone_used: 'Educational with casual undertones',
    topic_focus: 'Study techniques for students',
  },
}

const SAMPLE_SCHEDULED_POSTS: ScheduledPost[] = [
  {
    id: 'sp-1',
    post_id: 'POST-20260220-001',
    title: 'The 2-Minute Rule That Changed My Study Game',
    content_type: 'Reels',
    scheduled_date: '2026-02-23',
    scheduled_time: '10:00',
    content_preview: 'I went from barely passing to straight A\'s with ONE simple technique...',
    hashtags: '#StudyTips #StudentLife #ProductivityHacks',
    status: 'Scheduled',
    day_of_week: 'Monday',
    week_number: '9',
    conflicts: 'None',
    confirmation_message: 'Reel scheduled for Monday 10:00 AM',
  },
  {
    id: 'sp-2',
    post_id: 'POST-20260220-002',
    title: '5 Study Mistakes You\'re Probably Making',
    content_type: 'Carousel',
    scheduled_date: '2026-02-24',
    scheduled_time: '14:00',
    content_preview: 'Swipe to fix them before exam season hits',
    hashtags: '#ExamSeason #StudyTok #AcademicSuccess',
    status: 'Draft',
    day_of_week: 'Tuesday',
    week_number: '9',
    conflicts: 'None',
    confirmation_message: 'Carousel draft saved for Tuesday 2:00 PM',
  },
  {
    id: 'sp-3',
    post_id: 'POST-20260220-003',
    title: 'Study Poll + Carousel Promo',
    content_type: 'Stories',
    scheduled_date: '2026-02-25',
    scheduled_time: '18:00',
    content_preview: 'Quick poll: How many hours do you study per day?',
    hashtags: '#StudentLife #StudyTok',
    status: 'Scheduled',
    day_of_week: 'Wednesday',
    week_number: '9',
    conflicts: 'None',
    confirmation_message: 'Stories set scheduled for Wednesday 6:00 PM',
  },
]

// --- Utility Functions ---
function getContentTypeColor(type: string): string {
  const t = type?.toLowerCase() ?? ''
  if (t.includes('reel')) return 'bg-blue-500'
  if (t.includes('carousel')) return 'bg-green-500'
  if (t.includes('stor')) return 'bg-purple-500'
  return 'bg-muted-foreground'
}

function getContentTypeBadgeClasses(type: string): string {
  const t = type?.toLowerCase() ?? ''
  if (t.includes('reel')) return 'bg-blue-100 text-blue-800 border-blue-200'
  if (t.includes('carousel')) return 'bg-green-100 text-green-800 border-green-200'
  if (t.includes('stor')) return 'bg-purple-100 text-purple-800 border-purple-200'
  return 'bg-muted text-muted-foreground'
}

function getStatusBadgeClasses(status: string): string {
  const s = status?.toLowerCase() ?? ''
  if (s === 'scheduled') return 'bg-blue-50 text-blue-700 border-blue-200'
  if (s === 'posted') return 'bg-green-50 text-green-700 border-green-200'
  if (s === 'draft') return 'bg-amber-50 text-amber-700 border-amber-200'
  return 'bg-muted text-muted-foreground'
}

function formatDate(dateStr: string): string {
  if (!dateStr) return ''
  try {
    const d = new Date(dateStr + 'T00:00:00')
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return dateStr
  }
}

function formatTime(timeStr: string): string {
  if (!timeStr) return ''
  try {
    const [h, m] = timeStr.split(':').map(Number)
    const ampm = h >= 12 ? 'PM' : 'AM'
    const hour = h % 12 || 12
    return `${hour}:${String(m).padStart(2, '0')} ${ampm}`
  } catch {
    return timeStr
  }
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate()
}

function getFirstDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay()
}

// --- Markdown Renderer ---
function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">{part}</strong>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

// --- ErrorBoundary ---
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- Sub-Components ---

function AppSidebar({
  currentView,
  setCurrentView,
  activeAgentId,
}: {
  currentView: string
  setCurrentView: (v: string) => void
  activeAgentId: string | null
}) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: FiGrid },
    { id: 'calendar', label: 'Calendar', icon: FiCalendar },
    { id: 'settings', label: 'Settings', icon: FiSettings },
  ]

  return (
    <div className="w-56 border-r border-border bg-card flex flex-col h-full shrink-0">
      <div className="p-6 border-b border-border">
        <h1 className="font-serif text-lg font-bold tracking-[-0.02em] leading-tight">Instagram Content Team</h1>
        <p className="text-xs text-muted-foreground mt-1 tracking-[-0.02em]">AI-Powered Content Pipeline</p>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = currentView === item.id
          return (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-colors tracking-[-0.02em]',
                isActive ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              )}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          )
        })}
      </nav>
      <div className="p-4 border-t border-border">
        <div className="space-y-2">
          <p className="text-[10px] uppercase font-medium text-muted-foreground tracking-wider">Agents</p>
          {AGENTS.map((agent) => (
            <div key={agent.id} className="flex items-center gap-2">
              <div className={cn('w-1.5 h-1.5 rounded-full shrink-0', activeAgentId === agent.id ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/40')} />
              <div className="min-w-0">
                <p className="text-[11px] font-medium truncate leading-tight">{agent.name}</p>
                <p className="text-[10px] text-muted-foreground truncate leading-tight">{agent.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function WeeklyCalendarGrid({ scheduledPosts }: { scheduledPosts: ScheduledPost[] }) {
  const [weekOffset, setWeekOffset] = useState(0)
  const [todayStr, setTodayStr] = useState('')

  useEffect(() => {
    const d = new Date()
    setTodayStr(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`)
  }, [])

  const weekDays = useMemo(() => {
    const now = new Date()
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    start.setDate(start.getDate() - start.getDay() + (weekOffset * 7))
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start)
      d.setDate(d.getDate() + i)
      return {
        date: d,
        dateStr: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
        dayNum: d.getDate(),
      }
    })
  }, [weekOffset])

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  return (
    <Card className="border border-border shadow-none">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="font-serif text-base font-bold tracking-[-0.02em]">Weekly Calendar</CardTitle>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={() => setWeekOffset(prev => prev - 1)} className="h-7 w-7 p-0">
              <FiChevronLeft className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setWeekOffset(0)} className="h-7 text-xs px-2">Today</Button>
            <Button variant="ghost" size="sm" onClick={() => setWeekOffset(prev => prev + 1)} className="h-7 w-7 p-0">
              <FiChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="grid grid-cols-7 gap-px bg-border">
          {weekDays.map((wd, i) => {
            const postsForDay = scheduledPosts.filter(p => p.scheduled_date === wd.dateStr)
            const isToday = wd.dateStr === todayStr
            return (
              <div key={i} className={cn('bg-card p-2 min-h-[120px]', isToday && 'bg-secondary/50')}>
                <div className="flex items-center gap-1 mb-2">
                  <span className="text-[10px] uppercase font-medium text-muted-foreground tracking-wider">{dayNames[i]}</span>
                  <span className={cn('text-xs font-medium ml-auto', isToday ? 'bg-primary text-primary-foreground px-1.5 py-0.5' : 'text-muted-foreground')}>{wd.dayNum}</span>
                </div>
                <div className="space-y-1">
                  {postsForDay.map((post) => (
                    <div key={post.id} className="group cursor-pointer">
                      <div className="flex items-center gap-1">
                        <div className={cn('w-1.5 h-1.5 rounded-full shrink-0', getContentTypeColor(post.content_type))} />
                        <span className="text-[10px] font-medium truncate leading-tight">{post.title}</span>
                      </div>
                      <span className="text-[9px] text-muted-foreground ml-3">{formatTime(post.scheduled_time)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

function DashboardView({
  scheduledPosts,
  onGenerateClick,
  onViewPost,
}: {
  scheduledPosts: ScheduledPost[]
  onGenerateClick: () => void
  onViewPost: (post: ScheduledPost) => void
}) {
  const postsThisWeek = scheduledPosts.filter(p => p.status?.toLowerCase() === 'scheduled').length
  const draftsCount = scheduledPosts.filter(p => p.status?.toLowerCase() === 'draft').length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl font-bold tracking-[-0.02em]">Dashboard</h2>
          <p className="text-sm text-muted-foreground mt-1 tracking-[-0.02em] leading-relaxed">Overview of your content pipeline and schedule.</p>
        </div>
        <Button onClick={onGenerateClick} className="gap-2 font-medium">
          <FiPlus className="w-4 h-4" />
          Generate Content Package
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card className="border border-border shadow-none">
          <CardContent className="pt-5 pb-4">
            <p className="text-[10px] uppercase font-medium text-muted-foreground tracking-wider mb-1">Total Posts</p>
            <p className="text-3xl font-serif font-bold tracking-[-0.02em]">{scheduledPosts.length}</p>
          </CardContent>
        </Card>
        <Card className="border border-border shadow-none">
          <CardContent className="pt-5 pb-4">
            <p className="text-[10px] uppercase font-medium text-muted-foreground tracking-wider mb-1">Scheduled</p>
            <p className="text-3xl font-serif font-bold tracking-[-0.02em] text-blue-600">{postsThisWeek}</p>
          </CardContent>
        </Card>
        <Card className="border border-border shadow-none">
          <CardContent className="pt-5 pb-4">
            <p className="text-[10px] uppercase font-medium text-muted-foreground tracking-wider mb-1">Drafts</p>
            <p className="text-3xl font-serif font-bold tracking-[-0.02em] text-amber-600">{draftsCount}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-5 gap-6">
        <div className="col-span-3">
          <WeeklyCalendarGrid scheduledPosts={scheduledPosts} />
        </div>
        <div className="col-span-2 space-y-4">
          <Card className="border border-border shadow-none">
            <CardHeader className="pb-3">
              <CardTitle className="font-serif text-base font-bold tracking-[-0.02em]">Recent Packages</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {scheduledPosts.length === 0 ? (
                <div className="text-center py-8">
                  <FiBookOpen className="w-8 h-8 mx-auto text-muted-foreground/40 mb-3" />
                  <p className="text-sm text-muted-foreground tracking-[-0.02em]">No content packages yet.</p>
                  <p className="text-xs text-muted-foreground mt-1 tracking-[-0.02em]">Generate your first package to get started.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {scheduledPosts.slice(0, 5).map((post) => (
                    <button
                      key={post.id}
                      onClick={() => onViewPost(post)}
                      className="w-full text-left p-3 border border-border hover:bg-secondary/50 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <div className={cn('w-2 h-2 rounded-full shrink-0', getContentTypeColor(post.content_type))} />
                            <span className="text-sm font-medium truncate tracking-[-0.02em]">{post.title}</span>
                          </div>
                          <p className="text-xs text-muted-foreground truncate tracking-[-0.02em]">{post.content_preview}</p>
                        </div>
                        <Badge variant="outline" className={cn('text-[10px] shrink-0 border', getStatusBadgeClasses(post.status))}>{post.status}</Badge>
                      </div>
                      <div className="flex items-center gap-3 mt-2 text-[10px] text-muted-foreground">
                        <span className="flex items-center gap-1"><FiCalendar className="w-3 h-3" />{formatDate(post.scheduled_date)}</span>
                        <span className="flex items-center gap-1"><FiClock className="w-3 h-3" />{formatTime(post.scheduled_time)}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function ContentBriefModal({
  open,
  onClose,
  onGenerate,
  isGenerating,
  generationStep,
  generationProgress,
}: {
  open: boolean
  onClose: () => void
  onGenerate: (form: BriefForm) => void
  isGenerating: boolean
  generationStep: string
  generationProgress: number
}) {
  const [form, setForm] = useState<BriefForm>({ topic: '', contentTypes: ['reels', 'carousel', 'stories'], tone: 'Educational' })

  const toggleContentType = (id: string) => {
    setForm(prev => ({
      ...prev,
      contentTypes: prev.contentTypes.includes(id) ? prev.contentTypes.filter(t => t !== id) : [...prev.contentTypes, id],
    }))
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o && !isGenerating) onClose() }}>
      <DialogContent className="sm:max-w-lg border border-border shadow-none">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl font-bold tracking-[-0.02em]">
            {isGenerating ? 'Generating Content Package' : 'New Content Brief'}
          </DialogTitle>
        </DialogHeader>

        {isGenerating ? (
          <div className="py-8 space-y-6">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <FiLoader className="w-5 h-5 animate-spin text-foreground" />
                <p className="text-sm font-medium tracking-[-0.02em]">{generationStep}</p>
              </div>
              <Progress value={generationProgress} className="h-1" />
              <p className="text-xs text-muted-foreground tracking-[-0.02em]">{Math.round(generationProgress)}% complete</p>
            </div>
            <div className="space-y-3">
              {GENERATION_STEPS.map((step, i) => {
                const currentIndex = GENERATION_STEPS.indexOf(generationStep)
                const isDone = i < currentIndex
                const isCurrent = i === currentIndex
                return (
                  <div key={i} className="flex items-center gap-3">
                    {isDone ? (
                      <FiCheck className="w-4 h-4 text-green-600 shrink-0" />
                    ) : isCurrent ? (
                      <FiLoader className="w-4 h-4 animate-spin text-foreground shrink-0" />
                    ) : (
                      <div className="w-4 h-4 border border-border rounded-full shrink-0" />
                    )}
                    <span className={cn('text-sm tracking-[-0.02em]', isDone ? 'text-muted-foreground line-through' : isCurrent ? 'font-medium' : 'text-muted-foreground')}>{step}</span>
                  </div>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-5 py-2">
            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">Topic / Niche</Label>
              <Input
                placeholder="e.g., Study techniques for students"
                value={form.topic}
                onChange={(e) => setForm(prev => ({ ...prev, topic: e.target.value }))}
                className="border-border"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">Content Types</Label>
              <div className="flex gap-3">
                {CONTENT_TYPES.map((ct) => {
                  const Icon = ct.icon
                  const isSelected = form.contentTypes.includes(ct.id)
                  return (
                    <button
                      key={ct.id}
                      onClick={() => toggleContentType(ct.id)}
                      className={cn(
                        'flex items-center gap-2 px-3 py-2 border text-sm font-medium transition-colors tracking-[-0.02em]',
                        isSelected ? 'border-foreground bg-primary text-primary-foreground' : 'border-border text-muted-foreground hover:border-foreground'
                      )}
                    >
                      <Icon className="w-4 h-4" />
                      {ct.label}
                    </button>
                  )
                })}
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">Tone</Label>
              <Select value={form.tone} onValueChange={(v) => setForm(prev => ({ ...prev, tone: v }))}>
                <SelectTrigger className="border-border">
                  <SelectValue placeholder="Select tone" />
                </SelectTrigger>
                <SelectContent>
                  {TONES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Separator />
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={onClose} className="border-border">Cancel</Button>
              <Button onClick={() => onGenerate(form)} disabled={!form.topic.trim() || form.contentTypes.length === 0} className="gap-2">
                <FiTrendingUp className="w-4 h-4" />
                Generate
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

function ContentReviewView({
  contentPackage,
  onSchedule,
  onRegenerate,
  onBack,
  isScheduling,
  scheduleSuccess,
  scheduleError,
}: {
  contentPackage: ContentPackage
  onSchedule: (title: string, contentType: string, date: string, time: string, preview: string, hashtags: string) => void
  onRegenerate: () => void
  onBack: () => void
  isScheduling: boolean
  scheduleSuccess: string
  scheduleError: string
}) {
  const [activeTab, setActiveTab] = useState('reels')
  const [schedDate, setSchedDate] = useState('')
  const [schedTime, setSchedTime] = useState('10:00')
  const [schedContentType, setSchedContentType] = useState('Reels')

  // Editable reel state
  const [editReels, setEditReels] = useState<ReelsScript>({
    title: contentPackage?.content?.reels_script?.title ?? '',
    hook: contentPackage?.content?.reels_script?.hook ?? '',
    body: contentPackage?.content?.reels_script?.body ?? '',
    cta: contentPackage?.content?.reels_script?.cta ?? '',
    visual_notes: contentPackage?.content?.reels_script?.visual_notes ?? '',
    estimated_duration: contentPackage?.content?.reels_script?.estimated_duration ?? '',
  })
  const [editCarouselCaption, setEditCarouselCaption] = useState(contentPackage?.content?.carousel?.main_caption ?? '')
  const [editCarouselHashtags, setEditCarouselHashtags] = useState(contentPackage?.content?.carousel?.hashtags ?? '')

  const slides = useMemo(() => Array.isArray(contentPackage?.content?.carousel?.slides) ? contentPackage.content.carousel.slides : [], [contentPackage])
  const stories = useMemo(() => Array.isArray(contentPackage?.content?.stories) ? contentPackage.content.stories : [], [contentPackage])
  const trendingTopics = useMemo(() => Array.isArray(contentPackage?.research?.trending_topics) ? contentPackage.research.trending_topics : [], [contentPackage])
  const viralHooks = useMemo(() => Array.isArray(contentPackage?.research?.viral_hooks) ? contentPackage.research.viral_hooks : [], [contentPackage])
  const hashtags = useMemo(() => Array.isArray(contentPackage?.research?.hashtags) ? contentPackage.research.hashtags : [], [contentPackage])
  const contentAngles = useMemo(() => Array.isArray(contentPackage?.research?.content_angles) ? contentPackage.research.content_angles : [], [contentPackage])
  const trendingFormats = useMemo(() => Array.isArray(contentPackage?.research?.trending_formats) ? contentPackage.research.trending_formats : [], [contentPackage])

  const getSchedulePreview = (): string => {
    if (activeTab === 'reels') return editReels.hook
    if (activeTab === 'carousel') return editCarouselCaption
    if (activeTab === 'stories' && stories.length > 0) return stories[0]?.text ?? ''
    return ''
  }

  const getScheduleTitle = (): string => {
    if (activeTab === 'reels') return editReels.title
    if (activeTab === 'carousel') return slides[0]?.heading ?? 'Carousel Post'
    if (activeTab === 'stories') return 'Stories Set'
    return 'Post'
  }

  const getScheduleHashtags = (): string => {
    if (activeTab === 'carousel') return editCarouselHashtags
    return hashtags.join(' ')
  }

  const handleSchedule = () => {
    onSchedule(
      getScheduleTitle(),
      schedContentType,
      schedDate,
      schedTime,
      getSchedulePreview(),
      getScheduleHashtags()
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" onClick={onBack} className="h-8 w-8 p-0">
            <FiChevronLeft className="w-4 h-4" />
          </Button>
          <div>
            <h2 className="font-serif text-2xl font-bold tracking-[-0.02em]">Content Review</h2>
            <p className="text-sm text-muted-foreground tracking-[-0.02em] leading-relaxed">
              {contentPackage?.content?.topic_focus ? `Topic: ${contentPackage.content.topic_focus}` : 'Review and edit your generated content'}
              {contentPackage?.content?.tone_used ? ` | Tone: ${contentPackage.content.tone_used}` : ''}
            </p>
          </div>
        </div>
        <Button variant="outline" onClick={onRegenerate} className="gap-2 border-border">
          <FiRefreshCw className="w-4 h-4" />
          Regenerate
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Main Content Area - 2 cols */}
        <div className="col-span-2 space-y-4">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="w-full justify-start bg-secondary/50 border border-border p-1">
              <TabsTrigger value="reels" className="gap-2 text-sm data-[state=active]:bg-card data-[state=active]:shadow-none">
                <FiFilm className="w-3.5 h-3.5" />
                Reel Script
              </TabsTrigger>
              <TabsTrigger value="carousel" className="gap-2 text-sm data-[state=active]:bg-card data-[state=active]:shadow-none">
                <FiLayers className="w-3.5 h-3.5" />
                Carousel
              </TabsTrigger>
              <TabsTrigger value="stories" className="gap-2 text-sm data-[state=active]:bg-card data-[state=active]:shadow-none">
                <FiImage className="w-3.5 h-3.5" />
                Stories
              </TabsTrigger>
            </TabsList>

            <TabsContent value="reels" className="mt-4 space-y-4">
              <Card className="border border-border shadow-none">
                <CardContent className="pt-5 space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">Title</Label>
                    <Input value={editReels.title} onChange={(e) => setEditReels(prev => ({ ...prev, title: e.target.value }))} className="border-border font-serif font-bold text-lg" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">Hook</Label>
                    <Textarea value={editReels.hook} onChange={(e) => setEditReels(prev => ({ ...prev, hook: e.target.value }))} rows={2} className="border-border" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">Script Body</Label>
                    <Textarea value={editReels.body} onChange={(e) => setEditReels(prev => ({ ...prev, body: e.target.value }))} rows={6} className="border-border leading-relaxed" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">Call to Action</Label>
                    <Textarea value={editReels.cta} onChange={(e) => setEditReels(prev => ({ ...prev, cta: e.target.value }))} rows={2} className="border-border" />
                  </div>
                  <Separator />
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">Visual Notes</Label>
                      <Textarea value={editReels.visual_notes} onChange={(e) => setEditReels(prev => ({ ...prev, visual_notes: e.target.value }))} rows={3} className="border-border text-sm" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">Est. Duration</Label>
                      <Input value={editReels.estimated_duration} onChange={(e) => setEditReels(prev => ({ ...prev, estimated_duration: e.target.value }))} className="border-border" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="carousel" className="mt-4 space-y-4">
              <Card className="border border-border shadow-none">
                <CardContent className="pt-5 space-y-4">
                  <Label className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">Slides</Label>
                  <div className="space-y-3">
                    {slides.map((slide, i) => (
                      <div key={i} className="border border-border p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="outline" className="text-[10px] border-green-200 bg-green-50 text-green-700">Slide {slide?.slide_number ?? i + 1}</Badge>
                        </div>
                        <p className="font-serif font-bold text-sm tracking-[-0.02em] mb-1">{slide?.heading ?? ''}</p>
                        <p className="text-sm text-muted-foreground leading-relaxed tracking-[-0.02em]">{slide?.body ?? ''}</p>
                      </div>
                    ))}
                  </div>
                  <Separator />
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">Main Caption</Label>
                    <Textarea value={editCarouselCaption} onChange={(e) => setEditCarouselCaption(e.target.value)} rows={3} className="border-border leading-relaxed" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">Hashtags</Label>
                    <Textarea value={editCarouselHashtags} onChange={(e) => setEditCarouselHashtags(e.target.value)} rows={2} className="border-border text-sm" />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="stories" className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-3">
                {stories.map((story, i) => (
                  <Card key={i} className="border border-border shadow-none">
                    <CardContent className="pt-5 space-y-3">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-[10px] border-purple-200 bg-purple-50 text-purple-700">Frame {story?.frame_number ?? i + 1}</Badge>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">Text</Label>
                        <p className="text-sm leading-relaxed tracking-[-0.02em]">{story?.text ?? ''}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <Label className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">Sticker Suggestion</Label>
                          <p className="text-xs text-muted-foreground leading-relaxed">{story?.sticker_suggestion ?? ''}</p>
                        </div>
                        <div className="space-y-1">
                          <Label className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">Engagement Prompt</Label>
                          <p className="text-xs text-muted-foreground leading-relaxed">{story?.engagement_prompt ?? ''}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>

          {/* Scheduling Section */}
          <Card className="border border-border shadow-none">
            <CardHeader className="pb-3">
              <CardTitle className="font-serif text-base font-bold tracking-[-0.02em]">Schedule This Content</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">Content Type</Label>
                  <Select value={schedContentType} onValueChange={setSchedContentType}>
                    <SelectTrigger className="border-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Reels">Reels</SelectItem>
                      <SelectItem value="Carousel">Carousel</SelectItem>
                      <SelectItem value="Stories">Stories</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">Date</Label>
                  <Input type="date" value={schedDate} onChange={(e) => setSchedDate(e.target.value)} className="border-border" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">Time</Label>
                  <Input type="time" value={schedTime} onChange={(e) => setSchedTime(e.target.value)} className="border-border" />
                </div>
              </div>
              {scheduleSuccess && (
                <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 text-green-800 text-sm">
                  <FiCheck className="w-4 h-4 shrink-0" />
                  <span className="tracking-[-0.02em]">{scheduleSuccess}</span>
                </div>
              )}
              {scheduleError && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 text-red-800 text-sm">
                  <FiAlertCircle className="w-4 h-4 shrink-0" />
                  <span className="tracking-[-0.02em]">{scheduleError}</span>
                </div>
              )}
              <div className="flex justify-end">
                <Button onClick={handleSchedule} disabled={!schedDate || isScheduling} className="gap-2">
                  {isScheduling ? <FiLoader className="w-4 h-4 animate-spin" /> : <FiSend className="w-4 h-4" />}
                  {isScheduling ? 'Scheduling...' : 'Schedule Post'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Research Sidebar - 1 col */}
        <div className="space-y-4">
          <Card className="border border-border shadow-none">
            <CardHeader className="pb-3">
              <CardTitle className="font-serif text-sm font-bold tracking-[-0.02em] flex items-center gap-2">
                <FiTrendingUp className="w-4 h-4" />
                Trending Topics
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-3">
              {trendingTopics.map((topic, i) => (
                <div key={i} className="border-b border-border pb-3 last:border-0 last:pb-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium tracking-[-0.02em]">{topic?.topic ?? ''}</p>
                    <Badge variant="outline" className="text-[10px] shrink-0 border-border">{topic?.relevance_score ?? ''}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed tracking-[-0.02em]">{topic?.why_trending ?? ''}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border border-border shadow-none">
            <CardHeader className="pb-3">
              <CardTitle className="font-serif text-sm font-bold tracking-[-0.02em] flex items-center gap-2">
                <FiHash className="w-4 h-4" />
                Hashtags
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex flex-wrap gap-1.5">
                {hashtags.map((tag, i) => (
                  <Badge key={i} variant="secondary" className="text-xs font-normal tracking-[-0.02em]">{tag}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border border-border shadow-none">
            <CardHeader className="pb-3">
              <CardTitle className="font-serif text-sm font-bold tracking-[-0.02em]">Viral Hooks</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-3">
              {viralHooks.map((hook, i) => (
                <div key={i} className="border-b border-border pb-3 last:border-0 last:pb-0">
                  <p className="text-sm font-medium tracking-[-0.02em] italic">&ldquo;{hook?.hook ?? ''}&rdquo;</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <Badge variant="outline" className="text-[10px] border-border">{hook?.format ?? ''}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed tracking-[-0.02em]">{hook?.example ?? ''}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border border-border shadow-none">
            <CardHeader className="pb-3">
              <CardTitle className="font-serif text-sm font-bold tracking-[-0.02em]">Content Angles</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-3">
              {contentAngles.map((angle, i) => (
                <div key={i} className="border-b border-border pb-3 last:border-0 last:pb-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-medium tracking-[-0.02em]">{angle?.angle ?? ''}</p>
                    <Badge variant="outline" className={cn('text-[10px] border', getContentTypeBadgeClasses(angle?.content_type ?? ''))}>{angle?.content_type ?? ''}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed tracking-[-0.02em]">{angle?.description ?? ''}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border border-border shadow-none">
            <CardHeader className="pb-3">
              <CardTitle className="font-serif text-sm font-bold tracking-[-0.02em]">Trending Formats</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <ul className="space-y-1.5">
                {trendingFormats.map((fmt, i) => (
                  <li key={i} className="text-sm text-muted-foreground flex items-center gap-2 tracking-[-0.02em]">
                    <div className="w-1 h-1 bg-foreground rounded-full shrink-0" />
                    {fmt}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function CalendarView({
  scheduledPosts,
  onViewPost,
  onDeletePost,
}: {
  scheduledPosts: ScheduledPost[]
  onViewPost: (post: ScheduledPost) => void
  onDeletePost: (id: string) => void
}) {
  const [monthOffset, setMonthOffset] = useState(0)
  const [filterType, setFilterType] = useState('all')

  const [refYear, setRefYear] = useState(2026)
  const [refMonth, setRefMonth] = useState(0)

  useEffect(() => {
    const d = new Date()
    setRefYear(d.getFullYear())
    setRefMonth(d.getMonth())
  }, [])

  const currentMonth = useMemo(() => {
    const d = new Date(refYear, refMonth + monthOffset, 1)
    return { year: d.getFullYear(), month: d.getMonth() }
  }, [refYear, refMonth, monthOffset])

  const year = currentMonth.year
  const month = currentMonth.month
  const daysInMonth = getDaysInMonth(year, month)
  const firstDay = getFirstDayOfMonth(year, month)
  const monthName = new Date(year, month, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  const filteredPosts = useMemo(() => {
    if (filterType === 'all') return scheduledPosts
    return scheduledPosts.filter(p => (p.content_type?.toLowerCase() ?? '').includes(filterType))
  }, [scheduledPosts, filterType])

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  const calendarDays = useMemo(() => {
    const days: (number | null)[] = []
    for (let i = 0; i < firstDay; i++) days.push(null)
    for (let d = 1; d <= daysInMonth; d++) days.push(d)
    while (days.length % 7 !== 0) days.push(null)
    return days
  }, [firstDay, daysInMonth])

  const [todayStr, setTodayStr] = useState('')
  useEffect(() => {
    const d = new Date()
    setTodayStr(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`)
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-2xl font-bold tracking-[-0.02em]">Content Calendar</h2>
        <div className="flex items-center gap-3">
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-36 border-border text-sm">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="reel">Reels</SelectItem>
              <SelectItem value="carousel">Carousel</SelectItem>
              <SelectItem value="stor">Stories</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card className="border border-border shadow-none">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="font-serif text-lg font-bold tracking-[-0.02em]">{monthName}</CardTitle>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="sm" onClick={() => setMonthOffset(prev => prev - 1)} className="h-7 w-7 p-0">
                <FiChevronLeft className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setMonthOffset(0)} className="h-7 text-xs px-2">Today</Button>
              <Button variant="ghost" size="sm" onClick={() => setMonthOffset(prev => prev + 1)} className="h-7 w-7 p-0">
                <FiChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-7 gap-px bg-border">
            {dayNames.map((name) => (
              <div key={name} className="bg-secondary/50 p-2 text-center">
                <span className="text-[10px] uppercase font-medium text-muted-foreground tracking-wider">{name}</span>
              </div>
            ))}
            {calendarDays.map((day, i) => {
              if (day === null) return <div key={`empty-${i}`} className="bg-card p-2 min-h-[100px]" />
              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
              const postsForDay = filteredPosts.filter(p => p.scheduled_date === dateStr)
              const isToday = dateStr === todayStr
              return (
                <div key={`day-${day}`} className={cn('bg-card p-2 min-h-[100px]', isToday && 'bg-secondary/50')}>
                  <span className={cn('text-xs font-medium', isToday ? 'bg-primary text-primary-foreground px-1.5 py-0.5 inline-block' : 'text-muted-foreground')}>{day}</span>
                  <div className="mt-1 space-y-1">
                    {postsForDay.map((post) => (
                      <button
                        key={post.id}
                        onClick={() => onViewPost(post)}
                        className="w-full text-left group"
                      >
                        <div className="flex items-center gap-1 p-1 hover:bg-secondary/50 transition-colors">
                          <div className={cn('w-1.5 h-1.5 rounded-full shrink-0', getContentTypeColor(post.content_type))} />
                          <span className="text-[10px] font-medium truncate">{post.title}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>

          {filteredPosts.length === 0 && (
            <div className="text-center py-12">
              <FiCalendar className="w-10 h-10 mx-auto text-muted-foreground/30 mb-3" />
              <p className="text-sm text-muted-foreground tracking-[-0.02em]">No posts scheduled.</p>
              <p className="text-xs text-muted-foreground mt-1 tracking-[-0.02em]">Generate your first content package!</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Upcoming Posts List */}
      {filteredPosts.length > 0 && (
        <Card className="border border-border shadow-none">
          <CardHeader className="pb-3">
            <CardTitle className="font-serif text-base font-bold tracking-[-0.02em]">All Scheduled Posts</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-2">
              {filteredPosts.map((post) => (
                <div key={post.id} className="flex items-center justify-between p-3 border border-border hover:bg-secondary/30 transition-colors">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className={cn('w-2 h-2 rounded-full shrink-0', getContentTypeColor(post.content_type))} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate tracking-[-0.02em]">{post.title}</p>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-[10px] text-muted-foreground flex items-center gap-1"><FiCalendar className="w-3 h-3" />{formatDate(post.scheduled_date)}</span>
                        <span className="text-[10px] text-muted-foreground flex items-center gap-1"><FiClock className="w-3 h-3" />{formatTime(post.scheduled_time)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant="outline" className={cn('text-[10px] border', getContentTypeBadgeClasses(post.content_type))}>{post.content_type}</Badge>
                    <Badge variant="outline" className={cn('text-[10px] border', getStatusBadgeClasses(post.status))}>{post.status}</Badge>
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-muted-foreground hover:text-red-600" onClick={() => onDeletePost(post.id)}>
                      <FiTrash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function PostDetailModal({
  post,
  open,
  onClose,
}: {
  post: ScheduledPost | null
  open: boolean
  onClose: () => void
}) {
  if (!post) return null
  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose() }}>
      <DialogContent className="sm:max-w-md border border-border shadow-none">
        <DialogHeader>
          <DialogTitle className="font-serif text-lg font-bold tracking-[-0.02em]">{post.title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className={cn('text-xs border', getContentTypeBadgeClasses(post.content_type))}>{post.content_type}</Badge>
            <Badge variant="outline" className={cn('text-xs border', getStatusBadgeClasses(post.status))}>{post.status}</Badge>
          </div>
          <Separator />
          <div className="space-y-3">
            <div>
              <Label className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">Schedule</Label>
              <p className="text-sm mt-1 tracking-[-0.02em]">{formatDate(post.scheduled_date)} at {formatTime(post.scheduled_time)}</p>
            </div>
            <div>
              <Label className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">Content Preview</Label>
              <p className="text-sm mt-1 leading-relaxed tracking-[-0.02em] text-muted-foreground">{post.content_preview}</p>
            </div>
            {post.hashtags && (
              <div>
                <Label className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">Hashtags</Label>
                <p className="text-sm mt-1 tracking-[-0.02em] text-muted-foreground">{post.hashtags}</p>
              </div>
            )}
            {post.day_of_week && (
              <div>
                <Label className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">Calendar Position</Label>
                <p className="text-sm mt-1 tracking-[-0.02em] text-muted-foreground">{post.day_of_week}{post.week_number ? `, Week ${post.week_number}` : ''}</p>
              </div>
            )}
            {post.conflicts && post.conflicts !== 'None' && (
              <div>
                <Label className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">Conflicts</Label>
                <p className="text-sm mt-1 tracking-[-0.02em] text-red-600">{post.conflicts}</p>
              </div>
            )}
            {post.confirmation_message && (
              <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 text-green-800 text-sm">
                <FiCheck className="w-4 h-4 shrink-0" />
                <span className="tracking-[-0.02em]">{post.confirmation_message}</span>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function SettingsView() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold tracking-[-0.02em]">Settings</h2>
        <p className="text-sm text-muted-foreground mt-1 tracking-[-0.02em] leading-relaxed">Configure your content pipeline preferences.</p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <Card className="border border-border shadow-none">
          <CardHeader className="pb-3">
            <CardTitle className="font-serif text-base font-bold tracking-[-0.02em]">Default Preferences</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">Default Tone</Label>
              <Select defaultValue="Educational">
                <SelectTrigger className="border-border"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {TONES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">Default Posting Time</Label>
              <Input type="time" defaultValue="10:00" className="border-border" />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-medium tracking-wider text-muted-foreground">Timezone</Label>
              <Input defaultValue="UTC" className="border-border" readOnly />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border shadow-none">
          <CardHeader className="pb-3">
            <CardTitle className="font-serif text-base font-bold tracking-[-0.02em]">About</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground leading-relaxed tracking-[-0.02em]">
              Instagram Content Team is an AI-powered pipeline that automates trend research, content creation, and scheduling for Instagram. It coordinates specialized agents to deliver complete content packages on demand.
            </p>
            <Separator />
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground tracking-[-0.02em]">Content Pipeline Manager</span>
                <Badge variant="outline" className="text-[10px]">Manager Agent</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground tracking-[-0.02em]">Trend Research Agent</span>
                <Badge variant="outline" className="text-[10px]">Sub-Agent (Perplexity)</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground tracking-[-0.02em]">Content Writer Agent</span>
                <Badge variant="outline" className="text-[10px]">Sub-Agent (GPT-4.1)</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground tracking-[-0.02em]">Scheduling Agent</span>
                <Badge variant="outline" className="text-[10px]">Independent</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// --- Main Page ---
export default function Page() {
  // Core navigation
  const [currentView, setCurrentView] = useState('dashboard')
  const [showBriefForm, setShowBriefForm] = useState(false)

  // Content generation
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationStep, setGenerationStep] = useState(GENERATION_STEPS[0])
  const [generationProgress, setGenerationProgress] = useState(0)
  const [contentPackage, setContentPackage] = useState<ContentPackage | null>(null)
  const [generationError, setGenerationError] = useState('')

  // Scheduling
  const [isScheduling, setIsScheduling] = useState(false)
  const [scheduleSuccess, setScheduleSuccess] = useState('')
  const [scheduleError, setScheduleError] = useState('')

  // Posts
  const [scheduledPosts, setScheduledPosts] = useState<ScheduledPost[]>([])

  // Sample data toggle
  const [sampleDataOn, setSampleDataOn] = useState(false)

  // Post detail modal
  const [selectedPost, setSelectedPost] = useState<ScheduledPost | null>(null)
  const [showPostDetail, setShowPostDetail] = useState(false)

  // Active agent tracking
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Ref for generation step simulation
  const stepIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Load scheduled posts from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('instagram_scheduled_posts')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setScheduledPosts(parsed)
        }
      }
    } catch {
      // ignore parse errors
    }
  }, [])

  // Save scheduled posts to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('instagram_scheduled_posts', JSON.stringify(scheduledPosts))
    } catch {
      // ignore storage errors
    }
  }, [scheduledPosts])

  // Handle sample data toggle
  const sampleContentRef = useRef(false)
  useEffect(() => {
    if (sampleDataOn) {
      if (!contentPackage) {
        setContentPackage(SAMPLE_CONTENT_PACKAGE)
        sampleContentRef.current = true
      }
      setScheduledPosts(prev => {
        if (prev.length === 0) return SAMPLE_SCHEDULED_POSTS
        return prev
      })
    } else {
      if (sampleContentRef.current) {
        setContentPackage(null)
        sampleContentRef.current = false
      }
    }
  }, [sampleDataOn])

  const handleGenerate = useCallback(async (form: BriefForm) => {
    setIsGenerating(true)
    setGenerationError('')
    setGenerationProgress(0)
    setGenerationStep(GENERATION_STEPS[0])

    // Simulate step progress while waiting for the API
    let stepIndex = 0
    stepIntervalRef.current = setInterval(() => {
      stepIndex = Math.min(stepIndex + 1, GENERATION_STEPS.length - 1)
      setGenerationStep(GENERATION_STEPS[stepIndex])
      setGenerationProgress(Math.min(((stepIndex + 1) / GENERATION_STEPS.length) * 100, 95))
    }, 3000)

    setActiveAgentId(MANAGER_AGENT_ID)

    const message = `Generate a complete Instagram content package for the following brief:\n\nTopic/Niche: ${form.topic}\nContent Types: ${form.contentTypes.join(', ')}\nTone: ${form.tone}\n\nPlease research trending topics in this niche and create all requested content types.`

    try {
      const result = await callAIAgent(message, MANAGER_AGENT_ID)

      if (stepIntervalRef.current) clearInterval(stepIntervalRef.current)
      setGenerationProgress(100)
      setGenerationStep(GENERATION_STEPS[GENERATION_STEPS.length - 1])

      if (result.success) {
        const data = result?.response?.result
        if (data) {
          sampleContentRef.current = false
          setContentPackage(data as unknown as ContentPackage)
          setTimeout(() => {
            setIsGenerating(false)
            setShowBriefForm(false)
            setCurrentView('review')
          }, 500)
        } else {
          setGenerationError('Received empty response from the content pipeline.')
          setIsGenerating(false)
        }
      } else {
        setGenerationError(result?.error ?? 'Content generation failed. Please try again.')
        setIsGenerating(false)
      }
    } catch {
      if (stepIntervalRef.current) clearInterval(stepIntervalRef.current)
      setGenerationError('An unexpected error occurred. Please try again.')
      setIsGenerating(false)
    }

    setActiveAgentId(null)
  }, [])

  const handleSchedule = useCallback(async (
    title: string,
    contentType: string,
    date: string,
    time: string,
    preview: string,
    hashtags: string
  ) => {
    setIsScheduling(true)
    setScheduleSuccess('')
    setScheduleError('')
    setActiveAgentId(SCHEDULING_AGENT_ID)

    const message = `Schedule the following Instagram content:\n\nTitle: ${title}\nContent Type: ${contentType}\nScheduled Date: ${date}\nScheduled Time: ${time}\nContent Preview: ${preview}\nHashtags: ${hashtags}\n\nPlease organize this into the content calendar with all metadata.`

    try {
      const result = await callAIAgent(message, SCHEDULING_AGENT_ID)

      if (result.success) {
        const data = result?.response?.result
        const scheduledPost = data?.scheduled_post
        const confirmMsg = data?.confirmation_message ?? 'Post scheduled successfully!'
        const calPos = data?.calendar_position

        const newPost: ScheduledPost = {
          id: `sp-${Date.now()}`,
          post_id: scheduledPost?.post_id ?? `POST-${Date.now()}`,
          title: scheduledPost?.title ?? title,
          content_type: scheduledPost?.content_type ?? contentType,
          scheduled_date: scheduledPost?.scheduled_date ?? date,
          scheduled_time: scheduledPost?.scheduled_time ?? time,
          content_preview: scheduledPost?.content_preview ?? preview,
          hashtags: scheduledPost?.hashtags ?? hashtags,
          status: scheduledPost?.status ?? 'Scheduled',
          day_of_week: calPos?.day_of_week ?? '',
          week_number: calPos?.week_number ?? '',
          conflicts: calPos?.conflicts ?? 'None',
          confirmation_message: confirmMsg,
        }

        setScheduledPosts(prev => [...prev, newPost])
        setScheduleSuccess(confirmMsg)
      } else {
        setScheduleError(result?.error ?? 'Scheduling failed. Please try again.')
      }
    } catch {
      setScheduleError('An unexpected error occurred during scheduling.')
    }

    setIsScheduling(false)
    setActiveAgentId(null)
  }, [])

  const handleDeletePost = useCallback((id: string) => {
    setScheduledPosts(prev => prev.filter(p => p.id !== id))
  }, [])

  const handleViewPost = useCallback((post: ScheduledPost) => {
    setSelectedPost(post)
    setShowPostDetail(true)
  }, [])

  const handleRegenerate = useCallback(() => {
    setContentPackage(null)
    setShowBriefForm(true)
  }, [])

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground font-sans flex">
        <AppSidebar currentView={currentView} setCurrentView={setCurrentView} activeAgentId={activeAgentId} />

        <div className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <header className="h-14 border-b border-border flex items-center justify-between px-6 bg-card shrink-0">
            <div className="flex items-center gap-3">
              {activeAgentId && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <FiLoader className="w-3.5 h-3.5 animate-spin" />
                  <span className="tracking-[-0.02em]">Agent working...</span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground tracking-[-0.02em] cursor-pointer">Sample Data</Label>
                <Switch id="sample-toggle" checked={sampleDataOn} onCheckedChange={setSampleDataOn} />
              </div>
              <div className="w-8 h-8 bg-primary text-primary-foreground flex items-center justify-center text-xs font-medium">U</div>
            </div>
          </header>

          {/* Main Content */}
          <ScrollArea className="flex-1">
            <main className="p-6 max-w-6xl mx-auto w-full" style={{ lineHeight: '1.7' }}>
              {currentView === 'dashboard' && (
                <DashboardView
                  scheduledPosts={scheduledPosts}
                  onGenerateClick={() => setShowBriefForm(true)}
                  onViewPost={handleViewPost}
                />
              )}

              {currentView === 'review' && contentPackage && (
                <ContentReviewView
                  contentPackage={contentPackage}
                  onSchedule={handleSchedule}
                  onRegenerate={handleRegenerate}
                  onBack={() => setCurrentView('dashboard')}
                  isScheduling={isScheduling}
                  scheduleSuccess={scheduleSuccess}
                  scheduleError={scheduleError}
                />
              )}

              {currentView === 'review' && !contentPackage && (
                <div className="text-center py-20">
                  <FiEdit3 className="w-10 h-10 mx-auto text-muted-foreground/30 mb-4" />
                  <h3 className="font-serif text-lg font-bold tracking-[-0.02em] mb-2">No Content Package</h3>
                  <p className="text-sm text-muted-foreground tracking-[-0.02em] mb-4">Generate a content package first to review and edit.</p>
                  <Button onClick={() => setShowBriefForm(true)} className="gap-2">
                    <FiPlus className="w-4 h-4" />
                    Generate Content Package
                  </Button>
                </div>
              )}

              {currentView === 'calendar' && (
                <CalendarView
                  scheduledPosts={scheduledPosts}
                  onViewPost={handleViewPost}
                  onDeletePost={handleDeletePost}
                />
              )}

              {currentView === 'settings' && <SettingsView />}

              {generationError && currentView !== 'review' && (
                <div className="fixed bottom-6 right-6 max-w-sm p-4 bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-3 z-50">
                  <FiAlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium tracking-[-0.02em]">Generation Error</p>
                    <p className="text-xs mt-1 tracking-[-0.02em]">{generationError}</p>
                    <Button variant="outline" size="sm" className="mt-2 h-7 text-xs border-red-300 text-red-700" onClick={() => { setGenerationError(''); setShowBriefForm(true); }}>
                      <FiRefreshCw className="w-3 h-3 mr-1" />
                      Retry
                    </Button>
                  </div>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0 shrink-0 text-red-400 hover:text-red-600" onClick={() => setGenerationError('')}>
                    <FiX className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </main>
          </ScrollArea>
        </div>

        {/* Modals */}
        <ContentBriefModal
          open={showBriefForm}
          onClose={() => setShowBriefForm(false)}
          onGenerate={handleGenerate}
          isGenerating={isGenerating}
          generationStep={generationStep}
          generationProgress={generationProgress}
        />

        <PostDetailModal
          post={selectedPost}
          open={showPostDetail}
          onClose={() => setShowPostDetail(false)}
        />
      </div>
    </ErrorBoundary>
  )
}
