// This file exists for TypeScript module resolution.
// React Native's Metro bundler will use MapView.native.tsx or MapView.web.tsx based on platform.
import RNMapView, {
  Marker as RNMarker,
  Polyline as RNPolyline,
  PROVIDER_DEFAULT as RN_PROVIDER,
} from "react-native-maps";

export const MapView = RNMapView;
export const Marker = RNMarker;
export const Polyline = RNPolyline;
export const PROVIDER_DEFAULT = RN_PROVIDER;
