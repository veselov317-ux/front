import { Component, signal } from '@angular/core';
import { Note } from './model/note.model';
import { RouterOutlet } from '@angular/router';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, DatePipe],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('frontend');

  protected readonly notes = signal<Note[]>([
    {
      id: 1,
      title: "title",
      description: "description",
      status: "string",
      category_id: 1,
      requester_id: 1,
      assignedAgent_id: 1,
      created_at: new Date,
      updated_at: new Date
    }
  ]);
}
