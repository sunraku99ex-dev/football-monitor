import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { MapContainer, Marker, Popup, TileLayer, ZoomControl, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export interface MapPoint {
  id: number;
  lat: number;
  lng: number;
  label: string;
  live?: boolean;
  popup: ReactNode;
}

interface StadiumMapProps {
  title: string;
  points: MapPoint[];
  selectedId?: number | null;
  onSelect?: (id: number) => void;
}

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function PointMarker({
  point,
  onSelect,
  register,
}: {
  point: MapPoint;
  onSelect?: (id: number) => void;
  register: (id: number, marker: L.Marker | null) => void;
}) {
  const icon = useMemo(
    () =>
      L.divIcon({
        className: 'flex items-center justify-center',
        html: `<div class="stadium-marker-pin ${point.live ? 'is-live' : ''}">
          <span class="${point.live ? 'live-pulse' : 'inline-block w-2 h-2 rounded-full bg-slate-500'}"></span>
          <span>${escapeHtml(point.label)}</span>
        </div>`,
        iconSize: [150, 30],
        iconAnchor: [75, 15],
      }),
    [point.label, point.live],
  );

  return (
    <Marker
      position={[point.lat, point.lng]}
      icon={icon}
      ref={(marker) => register(point.id, marker)}
      eventHandlers={{ click: () => onSelect?.(point.id) }}
    >
      <Popup offset={[0, -12]}>{point.popup}</Popup>
    </Marker>
  );
}

/** Zooms the map to show every point whenever the set of points changes. */
function FitToPoints({ points }: { points: MapPoint[] }) {
  const map = useMap();
  const key = points.map((p) => p.id).join(',');

  useEffect(() => {
    if (points.length === 0) return;
    map.fitBounds(L.latLngBounds(points.map((p) => [p.lat, p.lng])), { padding: [40, 40], maxZoom: 7 });
    // Only refit when the set of points changes, not on every score update.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, key]);

  return null;
}

function FlyToSelected({ point, markers }: { point: MapPoint | undefined; markers: Map<number, L.Marker> }) {
  const map = useMap();
  const id = point?.id;
  const lat = point?.lat;
  const lng = point?.lng;

  useEffect(() => {
    if (id === undefined || lat === undefined || lng === undefined) return;
    map.flyTo([lat + 0.015, lng], 12, { duration: 1.5 });
    markers.get(id)?.openPopup();
  }, [map, markers, id, lat, lng]);

  return null;
}

export function StadiumMap({ title, points, selectedId, onSelect }: StadiumMapProps) {
  const markers = useRef(new Map<number, L.Marker>()).current;
  const register = (id: number, marker: L.Marker | null) => {
    if (marker) markers.set(id, marker);
    else markers.delete(id);
  };
  const selected = points.find((p) => p.id === selectedId);

  return (
    <div className="relative w-full h-full min-h-[420px] rounded-xl overflow-hidden card">
      <div className="absolute top-3 left-3 z-[1000] bg-[#0d1422] px-3 py-1.5 rounded-lg border border-slate-800 text-xs font-mono text-slate-200">
        <span>{title}</span>
      </div>

      <MapContainer
        center={[46, -1.5]}
        zoom={5}
        zoomControl={false}
        className="w-full h-full min-h-[420px]"
      >
        <TileLayer
          url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
          maxZoom={16}
          attribution="Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ"
        />
        <ZoomControl position="topright" />
        {points.map((point) => (
          <PointMarker key={point.id} point={point} onSelect={onSelect} register={register} />
        ))}
        <FitToPoints points={points} />
        <FlyToSelected point={selected} markers={markers} />
      </MapContainer>
    </div>
  );
}
