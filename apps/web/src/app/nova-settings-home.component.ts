import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { Router } from '@angular/router';
import { NovaPhoneModeService } from '@iptvnator/workspace/shell/util';

interface NovaSettingsRow {
    icon: string;
    label: string;
    hint: string;
    path: string[];
}

/**
 * NOVA phone Settings home: a plain list that opens the existing settings
 * sections. Outside phone mode it forwards to the original first section.
 */
@Component({
    selector: 'app-nova-settings-home',
    imports: [MatIcon],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <div class="ns">
            <h1>Settings</h1>
            <div class="ns-list">
                @for (row of rows; track row.label) {
                    <button type="button" class="ns-row" (click)="open(row)">
                        <span class="ns-ico"><mat-icon>{{ row.icon }}</mat-icon></span>
                        <span class="ns-meta">
                            <span class="ns-name">{{ row.label }}</span>
                            <span class="ns-sub">{{ row.hint }}</span>
                        </span>
                        <mat-icon class="ns-chev" aria-hidden="true">chevron_right</mat-icon>
                    </button>
                }
            </div>
        </div>
    `,
    styles: `
        :host { display: block; }
        .ns {
            min-height: calc(100dvh - 64px - env(safe-area-inset-bottom, 0px));
            padding: calc(env(safe-area-inset-top, 0px) + 12px) 16px 24px;
            background: var(--nova-ink, #0a0b0f);
            color: var(--nova-text, #f4f5f7);
            font-family: var(--app-font-family, Inter, sans-serif);
        }
        h1 { margin: 0; min-height: 52px; display: flex; align-items: center; font-size: 28px; font-weight: 700; letter-spacing: -0.02em; }
        .ns-list { display: flex; flex-direction: column; gap: 8px; margin-top: 8px; }
        .ns-row { display: flex; align-items: center; gap: 12px; min-height: 64px; padding: 10px 12px; border: 0; border-radius: 14px; background: var(--nova-surface, #14161c); color: inherit; font: inherit; text-align: left; cursor: pointer; -webkit-tap-highlight-color: transparent; }
        .ns-ico { width: 40px; height: 40px; flex: none; display: grid; place-items: center; border-radius: 12px; background: var(--nova-raised, #1f232c); color: var(--nova-gold, #ffb547); }
        .ns-meta { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
        .ns-name { font-size: 15px; font-weight: 600; }
        .ns-sub { font-size: 12.5px; color: var(--nova-muted, #9aa0ad); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .ns-chev { color: var(--nova-muted, #9aa0ad); }
    `,
})
export class NovaSettingsHomeComponent {
    private readonly router = inject(Router);
    private readonly nova = inject(NovaPhoneModeService);

    readonly rows: NovaSettingsRow[] = [
        { icon: 'playlist_play', label: 'Playlists', hint: 'Add, edit, refresh or remove', path: ['/workspace', 'sources'] },
        { icon: 'tune', label: 'General', hint: 'Language and startup', path: ['/workspace', 'settings', 'general'] },
        { icon: 'play_circle', label: 'Playback', hint: 'Player, background play, external app', path: ['/workspace', 'settings', 'playback'] },
        { icon: 'palette', label: 'Appearance', hint: 'Theme and look', path: ['/workspace', 'settings', 'appearance'] },
        { icon: 'event_note', label: 'Programme guide', hint: 'Show what is on now', path: ['/workspace', 'settings', 'epg'] },
        { icon: 'lock', label: 'Parental lock', hint: 'PIN and locked groups', path: ['/workspace', 'settings', 'parental'] },
        { icon: 'backup', label: 'Backup and data', hint: 'Export and restore', path: ['/workspace', 'settings', 'backup'] },
        { icon: 'devices', label: 'Connect a library', hint: 'Pair with a hosted library', path: ['/workspace', 'settings', 'server'] },
        { icon: 'info', label: 'About', hint: 'Version and licences', path: ['/workspace', 'settings', 'about'] },
    ];

    constructor() {
        // Not the phone shell: keep the original behaviour (first section).
        queueMicrotask(() => {
            if (!this.nova.active()) {
                void this.router.navigate(['/workspace', 'settings', 'general'], {
                    replaceUrl: true,
                });
            }
        });
    }

    open(row: NovaSettingsRow): void {
        void this.router.navigate(row.path);
    }
}
