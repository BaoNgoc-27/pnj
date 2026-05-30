import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix default marker icon issue in React-Leaflet
import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface MapLocationPickerProps {
  position: { lat: number; lng: number } | null;
  onChange: (pos: { lat: number; lng: number }, addressStr?: string) => void;
  addressText?: string;
  onAddressTextChange?: (addr: string) => void;
  readonly?: boolean;
}

function LocationMarker({ position, onChange, readonly }: { position: any, onChange: any, readonly: boolean }) {
  useMapEvents({
    click(e) {
      if (!readonly) {
        onChange(e.latlng);
      }
    },
  });

  return position === null ? null : (
    <Marker position={position} />
  );
}

export default function MapLocationPicker({ position, onChange, addressText, onAddressTextChange, readonly = false }: MapLocationPickerProps) {
  const [searchQuery, setSearchQuery] = useState(addressText || "");
  const [searching, setSearching] = useState(false);
  
  // Default to HCM center if no position
  const center = position ? [position.lat, position.lng] : [10.7769, 106.7009];

  useEffect(() => {
    if (addressText !== undefined) {
      setSearchQuery(addressText);
    }
  }, [addressText]);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      // Nominatim OSM API
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lng = parseFloat(data[0].lon);
        onChange({ lat, lng }, searchQuery);
      } else {
        alert("Không tìm thấy địa điểm này trên bản đồ. Bạn có thể nhấp trực tiếp vào bản đồ để chọn.");
        if (onAddressTextChange) onAddressTextChange(searchQuery);
      }
    } catch (err) {
      console.error(err);
      alert("Lỗi khi tìm kiếm địa điểm.");
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      {!readonly && (
        <div className="flex gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (onAddressTextChange) onAddressTextChange(e.target.value);
            }}
            placeholder="Nhập địa chỉ để tìm kiếm vị trí..."
            className="flex-1 rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleSearch();
              }
            }}
          />
          <button
            type="button"
            onClick={handleSearch}
            disabled={searching}
            className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700 transition"
          >
            {searching ? "Đang tìm..." : "Tìm trên Map"}
          </button>
        </div>
      )}
      
      <div className="h-64 w-full rounded-xl overflow-hidden border border-slate-200 relative z-0">
        <MapContainer
          key={position ? `${position.lat}-${position.lng}` : "default"}
          center={center as [number, number]}
          zoom={position ? 15 : 12}
          scrollWheelZoom={true}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationMarker position={position} onChange={(pos: any) => onChange(pos, searchQuery)} readonly={readonly} />
        </MapContainer>
      </div>
    </div>
  );
}
