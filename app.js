class App {
    // Конфигурация
    #itemsPerPage = 9
    #itemsPerLoad = 3
    #currentVisibleCount = this.#itemsPerPage
    #allCards = []
    #currentFilteredCards = []
    #currentCategory = 'All'
    #currentSearchQuery = ''

    // DOM элементы
    #categoryButtons = null
    #searchInput = null
    #loadMoreBtn = null
    #loadMoreWrapper = null
    #gridContainer = null
    #counters = null

    constructor() {
        this.init()
    }

    init() {
        this.#cacheDOM()
        this.#addEventListeners()
        this.#showInitialCards()
        this.#updateCategoriesCount()
    }

    #cacheDOM = () => {
        this.#categoryButtons = document.querySelectorAll('.courses-nav-btn, .courses-nav-btn__active')
        this.#searchInput = document.querySelector('.courses-search-bar')
        this.#loadMoreBtn = document.querySelector('.courses-load-btn')
        this.#loadMoreWrapper = document.querySelector('.courses-load-btn-wrapper')
        this.#gridContainer = document.querySelector('.courses-grid')
        this.#counters = document.querySelectorAll('.courses-count')
        this.#allCards = Array.from(document.querySelectorAll('.courses-card'))
    }

    #addEventListeners = () => {
        // Добавляем обработчики на кнопки категорий
        this.#categoryButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const category = button.textContent.trim().split(' ')[0]
                this.#currentCategory = category
                this.#currentSearchQuery = ''
                if (this.#searchInput) this.#searchInput.value = ''
                this.#filterCourses()
                this.#updateActiveButton(button)
            })
        })

        // Добавляем поиск
        if (this.#searchInput) {
            this.#searchInput.addEventListener('input', (e) => {
                this.#currentSearchQuery = e.target.value
                this.#filterCourses()
            })
        }

        // Добавляем обработчик Load More
        if (this.#loadMoreBtn) {
            this.#loadMoreBtn.addEventListener('click', () => this.#loadMore())
        }
        if (this.#loadMoreWrapper) {
            this.#loadMoreWrapper.addEventListener('click', () => this.#loadMore())
        }
    }

    #showInitialCards = () => {
        this.#currentFilteredCards = [...this.#allCards]
        this.#currentVisibleCount = Math.min(this.#itemsPerPage, this.#currentFilteredCards.length)

        // Скрываем все карточки
        this.#allCards.forEach(card => {
            card.style.display = 'none'
        })

        for (let i = 0; i < this.#currentVisibleCount; i++) {
            this.#currentFilteredCards[i].style.display = 'block'
            this.#currentFilteredCards[i].style.animation = 'fadeIn 0.3s ease'
        }

        this.#checkLoadMoreVisibility()
    }

    #filterCourses = () => {
        this.#currentFilteredCards = this.#allCards.filter(card => {
            let matchesCategory = true
            let matchesSearch = true

            // Фильтрация по категории
            if (this.#currentCategory !== 'All') {
                const tagElement = card.querySelector('.courses-card-tag')
                const cardCategory = this.#getCardCategory(tagElement)
                if (cardCategory !== this.#currentCategory.toLowerCase()) {
                    matchesCategory = false
                }
            }

            // Фильтрация по поиску
            if (matchesCategory && this.#currentSearchQuery && this.#currentSearchQuery.trim() !== '') {
                const title = card.querySelector('.courses-card-title')
                const author = card.querySelector('.courses-card-author')
                const titleText = title ? title.textContent.toLowerCase() : ''
                const authorText = author ? author.textContent.toLowerCase() : ''
                const query = this.#currentSearchQuery.toLowerCase()

                if (!titleText.includes(query) && !authorText.includes(query)) {
                    matchesSearch = false
                }
            }

            return matchesCategory && matchesSearch
        })

        // Скрываем все карточки
        this.#allCards.forEach(card => {
            card.style.display = 'none'
        })

        // Показываем первые ITEMS_PER_PAGE отфильтрованных карточек
        this.#currentVisibleCount = Math.min(this.#itemsPerPage, this.#currentFilteredCards.length)

        for (let i = 0; i < this.#currentVisibleCount; i++) {
            this.#currentFilteredCards[i].style.display = 'block'
            this.#currentFilteredCards[i].style.animation = 'fadeIn 0.3s ease'
        }

        this.#checkLoadMoreVisibility()
        this.#showNoResultsMessage(this.#currentFilteredCards.length, this.#currentCategory, this.#currentSearchQuery)
    }

    #loadMore = () => {
        const startIndex = this.#currentVisibleCount
        const endIndex = Math.min(startIndex + this.#itemsPerLoad, this.#currentFilteredCards.length)

        if (startIndex < this.#currentFilteredCards.length) {
            if (this.#loadMoreBtn) {
                this.#loadMoreBtn.style.opacity = '0.6'
                this.#loadMoreBtn.disabled = true

                setTimeout(() => {
                    for (let i = startIndex; i < endIndex; i++) {
                        this.#currentFilteredCards[i].style.display = 'block'
                        this.#currentFilteredCards[i].style.animation = 'fadeIn 0.3s ease'
                    }

                    this.#currentVisibleCount = endIndex
                    this.#loadMoreBtn.style.opacity = '1'
                    this.#loadMoreBtn.disabled = false
                    this.#checkLoadMoreVisibility()
                }, 200)
            } else {
                for (let i = startIndex; i < endIndex; i++) {
                    this.#currentFilteredCards[i].style.display = 'block'
                    this.#currentFilteredCards[i].style.animation = 'fadeIn 0.3s ease'
                }
                this.#currentVisibleCount = endIndex
                this.#checkLoadMoreVisibility()
            }
        }
    }

    #checkLoadMoreVisibility = () => {
        if (!this.#loadMoreWrapper) return

        if (this.#currentVisibleCount >= this.#currentFilteredCards.length || this.#currentFilteredCards.length <= this.#itemsPerPage) {
            this.#loadMoreWrapper.style.display = 'none'
        } else {
            this.#loadMoreWrapper.style.display = 'flex'
        }
    }

    #getCardCategory = (tagElement) => {
        if (!tagElement) return ''

        if (tagElement.classList.contains('marketing')) return 'marketing'
        if (tagElement.classList.contains('management')) return 'management'
        if (tagElement.classList.contains('hr')) return 'hr'
        if (tagElement.classList.contains('design')) return 'design'
        if (tagElement.classList.contains('development')) return 'development'

        return ''
    }

    #updateActiveButton = (activeButton) => {
        const allButtons = document.querySelectorAll('.courses-nav-btn, .courses-nav-btn__active')
        allButtons.forEach(btn => {
            btn.classList.remove('courses-nav-btn__active')
            btn.classList.add('courses-nav-btn')
        })

        activeButton.classList.remove('courses-nav-btn')
        activeButton.classList.add('courses-nav-btn__active')
    }

    #showNoResultsMessage = (visibleCount, category, searchQuery) => {
        const existingMessage = document.querySelector('.no-results-message')

        if (existingMessage) {
            existingMessage.remove()
        }

        if (visibleCount === 0 && this.#gridContainer) {
            const messageDiv = document.createElement('div')
            messageDiv.className = 'no-results-message'
            messageDiv.style.gridColumn = '1 / -1'
            messageDiv.style.textAlign = 'center'
            messageDiv.style.padding = '60px 20px'
            messageDiv.style.backgroundColor = '#f9fafb'
            messageDiv.style.borderRadius = '12px'

            let messageText = ''
            if (searchQuery && searchQuery.trim() !== '') {
                messageText = `No courses found for "${searchQuery}"`
            } else {
                messageText = `No courses found in "${category}" category`
            }

            messageDiv.innerHTML = `
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" style="margin: 0 auto 20px; opacity: 0.5;">
          <path d="M12 8V12M12 16H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="#787A80" stroke-width="2" stroke-linecap="round"/>
        </svg>
        <p style="font-size: 18px; color: #787A80; margin-bottom: 8px;">${messageText}</p>
        <p style="font-size: 14px; color: #9A9CA5;">Try changing your search or category</p>
      `

            this.#gridContainer.appendChild(messageDiv)
        }
    }

    #updateCategoriesCount = () => {
        const allCardsForCount = document.querySelectorAll('.courses-card')

        const counts = {
            all: allCardsForCount.length,
            marketing: 0,
            management: 0,
            hr: 0,
            design: 0,
            development: 0
        }

        allCardsForCount.forEach(card => {
            const tagElement = card.querySelector('.courses-card-tag')
            if (tagElement) {
                const tagClass = tagElement.classList

                if (tagClass.contains('marketing')) counts.marketing++
                else if (tagClass.contains('management')) counts.management++
                else if (tagClass.contains('hr')) counts.hr++
                else if (tagClass.contains('design')) counts.design++
                else if (tagClass.contains('development')) counts.development++
            }
        })

        this.#counters.forEach(counter => {
            const category = counter.dataset.category
            if (category && counts[category] !== undefined) {
                counter.textContent = counts[category]
            }
        })
    }
}

// Инициализация
document.addEventListener('DOMContentLoaded', () => new App())
