# Lesson Page Override

- Lesson content should read like a calm workbook.
- Section blocks use Lucide icons, not emoji.
- Grammar errors use icon + label + color; red/green alone is insufficient.
- Practice controls stay near the question and keep result feedback adjacent.
- AI tutor panel must follow security finding SEC-001 remediation before release.
- Locked checkpoints show assistance policy in compact persistent text.
- Long explanations use readable measure, max around 72ch.

## Step 5 Implementation Notes

- `src/components/grammar/section-block.tsx` now uses Lucide icons instead of emoji markers and keeps grammar error states icon + text + color.
- `src/components/grammar/ai-tutor-panel.tsx` now renders tutor emphasis and line breaks through React nodes rather than HTML injection.
- Checkpoint tutor policy copy is plain text and remains visible while checkpoint assistance is restricted.
