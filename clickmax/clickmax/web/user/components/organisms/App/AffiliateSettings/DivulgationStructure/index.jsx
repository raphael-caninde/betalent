'use client'

import { useTranslations } from 'next-intl'

import { Switch } from '@/components/atoms'
import { Button } from '@clickmax/ui'
import SelectFunnelsDrawer from '../SelectFunnelsDrawer'
import { modalActions } from '@/store/ducks/modal'
import { Drawers } from '@/constants'
import SelectPagesDrawer from '../SelectPagesDrawer'
import { globalStore } from '@/store'
import { useSnapshot } from 'valtio'
import { affiliatesConfigsActions } from '@/store/ducks/affiliatesConfigs'
import SelectCloakersDrawer from '../SelectCloakersDrawer'
import SelectWorkFlowsDrawer from '../SelectWorkFlowsDrawer'
import SelectMaterialsDrawer from '../SelectMaterialsDrawer'
import { drawerActions } from '@/store/ducks/drawer'
import AssetsModal from '../AssetsModal'

export default function DivulgationLink () {
  const t = useTranslations('AffiliatesSettings.Body')

  const {
    affiliatesConfigs: { sellStructre, config, getForSelection: { assets, pages, funnels, cloakers } },
  } = useSnapshot(globalStore)

  return (
    <>
      <div className="bg-white flex gap-10 rounded-2xl px-6 py-[32px] w-full justify-between">
        <div className="w-[420px]">
          <div className="flex flex-col gap-5 w-full">
            <p className="text-lg font-semibold text-black-base">
              {t('disclosureStructure')}
            </p>
            <p className="text-sm text-gray-900">
              {t('disclosureStructureSub')}
            </p>
          </div>
        </div>
        <div className="w-full max-w-[685px]">
          <div className="flex justify-between items-center border-b-2 border-gray-100 pb-10">
            <p className="text-lg font-semibold text-black-base">
              {t('allowSellsStructure')}
            </p>
            <Switch
              enabled={sellStructre}
              onChange={e => affiliatesConfigsActions.setSellStructre(e)}
            />
          </div>

          <div className="flex flex-col gap-10 mt-10 border-b-2 pb-10">
            <div className="flex justify-between items-center">
              <div className="flex gap-5 items-center">
                <p className="text-lg font-semibold text-gray-900">
                  {t('funnels')}
                </p>
                {config?.funnels?.length > 0 && (
                  <p className="bg-[#B3FF53] rounded-full text-base-black text-sm p-4 font-medium">
                    {config.funnels.length} {t('selectedM')}
                  </p>
                )}

                {(funnels?.data?.length === 0 || !funnels?.data) && (
                  <p className="bg-gray-100 rounded-full text-base-black text-sm p-4 font-medium">
                    {t('noneM')} {t('funnels')}
                  </p>
                )}
              </div>
              <Button
                variant="outlined"
                className="min-w-[252px]"
                disabled={
                  !sellStructre ||
                  funnels?.data?.length === 0 ||
                  !funnels?.data
                }
                onClick={() => {
                  modalActions.open({ id: Drawers.SELECT_FUNNELS })
                }}
              >
                {t('select')} {t('funnels')}
              </Button>
            </div>

            <div className="flex justify-between items-center">
              <div className="flex gap-5 items-center">
                <p className="text-lg font-semibold text-gray-900">
                  {t('pages')}
                </p>

                {config?.pages?.length > 0 && (
                  <p className="bg-[#B3FF53] rounded-full text-base-black text-sm p-4 font-medium">
                    {config.pages.length} {t('selectedValues')}
                  </p>
                )}

                {(pages?.data?.length === 0 || !pages?.data) && (
                  <p className="bg-gray-100 rounded-full text-base-black text-sm p-4 font-medium">
                    {t('none')} {t('pages')}
                  </p>
                )}
              </div>
              <Button
                variant="outlined"
                className="min-w-[252px]"
                disabled={
                  !sellStructre ||
                  pages?.data?.length === 0 ||
                  !pages?.data
                }
                onClick={() => {
                  modalActions.open({ id: Drawers.SELECT_PAGES })
                }}
              >
                {t('select')} {t('pages')}
              </Button>
            </div>

            <div className="flex justify-between items-center">
              <div className="flex gap-5 items-center">
                <p className="text-lg font-semibold text-gray-900">
                  {t('cloakers')}
                </p>
                {config?.cloakers?.length > 0 && (
                  <p className="bg-[#B3FF53] rounded-full text-base-black text-sm p-4 font-medium">
                    {config.cloakers.length}{' '}
                    {t('selectedM')}
                  </p>
                )}

                {(cloakers?.data?.length === 0 ||
                  !cloakers?.data) && (
                    <p className="bg-gray-100 rounded-full text-base-black text-sm p-4 font-medium">
                      {t('noneM')} {t('cloakers')}{' '}
                    </p>
                )}
              </div>
              <Button
                variant="outlined"
                className="min-w-[252px]"
                disabled={
                  !cloakers?.data ||
                  cloakers?.data?.length === 0 ||
                  !sellStructre
                }
                onClick={() => {
                  modalActions.open({ id: Drawers.SELECT_CLOAKERS })
                }}
              >
                {t('select')} {t('cloakers')}
              </Button>
            </div>

            {/* <div className="flex justify-between items-center">
              <div className="flex gap-5 items-center">
                <p className="text-lg font-semibold text-gray-900">
                  {t('automations')}
                </p>

                {config?.flows && config?.flows?.length > 0 && (
                  <p className="bg-[#B3FF53] rounded-full text-base-black text-sm p-4 font-medium">
                    {config.flows.length} {t('selectedValues')}
                  </p>
                )}

                {(!flows?.data || flows?.data?.length === 0) && (
                  <p className="bg-gray-100 rounded-full text-base-black text-sm p-4 font-medium">
                    {t('none')} {t('automations')}
                  </p>
                )}
              </div>
              <Button
                variant="outlined"
                className="min-w-[252px]"
                disabled={
                  !sellStructre ||
                  flows.data?.length === 0 ||
                  !flows.data
                }
                onClick={() => {
                  modalActions.open({ id: Drawers.SELECT_WORKFLOWS })
                }}
              >
                {t('select')} {t('automations')}
              </Button>
            </div> */}

            <div className="flex justify-between items-center">
              <div className="flex gap-5 items-center">
                <p className="text-lg font-semibold text-gray-900">
                  {t('publicityMaterials')}
                </p>

                {config?.assets && config?.assets?.length > 0 && (
                  <p className="bg-[#B3FF53] rounded-full text-base-black text-sm p-4 font-medium">
                    {config.assets.length} {t('selectedValues')}
                  </p>
                )}

                {(!assets?.data || assets?.data?.length === 0) && (
                  <p className="bg-gray-100 rounded-full text-base-black text-sm p-4 font-medium">
                    {t('none2')} {t('publicityMaterial')}
                  </p>
                )}
              </div>
              <Button
                variant="outlined"
                className="min-w-[252px]"
                disabled={
                  !sellStructre
                }
                onClick={() => {
                  drawerActions.open({ id: Drawers.SELECT_MATERIALS })
                }}
              >
                {t('select')} {t('publicityMaterials')}
              </Button>
            </div>

          </div>
          {/* <div className="w-full flex justify-between items-center mt-10">
            <p className="text-lg font-semibold text-black-base">
              {t('allowAffiliatesEdit')}
            </p>
            <Switch
              enabled={isOnMarketplace}
              onChange={e =>
                affiliatesConfigsActions.toggleMarketplaceStatus()
              }
            />
          </div> */}
        </div>
      </div>
      <SelectFunnelsDrawer />
      <SelectPagesDrawer />
      <SelectCloakersDrawer />
      <SelectWorkFlowsDrawer />
      <SelectMaterialsDrawer />
      <AssetsModal />
    </>
  )
}
