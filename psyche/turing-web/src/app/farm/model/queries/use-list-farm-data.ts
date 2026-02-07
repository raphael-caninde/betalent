import { useQuery } from '@tanstack/react-query';

export const useListFarmData = () => {
  const FARM_DATA_URL =
    'https://pub-13e1f44a1e544f029066ab97344c792d.r2.dev/farm-data.json';

  return useQuery({
    queryKey: ['farm-data'],
    queryFn: async () => {
      const response = await fetch(FARM_DATA_URL);
      if (!response.ok) throw new Error('Failed to fetch farm data');
      return response.json();
    },
  });
};
