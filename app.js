var createError = require('http-errors');
var express = require('express');
var path = require('path');
var logger = require('morgan');
var compression = require('compression');
var minify = require('express-minify');
var Terser = require('terser');
var indexRouter = require('./routes/index');

var app = express();
app.use(compression());
/**Pour réduire les fichiers : terser remplace uglify-es (abandonné), API compatible via minify_sync */
app.use(minify({
  uglifyJsModule: { minify: Terser.minify_sync },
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
