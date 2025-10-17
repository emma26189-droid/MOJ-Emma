import * as path from 'path';
import type { HTTPError } from './HttpError';
import { Nunjucks } from './modules/nunjucks';

import cookieParser from 'cookie-parser';
import express, { Request, Response, NextFunction, RequestHandler, ErrorRequestHandler } from 'express';
import { globSync } from 'glob';
import express, { Request, Response, NextFunction } from 'express';
import favicon from 'serve-favicon';

app.use(favicon(path.join(__dirname, '/public/assets/images/favicon.ico')) as unknown as express.RequestHandler);

import { setupDev } from './development';

const env = process.env.NODE_ENV || 'development';
const developmentMode = env === 'development';

export const app = express();
app.locals.ENV = env;

new Nunjucks(developmentMode).enableFor(app);

// middleware: favicon, parsers, static, cache-control
app.use(favicon(path.join(__dirname, '/public/assets/images/favicon.ico')));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

const noCache: RequestHandler = (req, res, next) => {
  res.setHeader('Cache-Control', 'no-cache, max-age=0, must-revalidate, no-store');
  next();
};
app.use(noCache);

// load routes
globSync(path.join(__dirname, 'routes', '**', '*.+(ts|js)')).forEach((filename) => {
  // support both CommonJS and ES module default exports
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const routeModule = require(filename);
  const route = routeModule.default ?? routeModule;
  if (typeof route === 'function') {
    route(app);
  }
});

setupDev(app, developmentMode);

const errorHandler: express.ErrorRequestHandler = (err, req: Request, res: Response, next: NextFunction): void => {
  console.error(err);
  res.locals.message = (err as any)?.message ?? String(err);
  res.locals.error = env === 'development' ? err : {};
  res.status((err as any)?.status ?? 500);
  res.render('error');
  return;
};
app.use(errorHandler);