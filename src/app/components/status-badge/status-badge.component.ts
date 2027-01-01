import { Component, input } from '@angular/core';
import { RESERVATION_STATUS_LABELS, ReservationStatus } from '../../models/reservation';

@Component({
  selector: 'app-status-badge',
  imports: [],
  templateUrl: './status-badge.component.html',
  styleUrl: './status-badge.component.css'
})
export class StatusBadgeComponent {
  status = input.required<ReservationStatus>();
  labels = RESERVATION_STATUS_LABELS;
}
