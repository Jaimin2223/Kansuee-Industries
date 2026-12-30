export type SupplyLocation = {
  id: string;
  name: string;
  /** Shown as "Supply Location" in the popup. Replace the region with the exact address once it is confirmed. */
  supplyLocation: string;
  region: string;
  /** A point inside the region, as on the reference map. Use the exact place once it is confirmed. */
  lat: number;
  lng: number;
  /** The side of the pin the popup opens on, clear of the route, and how far along that edge (in %) the pin sits. */
  popup: { side: "above" | "below" | "left"; align: number };
};

// The office address published on kansuee.co.in.
export const manufacturingBase = {
  id: "ahmedabad",
  name: "Ahmedabad",
  company: "Kansuee Industries Pvt. Ltd.",
  address: "501/4, Near Blue Star, Tajpur, Sarkhej-Bavla Highway, Changodar, Ahmedabad 382213, Gujarat, India",
  lat: 23.02,
  lng: 72.57,
  popup: { side: "above", align: 50 },
} as const;

export const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${manufacturingBase.company}, ${manufacturingBase.address}`)}`;

// Add a line here to add a pin, its route and its popup.
export const supplyLocations: SupplyLocation[] = [
  { id: "canada", name: "Canada", supplyLocation: "Canada", region: "North America", lat: 51, lng: -85, popup: { side: "above", align: 40 } },
  { id: "united-kingdom", name: "United Kingdom", supplyLocation: "United Kingdom", region: "Europe", lat: 57, lng: -4, popup: { side: "left", align: 50 } },
  { id: "middle-east", name: "Middle East", supplyLocation: "Middle East", region: "Western Asia", lat: 30, lng: 48, popup: { side: "left", align: 50 } },
  { id: "southeast-asia", name: "Southeast Asia", supplyLocation: "Southeast Asia", region: "Asia", lat: 13, lng: 101, popup: { side: "above", align: 17 } },
  { id: "southern-africa", name: "Southern Africa", supplyLocation: "Southern Africa", region: "Africa", lat: -23, lng: 24, popup: { side: "left", align: 50 } },
  { id: "australia", name: "Australia", supplyLocation: "Australia", region: "Oceania", lat: -32, lng: 147, popup: { side: "left", align: 60 } },
];
