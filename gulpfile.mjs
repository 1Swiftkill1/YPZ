import gulp from 'gulp';
import browserSync from 'browser-sync';
import * as sass from 'sass';
import gulpSass from 'gulp-sass';
import cleanCSS from 'gulp-clean-css';
import autoprefixer from 'gulp-autoprefixer';
import rename from 'gulp-rename';
import htmlmin from 'gulp-htmlmin';
import fs from 'fs';
import path from 'path';
import imagemin from 'gulp-imagemin';
import webp from 'gulp-webp';
import imageminWebp from 'imagemin-webp';

// Создаем экземпляр BrowserSync
const bs = browserSync.create();

// Создаем экземпляр gulp-sass с sass в качестве компилятора
const sassCompiler = gulpSass(sass);

// Задача для создания файла _media.scss с медиа-запросами
export function createMediaFile(done) {
    const filePath = path.join("src", "sass", "blocks", "_media.scss");
    
    // Проверяем существование файла
    if (!fs.existsSync(filePath)) {
        const content = `
@media (max-width: 1200px) {
    .container {
        max-width: 960px;
    }
}

@media (max-width: 992px) {
    .container {
        max-width: 720px;
    }
}

@media (max-width: 768px) {
    .container {
        max-width: 540px;
    }
}

@media (max-width: 576px) {
    .container {
        width: 100%;
        padding: 0 10px;
    }
}
`;
        // Создаем директорию, если она не существует
        fs.mkdirSync(path.dirname(filePath), { recursive: true });
        // Создаем файл только если его нет
        fs.writeFileSync(filePath, content.trim());
    }
    done();
}

// Задача для запуска сервера BrowserSync
export function server() {
    bs.init({
        server: {
            baseDir: "dist"
        },
        port: 3000, // Укажите порт явно
        open: true, // Отключите автоматическое открытие браузера
        notify: true // Отключите уведомления BrowserSync
    });

    gulp.watch("src/*.html").on('change', gulp.series(html, bs.reload));
}

// Задача для компиляции и минификации стилей
export function styles() {
    return gulp.src("src/sass/**/*.+(scss|sass)")
        .pipe(sassCompiler({ outputStyle: 'compressed' }).on('error', sassCompiler.logError))
        .pipe(rename({ suffix: '.min' }))
        .pipe(autoprefixer())
        .pipe(cleanCSS({ compatibility: 'ie8' }))
        .pipe(gulp.dest("dist/css"))
        .pipe(bs.stream());
}

// Задача для наблюдения за изменениями в файлах
export function watch() {
    gulp.watch("src/sass/**/*.+(scss|sass|css)", styles);
    gulp.watch("src/*.html").on('change', gulp.series(html));
    gulp.watch("src/js/**/*.js").on('change', gulp.series(scripts));
    gulp.watch("src/icons/**/*").on('all', gulp.series(icons));
    gulp.watch("src/images/**/*").on('all', gulp.series(images));
    gulp.watch("src/fonts/**/*").on('all', gulp.series(fonts));  // Отслеживаем изменения в папке со шрифтами
    gulp.watch("src/favicon/**/*").on('all', gulp.series(favicon));
}

// Задача для минификации HTML
export function html() {
    return gulp.src("src/*.html")
        // .pipe(htmlmin({ collapseWhitespace: true }))
        .pipe(gulp.dest("dist"))
        .pipe(bs.stream());
}

// Задача для копирования фавиконок
export function favicon() {
    return gulp.src("src/favicon/**/*", { encoding: false })
        .pipe(gulp.dest("dist/favicon"))
        .pipe(bs.stream());
}

// Задача для копирования JavaScript файлов
export function scripts() {
    return gulp.src("src/js/**/*.js")
        .pipe(gulp.dest("dist/js"))
        .pipe(bs.stream());
}

// Задача для копирования иконок
export function icons() {
    return gulp.src("src/icons/**/*")
        .pipe(gulp.dest("dist/icons"))
        .pipe(bs.stream());
}

// Задача для оптимизации изображений и создания WebP
export function images() {
    return gulp.src("src/images/**/*", { encoding: false })
        // Сначала оптимизируем оригинальные изображения
        .pipe(imagemin([
            imagemin.gifsicle({ interlaced: true }),
            imagemin.mozjpeg({ quality: 75, progressive: true }),
            imagemin.optipng({ optimizationLevel: 5 }),
            imagemin.svgo({
                plugins: [
                    { removeViewBox: false },
                    { cleanupIDs: false }
                ]
            })
        ]))
        .pipe(gulp.dest("dist/images"))
        // Создаем WebP версии
        .pipe(gulp.src("src/images/**/*.{png,jpg,jpeg}", { encoding: false })) // добавлен encoding: false
        .pipe(imagemin([
            imageminWebp({
                quality: 75,
                method: 6, 
                lossless: false, // добавлен параметр для более стабильной конвертации
                preset: 'photo',
                sharpness: 0,         // максимальная резкость
                filter: 60,          // максимальная фильтрация
                autoFilter: true // добавлен пресет по умолчанию
            })
        ]))
        .pipe(rename(function(path) {
            path.extname = '.webp';
        }))
        .pipe(gulp.dest("dist/images"))
        .pipe(bs.stream());
}

// Задача для копирования шрифтов
export function fonts() {
    return gulp.src("src/fonts/**/*", { encoding: false })
        .pipe(gulp.dest("dist/fonts"))
        .pipe(bs.stream());
}

// Задача по умолчанию, запускающая все задачи параллельно
export default gulp.series(createMediaFile, gulp.parallel(watch, server, styles, scripts, icons, html, images, fonts, favicon));
