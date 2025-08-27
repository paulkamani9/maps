"use client";

import { Loader } from "@googlemaps/js-api-loader";
import { useEffect, useRef, useState } from "react";

const mauritiusCities = [
  { name: "Port Louis", lat: -20.1609, lng: 57.5012 },
  { name: "Curepipe", lat: -20.3171, lng: 57.526 },
  { name: "Quatre Bornes", lat: -20.2638, lng: 57.4791 },
  { name: "Rose Hill", lat: -20.239, lng: 57.471 },
  { name: "Vacoas-Phoenix", lat: -20.298, lng: 57.4783 },
  { name: "Flic en Flac", lat: -20.2745, lng: 57.373 },
  { name: "Grand Baie", lat: -20.018, lng: 57.5802 },
  { name: "Mahebourg", lat: -20.4081, lng: 57.7012 },
  { name: "Triolet", lat: -20.0512, lng: 57.5456 },
  { name: "Goodlands", lat: -20.0342, lng: 57.6437 },
];

export const GoogleMaps = () => {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(
    { lat: -20.2745, lng: 57.373 }
  );

  async function getLangandLong(search: String) {
    const geoCodeUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${search}&key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}`;
    const response = await fetch(geoCodeUrl);
    const data = await response.json();
    return data.results[0].geometry.location;
  }

  const handleSearch = async () => {
    const location = await getLangandLong(search);
    setLocation(location);
  };

  useEffect(() => {
    async function initMap() {
      const loader = new Loader({
        apiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY as string,
        version: "quaterly",
        libraries: ["places"],
      });

      const { Map } = await loader.importLibrary("maps");

      const options: google.maps.MapOptions = {
        center: location,
        zoom: 10,
        mapId: "map122",
      };

      const map = new Map(mapRef.current as HTMLDivElement, options);

      const { AdvancedMarkerElement } = (await loader.importLibrary(
        "marker"
      )) as google.maps.MarkerLibrary;

      const infoWindow = new google.maps.InfoWindow();
      mauritiusCities.forEach((city) => {
        const marker = new AdvancedMarkerElement({
          position: { lat: city.lat, lng: city.lng },
          map: map,
          title: city.name,
        });
        marker.addListener("click", () => {
          infoWindow.setContent(`<div><strong>${city.name}</strong></div>`);
          infoWindow.open(map, marker);
        });
      });
    }

    initMap();
  }, [location]);

  return (
    <div className="w-full h-screen flex flex-col items-center gap-2">
      <div className="py-4 flex items-center gap-4 justify-center w-full">
        <input
          type="text"
          placeholder="Enter city"
          className="border border-gray-300 rounded-md p-2"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button
          onClick={handleSearch}
          className="bg-blue-500 text-white rounded-md p-2"
        >
          Search
        </button>
      </div>
      <div ref={mapRef} className="w-full flex-1" />
    </div>
  );
};
