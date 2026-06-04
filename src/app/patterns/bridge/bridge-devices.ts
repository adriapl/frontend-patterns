export interface Device {
  readonly name: string;
  isEnabled(): boolean;
  enable(): void;
  disable(): void;
  getVolume(): number;
  setVolume(v: number): void;
  getChannel(): number;
  setChannel(ch: number): void;
}

export class Tv implements Device {
  readonly name = 'TV';
  private on = false;
  private volume = 40;
  private channel = 1;
  isEnabled(): boolean { return this.on; }
  enable(): void { this.on = true; }
  disable(): void { this.on = false; }
  getVolume(): number { return this.volume; }
  setVolume(v: number): void { this.volume = Math.max(0, Math.min(100, v)); }
  getChannel(): number { return this.channel; }
  setChannel(ch: number): void { this.channel = Math.max(1, Math.min(99, ch)); }
}

export class Radio implements Device {
  readonly name = 'Radio';
  private on = false;
  private volume = 60;
  private channel = 88;
  isEnabled(): boolean { return this.on; }
  enable(): void { this.on = true; }
  disable(): void { this.on = false; }
  getVolume(): number { return this.volume; }
  setVolume(v: number): void { this.volume = Math.max(0, Math.min(100, v)); }
  getChannel(): number { return this.channel; }
  setChannel(ch: number): void { this.channel = Math.max(88, Math.min(108, ch)); }
}

// Abstraction — delegates all work to the Device interface.
// It knows nothing about Tv or Radio.
export class RemoteControl {
  constructor(protected readonly device: Device) {}

  togglePower(): void {
    if (this.device.isEnabled()) this.device.disable();
    else this.device.enable();
  }
  volumeDown(): void { this.device.setVolume(this.device.getVolume() - 10); }
  volumeUp(): void { this.device.setVolume(this.device.getVolume() + 10); }
  channelDown(): void { this.device.setChannel(this.device.getChannel() - 1); }
  channelUp(): void { this.device.setChannel(this.device.getChannel() + 1); }
}

// Refined abstraction — extends the base remote without touching Device.
export class AdvancedRemote extends RemoteControl {
  mute(): void { this.device.setVolume(0); }
}
