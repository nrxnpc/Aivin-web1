import React, { useEffect, useRef } from 'react';

interface YandexMapPickerProps {
  coordinates: { lat: number; lon: number } | null;
  onChange: (coords: { lat: number; lon: number }) => void;
}

const MAP_API = 'https://api-maps.yandex.ru/2.1/?apikey=84f606de-0f5f-4490-88d1-9942410309c9&lang=ru_RU';

const YandexMapPicker: React.FC<YandexMapPickerProps> = ({ coordinates, onChange }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<any>(null);
  const mapRef = useRef<any>(null);

  useEffect(() => {
    // Загружаем скрипт api
    const loadScript = () => {
      if (window.ymaps) {
        init();
        return;
      }
      const script = document.createElement('script');
      script.src = MAP_API;
      script.async = true;
      script.onload = init;
      document.head.appendChild(script);
    };

    const init = () => {
      if (!window.ymaps || !mapContainerRef.current) return;
      window.ymaps.ready(() => {
        let center = coordinates ? [coordinates.lat, coordinates.lon] : [55.7558, 37.6173];
        const map = new window.ymaps.Map(mapContainerRef.current, {
          center,
          zoom: 15,
          controls: ['zoomControl', 'geolocationControl', 'searchControl']
        });
        mapRef.current = map;
        // Маркер
        markerRef.current = new window.ymaps.Placemark(center, {}, {
          draggable: true,
          preset: 'islands#redIcon',
        });
        map.geoObjects.add(markerRef.current);
        markerRef.current.events.add('dragend', (e: any) => {
          const coords = markerRef.current.geometry.getCoordinates();
          onChange({ lat: coords[0], lon: coords[1] });
        });
        map.events.add('click', (e: any) => {
          const coords = e.get('coords');
          markerRef.current.geometry.setCoordinates(coords);
          onChange({ lat: coords[0], lon: coords[1] });
        });
      });
    };

    loadScript();
    return () => {
      if (mapRef.current) mapRef.current.destroy();
    };
  }, []);

  // Update marker position on prop change
  useEffect(() => {
    if (window.ymaps && markerRef.current && coordinates) {
      markerRef.current.geometry.setCoordinates([coordinates.lat, coordinates.lon]);
      mapRef.current && mapRef.current.setCenter([coordinates.lat, coordinates.lon]);
    }
  }, [coordinates]);

  return (
    <div style={{ width: '100%', height: 320 }} className="rounded-xl overflow-hidden border" ref={mapContainerRef} />
  );
};

export default YandexMapPicker;

