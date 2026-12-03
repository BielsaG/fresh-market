import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { User } from '../models/user';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class UsersService {
  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/users`;

  /** json-server filtre sur l'égalité exacte : renvoie [] ou [user] */
  getUsersByEmail(email: string) {
    return this.http.get<User[]>(this.apiUrl, { params: { email } });
  }

  /** json-server génère l'id et renvoie l'utilisateur créé */
  createUser(user: Omit<User, 'id'>) {
    return this.http.post<User>(this.apiUrl, user);
  }
}
