export type ChargeFrequency = (typeof chargeFrequencies)[number]['frequency']
export type ChargeInterval = (typeof chargeFrequencies)[number]['interval']
export type GracePeriod = (typeof gracePeriods)[number]

export const chargeFrequencies = [
  {
    interval: 1,
    frequency: 'monthly',
  },
  {
    interval: 3,
    frequency: 'quarterly',
  },
  {
    interval: 180,
    frequency: 'semi-annually',
  },
  {
    interval: 12,
    frequency: 'yearly',
  },
] as const
export const frequencies = ['monthly', 'quarterly', 'semi-annually', 'yearly'] as const
export const gracePeriods = ['7', '14', '30', '180'] as const

export enum Intervals {
  Monthly = 1,
  Quarterly = 3,
  Yearly = 12,
  SemiAnnually = 180,
}
export enum GracePeriodsEnum {
  None = 0,
  Seven = 7,
  Fourteen = 14,
  Thirty = 30,
  OneEighty = 180,
}
