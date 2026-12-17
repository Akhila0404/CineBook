import { DBConnectionService } from './../../services/dbconnection.service';
import { Room } from './../../classes/room';
import { Seance } from './../../classes/seance';
import { Movie } from './../../classes/movie';
import { Component, OnInit } from '@angular/core';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-admin-panel',
  templateUrl: './admin-panel.component.html',
  styleUrls: ['./admin-panel.component.css']
})
export class AdminPanelComponent implements OnInit {

  datepickerPage = 0;
  todayDate = new Date(Date.now()).getTime();
  hoursToView: String[] = ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00", "22:00",];
  todaydate: number = new Date(new Date(Date.now()).setHours(10, 0, 0, 0)).getTime();
  daysToView2: Date[] = [new Date(this.todaydate), new Date(this.todaydate + (1000 * 60 * 60 * 24 * 1)), new Date(this.todaydate + (1000 * 60 * 60 * 24 * 2)), new Date(this.todaydate + (1000 * 60 * 60 * 24 * 3)), new Date(this.todaydate + (1000 * 60 * 60 * 24 * 4)), new Date(this.todaydate + (1000 * 60 * 60 * 24 * 5)), new Date(this.todaydate + (1000 * 60 * 60 * 24 * 6))];

  seances: Seance[] = [];
  rooms: Room[] = [];
  movies: Movie[] = [];


  nextDates() {
    this.daysToView2 = this.daysToView2.map(day => {
      return new Date(day.getTime() + (1000 * 60 * 60 * 24 * 7));
    });
    this.datepickerPage++;
    console.log(this.daysToView2);

  }
  previousDates() {
    this.daysToView2 = this.daysToView2.map(day => {
      return new Date(day.getTime() - (1000 * 60 * 60 * 24 * 7));
    });
    this.datepickerPage--;
    console.log(this.daysToView2);
  }

  //room
  newRoomColumns: Number;
  newRoomRows: Number;
  newRoomNumber;

  addRoom(newRoomNumber, newRoomRows, newRoomColumns) {
    if (!newRoomNumber || !newRoomRows || !newRoomColumns) {
      return;
    }
    this.dbservice.addRoom(newRoomNumber, newRoomRows, newRoomColumns)
      .subscribe((observer) => {
        if (observer['success']) {
          const room = new Room(observer['roomId'], Number(newRoomNumber), Number(newRoomRows), Number(newRoomColumns));
          this.rooms.push(room);
          if (!this.newSeanceRoom) {
            this.newSeanceRoom = room;
          }
          this.newRoomNumber = undefined;
          this.newRoomRows = undefined;
          this.newRoomColumns = undefined;
        }
      }, (err) => {
        console.error(err);
      });
  }

  deleteRoom(room: Room) {
    this.dbservice.deleteRoom(room).subscribe((observer) => {
      if (observer['success']) {
        const idx = this.rooms.indexOf(room);
        if (idx > -1) {
          this.rooms.splice(idx, 1);
        }
        if (this.newSeanceRoom === room) {
          this.newSeanceRoom = this.rooms[0];
        }
      }
    }, (err) => {
      console.error(err);
    });
  }
  //movie

  newMovieTitle: String;
  newMovieProductionYear: Date;
  newMovieDirector: String;
  addMovie(newMovieTitle, newMovieProductionYear, newMovieDirector) {
    if (!newMovieTitle || !newMovieProductionYear || !newMovieDirector) {
      return;
    }
    this.dbservice.addMovie(newMovieTitle, newMovieProductionYear, newMovieDirector)
      .subscribe((observer) => {
        if (observer['success']) {
          const movie = new Movie(observer['movieId'], newMovieTitle, newMovieProductionYear, newMovieDirector);
          this.movies.push(movie);
          if (!this.newSeanceMovie) {
            this.newSeanceMovie = movie;
          }
          this.newMovieTitle = '';
          this.newMovieProductionYear = undefined;
          this.newMovieDirector = '';
        }
      }, (err) => {
        console.error(err);
      });
  }

  deleteMovie(movie) {
    this.dbservice.deleteMovie(movie.id)
      .subscribe((observer) => {
        if (observer['success']) {
          let foundSeances = this.seances.filter((seance) => {
            return seance.movie.id == movie.id;
          });
          if (foundSeances.length > 0) {
            this.dbservice.deleteSeances(foundSeances).subscribe((observer2) => {
              if (observer2['success']) {
                for (const seance of foundSeances) {
                  const idx = this.seances.indexOf(seance);
                  if (idx > -1) {
                    this.seances.splice(idx, 1);
                  }
                }
              }
            });
          }
          const movieIdx = this.movies.indexOf(movie);
          if (movieIdx > -1) {
            this.movies.splice(movieIdx, 1);
          }
          if (this.newSeanceMovie === movie) {
            this.newSeanceMovie = this.movies[0];
          }
        }
      }, (err) => {
        console.error(err);
      });
  }
  //seance

  newSeanceDates: Date[] = [];
  newSeanceMovie: Movie;
  newSeanceRoom: Room;


  newSeanceMovieChanger(event) {
    let x = this.movies.filter((el, index) => {
      return el.title == event.target.value;
    });
    if (x[0]) {
      this.newSeanceMovie = x[0];
    }
  }

  newSeanceRoomChanger(event) {
    let x = this.rooms.filter(el => {
      return el.number == event.target.value;
    });
    if (x[0]) {
      this.newSeanceRoom = x[0];
    }
  }

  addSeance(newSeanceRoom, newSeanceMovie, newSeanceDates) {
    if (!newSeanceRoom || !newSeanceMovie || !newSeanceDates || newSeanceDates.length === 0) {
      return;
    }
    this.dbservice.addSeance(newSeanceRoom, newSeanceMovie, newSeanceDates).subscribe((observer: any) => {
      if (observer && observer['success'] && observer.seance) {
        let movie: Movie = this.movies.find((m) => m.id == observer.seance.movie);
        let room: Room = this.rooms.find((r) => r.id == observer.seance.room);
        this.seances.push(new Seance(observer.seance._id, observer.seance.dates, movie, room, observer.seance.seats));
        this.newSeanceDates = [];
      }
    });
  }

  deleteSeance(seance: Seance) {
    this.dbservice.deleteSeances([seance]).subscribe((observer: any) => {
      if (observer && observer['success']) {
        const idx = this.seances.indexOf(seance);
        if (idx > -1) {
          this.seances.splice(idx, 1);
        }
      }
    });
  }

  addDateTimeToSeance(day, hour) {
    let check = this.newSeanceDates.map((value, index) => {
      return value.getTime();
    })
    if (check.includes(new Date(new Date(day).setHours(hour.slice(0, 2), 0, 0, 0)).getTime())) {
      this.newSeanceDates.splice(check.indexOf(new Date(new Date(day).setHours(hour.slice(0, 2), 0, 0, 0)).getTime()), 1);
    } else {
      this.newSeanceDates.push(new Date(new Date(day).setHours(hour.slice(0, 2), 0, 0, 0)));
    }
  }
  removeDateTimeFromSeance(date) {

    let dateTime = date.getTime();
    let check = this.newSeanceDates.map((el) => {
      return el.getTime();
    });
    this.newSeanceDates.splice(check.indexOf(dateTime), 1);
  }




  constructor(private dbservice: DBConnectionService) { }

  ngOnInit() {
    forkJoin([
      this.dbservice.getRooms(),
      this.dbservice.getMovies(),
      this.dbservice.getSeances()
    ]).subscribe(([roomsJSON, moviesRes, seancesRes]: any[]) => {
      for (let room of (roomsJSON.rooms || [])) {
        this.rooms.push(new Room(room._id, room.number, room.rows, room.columns));
      }
      for (let movie of (moviesRes.movies || [])) {
        this.movies.push(new Movie(movie._id, movie.title, movie.productionYear, movie.director));
      }
      this.newSeanceRoom = this.rooms[0];
      this.newSeanceMovie = this.movies[0];

      for (const seance of (seancesRes.seances || [])) {
        const realMovie = this.movies.find((movie) => movie.id === seance.movie);
        const realRoom = this.rooms.find((room) => room.id === seance.room);
        if (realRoom && realMovie) {
          this.seances.push(new Seance(seance._id, seance.dates, realMovie, realRoom, seance.seats));
        }
      }
    });
  }
}
