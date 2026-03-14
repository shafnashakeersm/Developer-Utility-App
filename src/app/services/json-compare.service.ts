import { Injectable } from '@angular/core';

export interface DiffItem {
  type: 'added' | 'removed' | 'unchanged' | 'modified';
  key: string;
  value: any;
  path: string;
}

@Injectable({
  providedIn: 'root'
})
export class JsonCompareService {

  formatJson(json: string): string {
    try {
      const obj = JSON.parse(json);
      return JSON.stringify(obj, null, 2);
    } catch (e) {
      return json;
    }
  }

  validateJson(json: string): boolean {
    try {
      JSON.parse(json);
      return true;
    } catch (e) {
      return false;
    }
  }

  compareJson(oldJson: string, newJson: string): DiffItem[] {
    try {
      const obj1 = JSON.parse(oldJson);
      const obj2 = JSON.parse(newJson);
      const diffs: DiffItem[] = [];
      this.recursiveCompare(obj1, obj2, '', diffs);
      return diffs;
    } catch (e) {
      return [];
    }
  }

  private recursiveCompare(obj1: any, obj2: any, path: string, diffs: DiffItem[]) {
    const keys1 = Object.keys(obj1 || {});
    const keys2 = Object.keys(obj2 || {});
    const allKeys = Array.from(new Set([...keys1, ...keys2]));

    for (const key of allKeys) {
      const currentPath = path ? `${path}.${key}` : key;
      const val1 = obj1?.[key];
      const val2 = obj2?.[key];

      if (!(key in (obj2 || {}))) {
        diffs.push({ type: 'removed', key, value: val1, path: currentPath });
      } else if (!(key in (obj1 || {}))) {
        diffs.push({ type: 'added', key, value: val2, path: currentPath });
      } else if (typeof val1 === 'object' && typeof val2 === 'object' && val1 !== null && val2 !== null) {
        this.recursiveCompare(val1, val2, currentPath, diffs);
      } else if (val1 !== val2) {
        diffs.push({ type: 'modified', key, value: val2, path: currentPath });
      } else {
        diffs.push({ type: 'unchanged', key, value: val1, path: currentPath });
      }
    }
  }

  generateDiffHtml(oldJson: string, newJson: string): string {
    try {
      const obj1 = JSON.parse(oldJson);
      const obj2 = JSON.parse(newJson);
      return this.renderObject(obj1, obj2);
    } catch (e) {
      return '<span class="error">Invalid JSON input</span>';
    }
  }

  private renderObject(obj1: any, obj2: any): string {
    const keys1 = Object.keys(obj1 || {});
    const keys2 = Object.keys(obj2 || {});
    const allKeys = Array.from(new Set([...keys1, ...keys2])).sort();

    let html = '{<br>';
    allKeys.forEach((key, index) => {
      const val1 = obj1?.[key];
      const val2 = obj2?.[key];
      const isLast = index === allKeys.length - 1;
      const comma = isLast ? '' : ',';

      if (!(key in (obj2 || {}))) {
        html += `<span class="removed">  "${key}": ${JSON.stringify(val1)}${comma}</span><br>`;
      } else if (!(key in (obj1 || {}))) {
        html += `<span class="added">  "${key}": ${JSON.stringify(val2)}${comma}</span><br>`;
      } else if (typeof val1 === 'object' && typeof val2 === 'object' && val1 !== null && val2 !== null) {
        html += `  "${key}": ${this.renderObject(val1, val2)}${comma}<br>`;
      } else if (val1 !== val2) {
        html += `<span class="removed">  "${key}": ${JSON.stringify(val1)}${comma}</span><br>`;
        html += `<span class="added">  "${key}": ${JSON.stringify(val2)}${comma}</span><br>`;
      } else {
        html += `  "${key}": ${JSON.stringify(val1)}${comma}<br>`;
      }
    });
    html += '}';
    return html;
  }
}
