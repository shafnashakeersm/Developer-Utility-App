import { Injectable } from '@angular/core';

export interface ImageMetrics {
  width: number;
  height: number;
  dominantColor: string;
  pixels?: Uint8ClampedArray;
}

export interface ComparisonResult {
  similarity: number;
  colorDifference: number;
  dimensionMismatch: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ImageCompareService {

  async getImageMetrics(imageUrl: string): Promise<ImageMetrics> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'Anonymous';
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject('Could not get canvas context');
          return;
        }

        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const pixels = imageData.data;
        const dominantColor = this.calculateDominantColor(pixels);

        resolve({
          width: img.width,
          height: img.height,
          dominantColor,
          pixels
        });
      };
      img.onerror = () => reject('Could not load image');
      img.src = imageUrl;
    });
  }

  compareImages(img1: ImageMetrics, img2: ImageMetrics): ComparisonResult {
    const dimensionMismatch = img1.width !== img2.width || img1.height !== img2.height;
    
    let similarity = 0;
    if (!dimensionMismatch && img1.pixels && img2.pixels) {
      similarity = this.calculatePixelSimilarity(img1.pixels, img2.pixels);
    }

    const colorDifference = this.calculateColorDifference(img1.dominantColor, img2.dominantColor);

    return {
      similarity,
      colorDifference,
      dimensionMismatch
    };
  }

  private calculateDominantColor(pixels: Uint8ClampedArray): string {
    let r = 0, g = 0, b = 0;
    const step = 40; 
    let sampledCount = 0;

    for (let i = 0; i < pixels.length; i += step) {
      r += pixels[i];
      g += pixels[i + 1];
      b += pixels[i + 2];
      sampledCount++;
    }

    r = Math.round(r / sampledCount);
    g = Math.round(g / sampledCount);
    b = Math.round(b / sampledCount);

    return `rgb(${r}, ${g}, ${b})`;
  }

  private calculatePixelSimilarity(p1: Uint8ClampedArray, p2: Uint8ClampedArray): number {
    let diff = 0;
    const length = Math.min(p1.length, p2.length);
    const step = 400; 
    let sampledCount = 0;

    for (let i = 0; i < length; i += step) {
      const rDiff = Math.abs(p1[i] - p2[i]);
      const gDiff = Math.abs(p1[i + 1] - p2[i + 1]);
      const bDiff = Math.abs(p1[i + 2] - p2[i + 2]);
      
      diff += (rDiff + gDiff + bDiff) / (255 * 3);
      sampledCount++;
    }

    const avgDiff = diff / sampledCount;
    return Math.max(0, (1 - avgDiff) * 100);
  }

  private calculateColorDifference(c1: string, c2: string): number {
    const rgb1 = this.parseRgb(c1);
    const rgb2 = this.parseRgb(c2);

    const rDiff = Math.abs(rgb1.r - rgb2.r);
    const gDiff = Math.abs(rgb1.g - rgb2.g);
    const bDiff = Math.abs(rgb1.b - rgb2.b);

    return Math.round(((rDiff + gDiff + bDiff) / (255 * 3)) * 100);
  }

  private parseRgb(rgb: string): { r: number, g: number, b: number } {
    const match = rgb.match(/\d+/g);
    if (!match) return { r: 0, g: 0, b: 0 };
    return {
      r: parseInt(match[0]),
      g: parseInt(match[1]),
      b: parseInt(match[2])
    };
  }
}
