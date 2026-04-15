import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Prompt {
  id: number;
  title: string;
  content: string;
  complexity: number;
  tags: string[];
  created_at: string;
  view_count: number;
}

export interface CreatePromptPayload {
  title: string;
  content: string;
  complexity: number;
  tags?: string[];
}

@Injectable({
  providedIn: 'root',
})
export class PromptService {
  private baseUrl = `${environment.apiUrl}/prompts/`;

  constructor(private http: HttpClient) {}

  getPrompts(tag?: string): Observable<Prompt[]> {
    let params = new HttpParams();
    if (tag) {
      params = params.set('tag', tag);
    }
    return this.http.get<Prompt[]>(this.baseUrl, { params });
  }

  getPrompt(id: number): Observable<Prompt> {
    return this.http.get<Prompt>(`${this.baseUrl}${id}/`);
  }

  createPrompt(payload: CreatePromptPayload): Observable<Prompt> {
    return this.http.post<Prompt>(this.baseUrl, payload);
  }
}
