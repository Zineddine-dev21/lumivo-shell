import { DOCUMENT } from '@angular/common';
import { Injectable, effect, inject, signal } from '@angular/core';
import { getAndroidShellControls } from '@iptvnator/services';

// Portrait phones, plus landscape phones (short window, wide but low).
const PHONE_QUERY =
    '(max-width: 640px), (orientation: landscape) and (max-height: 500px)';

/**
 * True when the NOVA phone interface should replace the desktop-style
 * workspace: the Android handheld shell on a phone-width window. TV and
 * wide windows never match, so the TV layout is untouched.
 * `?nova=1` forces it on in a plain browser (development preview only).
 */
@Injectable({ providedIn: 'root' })
export class NovaPhoneModeService {
    private readonly document = inject(DOCUMENT);
    private readonly forced = this.readForced();
    private readonly narrow = signal(false);
    readonly active = signal(false);

    constructor() {
        const win = this.document.defaultView;
        const mql = win?.matchMedia?.(PHONE_QUERY);
        const update = () => {
            this.narrow.set(!!mql?.matches);
            this.active.set(
                !!mql?.matches &&
                    (this.forced || getAndroidShellControls() !== undefined)
            );
        };
        update();
        mql?.addEventListener?.('change', update);
        // The shell bridge registers after the page starts: re-check for a
        // few seconds until it appears (a plain browser never gets one).
        let tries = 0;
        const poll = () => {
            update();
            if (!this.active() && !this.forced && ++tries < 40) {
                win?.setTimeout(poll, 250);
            }
        };
        win?.setTimeout(poll, 250);
        effect(() => {
            this.document.documentElement.classList.toggle(
                'nova-phone',
                this.active()
            );
        });
    }

    private readForced(): boolean {
        try {
            const search = this.document.defaultView?.location.search ?? '';
            if (/[?&]nova=1\b/.test(search)) {
                this.document.defaultView?.sessionStorage.setItem('nova', '1');
            }
            return this.document.defaultView?.sessionStorage.getItem('nova') === '1';
        } catch {
            return false;
        }
    }
}
