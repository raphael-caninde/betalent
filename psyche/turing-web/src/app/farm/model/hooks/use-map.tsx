import { TilePopup } from '@/app/farm/ui/tile-popup';
import mapboxgl from 'mapbox-gl';
import {
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { createRoot } from 'react-dom/client';
import { useTranslation } from 'react-i18next';
import {
  INITIAL_ZOOM,
  PRODUCTIVE_LAYER,
  PRODUCTIVE_LINE_LAYER,
  PRODUCTIVITY_SOURCE,
  PRODUCTIVITY_STATUS_KEY,
} from '../constants/map';
import type { ProductivityArea } from '../interfaces/map';

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN;

export const useMap = (
  containerRef: React.RefObject<HTMLDivElement | null>,
  { interactive = true }: { interactive?: boolean } = {},
) => {
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const position = { lng: -48.2, lat: -19.3 };
  const popupRef = useRef<mapboxgl.Popup | null>(null);

  const [productivityVisibility, setProductivityVisibility] = useState({
    productiveArea: true,
    unproductiveArea: true,
  });

  const [activeLayers, setActiveLayers] = useState<string[]>([]);

  const activeLayersRef = useRef(activeLayers);
  const currentPlotIdRef = useRef<string | number | null>(null);

  const { t } = useTranslation();

  const showPopup = useCallback(
    (coordinates: mapboxgl.LngLat, content: ReactNode) => {
      if (!mapRef.current) return;

      const popupNode = document.createElement('div');
      const root = createRoot(popupNode);
      root.render(content);

      popupRef.current?.remove();
      popupRef.current = new mapboxgl.Popup({
        closeButton: false,
        closeOnClick: false,
        maxWidth: '300px',
      })
        .setLngLat(coordinates)
        .setDOMContent(popupNode)
        .addTo(mapRef.current);

      popupRef.current.on('close', () => {
        root.unmount();
      });
    },
    [],
  );

  useEffect(() => {
    activeLayersRef.current = activeLayers;
  }, [activeLayers]);

  const handleTileHover = useCallback(
    (event: mapboxgl.MapMouseEvent) => {
      if (!mapRef.current) return;

      const layers = activeLayersRef.current?.filter((layer) =>
        mapRef.current?.getLayer(layer),
      );

      const features = mapRef.current.queryRenderedFeatures(event.point, {
        layers,
      });

      if (!features.length) {
        popupRef.current?.remove();
        currentPlotIdRef.current = null;
        return;
      }

      const feature = features[0];
      const plotId = feature.properties?.ID_TALHAO;

      if (plotId !== currentPlotIdRef.current) {
        currentPlotIdRef.current = plotId;
        const title = `${t('farm.map.plot')} ${feature.properties?.ID_TALHAO}`;
        const description = feature.properties?.unused_par
          ? t('farm.map.productivityPlot.unproductive')
          : t('farm.map.productivityPlot.productive');

        if (
          feature.geometry.type === 'Polygon' ||
          feature.geometry.type === 'MultiPolygon'
        ) {
          const [lng, lat] = feature.geometry.coordinates[0][0] as [
            number,
            number,
          ];
          const coordinates = new mapboxgl.LngLat(lng, lat);

          showPopup(
            coordinates,
            <TilePopup title={title} description={description} />,
          );
        } else {
          popupRef.current?.remove();
        }
      }
    },
    [t, showPopup],
  );

  useEffect(() => {
    if (!containerRef.current) return;

    mapRef.current = new mapboxgl.Map({
      container: containerRef.current,
      style: 'mapbox://styles/mapbox/satellite-streets-v12',
      center: [position.lng, position.lat],
      zoom: INITIAL_ZOOM,
      minZoom: INITIAL_ZOOM,
      maxZoom: 20,
      interactive,
      attributionControl: false,
    });

    mapRef.current.on('style.load', () => {
      setProductivityVisibility({
        productiveArea: true,
        unproductiveArea: true,
      });
    });

    mapRef.current.on('mousemove', handleTileHover);

    return () => {
      mapRef.current?.remove();
      mapRef.current?.off('mousemove', handleTileHover);
    };
  }, [handleTileHover, containerRef.current, interactive]);

  const zoomIn = useCallback(() => {
    if (!mapRef.current) return;

    mapRef.current.flyTo({
      zoom: mapRef.current.getZoom() + 1,
    });
  }, []);

  const zoomOut = useCallback(() => {
    if (!mapRef.current) return;

    mapRef.current.flyTo({
      zoom: mapRef.current.getZoom() - 1,
    });
  }, []);

  const getProductivityFilters = (
    activeAreas: Record<ProductivityArea, boolean>,
  ): mapboxgl.FilterSpecification => {
    const { productiveArea, unproductiveArea } = activeAreas;

    switch (true) {
      case productiveArea && unproductiveArea:
        return ['all'];
      case productiveArea:
        return ['==', ['get', PRODUCTIVITY_STATUS_KEY], false];
      case unproductiveArea:
        return ['==', ['get', PRODUCTIVITY_STATUS_KEY], true];
      default:
        return ['==', ['get', PRODUCTIVITY_STATUS_KEY], 'none'];
    }
  };

  const addProductivitySource = (data: GeoJSON.FeatureCollection) => {
    if (!mapRef.current?.getSource(PRODUCTIVITY_SOURCE)) {
      mapRef.current?.addSource(PRODUCTIVITY_SOURCE, {
        type: 'geojson',
        data,
      });
    }
  };

  const updateProductivityFillLayer = (
    filters: mapboxgl.FilterSpecification,
  ) => {
    if (!mapRef.current?.getLayer(PRODUCTIVE_LAYER)) {
      mapRef.current?.addLayer({
        id: PRODUCTIVE_LAYER,
        type: 'fill',
        source: PRODUCTIVITY_SOURCE,
        paint: {
          'fill-color': [
            'case',
            ['==', ['get', PRODUCTIVITY_STATUS_KEY], false],
            'rgba(30, 136, 229, 0.5)',
            'rgba(216, 27, 96, 0.5)',
          ],
          'fill-opacity': 0.6,
        },
        filter: filters,
      });
    } else {
      mapRef.current?.setFilter(PRODUCTIVE_LAYER, filters);
    }
  };

  const updateProductivityLineLayer = (
    filters: mapboxgl.FilterSpecification,
  ) => {
    if (!mapRef.current?.getLayer(PRODUCTIVE_LINE_LAYER)) {
      mapRef.current?.addLayer({
        id: PRODUCTIVE_LINE_LAYER,
        type: 'line',
        source: PRODUCTIVITY_SOURCE,
        paint: {
          'line-color': [
            'case',
            ['==', ['get', PRODUCTIVITY_STATUS_KEY], false],
            'rgba(30, 136, 229, 1)',
            'rgba(216, 27, 96, 1)',
          ],
          'line-width': 2,
        },
        filter: filters,
      });
    } else {
      mapRef.current?.setFilter(PRODUCTIVE_LINE_LAYER, filters);
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
  const loadProductivityPolygons = useCallback(
    (
      data: GeoJSON.FeatureCollection,
      activeAreas: Record<ProductivityArea, boolean>,
    ) => {
      if (!mapRef.current) return;

      const filters = getProductivityFilters(activeAreas);

      const addPolygonLayers = () => {
        addProductivitySource(data);
        updateProductivityFillLayer(filters);
        updateProductivityLineLayer(filters);

        setActiveLayers((prev) => {
          const newLayers = [PRODUCTIVE_LAYER, PRODUCTIVE_LINE_LAYER];
          return [...new Set([...prev, ...newLayers])];
        });
      };

      if (mapRef.current.isStyleLoaded()) {
        addPolygonLayers();
      } else {
        mapRef.current.on('style.load', addPolygonLayers);
      }
    },
    [],
  );

  const removePolygonsAndPins = useCallback(
    (polygonLayerId: string, lineLayerId: string, sourceId: string) => {
      if (!mapRef.current) return;

      if (mapRef.current.getLayer(polygonLayerId)) {
        mapRef.current.removeLayer(polygonLayerId);
      }
      if (mapRef.current.getLayer(lineLayerId)) {
        mapRef.current.removeLayer(lineLayerId);
      }

      if (mapRef.current.getSource(sourceId)) {
        mapRef.current.removeSource(sourceId);
      }

      const layersToRemove = [polygonLayerId, lineLayerId];

      setActiveLayers((prev) =>
        prev.filter((layer) => !layersToRemove.includes(layer)),
      );
    },
    [],
  );

  const resetCamera = useCallback(() => {
    mapRef.current?.flyTo({
      center: [position.lng, position.lat],
      zoom: INITIAL_ZOOM,
    });
  }, []);

  const toggleProductivityArea = (
    area: ProductivityArea,
    data: GeoJSON.FeatureCollection,
  ) => {
    setProductivityVisibility((prev) => ({
      ...prev,
      [area]: !prev[area],
    }));

    loadProductivityPolygons(data, productivityVisibility);
  };

  return {
    productivityVisibility,
    loadProductivityPolygons,
    resetCamera,
    toggleProductivityArea,
    removePolygonsAndPins,
    showPopup,
    zoomIn,
    zoomOut,
  };
};
