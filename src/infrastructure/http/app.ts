import express from 'express';
import type { ExpenseUseCases } from '../../application/use-cases/expense-use-cases.js';
import { present } from '../../adapters/presenters/presenter.js';
import { CATEGORIES, STUDENT_NAME } from '../../domain/constants.js';
export function createApp(useCases: ExpenseUseCases) {
  const app = express();
  app.use(express.json());
  const send = (res: express.Response, data: unknown, format?: string, status = 200) => {
    const result = present(data, format);
    res.status(status).type(result.contentType).send(result.body);
  };
  app.get('/api/health', (_req, res) =>
    send(res, { status: 'ok', student: STUDENT_NAME }),
  );
  app.get('/api/categories', (_req, res) => send(res, CATEGORIES));
  app.post('/api/budgets', (req, res, next) => {
    try {
      send(
        res,
        useCases.setBudget(req.body.category, Math.round(Number(req.body.amount) * 100)),
        req.query.format as string,
        201,
      );
    } catch (e) {
      next(e);
    }
  });
  app.get('/api/budgets', (_req, res) => send(res, useCases.budgets()));
  app.post('/api/expenses', (req, res, next) => {
    try {
      send(
        res,
        useCases.addExpense({
          amountCents: Math.round(Number(req.body.amount) * 100),
          category: req.body.category,
          date: req.body.date,
          description: req.body.description,
        }),
        req.query.format as string,
        201,
      );
    } catch (e) {
      next(e);
    }
  });
  app.get('/api/expenses', (req, res, next) => {
    try {
      send(
        res,
        useCases.expenses(String(req.query.month ?? ''), req.query.category as never),
        req.query.format as string,
      );
    } catch (e) {
      next(e);
    }
  });
  app.get('/api/summary', (req, res, next) => {
    try {
      send(
        res,
        useCases.summary(String(req.query.month ?? '')),
        req.query.format as string,
      );
    } catch (e) {
      next(e);
    }
  });
  app.use(
    (
      error: Error,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction,
    ) => {
      void _next;
      send(res, { error: error.message }, undefined, 400);
    },
  );
  return app;
}
