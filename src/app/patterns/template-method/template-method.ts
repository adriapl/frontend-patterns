import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { PatternShell } from '../../shared/pattern-shell/pattern-shell';
import { CodeBlock } from '../../shared/code-block/code-block';
import { EXPORTERS, SAMPLE_DATA, ReportExporter } from './template-method-exporters';

@Component({
  selector: 'app-template-method',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PatternShell, CodeBlock, TranslocoPipe],
  template: `
    <app-pattern-shell icon="📋" name="Template Method" category="De comportamiento" i18nKey="template-method">

      <div demo>
        <div class="toolbar">
          <span class="lbl">{{ 'template-method.demo.format' | transloco }}</span>
          <div class="btn-row">
            @for (exp of exporters; track exp.format) {
              <button [class.active]="selected().format === exp.format" (click)="select(exp)">{{ exp.label }}</button>
            }
          </div>
        </div>

        <div class="data-preview">
          <h4>{{ 'template-method.demo.input' | transloco }}</h4>
          <table>
            <thead>
              <tr>@for (k of fields; track k) { <th>{{ k }}</th> }</tr>
            </thead>
            <tbody>
              @for (row of sampleData; track row['id']) {
                <tr>@for (k of fields; track k) { <td>{{ row[k] }}</td> }</tr>
              }
            </tbody>
          </table>
        </div>

        <div class="output">
          <h4>{{ 'template-method.demo.output' | transloco }} ({{ selected().label }})</h4>
          <pre>{{ result() }}</pre>
        </div>

        <p class="hint" [innerHTML]="'template-method.demo.hint' | transloco"></p>
      </div>

      <div code>
        <app-code-block title="template-method-exporters.ts" [code]="tmCode" />
        <app-code-block [title]="'template-method.demo.usageTitle' | transloco" [code]="useCode" />
      </div>
    </app-pattern-shell>
  `,
  styles: [`
    .toolbar { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; margin-bottom: 1.25rem; }
    .lbl { font-size: 0.85rem; color: var(--text-dim); }
    .btn-row { display: flex; gap: 0.5rem; }
    .btn-row button { padding: 0.3rem 1rem; border: 1px solid var(--border); border-radius: 6px; background: var(--bg-elev); cursor: pointer; }
    .btn-row button.active { background: var(--accent); color: #fff; border-color: var(--accent); }
    .data-preview { margin-bottom: 1.25rem; }
    h4 { margin: 0 0 0.6rem; font-size: 0.88rem; }
    table { border-collapse: collapse; font-size: 0.85rem; }
    th, td { border: 1px solid var(--border); padding: 0.3rem 0.7rem; text-align: left; }
    th { background: var(--bg-elev); }
    .output { background: var(--bg-elev); border: 1px solid var(--border); border-radius: 8px; padding: 0.9rem; margin-bottom: 1rem; }
    pre { margin: 0; font-size: 0.83rem; white-space: pre; overflow-x: auto; }
    .hint { font-size: 0.84rem; color: var(--text-dim); }
  `],
})
export default class TemplateMethodPage {
  protected readonly exporters  = EXPORTERS;
  protected readonly sampleData = SAMPLE_DATA;
  protected readonly fields     = Object.keys(SAMPLE_DATA[0]);

  protected readonly selected = signal<ReportExporter>(EXPORTERS[0]);
  protected readonly result   = signal(EXPORTERS[0].export(SAMPLE_DATA));

  protected select(exp: ReportExporter): void {
    this.selected.set(exp);
    this.result.set(exp.export(SAMPLE_DATA));
  }

  protected readonly tmCode = `abstract class ReportExporter {
  // Template method — skeleton is fixed by convention; subclasses override steps.
  export(data: Row[]): string {
    const header = this.buildHeader(Object.keys(data[0]));
    const rows   = data.map(row => this.buildRow(row));
    const footer = this.buildFooter(data.length);    // optional hook
    return this.assemble(header, rows, footer);
  }

  // Primitive operations — subclasses define these.
  protected abstract buildHeader(fields: string[]): string;
  protected abstract buildRow(row: Row): string;
  protected buildFooter(_count: number): string { return ''; } // hook with default
  protected abstract assemble(h: string, rows: string[], footer: string): string;
}

// Each subclass only overrides the steps that differ.
class CsvExporter extends ReportExporter { /* ... */ }
class JsonExporter extends ReportExporter { /* ... */ }
class HtmlExporter extends ReportExporter { /* ... */ }`;

  protected readonly useCode = `// All exporters share the same export() algorithm —
// only the formatting steps differ between subclasses.

const csv  = new CsvExporter();
const json = new JsonExporter();
const html = new HtmlExporter();

csv.export(data);   // id,name,role\\n"1","Alice","Dev"\\n# 3 rows
json.export(data);  // [\\n  {"id":1,"name":"Alice"},...\\n]
html.export(data);  // <table>...</table>

// Adding a new format = new subclass, no changes to base class.`;
}
