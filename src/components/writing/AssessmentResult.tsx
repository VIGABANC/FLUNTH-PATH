'use client'

import { WritingAssessmentType } from '@/lib/writing/writing-schema'

interface AssessmentResultProps {
  assessment: {
    assessmentJson?: WritingAssessmentType
  } | null
}

export function AssessmentResult({ assessment }: AssessmentResultProps) {
  if (!assessment || !assessment.assessmentJson) {
    return <div className="p-4 text-red-500">Assessment data is missing.</div>
  }

  const data = assessment.assessmentJson
  const isIelts = data.assessmentType === 'ielts_practice'
  const estimateValue = isIelts ? (data.taskPracticeBand ?? 'Review') : 'No IELTS band'
  const estimateLabel = isIelts ? 'Unofficial Band Estimate' : 'Practice Feedback'
  const complianceWarnings = [
    data.taskCompliance.underlength ? `Under minimum length: ${data.taskCompliance.effectiveWordCount}/${data.taskCompliance.minimumWordCount} effective words.` : null,
    !data.taskCompliance.connectedText ? 'Response is not full connected text.' : null,
    !data.taskCompliance.primarilyEnglish ? 'Response is not primarily English.' : null,
    data.taskCompliance.copiedPromptWordCount > 0 ? `${data.taskCompliance.copiedPromptWordCount} copied prompt words were discounted.` : null,
  ].filter(Boolean)

  return (
    <div className="space-y-6 max-w-4xl mx-auto p-4 bg-white rounded-xl shadow">
      <div className="flex flex-col gap-4 border-b pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold">Assessment Results</h2>
          <p className="text-gray-500 text-sm mt-1">{data.disclaimer}</p>
          <p className="text-gray-500 text-sm mt-1">
            Confidence: <span className="font-semibold capitalize">{data.confidence}</span>
          </p>
        </div>
        <div className="text-center sm:text-right">
          <div className="text-3xl font-extrabold text-blue-600 sm:text-4xl">
            {estimateValue}
          </div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-widest mt-1">
            {estimateLabel}
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <h3 className="font-semibold text-lg mb-2">Task Compliance</h3>
        <div className="grid gap-2 text-sm text-gray-700 sm:grid-cols-2">
          <p>Words counted: <span className="font-semibold">{data.taskCompliance.effectiveWordCount}</span></p>
          <p>Minimum: <span className="font-semibold">{data.taskCompliance.minimumWordCount ?? 'Not applicable'}</span></p>
          <p>Connected text: <span className="font-semibold">{data.taskCompliance.connectedText ? 'Yes' : 'No'}</span></p>
          <p>Assessment type: <span className="font-semibold">{data.assessmentType.replace(/_/g, ' ')}</span></p>
        </div>
        {complianceWarnings.length > 0 ? (
          <ul className="mt-3 list-disc list-inside text-sm text-amber-800">
            {complianceWarnings.map((warning, index) => <li key={index}>{warning}</li>)}
          </ul>
        ) : null}
      </div>

      <div>
        <h3 className="font-semibold text-lg mb-2">Overall Feedback</h3>
        <p className="text-gray-700 leading-relaxed">{data.scoreRationale}</p>
      </div>

      <div>
        <h3 className="font-semibold text-lg mb-4">Criteria Breakdown</h3>
        <div className="grid gap-4 md:grid-cols-2">
          {data.criteria.map((criterion) => (
            <div key={criterion.criterion} className="border p-4 rounded-lg bg-gray-50">
              <div className="flex justify-between items-center mb-2">
                <span className="font-semibold capitalize">
                  {criterion.criterion.replace(/_/g, ' ')}
                </span>
                {isIelts ? (
                  <span className="bg-blue-100 text-blue-800 font-bold px-2 py-1 rounded">
                    {criterion.band}
                  </span>
                ) : (
                  <span className="bg-slate-200 text-slate-700 font-semibold px-2 py-1 rounded">
                    practice
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-600 mb-2">{criterion.summary}</p>

              {criterion.nextBandActions.length > 0 && (
                <div className="mt-3">
                  <span className="text-xs font-semibold text-gray-500 uppercase">How to improve:</span>
                  <ul className="list-disc list-inside text-sm mt-1 text-gray-700 space-y-1">
                    {criterion.nextBandActions.map((action, index) => (
                      <li key={index}>{action}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <h3 className="font-semibold text-lg mb-3 text-green-700">Strengths</h3>
          <ul className="list-disc list-inside space-y-2 text-gray-700">
            {data.strengths.map((strength, index) => (
              <li key={index}>{strength}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-semibold text-lg mb-3 text-red-700">Priority Actions</h3>
          <ul className="list-disc list-inside space-y-2 text-gray-700">
            {data.priorityActions.map((action) => (
              <li key={action.priority}>
                {action.action}
                <span className="ml-2 text-xs text-gray-500 bg-gray-200 px-1 py-0.5 rounded">
                  {action.relatedCriterion.replace(/_/g, ' ')}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {data.vocabularySuggestions.length > 0 && (
        <div className="pt-4 border-t">
          <h3 className="font-semibold text-lg mb-3">Vocabulary Upgrade Suggestions</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {data.vocabularySuggestions.map((vocab, index) => (
              <div key={index} className="border p-3 rounded bg-blue-50/50">
                <div className="flex gap-2 items-center mb-1">
                  <span className="line-through text-red-500">{vocab.original}</span>
                  <span>-&gt;</span>
                  <span className="font-semibold text-green-600">{vocab.suggestion}</span>
                </div>
                <p className="text-sm text-gray-600">{vocab.reason}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
