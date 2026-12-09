import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
    NovaHomeComponent,
    WorkspaceDashboardRailsComponent,
} from '@iptvnator/workspace/dashboard/feature';
import { NovaPhoneModeService } from '@iptvnator/workspace/shell/util';

/** Dashboard route: NOVA Home on the phone shell, the original rails elsewhere. */
@Component({
    selector: 'app-nova-dashboard-route',
    imports: [NovaHomeComponent, WorkspaceDashboardRailsComponent],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        @if (nova.active()) {
            <app-nova-home />
        } @else {
            <lib-workspace-dashboard-rails />
        }
    `,
    styles: ':host { display: block; height: 100%; }',
})
export class NovaDashboardRouteComponent {
    readonly nova = inject(NovaPhoneModeService);
}
