import { useMap } from '@/app/farm/model/hooks/use-map';
import { Chevron } from '@/core/ui/icons/chevron';
import { Target } from '@/core/ui/icons/target';
import { useToast } from '@/core/ui/toast/use-toaster';
import { RiArrowUpDoubleLine, RiLoader2Fill } from '@remixicon/react';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { ProductivityArea } from '../model/interfaces/map';
import { useListFarmData } from '../model/queries/use-list-farm-data';
import { HealthDropdown } from './health-dropdown';

export const FarmMap = () => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const { toast } = useToast();
  const { t } = useTranslation();

  const { data: farmData, isLoading, error } = useListFarmData();

  const {
    loadProductivityPolygons,
    resetCamera,
    toggleProductivityArea,
    productivityVisibility,
    zoomIn,
    zoomOut,
  } = useMap(mapContainerRef);

  const productivityFilterOptions = [
    {
      text: t('farm.map.productivityAreas.productiveArea'),
      area: 'productiveArea',
    },
    {
      text: t('farm.map.productivityAreas.unproductiveArea'),
      area: 'unproductiveArea',
    },
  ];

  const navigationItems = [
    {
      icon: <RiArrowUpDoubleLine className="min-h-6 min-w-6 rotate-45" />,
      action: zoomIn,
      buttonAriaLabel: t('farm.map.navigationMenu.zoomIn'),
    },
    {
      icon: <RiArrowUpDoubleLine className="-rotate-135 min-h-6 min-w-6" />,
      action: zoomOut,
      buttonAriaLabel: t('farm.map.navigationMenu.zoomOut'),
    },
    {
      icon: <Target className="min-h-6 min-w-6" />,
      action: resetCamera,
      buttonAriaLabel: t('farm.map.navigationMenu.resetCamera'),
    },
  ];

  useEffect(() => {
    if (!farmData) return;
    loadProductivityPolygons(farmData, productivityVisibility);
  }, [productivityVisibility, loadProductivityPolygons, farmData]);

  useEffect(() => {
    if (error) {
      toast({
        title: t('farm.map.error.title'),
        description: t('farm.map.error.description'),
        variant: 'error',
      });
    }
  }, [error, toast, t]);

  return (
    <section className="col relative flex h-[calc(100vh-15rem)] w-full items-center justify-center overflow-hidden rounded-lg border border-neutral-400/20 shadow-map">
      <div ref={mapContainerRef} className="min-h-full min-w-full" />

      {isLoading && (
        <RiLoader2Fill
          className="absolute top-1/2 left-1/2 z-10 size-10 shrink-0 animate-spin text-neutral-300"
          aria-hidden="true"
        />
      )}

      <div className="absolute top-4 right-4 z-10 flex items-center justify-center gap-6">
        <HealthDropdown
          options={productivityFilterOptions}
          toggleArea={(area) =>
            farmData &&
            toggleProductivityArea(area as ProductivityArea, farmData)
          }
          activeAreas={productivityVisibility}
        >
          <div className="flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg bg-neutral-950 px-6 py-1 font-jakarta font-semibold text-neutral-100 text-sm leading-[124%]">
            {t('farm.map.showPlots')}
            <Chevron className="-rotate-90 min-h-5 min-w-5" />
          </div>
        </HealthDropdown>
      </div>

      <div className="absolute right-4 bottom-4 z-10 flex flex-col items-center justify-center gap-6">
        {navigationItems.map((item) => (
          <button
            key={item.buttonAriaLabel}
            type="button"
            aria-label={item.buttonAriaLabel}
            onClick={item.action}
            className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-neutral-400/20 bg-neutral-950 p-[10px] text-white"
          >
            {item.icon}
          </button>
        ))}
      </div>
    </section>
  );
};
