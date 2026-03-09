interface StatsCardProps {
  label: string
  value: string | number
  unit?: string
  trend?: {
    direction: 'up' | 'down'
    value: number
  }
  variant?: 'primary' | 'secondary' | 'accent'
}

export function StatsCard({
  label,
  value,
  unit = '',
  trend,
  variant = 'primary',
}: StatsCardProps) {
  const bgColor =
    variant === 'primary'
      ? 'bg-primary/10 text-primary'
      : variant === 'accent'
        ? 'bg-accent/10 text-accent'
        : 'bg-secondary/10 text-secondary'

  return (
    <div className="p-6 rounded-lg border bg-card">
      <p className="text-sm text-muted-foreground mb-2">{label}</p>
      <div className="flex items-baseline gap-2 mb-4">
        <span className="text-3xl sm:text-4xl font-bold">{value}</span>
        {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
      </div>
      {trend && (
        <div className={`text-xs font-medium ${trend.direction === 'up' ? 'text-green-600' : 'text-red-600'}`}>
          {trend.direction === 'up' ? '↑' : '↓'} {trend.value}% from last month
        </div>
      )}
    </div>
  )
}
