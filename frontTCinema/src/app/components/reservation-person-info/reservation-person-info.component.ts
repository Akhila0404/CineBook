import { DBConnectionService } from './../../services/dbconnection.service';
import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'app-reservation-person-info',
  templateUrl: './reservation-person-info.component.html',
  styleUrls: ['./reservation-person-info.component.css']
})
export class ReservationPersonInfoComponent implements OnInit {

  inputPersonInformation: any = {};
  success = false;
  errorMessage = '';

  @Input() reservationSeatsList;
  @Input() chosenSeanceSeats;
  @Input() seance;
  constructor(private dbservice: DBConnectionService) { }

  ngOnInit() {
  }

  submitReservation() {
    this.errorMessage = '';
    const { firstName, lastName, phoneNumber, email } = this.inputPersonInformation;
    if (!firstName || !lastName || !phoneNumber || !email) {
      this.errorMessage = 'Please fill in all personal information fields.';
      return;
    }

    this.dbservice.reserveSeat(this.seance.seance._id, this.reservationSeatsList, this.inputPersonInformation)
      .subscribe(
        (observer: any) => {
          if (observer && observer.success) {
            const reservedIds = this.reservationSeatsList.map(s => s._id);
            this.chosenSeanceSeats.forEach(seat => {
              if (reservedIds.includes(seat._id)) {
                seat.isReserved = true;
                seat.isPreReserved = false;
              }
            });
            this.success = true;
          } else {
            this.errorMessage = (observer && observer.msg) || 'Reservation failed. Please try again.';
          }
        },
        () => {
          this.errorMessage = 'Failed to submit reservation. Please try again.';
        }
      );
  }

}
