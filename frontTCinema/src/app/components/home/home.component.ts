import { Movie } from './../../classes/movie';
import { DBConnectionService } from './../../services/dbconnection.service';
import { Component, OnInit } from '@angular/core';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {

  todayDate = new Date(new Date(Date.now()).setHours(0, 0, 0, 0)).getTime();
  datesList: Date[] = [new Date(this.todayDate), new Date(this.todayDate + (1000 * 60 * 60 * 24 * 1)), new Date(this.todayDate + (1000 * 60 * 60 * 24 * 2)), new Date(this.todayDate + (1000 * 60 * 60 * 24 * 3)), new Date(this.todayDate + (1000 * 60 * 60 * 24 * 4)), new Date(this.todayDate + (1000 * 60 * 60 * 24 * 5)), new Date(this.todayDate + (1000 * 60 * 60 * 24 * 6))];
  chosenDate = this.todayDate;
  seances;
  filteredSeances;
  chosenSeance;
  chosenSeanceSeats;
  showSeats = false;
  movies: Movie[] = [];
  errorMessage = '';

scrollToSeance() {
  let element = document.getElementById('seances')
  this.scrollTo(element);
}

scrollTo(element) {
  window.scroll({
    behavior: 'smooth',
    left: 0,
    top: element.offsetTop
  });
}

// document.getElementById("button").addEventListener('click', () => {
//   scrollTo(document.getElementById("8"));
// });

//   scrollTo(element, to, duration) {
//     if (duration <= 0) return;
//     var difference = to - element.scrollTop;
//     var perTick = difference / duration * 10;

//     setTimeout(function() {
//         element.scrollTop = element.scrollTop + perTick;
//         if (element.scrollTop === to) return;
//         this.scrollTo(element, to, duration - 10);
//     }, 10);
// }

  setChosenDate(newDate) {
    this.chosenDate = newDate;
  }
  constructor(private dbservice: DBConnectionService) { }

  reset(){
    this.showSeats = false;
    this.chosenSeanceSeats = undefined;
  }
  
  seanceSeatsInfo(seance, date) {
    this.chosenSeance = { seance, date };
    this.showSeats = true;
    const targetTime = new Date(date).getTime();
    this.dbservice.getSeatsForSeance(seance.seats.reduce((acc, next) => {
      acc.push(next._id || next);
      return acc;
    }, [])).subscribe(observer => {
      this.chosenSeanceSeats = (observer['seats'] || [])
        .filter(seat => new Date(seat.date).getTime() === targetTime)
        .sort((a, b) => a.row - b.row || a.column - b.column);
    });
  }

  filterSeancesByDate(date) {
    if (!this.seances) {
      this.filteredSeances = [];
      return;
    }
    let chosenDate = new Date(date).setHours(0, 0, 0, 0);
    let filteredSeances = [];
    this.chosenDate = date;
    this.seances.forEach(seance => {
      let filteredSeance = JSON.parse(JSON.stringify(seance));
      filteredSeance.dates = seance.dates.filter(function (eachDate) {
        return chosenDate === new Date(eachDate).setHours(0, 0, 0, 0);
      });
      if (filteredSeance.dates.length !== 0) {
        filteredSeances.push(filteredSeance);
      }
    });
    filteredSeances.map((seance => {
      this.movies.map(movie => {
        if (movie['_id'] == seance.movie) {
          seance.movieTitle = movie.title;
        }
      });
    }));
    this.filteredSeances = filteredSeances;
  }

  ngOnInit() {
    forkJoin([
      this.dbservice.getMovies(),
      this.dbservice.getSeances()
    ]).subscribe(
      ([moviesRes, seancesRes]) => {
        this.movies = moviesRes['movies'] || [];
        this.seances = seancesRes['seances'] || [];
        this.filterSeancesByDate(this.chosenDate);
      },
      () => {
        this.errorMessage = 'Could not load repertoire. Please ensure the backend server is running.';
      }
    );
  }

}
