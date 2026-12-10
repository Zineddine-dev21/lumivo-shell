import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { Router } from '@angular/router';
import {
    DashboardDataService,
    DashboardFavoriteItem,
    GlobalRecentItem,
} from '@iptvnator/workspace/dashboard/data-access';
import { PlaylistMeta, playlistDisplayLabel } from '@iptvnator/shared/interfaces';
import { WORKSPACE_SHELL_ACTIONS } from '@iptvnator/workspace/shell/util';

/** NOVA phone Home: continue watching, live on favorites, your playlists. */
@Component({
    selector: 'app-nova-home',
    imports: [MatIcon],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './nova-home.component.html',
    styleUrl: './nova-home.component.scss',
})
export class NovaHomeComponent {
    private readonly data = inject(DashboardDataService);
    private readonly router = inject(Router);
    private readonly shellActions = inject(WORKSPACE_SHELL_ACTIONS);

    readonly playlists = this.data.recentPlaylists;
    readonly loaded = this.data.playlistsLoaded;
    readonly continueItems = computed(() =>
        this.data.continueWatchingItems().slice(0, 10)
    );
    readonly favoriteLive = computed(() =>
        this.data.globalFavoriteLiveItems().slice(0, 12)
    );
    readonly empty = computed(
        () => this.loaded() && this.playlists().length === 0
    );

    label(name?: string | null): string {
        return playlistDisplayLabel(name ?? '') || name || '';
    }

    kind(p: PlaylistMeta): string {
        return p.serverUrl ? 'Account login' : p.macAddress ? 'Portal' : 'Playlist';
    }

    initial(title?: string): string {
        return (title ?? '?').trim().charAt(0).toUpperCase();
    }

    openRecent(): void {
        void this.router.navigate(['/workspace', 'global-recent']);
    }

    resume(item: GlobalRecentItem): void {
        void this.router.navigate(this.data.getRecentItemLink(item), {
            state: this.data.getRecentItemDetailNavigationState(item),
        });
    }

    openFavorite(item: DashboardFavoriteItem): void {
        void this.router.navigate(this.data.getGlobalFavoriteLink(item), {
            state: this.data.getGlobalFavoriteNavigationState(item),
        });
    }

    openPlaylist(p: PlaylistMeta): void {
        void this.router.navigate(this.data.getPlaylistLink(p));
    }

    addPlaylist(): void {
        this.shellActions.openAddPlaylistDialog();
    }
}
