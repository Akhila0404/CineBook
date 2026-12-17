import { DBConnectionService } from './../../services/dbconnection.service';
import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-check-reservations',
  templateUrl: './check-reservations.component.html',
  styleUrls: ['./check-reservations.component.css']
})
export class CheckReservationsComponent implements OnInit {
  searchInput = '';
  reservations: any[] = [];
  searched = false;
  errorMessage = '';
  constructor(private dbservice: DBConnectionService) { }

  searchButton() {
    this.errorMessage = '';
    if (!this.searchInput || !this.searchInput.trim()) {
      this.errorMessage = 'Please enter a phone number.';
      return;
    }
    this.dbservice.searchReservation(this.searchInput.trim()).subscribe(
      (observer: any) => {
        this.searched = true;
        this.reservations = (observer && observer.reservation) || [];
      },
      () => {
        this.errorMessage = 'Failed to fetch reservations.';
      }
    );
  }
  ngOnInit() {
  }

}
