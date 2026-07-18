import type { Verb } from "@prisma/client"

export type TenseDisplay = {
  label: string
  formula: string
  example: string
  note?: string
}

const thirdPersonSubject = "She"
const pluralSubject = "They"

export function generateVerbTenseDisplays(verb: Pick<Verb, "base" | "thirdPerson" | "pastSimple" | "pastParticiple" | "presentParticiple">): TenseDisplay[] {
  return [
    {
      label: "Present simple",
      formula: `${thirdPersonSubject} + ${verb.thirdPerson}`,
      example: `${thirdPersonSubject} ${verb.thirdPerson} every week.`,
    },
    {
      label: "Present continuous",
      formula: `${thirdPersonSubject} + is + ${verb.presentParticiple}`,
      example: `${thirdPersonSubject} is ${verb.presentParticiple} right now.`,
    },
    {
      label: "Past simple",
      formula: `Subject + ${verb.pastSimple}`,
      example: `${pluralSubject} ${verb.pastSimple} yesterday.`,
    },
    {
      label: "Present perfect",
      formula: `Subject + have/has + ${verb.pastParticiple}`,
      example: `${pluralSubject} have ${verb.pastParticiple} it before.`,
    },
    {
      label: "Past perfect",
      formula: `Subject + had + ${verb.pastParticiple}`,
      example: `${pluralSubject} had ${verb.pastParticiple} before the lesson started.`,
    },
    {
      label: "Will future",
      formula: `Subject + will + ${verb.base}`,
      example: `${pluralSubject} will ${verb.base} tomorrow.`,
      note: "Generated from the base form plus the auxiliary will; FluentPath does not store a single future verb form.",
    },
    {
      label: "Going to future",
      formula: `Subject + be going to + ${verb.base}`,
      example: `${pluralSubject} are going to ${verb.base} after class.`,
      note: "Future meaning is built with auxiliaries and context, not a separate principal form.",
    },
  ]
}

export function normaliseVerbSlug(base: string) {
  return base.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
}
