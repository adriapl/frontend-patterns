export type Row = Record<string, string | number>;

// Abstract class — defines the template method and primitive operations.
export abstract class ReportExporter {
  readonly abstract label: string;
  readonly abstract format: string;

  // Template method — skeleton is fixed; steps are overridable.
  export(data: Row[]): string {
    if (!data.length) return this.empty();
    const fields = Object.keys(data[0]);
    const header  = this.buildHeader(fields);
    const rows    = data.map(row => this.buildRow(row, fields));
    const footer  = this.buildFooter(data.length);
    return this.assemble(header, rows, footer);
  }

  protected abstract buildHeader(fields: string[]): string;
  protected abstract buildRow(row: Row, fields: string[]): string;
  protected buildFooter(_count: number): string { return ''; }   // optional hook
  protected abstract assemble(header: string, rows: string[], footer: string): string;
  protected empty(): string { return '(no data)'; }
}

// Concrete subclasses — each overrides only the steps that differ.
export class CsvExporter extends ReportExporter {
  readonly label = 'CSV';
  readonly format = 'csv';
  protected buildHeader(fields: string[]): string { return fields.join(','); }
  protected buildRow(row: Row, fields: string[]): string {
    return fields.map(f => `"${row[f]}"`).join(',');
  }
  protected override buildFooter(count: number): string { return `# ${count} rows`; }
  protected assemble(h: string, rows: string[], footer: string): string {
    return [h, ...rows, footer].join('\n');
  }
}

export class JsonExporter extends ReportExporter {
  readonly label = 'JSON';
  readonly format = 'json';
  protected buildHeader(_: string[]): string { return '['; }
  protected buildRow(row: Row, _: string[]): string { return '  ' + JSON.stringify(row); }
  protected assemble(h: string, rows: string[], _: string): string {
    return h + '\n' + rows.join(',\n') + '\n]';
  }
}

export class HtmlExporter extends ReportExporter {
  readonly label = 'HTML';
  readonly format = 'html';
  protected buildHeader(fields: string[]): string {
    return `<table>\n  <thead><tr>${fields.map(f => `<th>${f}</th>`).join('')}</tr></thead>\n  <tbody>`;
  }
  protected buildRow(row: Row, fields: string[]): string {
    return `    <tr>${fields.map(f => `<td>${row[f]}</td>`).join('')}</tr>`;
  }
  protected override buildFooter(_: number): string { return '  </tbody>\n</table>'; }
  protected assemble(h: string, rows: string[], footer: string): string {
    return [h, ...rows, footer].join('\n');
  }
}

export const EXPORTERS: ReportExporter[] = [
  new CsvExporter(),
  new JsonExporter(),
  new HtmlExporter(),
];

export const SAMPLE_DATA: Row[] = [
  { id: 1, name: 'Alice',  role: 'Dev',      salary: 75000 },
  { id: 2, name: 'Bob',    role: 'Designer', salary: 68000 },
  { id: 3, name: 'Carol',  role: 'PM',       salary: 82000 },
];
