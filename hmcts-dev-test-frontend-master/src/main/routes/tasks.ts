import { Application, Request, Response } from 'express';
import axios from 'axios';
import type { Task } from '../types/task';

const API_BASE_URL = 'http://localhost:4000/api/tasks';

interface ValidationError {
  text: string;
  href: string;
}

export default function tasksRoutes(app: Application): void {
  // Display home page with tasks
  app.get('/', async (req: Request, res: Response) => {
    try {
      const response = await axios.get<Task[]>(API_BASE_URL);
      res.render('home', { tasks: response.data });
      return;
    } catch (error) {
      console.error('Error fetching tasks:', axios.isAxiosError(error) ? error.response ?? error.toJSON() : error);
      res.render('home', {
        tasks: [],
        errors: [
          {
            text: 'Error loading tasks',
            href: '#'
          }
        ]
      });
      return;
    }
  });

  // Create new task
  app.post('/tasks', async (req: Request, res: Response) => {
    try {
      const { title = '', description = '', status = '', dueDate = {} as Record<string, string> } = req.body ?? {};
      const day = dueDate?.day;
      const month = dueDate?.month;
      const year = dueDate?.year;

      const errors: ValidationError[] = [];

      if (!title || !String(title).trim()) {
        errors.push({
          text: 'Enter a title',
          href: '#title'
        });
      }

      if (!status) {
        errors.push({
          text: 'Select a status',
          href: '#status'
        });
      }

      const dayNum = parseInt(String(day ?? ''), 10);
      const monthNum = parseInt(String(month ?? ''), 10);
      const yearNum = parseInt(String(year ?? ''), 10);

      if (!Number.isInteger(dayNum) || !Number.isInteger(monthNum) || !Number.isInteger(yearNum)) {
        errors.push({
          text: 'Enter a valid due date',
          href: '#due-date'
        });
      }

      if (errors.length > 0) {
        res.render('home', {
          errors,
          tasks: [],
          values: req.body
        });
        return;
      }

      const dueDateIso = new Date(yearNum, monthNum - 1, dayNum).toISOString();

      await axios.post(API_BASE_URL, {
        title,
        description,
        status,
        dueDate: dueDateIso
      });

      res.redirect('/');
      return;
    } catch (error) {
      console.error('Error creating task:', axios.isAxiosError(error) ? error.response ?? error.toJSON() : error);
      res.render('home', {
        tasks: [],
        errors: [
          {
            text: 'Error creating task',
            href: '#'
          }
        ],
        values: req.body
      });
      return;
    }
  });

  // Update task status
  app.post('/tasks/:id/status', async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { status } = req.body ?? {};

      if (!status) {
        res.render('home', {
          tasks: [],
          errors: [
            {
              text: 'Select a status',
              href: '#status'
            }
          ]
        });
        return;
      }

      await axios.patch(`${API_BASE_URL}/${encodeURIComponent(id)}/status`, { status });
      res.redirect('/');
      return;
    } catch (error) {
      console.error('Error updating task status:', axios.isAxiosError(error) ? error.response ?? error.toJSON() : error);
      res.render('home', {
        tasks: [],
        errors: [
          {
            text: 'Error updating task status',
            href: '#'
          }
        ]
      });
      return;
    }
  });

  // Delete task
  app.post('/tasks/:id/delete', async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      await axios.delete(`${API_BASE_URL}/${encodeURIComponent(id)}`);
      res.redirect('/');
      return;
    } catch (error) {
      console.error('Error deleting task:', axios.isAxiosError(error) ? error.response ?? error.toJSON() : error);
      res.render('home', {
        tasks: [],
        errors: [
          {
            text: 'Error deleting task',
            href: '#'
          }
        ]
      });
      return;
    }
  });
}