export interface Car {
  VIN: string;
  Description: string;
  Make: string;
  Model: string;
  PhotosURLs: string[]; // normalize into array in UI
}
