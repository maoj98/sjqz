import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Phone, Shield } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/useAuthStore'

const PHONE_REGEX = /^1[3-9]\d{9}$/

export default function LoginPage() {
  const navigate = useNavigate()
  const login = useAuthStore((s) => s.login)
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [countdown, setCountdown] = useState(0)
  const [loading, setLoading] = useState(false)
  const [sendingCode, setSendingCode] = useState(false)

  const isValidPhone = PHONE_REGEX.test(phone)
  const canSendCode = isValidPhone && countdown === 0 && !sendingCode

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 11)
    setPhone(value)
  }

  const sendCode = async () => {
    if (!canSendCode) return
    setSendingCode(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 500))
      setCountdown(60)
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer)
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } finally {
      setSendingCode(false)
    }
  }

  const handleLogin = async () => {
    if (!isValidPhone || !code.trim() || loading) return
    setLoading(true)
    try {
      await login(phone, code)
      navigate('/')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-space-900 to-space-700 flex items-center justify-center p-6 animate-fade-in">
      <div className="glass-strong rounded-2xl p-8 w-full max-w-sm animate-slide-up">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-black text-gradient mb-2">趣圈</h1>
          <p className="text-space-300 text-sm">找到你的兴趣圈</p>
        </div>

        <div className="space-y-5">
          <div className="glass rounded-xl flex items-center gap-3 px-4 py-3.5">
            <Phone size={18} className="text-space-300 shrink-0" />
            <input
              type="tel"
              placeholder="请输入手机号"
              value={phone}
              onChange={handlePhoneChange}
              maxLength={11}
              className="flex-1 bg-transparent outline-none text-space-50 placeholder:text-space-400 text-sm"
            />
          </div>

          <div className="inline-form w-full">
            <div className="flex items-stretch gap-3 w-full">
              <div className="glass rounded-xl flex items-center gap-3 px-4 py-3.5 flex-1 min-w-0">
                <Shield size={18} className="text-space-300 shrink-0" />
                <input
                  type="text"
                  placeholder="请输入验证码"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  maxLength={6}
                  className="flex-1 bg-transparent outline-none text-space-50 placeholder:text-space-400 text-sm min-w-0"
                />
              </div>
              <button
                onClick={sendCode}
                disabled={!canSendCode}
                className={cn(
                  'shrink-0 w-[112px] h-[48px] rounded-xl text-white text-xs font-semibold transition-all duration-200 flex items-center justify-center whitespace-nowrap overflow-hidden',
                  canSendCode
                    ? 'bg-space-600 hover:bg-space-500 active:scale-[0.98] cursor-pointer'
                    : sendingCode
                    ? 'bg-space-700 text-space-400 cursor-not-allowed'
                    : 'bg-space-800 text-space-500 cursor-not-allowed',
                )}
              >
                {sendingCode ? (
                  <span className="flex items-center gap-1">
                    <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    发送中
                  </span>
                ) : countdown > 0 ? (
                  `${countdown}s 后重试`
                ) : (
                  '获取验证码'
                )}
              </button>
            </div>
          </div>

          <button
            onClick={handleLogin}
            disabled={!isValidPhone || !code.trim() || loading}
            className={cn(
              'w-full h-[48px] rounded-xl text-white font-semibold text-sm transition-all duration-200 flex items-center justify-center',
              'bg-gradient-coral',
              isValidPhone && code.trim() && !loading
                ? 'active:scale-[0.98] cursor-pointer hover:shadow-lg hover:shadow-coral-500/20'
                : 'opacity-50 cursor-not-allowed',
            )}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                登录中...
              </span>
            ) : (
              '登录'
            )}
          </button>
        </div>

        <div className="mt-8">
          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px bg-space-500" />
            <span className="text-space-400 text-xs">快捷登录</span>
            <div className="flex-1 h-px bg-space-500" />
          </div>
          <div className="flex items-center justify-center gap-8">
            <button className="w-11 h-11 rounded-full glass flex items-center justify-center text-green-400 transition-transform active:scale-95">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                <path d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 01.213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 00.167-.054l1.903-1.114a.864.864 0 01.717-.098 10.16 10.16 0 002.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 3.882-1.98 5.853-1.838-.576-3.583-4.196-6.348-8.596-6.348zM5.785 5.991c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 01-1.162 1.178A1.17 1.17 0 014.623 7.17c0-.651.52-1.18 1.162-1.18zm5.813 0c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 01-1.162 1.178 1.17 1.17 0 01-1.162-1.178c0-.651.52-1.18 1.162-1.18zm5.34 2.867c-1.797-.052-3.746.512-5.28 1.786-1.72 1.428-2.687 3.72-1.78 6.22.942 2.453 3.666 4.229 6.884 4.229.826 0 1.622-.12 2.361-.336a.722.722 0 01.598.082l1.584.926a.272.272 0 00.14.045c.133 0 .241-.108.241-.245 0-.06-.023-.118-.039-.177l-.326-1.232a.492.492 0 01.177-.554C23.028 18.55 24 16.803 24 14.861c0-3.252-3.003-5.938-7.062-6.003zm-2.834 2.678c.535 0 .969.44.969.982a.976.976 0 01-.969.983.976.976 0 01-.969-.983c0-.542.434-.982.97-.982zm4.84 0c.535 0 .969.44.969.982a.976.976 0 01-.969.983.976.976 0 01-.969-.983c0-.542.434-.982.97-.982z" />
              </svg>
            </button>
            <button className="w-11 h-11 rounded-full glass flex items-center justify-center text-space-100 transition-transform active:scale-95">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
              </svg>
            </button>
            <button className="w-11 h-11 rounded-full glass flex items-center justify-center text-red-400 transition-transform active:scale-95">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
