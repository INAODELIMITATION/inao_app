var createError = require('http-errors');
var express = require('express');
var path = require('path');
var logger = require('morgan');
var compression = require('compression');
var helmet = require('helmet');
var indexRouter = require('./routes/index');

var app = express();

// derrière nginx-proxy (docker) : indiquer la confiance au proxy
// pour que req.ip / req.protocol lisent X-Forwarded-*
app.set('trust proxy', 1);

app.use(compression());
// en-têtes de sécurité ; CSP désactivée car l'app charge des ressources externes (CDN fontawesome, toastr)
// referrerPolicy explicite : strict-origin-when-cross-origin envoie l'origine aux services tiers
// (exigé par la politique des tuiles OSM : https://operations.osmfoundation.org/policies/tiles/)
// et reste protecteur (pas de chemin ni de query string divulgués).
// Ne pas utiliser no-referrer : les serveurs de tuiles OSM bloquent les requêtes sans Referer.
app.use(helmet({
    contentSecurityPolicy: false,
    referrerPolicy: { policy: "strict-origin-when-cross-origin" }
}));

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// maxAge court : sinon le navigateur garde un JS obsolète 1 an après un déploiement
app.use(express.static(path.join(__dirname, 'public'), {maxAge: 3600000}));

app.use('/', indexRouter);

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
