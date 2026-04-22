import { Landmark } from '../pose-detection/types';

export interface ProjectedPoint {
  x: number;
  y: number;
}

// Maps landmark coords (normalized 0-1 relative to image) to screen pixels.
// Uses BoxFit.cover math so the skeleton aligns with the camera preview.
// For simulation frames, imageWidth=1 and imageHeight=1, so coords are already screen-space 0-1.
export function projectLandmark(
  lm: Landmark,
  screenWidth: number,
  screenHeight: number,
  imageWidth: number,
  imageHeight: number,
): ProjectedPoint {
  if (imageWidth === 1 && imageHeight === 1) {
    // Simulation: coords are already in [0,1] screen-space
    return { x: lm.x * screenWidth, y: lm.y * screenHeight };
  }

  // Real camera: cover-crop projection
  const scaleX = screenWidth / imageWidth;
  const scaleY = screenHeight / imageHeight;
  const scale = Math.max(scaleX, scaleY);

  const offsetX = (imageWidth * scale - screenWidth) / 2;
  const offsetY = (imageHeight * scale - screenHeight) / 2;

  return {
    x: lm.x * imageWidth * scale - offsetX,
    y: lm.y * imageHeight * scale - offsetY,
  };
}
