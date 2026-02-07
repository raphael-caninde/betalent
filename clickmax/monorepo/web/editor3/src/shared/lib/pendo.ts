import type { GetProfileResponseSchema } from '@clickmax/temis-sdk'

export const initializePendo = (data: GetProfileResponseSchema) => {
  if (
    import.meta.env.VITE_CLICKMAX_ENV !== 'production' &&
    import.meta.env.VITE_CLICKMAX_ENV !== 'prerelease'
  ) {
    return
  }

  if (window.pendo) {
    if (data.access.legacy) {
      window.pendo.initialize({
        visitor: {
          id: data.profile.id,
          email: data.profile.email,
          firstName: data.profile.firstName,
          lastName: data.profile.lastName,
          paidOrTrialUser: 'paid',
          role: data.profile.admin ? 'admin' : 'user',
          userPermissions: data.profile.flags,
        },
        account: {
          id: data.profile.id,
          accountName: data.profile.firstName,
          payingStatus: true,
          accountCreationDate: data.profile.createdAt,
          planName: 'legacy',
          location: window.location.pathname,
        },
      })
      return
    }

    window.pendo.initialize({
      visitor: {
        id: data.profile.id,
        email: data.profile.email,
        firstName: data.profile.firstName,
        lastName: data.profile.lastName,
        paidOrTrialUser: data.access.trial ? 'trial' : 'paid',
        role: data.profile.admin ? 'admin' : 'user',
        userPermissions: data.profile.flags,
      },
      account: {
        id: data.profile.id,
        accountName: data.profile.firstName,
        payingStatus: true,
        accountCreationDate: data.profile.createdAt,
        planName: data.access.features?.plan_type,
        location: window.location.pathname,
      },
    })
  }
}
