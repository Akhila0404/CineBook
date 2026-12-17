import { DBConnectionService } from './../../services/dbconnection.service';
import { Component, OnInit, Input } from '@angular/core';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-seance-seats-info',
  templateUrl: './seance-seats-info.component.html',
  styleUrls: ['./seance-seats-info.component.css']
})
export class SeanceSeatsInfoComponent implements OnInit {

  @Input() chosenSeanceSeats;
  @Input() seance;

  reservationSeatsList = [];
  reservationSuccess = false;
  showReservationPersonInfo = false;
  chosenSeanceSeatsForHTML = [];
  rowLength = 0;
  colLength = 0;

  constructor(private dbservice: DBConnectionService) {

  }

  ngOnInit() {
  }
  ngOnChanges(change) {
    this.chosenSeanceSeatsForHTML = [];
    this.rowLength = 0;
    this.colLength = 0;

    if (change.chosenSeanceSeats && change.chosenSeanceSeats.currentValue && change.chosenSeanceSeats.currentValue.length > 0) {
      const seats = [...change.chosenSeanceSeats.currentValue].sort((a, b) => a.row - b.row || a.column - b.column);
      const rowsMap = new Map<number, any[]>();
      for (const seat of seats) {
        if (!rowsMap.has(seat.row)) {
          rowsMap.set(seat.row, []);
        }
        rowsMap.get(seat.row).push(seat);
      }
      this.chosenSeanceSeatsForHTML = Array.from(rowsMap.values());
      this.rowLength = this.chosenSeanceSeatsForHTML.length;
      this.colLength = Math.max(...this.chosenSeanceSeatsForHTML.map(r => r.length));
    }
  }



  seatButtonWidth() {
    return `${this.rowLength * 44 + 9 * (this.rowLength - 2)}`
  }

  addSeatToReservationList(newSeat) {
    if (this.reservationSeatsList.filter(function (seat) {
      return seat._id === newSeat._id
    }).length && !newSeat.isReserved) {
      this.chosenSeanceSeats.map(seat => {
        if (seat._id === newSeat._id) {
          seat.isPreReserved = false;

        }

      })
      this.reservationSeatsList.splice(
        this.reservationSeatsList.findIndex(function (seat) {
          return seat._id === newSeat._id
        }), 1);
    }
    else if (!newSeat.isReserved) {
      this.reservationSeatsList.push(newSeat);
      this.chosenSeanceSeats.map(seat => {
        if (seat._id === newSeat._id) {
          seat.isPreReserved = true;
        }
      })

    }
  }

}
