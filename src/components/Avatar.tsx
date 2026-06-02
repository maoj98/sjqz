import { cn } from '@/lib/utils'

interface AvatarProps {
  src?: string
  name?: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizeMap = {
  sm: 32,
  md: 40,
  lg: 64,
}

const textSizeMap = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-xl',
}

export default function Avatar({ src, name, size = 'md', className }: AvatarProps) {
  const px = sizeMap[size]
  const fallback = name?.charAt(0) || '?'

  if (src) {
    return (
      <img
        src={src}
        alt={name || 'avatar'}
        className={cn(
          'rounded-full ring-2 ring-space-600 object-cover',
          className,
        )}
        style={{ width: px, height: px }}
      />
    )
  }

  return (
    <div
      className={cn(
        'rounded-full ring-2 ring-space-600 bg-space-500 flex items-center justify-center text-space-100 font-medium',
        textSizeMap[size],
        className,
      )}
      style={{ width: px, height: px }}
    >
      {fallback}
    </div>
  )
}
