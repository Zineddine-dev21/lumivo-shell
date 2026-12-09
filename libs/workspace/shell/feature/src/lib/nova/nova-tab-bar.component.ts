import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map, startWith } from 'rxjs';
import { Store } from '@ngrx/store';
import { selectAllPlaylistsMeta } from '@iptvnator/m3u-state';

interface NovaTab {
    id: 'home' | 'channels' | 'favorites' | 'settings';
    label: string;
    icon: string;
    link: string[];
    match: (url: string) => boolean;
}

/** NOVA phone bottom navigation: Home, Channels, Favorites, Settings. */
@Component({
    selector: 'app-nova-tab-bar',
    imports: [MatIcon, RouterLink],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <nav class="nova-tabs" aria-label="Main">
            @for (tab of tabs(); track tab.id) {
                <a
                    class="nova-tab"
                    [routerLink]="tab.link"
                    [class.is-active]="active() === tab.id"
                    [attr.aria-current]="active() === tab.id ? 'page' : null"
                >
                    <mat-icon aria-hidden="true">{{ tab.icon }}</mat-icon>
                    <span>{{ tab.label }}</span>
                </a>
            }
        </nav>
    `,
    styles: `
        :host { display: block; }
        .nova-tabs {
            display: flex;
            height: calc(64px + env(safe-area-inset-bottom, 0px));
            padding-bottom: env(safe-area-inset-bottom, 0px);
            background: var(--nova-nav, #0f1116);
            border-top: 1px solid var(--nova-line, rgba(255, 255, 255, 0.06));
        }
        .nova-tab {
            flex: 1;
            min-width: 0;
            min-height: 44px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 2px;
            color: var(--nova-muted, #9aa0ad);
            text-decoration: none;
            font: 600 11px/1 var(--app-font-family, Inter, sans-serif);
            -webkit-tap-highlight-color: transparent;
        }
        .nova-tab mat-icon { width: 24px; height: 24px; font-size: 24px; }
        .nova-tab.is-active { color: var(--nova-gold, #ffb547); }
    `,
})
export class NovaTabBarComponent {
    private readonly router = inject(Router);
    private readonly playlists = inject(Store).selectSignal(selectAllPlaylistsMeta);
    private readonly url = toSignal(
        this.router.events.pipe(
            filter((e) => e instanceof NavigationEnd),
            map(() => this.router.url),
            startWith(this.router.url)
        ),
        { initialValue: this.router.url }
    );

    /** Channels opens the first playlist (or the playlists list when none). */
    private readonly channelsLink = computed<string[]>(() => {
        const first = this.playlists()[0];
        if (!first) return ['/workspace', 'sources'];
        if (first.serverUrl) return ['/workspace', 'xtreams', first._id, 'live'];
        if (first.macAddress) return ['/workspace', 'stalker', first._id, 'itv'];
        return ['/workspace', 'playlists', first._id];
    });

    readonly tabs = computed<NovaTab[]>(() => [
        { id: 'home', label: 'Home', icon: 'home', link: ['/workspace', 'dashboard'],
          match: (u) => u.startsWith('/workspace/dashboard') },
        { id: 'channels', label: 'Channels', icon: 'live_tv', link: this.channelsLink(),
          match: (u) => /^\/workspace\/(playlists|xtreams|stalker|sources)/.test(u) },
        { id: 'favorites', label: 'Favorites', icon: 'favorite', link: ['/workspace', 'global-favorites'],
          match: (u) => /^\/workspace\/global-(favorites|recent)/.test(u) },
        { id: 'settings', label: 'Settings', icon: 'settings', link: ['/workspace', 'settings'],
          match: (u) => u.startsWith('/workspace/settings') },
    ]);

    readonly active = computed(
        () => this.tabs().find((t) => t.match(this.url()))?.id ?? null
    );
}
