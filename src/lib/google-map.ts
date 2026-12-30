import { useEffect, useRef, useState, type RefObject } from "react";

// The few parts of the Google Maps JavaScript API used here.
type LatLng = { lat: number; lng: number };
type Point = { x: number; y: number };
type GoogleMap = { fitBounds(bounds: object, padding: object): void; panBy(x: number, y: number): void };
type Overlay = {
  setMap(map: GoogleMap | null): void;
  getPanes(): { overlayMouseTarget: HTMLElement } | null;
  getProjection(): { fromLatLngToDivPixel(position: object): Point | null } | undefined;
  onAdd(): void;
  draw(): void;
  onRemove(): void;
};
type Maps = {
  Map: new (element: HTMLElement, options: object) => GoogleMap;
  LatLng: new (lat: number, lng: number) => object;
  LatLngBounds: new () => { extend(position: LatLng): void };
  OverlayView: (new () => Overlay) & { preventMapHitsAndGesturesFrom(element: Element): void };
};
type GoogleWindow = Window & { google?: { maps: Maps }; onKansueeMapReady?: () => void; gm_authFailure?: () => void };

let loading: Promise<Maps> | undefined;

function loadGoogleMaps(key: string) {
  loading ??= new Promise<Maps>((resolve, reject) => {
    const page = window as GoogleWindow;
    page.onKansueeMapReady = () => { if (page.google) resolve(page.google.maps); else reject(new Error("Google Maps did not start")); };
    const script = document.createElement("script");
    // region=IN shows borders the way Google shows them in India.
    script.src = `https://maps.googleapis.com/maps/api/js?${new URLSearchParams({ key, v: "weekly", loading: "async", region: "IN", language: "en", callback: "onKansueeMapReady" })}`;
    script.async = true;
    script.onerror = () => { loading = undefined; reject(new Error("Google Maps did not load")); };
    document.head.append(script);
  });
  return loading;
}

/**
 * Starts a Google map in `element` once `wanted` is true, showing every place.
 * `pane` is a layer that moves with the map, and `points` are the places' pixels in it.
 * `failed` is set when Google can't be reached or refuses the key.
 */
export function useGoogleMap(element: RefObject<HTMLElement | null>, key: string | undefined, wanted: boolean, places: readonly (LatLng & { id: string })[]) {
  const [pane, setPane] = useState<HTMLElement | null>(null);
  const [points, setPoints] = useState<Record<string, Point> | null>(null);
  const [failed, setFailed] = useState(false);
  const mapRef = useRef<GoogleMap | null>(null);

  useEffect(() => {
    const box = element.current;
    if (!key || !wanted || !box) return;
    let stopped = false;
    let overlay: Overlay | undefined;
    let resize: ResizeObserver | undefined;
    const page = window as GoogleWindow;
    page.gm_authFailure = () => { if (!stopped) setFailed(true); };

    loadGoogleMaps(key).then((maps) => {
      if (stopped) return;
      const map = new maps.Map(box, {
        center: places[0],
        zoom: 2,
        isFractionalZoomEnabled: true,
        restriction: { latLngBounds: { north: 84, south: -66, west: -180, east: 180 }, strictBounds: false },
        gestureHandling: "cooperative", // The page keeps scrolling normally over the map.
        zoomControl: true,
        zoomControlOptions: { position: 6 }, // Bottom left, clear of the pins.
        cameraControl: false,
        mapTypeControl: false,
        streetViewControl: false,
        clickableIcons: false,
      });
      mapRef.current = map;

      const bounds = new maps.LatLngBounds();
      places.forEach(({ lat, lng }) => bounds.extend({ lat, lng }));
      const fit = () => {
        const side = Math.min(80, box.clientWidth * 0.09);
        map.fitBounds(bounds, { top: side, right: side, bottom: side * 0.7, left: side });
      };
      let touched = false;
      box.addEventListener("pointerdown", () => { touched = true; }, { once: true });
      let width = box.clientWidth;
      resize = new ResizeObserver(() => {
        if (box.clientWidth === width || touched) return;
        width = box.clientWidth;
        fit();
      });
      resize.observe(box);
      fit();

      const layer = new maps.OverlayView();
      layer.onAdd = () => {
        const holder = document.createElement("div");
        layer.getPanes()?.overlayMouseTarget.append(holder);
        maps.OverlayView.preventMapHitsAndGesturesFrom(holder);
        setPane(holder);
      };
      layer.draw = () => {
        const projection = layer.getProjection();
        if (!projection) return;
        const next: Record<string, Point> = {};
        for (const { id, lat, lng } of places) {
          const point = projection.fromLatLngToDivPixel(new maps.LatLng(lat, lng));
          if (point) next[id] = { x: Math.round(point.x * 10) / 10, y: Math.round(point.y * 10) / 10 };
        }
        setPoints(next);
      };
      layer.onRemove = () => {};
      layer.setMap(map);
      overlay = layer;
    }).catch(() => { if (!stopped) setFailed(true); });

    return () => {
      stopped = true;
      resize?.disconnect();
      overlay?.setMap(null);
      mapRef.current = null;
      setPane(null);
      setPoints(null);
    };
  }, [element, key, wanted, places]);

  return { pane, points, failed, mapRef };
}
