import fp from 'fastify-plugin'
import accessGeneration from './accessGeneration.js'
import buildWhereInQuery from './buildWhereInQuery.js'
import cacheUserAccess from './cacheUserAccess.js'
import checkDuplicatedSlugs from './checkDuplicatedSlugs.js'
import checkImage from './checkImage.js'
import createUniqueFunnelToken from './createUniqueFunnelToken.js'
import createUniqueSlug from './createUniqueSlug.js'
import createUser from './createUser.js'
import FunnelSchema from './funnelSchema/index.js'
import getFunnelFirstPage from './getFunnelFirstPage.js'
import getFunnelNodesData from './getFunnelNodesData.js'
import groupAndCountColumn from './groupAndCountColumn.js'
import isTokenDuplicated from './isTokenDuplicated.js'
import migrateHTMLS3Links from './migrateHTMLS3Links.js'
import orderBy from './orderBy.js'
import publishData from './publishData.js'
import unpublishData from './unpublishData.js'
import createProject from './createProject.js'
import handleDuplicatedProjectName from './handleDuplicatedProjectName.js'
import handleImageCopy from './handleImageCopy.js'
import duplicatePagesForAffiliation from './duplicatePagesForAffiliation.js'
import duplicateFunnelsForAffiliation from './duplicateFunnelsForAffiliation.js'
import duplicateCloakersForAffiliation from './duplicateCloakersForAffiliation.js'
import destroyProject from './destroyProject.js'
import kycTranslator from './userReports/kycTranslator.js'
import simplifyKyc from './userReports/simplifyKyc.js'
import usersReportsBuilder from './userReports/usersReportsBuilder.js'
import getOnGoingPlansSubscriptionChanges from './getOnGoingPlansSubscriptionChanges.js'
export default fp((scope, _, next) => {
  scope.decorate(
    'utils',
    inject({
      accessGeneration,
      buildWhereInQuery,
      cacheUserAccess,
      checkDuplicatedSlugs,
      checkImage,
      createUniqueFunnelToken,
      createUniqueSlug,
      createUser,
      FunnelSchema,
      getFunnelFirstPage,
      getFunnelNodesData,
      groupAndCountColumn,
      isTokenDuplicated,
      migrateHTMLS3Links,
      orderBy,
      publishData,
      unpublishData,
      createProject,
      handleDuplicatedProjectName,
      handleImageCopy,
      duplicatePagesForAffiliation,
      duplicateFunnelsForAffiliation,
      duplicateCloakersForAffiliation,
      destroyProject,
      kycTranslator,
      simplifyKyc,
      usersReportsBuilder,
      getOnGoingPlansSubscriptionChanges,
    }),
  )

  next()

  function inject(utils) {
    return Object.fromEntries(
      Object.entries(utils).map(([name, util]) => [name, util(scope)]),
    )
  }
})
