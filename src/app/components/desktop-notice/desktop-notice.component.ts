import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LogoComponent } from '../logo/logo.component';

@Component({
  selector: 'app-desktop-notice',
  imports: [RouterLink, LogoComponent],
  templateUrl: './desktop-notice.component.html',
  styleUrl: './desktop-notice.component.css'
})
export class DesktopNoticeComponent {

}
