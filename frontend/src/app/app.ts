import { Component, signal } from '@angular/core';
import { User } from './model/user.model';
import { CategoryResponse } from './model/categori.model';
import { Note } from './model/note.model';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('frontend');
  
  protected readonly categories = signal<CategoryResponse[]>([
    {
      id: 1,
      name: "Hardware",
      description: "Problems with laptops, printers, monitors and other equipment",
      active: true
    },
    {
      id: 2,
      name: "Software",
      description: "Application errors, installation requests and license issues",
      active: true
    },
    {
      id: 3,
      name: "Network",
      description: "Internet, VPN, Wi-Fi and internal network access",
      active: true
    },
    {
      id: 4,
      name: "Account Access",
      description: "Password reset, locked accounts and permission requests",
      active: true
    },
    {
      id: 5,
      name: "Other",
      description: "Requests that do not fit the existing categories",
      active: true
    },
  ]);

  protected readonly users = signal<User[]>([
    {
      id: 1,
      full_name: "name",
      email: "qwerty@gmail.com",
      role: "User",
      enabled: true,
      created_at: new Date
    },
    {
      id: 2,
      full_name: "seccond",
      email: "seccond@gmail.com",
      role: "Admin",
      enabled: true,
      created_at: new Date
    }
  ]);

  protected readonly notes = signal<Note[]>([
    {
      id: 1,
      title: "title",
      description: "description",
      status: "string",
      category_id: 1,
      requester_id: 1,
      assigned_agent_id: 1,
      created_at: new Date,
      updated_at: new Date
    },
    {
      id: 2,
      title: "text",
      description: "text",
      status: "text",
      category_id: 2,
      requester_id: 2,
      assigned_agent_id: 2,
      created_at: new Date,
      updated_at: new Date
    }
  ]);
}
