import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ImageCompareService, ImageMetrics, ComparisonResult } from '../services/image-compare.service';

@Component({
  selector: 'app-image-comparison',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './image-comparison.html',
  styleUrls: ['./image-comparison.scss']
})
export class ImageComparisonComponent {
  imageLeft: string | null = null;
  imageRight: string | null = null;
  figmaUrl: string = '';
  
  metricsLeft: ImageMetrics | null = null;
  metricsRight: ImageMetrics | null = null;
  comparisonResult: ComparisonResult | null = null;
  
  isLoading = false;
  error: string | null = null;

  constructor(private imageService: ImageCompareService) {}

  onFileUpload(event: any, side: 'left' | 'right') {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (e: any) => {
        const url = e.target.result;
        if (side === 'left') {
          this.imageLeft = url;
          this.metricsLeft = await this.imageService.getImageMetrics(url);
        } else {
          this.imageRight = url;
          this.metricsRight = await this.imageService.getImageMetrics(url);
        }
        this.clearComparison();
      };
      reader.readAsDataURL(file);
    }
  }

  async loadFromFigma() {
    if (!this.figmaUrl) return;
    
    this.isLoading = true;
    this.error = null;
    try {
      // In a real scenario, this would involve Figma API. 
      // For this utility, we treat it as an image URL or use a placeholder if it's a figma.com link
      // For demo purposes, we'll try to load it directly as an image URL
      this.imageRight = this.figmaUrl;
      this.metricsRight = await this.imageService.getImageMetrics(this.figmaUrl);
      this.clearComparison();
    } catch (e) {
      this.error = 'Failed to load image from URL. Ensure it is a direct image link and CORS is enabled.';
    } finally {
      this.isLoading = false;
    }
  }

  clearComparison() {
    this.comparisonResult = null;
  }

  compareImages() {
    if (this.metricsLeft && this.metricsRight) {
      this.comparisonResult = this.imageService.compareImages(this.metricsLeft, this.metricsRight);
    }
  }

  reset() {
    this.imageLeft = null;
    this.imageRight = null;
    this.figmaUrl = '';
    this.metricsLeft = null;
    this.metricsRight = null;
    this.comparisonResult = null;
    this.error = null;
  }
}
