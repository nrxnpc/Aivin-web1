import React, { useEffect, useRef } from 'react';

interface YandexMapProps {
  restaurants: any[];
  userLocation: { lat: number; lon: number } | null;
  onRestaurantSelect?: (restaurantId: string) => void;
}

declare global {
  interface Window {
    ymaps: any;
    handleRestaurantSelect: (restaurantId: string) => void;
  }
}

const YandexMap: React.FC<YandexMapProps> = ({ 
  restaurants, 
  userLocation, 
  onRestaurantSelect 
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);

  // Load Yandex Maps API script
  useEffect(() => {
    const loadYandexMapScript = () => {
      if (window.ymaps) {
        initializeMap();
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://api-maps.yandex.ru/2.1/?apikey=84f606de-0f5f-4490-88d1-9942410309c9&lang=ru_RU';
      script.async = true;
      script.onload = initializeMap;
      script.onerror = () => {
        console.error('Failed to load Yandex Maps API');
      };
      document.head.appendChild(script);
    };

    const initializeMap = () => {
      if (!window.ymaps || !mapContainerRef.current) return;

      window.ymaps.ready(() => {
        try {
          // Create map centered on user location or Moscow
          const center = userLocation 
            ? [userLocation.lat, userLocation.lon] 
            : [55.7558, 37.6173];

          const map = new window.ymaps.Map(mapContainerRef.current!, {
            center,
            zoom: 14,
            controls: ['zoomControl', 'geolocationControl', 'searchControl']
          });

          mapInstanceRef.current = map;

          // Add user location marker
          if (userLocation) {
            const userPlacemark = new window.ymaps.Placemark(
              [userLocation.lat, userLocation.lon],
              {
                balloonContent: 'Ваше местоположение'
              },
              {
                preset: 'islands#blueCircleIcon'
              }
            );
            map.geoObjects.add(userPlacemark);
          }

          // Add restaurant markers
          updateRestaurantMarkers();

        } catch (error) {
          console.error('Error initializing Yandex Map:', error);
        }
      });
    };

    const updateRestaurantMarkers = () => {
      if (!mapInstanceRef.current || !window.ymaps) return;

      // Clear existing markers
      markersRef.current.forEach(marker => {
        mapInstanceRef.current.geoObjects.remove(marker);
      });
      markersRef.current = [];

      // Add new markers for restaurants
      restaurants.forEach(restaurant => {
        try {
          // Extract coordinates from restaurant data
          let coordinates: number[] = [];
            
          if (restaurant.coordinates) {
            // If coordinates is a string like "lat,lon"
            if (typeof restaurant.coordinates === 'string') {
              const coords = restaurant.coordinates.split(',');
              if (coords.length === 2) {
                const lat = parseFloat(coords[0].trim());
                const lon = parseFloat(coords[1].trim());
                if (!isNaN(lat) && !isNaN(lon)) {
                  coordinates = [lat, lon];
                }
              }
            }
            // If coordinates is already an array
            else if (Array.isArray(restaurant.coordinates)) {
              coordinates = restaurant.coordinates.map(Number);
            }
          }
            
          // If no valid coordinates found, skip this restaurant
          if (coordinates.length !== 2 || isNaN(coordinates[0]) || isNaN(coordinates[1])) {
            console.warn('Invalid coordinates for restaurant:', restaurant.name);
            return;
          }

          const placemark = new window.ymaps.Placemark(
            coordinates,
            {
              balloonContentHeader: restaurant.name,
              balloonContentBody: `
                <div>
                  <p>Кухня: ${restaurant.cuisine_type || 'Не указана'}</p>
                  <p>Рейтинг: ⭐ ${restaurant.rating || 'Нет оценок'}</p>
                  <p>${restaurant.address || 'Адрес не указан'}</p>
                  ${onRestaurantSelect ? `
                    <button onclick="window.handleRestaurantSelect('${restaurant.id}')" 
                            style="margin-top: 10px; padding: 5px 10px; background: #667eea; color: white; border: none; border-radius: 4px; cursor: pointer;">
                      Подробнее
                    </button>
                  ` : ''}
                </div>
              `,
              hintContent: restaurant.name
            },
            {
              preset: 'islands#redIcon'
            }
          );

          if (onRestaurantSelect) {
            placemark.events.add('click', () => {
              onRestaurantSelect(restaurant.id);
            });
          }

          mapInstanceRef.current.geoObjects.add(placemark);
          markersRef.current.push(placemark);
        } catch (error) {
          console.error('Error creating marker for restaurant:', restaurant, error);
        }
      });
    };

    // Set up global handler for balloon buttons
    window.handleRestaurantSelect = (restaurantId: string) => {
      if (onRestaurantSelect) {
        onRestaurantSelect(restaurantId);
      }
    };

    loadYandexMapScript();

    return () => {
      // Clean up
      if (mapInstanceRef.current) {
        mapInstanceRef.current.destroy();
      }
    };
  }, []);

  // Update markers when restaurants change
  useEffect(() => {
    if (mapInstanceRef.current && window.ymaps) {
      window.ymaps.ready(() => {
        // Clear existing markers
        markersRef.current.forEach(marker => {
          mapInstanceRef.current.geoObjects.remove(marker);
        });
        markersRef.current = [];

        // Add new markers for restaurants
        restaurants.forEach(restaurant => {
          try {
            // Extract coordinates from restaurant data
            let coordinates: number[] = [];
            
            if (restaurant.coordinates) {
              // If coordinates is a string like "lat,lon"
              if (typeof restaurant.coordinates === 'string') {
                const coords = restaurant.coordinates.split(',');
                if (coords.length === 2) {
                  const lat = parseFloat(coords[0].trim());
                  const lon = parseFloat(coords[1].trim());
                  if (!isNaN(lat) && !isNaN(lon)) {
                    coordinates = [lat, lon];
                  }
                }
              }
              // If coordinates is already an array
              else if (Array.isArray(restaurant.coordinates)) {
                coordinates = restaurant.coordinates.map(Number);
              }
            }
            
            // If no valid coordinates found, skip this restaurant
            if (coordinates.length !== 2 || isNaN(coordinates[0]) || isNaN(coordinates[1])) {
              console.warn('Invalid coordinates for restaurant:', restaurant.name);
              return;
            }

            const placemark = new window.ymaps.Placemark(
              coordinates,
              {
                balloonContentHeader: restaurant.name,
                balloonContentBody: `
                  <div>
                    <p>Кухня: ${restaurant.cuisine_type || 'Не указана'}</p>
                    <p>Рейтинг: ⭐ ${restaurant.rating || 'Нет оценок'}</p>
                    <p>${restaurant.address || 'Адрес не указан'}</p>
                    ${onRestaurantSelect ? `
                      <button onclick="window.handleRestaurantSelect('${restaurant.id}')" 
                              style="margin-top: 10px; padding: 5px 10px; background: #667eea; color: white; border: none; border-radius: 4px; cursor: pointer;">
                        Подробнее
                      </button>
                    ` : ''}
                  </div>
                `,
                hintContent: restaurant.name
              },
              {
                preset: 'islands#redIcon'
              }
            );

            if (onRestaurantSelect) {
              placemark.events.add('click', () => {
                onRestaurantSelect(restaurant.id);
              });
            }

            mapInstanceRef.current.geoObjects.add(placemark);
            markersRef.current.push(placemark);
          } catch (error) {
            console.error('Error creating marker for restaurant:', restaurant, error);
          }
        });
      });
    }
  }, [restaurants, onRestaurantSelect]);

  return (
    <div 
      ref={mapContainerRef} 
      style={{ width: '100%', height: '400px' }}
      className="rounded-2xl overflow-hidden"
    />
  );
};

export default YandexMap;