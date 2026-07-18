"use client"

import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from "recharts"

const levelToNumber = {
  'A1': 1,
  'A2': 2,
  'B1': 3,
  'B2': 4
}

export function SkillRadar({ profile }: { profile: any }) {
  if (!profile) return null

  const data = [
    { subject: 'Grammar', A: profile.grammarLevel ? levelToNumber[profile.grammarLevel as keyof typeof levelToNumber] : 0, fullMark: 4 },
    { subject: 'Vocabulary', A: profile.vocabularyLevel ? levelToNumber[profile.vocabularyLevel as keyof typeof levelToNumber] : 0, fullMark: 4 },
    { subject: 'Reading', A: profile.readingLevel ? levelToNumber[profile.readingLevel as keyof typeof levelToNumber] : 0, fullMark: 4 },
    { subject: 'Listening', A: profile.listeningLevel ? levelToNumber[profile.listeningLevel as keyof typeof levelToNumber] : 0, fullMark: 4 },
    { subject: 'Speaking', A: profile.speakingLevel ? levelToNumber[profile.speakingLevel as keyof typeof levelToNumber] : 0, fullMark: 4 },
    { subject: 'Writing', A: profile.writingLevel ? levelToNumber[profile.writingLevel as keyof typeof levelToNumber] : 0, fullMark: 4 },
  ]
  const levelText = data
    .map(item => `${item.subject}: ${item.A ? ({ 1: 'A1', 2: 'A2', 3: 'B1', 4: 'B2' } as const)[item.A as 1 | 2 | 3 | 4] : 'not assessed'}`)
    .join('; ')

  return (
    <div className="h-[300px] w-full" role="img" aria-label={`Skill profile radar chart. ${levelText}.`}>
      <p className="sr-only">{levelText}</p>
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
          <PolarGrid />
          <PolarAngleAxis dataKey="subject" tick={{ fill: 'currentColor', fontSize: 12 }} />
          <PolarRadiusAxis angle={30} domain={[0, 4]} tick={false} axisLine={false} />
          <Radar name="CEFR Level" dataKey="A" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.6} />
          <Tooltip
            formatter={(value) => {
              const reverse = {1: 'A1', 2: 'A2', 3: 'B1', 4: 'B2', 0: 'Not Assessed'}
              const numericValue = typeof value === 'number' ? value : 0
              return reverse[numericValue as keyof typeof reverse]
            }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  )
}
