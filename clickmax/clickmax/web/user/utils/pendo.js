export const initializePendo = (userData, accessData) => {
  if (process.env.CLICKMAX_ENV !== 'production') return
  if (window.pendo) {
    if (accessData.legacy) {
      window.pendo.initialize({
        visitor: {
          id: userData.id,
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          paidOrTrialUser: 'paid',
          role: userData.admin ? 'admin' : 'user',
          userPermissions: userData.flags,
        },
        account: {
          id: userData.id,
          accountName: userData.firstName,
          payingStatus: true,
          accountCreationDate: userData.createdAt,
          planName: 'legacy',
          location: window.location.pathname,
        },
      })

      return
    }

    window.pendo.initialize({
      visitor: {
        id: userData.id,
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        paidOrTrialUser: accessData.trial ? 'trial' : 'paid',
        role: userData.admin ? 'admin' : 'user',
        userPermissions: userData.flags,
      },
      account: {
        id: userData.id,
        accountName: userData.firstName,
        payingStatus: true,
        accountCreationDate: userData.createdAt,
        planName: accessData.features.plan_type,
        location: window.location.pathname,
      },
    })
  }
}
