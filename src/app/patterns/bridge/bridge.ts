import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { PatternShell } from '../../shared/pattern-shell/pattern-shell';
import { CodeBlock } from '../../shared/code-block/code-block';
import { Tv, Radio, RemoteControl, AdvancedRemote, Device } from './bridge-devices';

type DeviceKey = 'tv' | 'radio';
type RemoteKey = 'basic' | 'advanced';

@Component({
  selector: 'app-bridge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PatternShell, CodeBlock, TranslocoPipe],
  template: `
    <app-pattern-shell icon="🌉" name="Bridge" category="Estructural" i18nKey="bridge">

      <div demo>
        <div class="selectors">
          <div class="group">
            <span class="lbl">{{ 'bridge.demo.device' | transloco }}</span>
            <div class="btn-row">
              @for (d of deviceOpts; track d.key) {
                <button [class.active]="deviceKey() === d.key" (click)="selectDevice(d.key)">
                  {{ d.icon }} {{ d.labelKey | transloco }}
                </button>
              }
            </div>
          </div>
          <div class="group">
            <span class="lbl">{{ 'bridge.demo.remote' | transloco }}</span>
            <div class="btn-row">
              @for (r of remoteOpts; track r.key) {
                <button [class.active]="remoteKey() === r.key" (click)="remoteKey.set(r.key)">
                  {{ r.labelKey | transloco }}
                </button>
              }
            </div>
          </div>
        </div>

        <div class="stage">
          <div class="screen" [class.on]="st().on">
            <span class="device-name">{{ st().name }}</span>
            @if (st().on) {
              <div class="meters">
                <span>🔊 {{ st().vol }}%</span>
                <span>📺 {{ 'bridge.demo.channel' | transloco }} {{ st().ch }}</span>
              </div>
            } @else {
              <span class="off">⏻ {{ 'bridge.demo.off' | transloco }}</span>
            }
          </div>

          <div class="remote-panel">
            <p class="remote-name">
              @if (remoteKey() === 'advanced') {
                ⭐ {{ 'bridge.demo.remoteAdvanced' | transloco }}
              } @else {
                {{ 'bridge.demo.remoteBasic' | transloco }}
              }
            </p>
            <button (click)="act('togglePower')">⏻ {{ 'bridge.demo.power' | transloco }}</button>
            <div class="row2">
              <button (click)="act('channelDown')">{{ 'bridge.demo.channel' | transloco }} ▼</button>
              <button (click)="act('channelUp')">{{ 'bridge.demo.channel' | transloco }} ▲</button>
            </div>
            <div class="row2">
              <button (click)="act('volumeDown')">{{ 'bridge.demo.volume' | transloco }} ▼</button>
              <button (click)="act('volumeUp')">{{ 'bridge.demo.volume' | transloco }} ▲</button>
            </div>
            @if (remoteKey() === 'advanced') {
              <button class="mute-btn" (click)="act('mute')">🔇 {{ 'bridge.demo.mute' | transloco }}</button>
            }
          </div>
        </div>

        <p class="hint" [innerHTML]="'bridge.demo.hint' | transloco"></p>
      </div>

      <div code>
        <app-code-block title="bridge-devices.ts" [code]="devCode" />
        <app-code-block [title]="'bridge.demo.usageTitle' | transloco" [code]="useCode" />
      </div>
    </app-pattern-shell>
  `,
  styles: [`
    .selectors { display: flex; gap: 2rem; flex-wrap: wrap; margin-bottom: 1.5rem; }
    .group { display: flex; flex-direction: column; gap: 0.4rem; }
    .lbl { font-size: 0.82rem; color: var(--text-dim); }
    .btn-row { display: flex; gap: 0.5rem; }
    .btn-row button { padding: 0.3rem 0.85rem; border: 1px solid var(--border); border-radius: 6px; background: var(--bg-elev); cursor: pointer; }
    .btn-row button.active { background: var(--accent); color: #fff; border-color: var(--accent); }
    .stage { display: flex; gap: 2rem; flex-wrap: wrap; align-items: flex-start; margin-bottom: 1.5rem; }
    .screen { width: 200px; height: 120px; border: 2px solid var(--border); border-radius: 10px; background: #111; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.6rem; transition: border-color 0.3s, background 0.3s; }
    .screen.on { background: #0d1f0d; border-color: var(--good); }
    .device-name { font-size: 0.75rem; color: var(--text-dim); text-transform: uppercase; letter-spacing: 0.08em; }
    .meters { display: flex; gap: 1rem; color: var(--good); font-size: 0.9rem; }
    .off { color: #555; font-size: 0.85rem; }
    .remote-panel { display: flex; flex-direction: column; gap: 0.5rem; min-width: 155px; }
    .remote-name { margin: 0 0 0.25rem; font-size: 0.8rem; color: var(--accent); font-weight: 600; }
    .remote-panel button { padding: 0.35rem 1rem; border: 1px solid var(--border); border-radius: 6px; background: var(--bg-elev); cursor: pointer; }
    .mute-btn { color: #e0a83a; border-color: #e0a83a !important; }
    .row2 { display: flex; gap: 0.5rem; }
    .row2 button { flex: 1; }
    .hint { font-size: 0.84rem; color: var(--text-dim); max-width: 500px; }
  `],
})
export default class BridgePage {
  private readonly tv    = new Tv();
  private readonly radio = new Radio();

  protected readonly deviceKey = signal<DeviceKey>('tv');
  protected readonly remoteKey = signal<RemoteKey>('basic');

  protected readonly deviceOpts = [
    { key: 'tv'    as const, icon: '📺', labelKey: 'bridge.demo.tv'    },
    { key: 'radio' as const, icon: '📻', labelKey: 'bridge.demo.radio' },
  ];
  protected readonly remoteOpts = [
    { key: 'basic'    as const, labelKey: 'bridge.demo.remoteBasic'    },
    { key: 'advanced' as const, labelKey: 'bridge.demo.remoteAdvanced' },
  ];

  protected readonly st = signal({ name: 'TV', on: false, vol: 40, ch: 1 });

  private get device(): Device {
    return this.deviceKey() === 'tv' ? this.tv : this.radio;
  }
  private get remote(): RemoteControl {
    return this.remoteKey() === 'advanced'
      ? new AdvancedRemote(this.device)
      : new RemoteControl(this.device);
  }

  protected selectDevice(key: DeviceKey): void {
    this.deviceKey.set(key);
    this.sync();
  }

  protected act(action: string): void {
    const r = this.remote as AdvancedRemote;
    switch (action) {
      case 'togglePower': r.togglePower(); break;
      case 'volumeDown':  r.volumeDown();  break;
      case 'volumeUp':    r.volumeUp();    break;
      case 'channelDown': r.channelDown(); break;
      case 'channelUp':   r.channelUp();   break;
      case 'mute':        r.mute();        break;
    }
    this.sync();
  }

  private sync(): void {
    const d = this.device;
    this.st.set({ name: d.name, on: d.isEnabled(), vol: d.getVolume(), ch: d.getChannel() });
  }

  protected readonly devCode = `interface Device {
  isEnabled(): boolean;
  enable(): void; disable(): void;
  getVolume(): number; setVolume(v: number): void;
  getChannel(): number; setChannel(ch: number): void;
}

class Tv    implements Device { /* ... */ }
class Radio implements Device { /* ... */ }

// Abstraction — references Device, not Tv or Radio.
class RemoteControl {
  constructor(protected device: Device) {}
  togglePower() { /* delegates to device */ }
  volumeDown()  { this.device.setVolume(this.device.getVolume() - 10); }
}

// Refined abstraction — extends remote without touching devices.
class AdvancedRemote extends RemoteControl {
  mute() { this.device.setVolume(0); }
}`;

  protected readonly useCode = `// Bridge: pair any abstraction with any implementation at runtime.

const tv    = new Tv();
const radio = new Radio();

const basic    = new RemoteControl(tv);      // TV + basic remote
const advanced = new AdvancedRemote(radio);  // Radio + advanced remote

basic.togglePower();   // delegates to Tv
advanced.mute();       // delegates to Radio — no Tv code touched`;
}
