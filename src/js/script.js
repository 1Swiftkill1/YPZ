'use strict';

$(document).ready(() => {

  // === Анимации при скролле ===
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill());

  gsap.utils.toArray('.fade-in').forEach((el) => {
    // Определяем параметры в зависимости от ширины экрана
    const isMobile = window.innerWidth <= 768;

    gsap.fromTo(
      el,
      {
        opacity: 0,
        y: isMobile ? 15 : 30 // Уменьшаем смещение для мобильных
      },
      {
        opacity: 1,
        y: 0,
        duration: isMobile ? 0.8 : 1.2, // Уменьшаем длительность анимации
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: isMobile ? 'top 95%' : 'top 90%', // Раньше начинаем анимацию
          end: 'bottom top',
          toggleActions: 'play none none none',
          scroller: window,
        },
      },
    );
  });

  // Обновляем ScrollTrigger при изменении размера окна
  window.addEventListener('resize', () => {
    setTimeout(ScrollTrigger.refresh, 50);
  });


  // === Инициализация слайдера ===
  const $slider = $('.main-service__wrapper-slider');
  if ($slider.length) {
    $slider.slick({
      infinite: false,
      slidesToShow: 3,
      slidesToScroll: 1,
      prevArrow: `<button type="button" class="slick-prev"><img src="../icons/arrowLeft.svg" alt="Prev"></button>`,
      nextArrow: `<button type="button" class="slick-next"><img src="../icons/arrowRight.svg" alt="Next"></button>`,
      responsive: [
        {
          breakpoint: 1200,
          settings: {
            slidesToShow: 2,
            slidesToScroll: 1,
            autoplay: true,
            autoplaySpeed: 3000,
            infinite: true,
            arrows: false,
            dots: true
          }
        },
        {
          breakpoint: 992,
          settings: {
            slidesToShow: 2,
            slidesToScroll: 1,
            arrows: false,
            centerMode: false,
            infinite: true,
            swipeToSlide: true,
            touchThreshold: 10,
            dots: true,
            autoplay: true,
            autoplaySpeed: 3000
          }
        },
        {
          breakpoint: 768,
          settings: {
            slidesToShow: 1,
            slidesToScroll: 1,
            arrows: false,
            centerMode: false,
            infinite: true,
            swipeToSlide: true,
            touchThreshold: 10,
            dots: true,
            autoplay: true,
            autoplaySpeed: 3000
          }
        },
        {
          breakpoint: 576,
          settings: {
            slidesToShow: 1,
            slidesToScroll: 1,
            arrows: false,
            centerMode: false,
            infinite: false,
            swipeToSlide: true,
            touchThreshold: 10,
            infinite: true,
            dots: true,
            autoplay: true,
            autoplaySpeed: 3000
          }
        }
      ]
    });
  }


  // === Табы  ===

  function switchTabs(tabSelector, contentSelector, activeTabClass, activeContentClass) {
    const $tabs = $(tabSelector);
    const $contentItems = $(contentSelector);

    // Функция для активации таба
    function activateTab(tabElement) {
      $tabs.removeClass(activeTabClass);
      $contentItems.removeClass(activeContentClass);

      $(tabElement).addClass(activeTabClass);
      const targetTab = $(tabElement).data('tab');
      $(`${contentSelector}[data-content="${targetTab}"]`).addClass(activeContentClass);

      // Сохраняем активный таб в localStorage
      localStorage.setItem(`${tabSelector}-activeTab`, targetTab);
    }

    // Обработчик клика на таб
    $tabs.on('click', function () {
      activateTab(this);
    });

    // Восстановление активного таба при загрузке страницы
    const savedTab = localStorage.getItem(`${tabSelector}-activeTab`);
    if (savedTab) {
      const tabToActivate = $tabs.filter(`[data-tab="${savedTab}"]`);
      if (tabToActivate.length) {
        activateTab(tabToActivate);
      }
    } else {
      // Если ничего не сохранено, активируем первый таб
      activateTab($tabs[0]);
    }
  }

  // === Табы (Products) ===
  switchTabs('.products__tab', '.products__content-item', 'products__tab-active', 'products__content-item-active');

  // === Табы (Profile) ===
  switchTabs('.profile__tabs-item', '.profile-content__content-item', 'profile__tabs-item_active', 'profile-content__content-item_active');

  // === Бургер-меню ===

  const burgerIcon = document.querySelector('.header__burger-icon');
  const burgerMenu = document.querySelector('.header__burger-menu');

  burgerIcon.addEventListener('click', function () {
    burgerMenu.classList.toggle('active');
    burgerIcon.classList.toggle('active');
    // Добавляем переключение класса для body
    if (window.innerWidth <= 768) {
      document.body.classList.toggle('body-fixed');
    }
  });

  document.addEventListener('click', function (e) {
    if (!burgerMenu.contains(e.target) && !burgerIcon.contains(e.target)) {
      burgerMenu.classList.remove('active');
      burgerIcon.classList.remove('active');
      // Убираем класс при клике вне меню
      if (window.innerWidth <= 768) {
        document.body.classList.remove('body-fixed');
      }
    }
  });


  // === Пагинация ===

  const cardsContainer = document.querySelector('.vacancy__cards');
  const paginationContainer = document.querySelector('.vacancy__pagination-list');
  const cards = Array.from(document.querySelectorAll('.vacancy__card')); // Все карточки

  // Проверка на существование элементов
  if (!cardsContainer || !paginationContainer || cards.length === 0) {

  } else {
    const cardsPerPage = 4; // Количество карточек на одной странице
    let currentPage = 1; // Текущая страница

    // Функция для отображения карточек на текущей странице
    function displayCards(page) {
      const start = (page - 1) * cardsPerPage;
      const end = start + cardsPerPage;
      const cardsToShow = cards.slice(start, end);

      // Скрываем все карточки
      cards.forEach(card => card.style.display = 'none');

      // Показываем карточки для текущей страницы
      cardsToShow.forEach(card => card.style.display = 'flex');
    }

    // Функция для создания пагинации
    function createPagination() {
      const totalPages = Math.ceil(cards.length / cardsPerPage);
      paginationContainer.innerHTML = '';

      // Кнопка "Назад"
      const prevButton = `
            <li class="vacancy__pagination-item">
                <a href="#" class="vacancy__pagination-link vacancy__pagination-link_prev" aria-label="Предыдущая страница">
                    <span class="vacancy__pagination-arrow">&laquo;</span>
                </a>
            </li>
        `;
      paginationContainer.insertAdjacentHTML('beforeend', prevButton);

      // Номера страниц
      for (let i = 1; i <= totalPages; i++) {
        const pageLink = `
                <li class="vacancy__pagination-item">
                    <a href="#" class="vacancy__pagination-link ${i === currentPage ? 'vacancy__pagination-link_active' : ''}">${i}</a>
                </li>
            `;
        paginationContainer.insertAdjacentHTML('beforeend', pageLink);
      }

      // Троеточие (если страниц больше 5)
      if (totalPages > 5) {
        const ellipsis = `
                <li class="vacancy__pagination-item vacancy__pagination-item_ellipsis">
                    <span class="vacancy__pagination-ellipsis">...</span>
                </li>
            `;
        paginationContainer.insertAdjacentHTML('beforeend', ellipsis);
      }

      // Кнопка "Вперед"
      const nextButton = `
            <li class="vacancy__pagination-item">
                <a href="#" class="vacancy__pagination-link vacancy__pagination-link_next" aria-label="Следующая страница">
                    <span class="vacancy__pagination-arrow">&raquo;</span>
                </a>
            </li>
        `;
      paginationContainer.insertAdjacentHTML('beforeend', nextButton);

      // Добавляем обработчики событий для пагинации
      const paginationLinks = document.querySelectorAll('.vacancy__pagination-link');
      paginationLinks.forEach(link => {
        link.addEventListener('click', function (e) {
          e.preventDefault();
          if (this.classList.contains('vacancy__pagination-link_prev')) {
            if (currentPage > 1) {
              currentPage--;
              updatePagination();
            }
          } else if (this.classList.contains('vacancy__pagination-link_next')) {
            if (currentPage < totalPages) {
              currentPage++;
              updatePagination();
            }
          } else {
            currentPage = parseInt(this.textContent);
            updatePagination();
          }
        });
      });
    }

    // Функция для обновления пагинации и карточек
    function updatePagination() {
      displayCards(currentPage);
      createPagination();
    }

    // Инициализация
    displayCards(currentPage);
    createPagination();
  }


  // === Счётчик ===

  // Находим все контейнеры счётчиков
  const counters = document.querySelectorAll('.basket__product-counter');

  // Перебираем каждый контейнер
  counters.forEach(counter => {
    const counterValue = counter.querySelector('.basket__product-counter-value');

    // Проверяем, существует ли элемент счётчика
    if (counterValue) {
      // Функция для обновления значения счётчика
      const updateCounter = (operation) => {
        let currentValue = parseInt(counterValue.textContent, 10);

        if (operation === 'decrease' && currentValue > 1) {
          counterValue.textContent = currentValue - 1;
        } else if (operation === 'increase') {
          counterValue.textContent = currentValue + 1;
        }
      };

      // Обработчики событий
      counter.addEventListener('click', (event) => {
        if (event.target.classList.contains('basket__product-counter-decrease')) {
          updateCounter('decrease');
        } else if (event.target.classList.contains('basket__product-counter-increase')) {
          updateCounter('increase');
        }
      });
    }
  });



  // === Куки ===

  const cookieBanner = document.querySelector('.cookie-banner');
  const cookieBtn = document.querySelector('.cookie-banner__btn');
  const cookieClose = document.querySelector('.cookie-banner__close');

  // Проверяем, дал ли пользователь согласие или отказался
  if (!localStorage.getItem('cookieConsent') && !localStorage.getItem('cookieRejected')) {
    cookieBanner.classList.add('cookie-banner_visible');
  }

  // Обработчик для кнопки "Принять"
  cookieBtn.addEventListener('click', function () {
    localStorage.setItem('cookieConsent', 'true');
    localStorage.removeItem('cookieRejected');
    cookieBanner.classList.remove('cookie-banner_visible');
  });

  // Обработчик для крестика (закрыть без согласия)
  cookieClose.addEventListener('click', function () {
    localStorage.setItem('cookieRejected', 'true');
    localStorage.removeItem('cookieConsent');
    cookieBanner.classList.remove('cookie-banner_visible');
  });


  // === Плавный скролл ===

  function smoothScroll(targetId) {
    const targetElement = document.getElementById(targetId);
    targetElement?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  document.querySelectorAll('.bid__card-description-link[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      smoothScroll(link.hash.substring(1));
    });
  });

  const addToCartButtons = document.querySelectorAll('.products__card-btn'); // Все кнопки
  const notification = document.getElementById('notification');

  addToCartButtons.forEach(button => {
    button.addEventListener('click', function (event) {
      event.preventDefault();

      // Показываем уведомление
      notification.classList.add('notification_active');

      // Скрываем уведомление через 3 секунды
      setTimeout(() => {
        notification.classList.remove('notification_active');
      }, 3000);
    });
  });

  const themeToggle = document.querySelector('.switch input[type="checkbox"]');
  const currentTheme = localStorage.getItem('theme');

  // Проверяем сохраненную тему или системные настройки
  if (currentTheme) {
    document.documentElement.setAttribute('data-theme', currentTheme);
    if (currentTheme === 'light') {
      themeToggle.checked = true;
    }
  } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
    document.documentElement.setAttribute('data-theme', 'light');
    themeToggle.checked = true;
  }

  // Обработчик переключения
  themeToggle.addEventListener('change', function(e) {
    if (e.target.checked) {
      document.documentElement.setAttribute('data-theme', 'light');
      localStorage.setItem('theme', 'light');
    } else {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('theme', 'dark');
    }
  });
});
