import { site } from "@/lib/site";

const { address } = site;

/** Itinéraire Google Maps vers le salon. */
export const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  `${address.street}, ${address.postalCode} ${address.city}`,
)}`;
