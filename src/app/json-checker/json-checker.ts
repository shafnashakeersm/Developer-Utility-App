import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { JsonCompareService } from '../services/json-compare.service';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-json-checker',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './json-checker.html',
  styleUrls: ['./json-checker.scss']
})
export class JsonCheckerComponent {
  jsonLeft: string = '';
  jsonRight: string = '';
  comparisonResult: SafeHtml | null = null;
  error: string | null = null;

  constructor(
    private jsonService: JsonCompareService,
    private sanitizer: DomSanitizer
  ) {}

  onFileUpload(event: any, side: 'left' | 'right') {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        if (side === 'left') {
          this.jsonLeft = e.target.result;
        } else {
          this.jsonRight = e.target.result;
        }
      };
      reader.readAsText(file);
    }
  }

  formatJson(side: 'left' | 'right') {
    if (side === 'left') {
      this.jsonLeft = this.jsonService.formatJson(this.jsonLeft);
    } else {
      this.jsonRight = this.jsonService.formatJson(this.jsonRight);
    }
  }

  clearInputs() {
    this.jsonLeft = '';
    this.jsonRight = '';
    this.comparisonResult = null;
    this.error = null;
  }

  compareJson() {
    this.error = null;
    if (!this.jsonService.validateJson(this.jsonLeft) || !this.jsonService.validateJson(this.jsonRight)) {
      this.error = 'One or both JSON inputs are invalid.';
      this.comparisonResult = null;
      return;
    }

    const diffHtml = this.jsonService.generateDiffHtml(this.jsonLeft, this.jsonRight);
    this.comparisonResult = this.sanitizer.bypassSecurityTrustHtml(diffHtml);
  }
}
