import { Component } from '@theme/component';

/**
 * @typedef {Object} PdpBuyboxRefs
 * @property {HTMLInputElement} variantInput - Hidden variant ID input
 * @property {HTMLInputElement} sellingPlanInput - Hidden selling plan input
 * @property {HTMLElement} currentPrice - Current price display in info panel
 * @property {HTMLElement} comparePrice - Compare-at price display in info panel
 * @property {HTMLElement} subDetails - Subscription details container
 * @property {HTMLButtonElement} addToCartBtn - Add to cart button
 * @property {HTMLImageElement} galleryMainImage - Mobile gallery main image
 */

/** @extends {Component<PdpBuyboxRefs>} */
class PdpBuyboxComponent extends Component {
  connectedCallback() {
    super.connectedCallback();
    this.#bindVariantCards();
    this.#bindFrequencyOptions();
    this.#bindDeliveryPills();
    this.#bindAccordion();
    this.#bindUpsellButtons();
    this.#bindThumbnails();
  }

  /* Variant Selection
     ========================================================================== */

  #bindVariantCards() {
    const cards = this.querySelectorAll('.pdp-buybox__variant-card');

    for (const card of cards) {
      card.addEventListener('click', (event) => {
        event.preventDefault();
        this.#selectVariant(card, cards);
      });
    }
  }

  /**
   * @param {Element} selectedCard
   * @param {NodeListOf<Element>} allCards
   */
  #selectVariant(selectedCard, allCards) {
    for (const card of allCards) {
      card.classList.remove('is-active');
    }
    selectedCard.classList.add('is-active');

    const variantId = selectedCard.dataset.variantId;

    if (!variantId) return;
    if (!this.refs.variantInput) return;

    this.refs.variantInput.value = variantId;

    const variantName = selectedCard.dataset.variantName || '';
    const labelValue = this.querySelector('.pdp-buybox__variant-label-value');

    if (labelValue) {
      labelValue.textContent = variantName;
    }

    this.dispatchEvent(new CustomEvent('variant:change', {
      detail: { variantId },
      bubbles: true
    }));
  }

  /* Frequency / Selling Plan Toggle
     ========================================================================== */

  #bindFrequencyOptions() {
    const radios = this.querySelectorAll('.pdp-buybox__frequency-radio');

    for (const radio of radios) {
      radio.addEventListener('change', () => {
        this.#handleFrequencyChange(radio);
      });
    }
  }

  /** @param {HTMLInputElement} radio */
  #handleFrequencyChange(radio) {
    const options = this.querySelectorAll('.pdp-buybox__frequency-option');

    for (const opt of options) {
      opt.classList.remove('is-active');
    }

    const parentOption = radio.closest('.pdp-buybox__frequency-option');

    if (parentOption) {
      parentOption.classList.add('is-active');
    }

    if (radio.value === 'subscribe') {
      if (this.refs.subDetails) {
        this.refs.subDetails.hidden = false;
      }

      const firstPill = this.querySelector('.pdp-buybox__delivery-pill.is-active');
      const sellingPlanId = firstPill ? firstPill.dataset.sellingPlanId : '';

      if (this.refs.sellingPlanInput) {
        this.refs.sellingPlanInput.value = sellingPlanId || '';
      }
    } else {
      if (this.refs.subDetails) {
        this.refs.subDetails.hidden = true;
      }

      if (this.refs.sellingPlanInput) {
        this.refs.sellingPlanInput.value = '';
      }
    }
  }

  /* Delivery Frequency Pills
     ========================================================================== */

  #bindDeliveryPills() {
    const pills = this.querySelectorAll('.pdp-buybox__delivery-pill');

    for (const pill of pills) {
      pill.addEventListener('click', (event) => {
        event.preventDefault();
        this.#selectDeliveryPill(pill, pills);
      });
    }
  }

  /**
   * @param {Element} selectedPill
   * @param {NodeListOf<Element>} allPills
   */
  #selectDeliveryPill(selectedPill, allPills) {
    for (const pill of allPills) {
      pill.classList.remove('is-active');
    }
    selectedPill.classList.add('is-active');

    const sellingPlanId = selectedPill.dataset.sellingPlanId;

    if (this.refs.sellingPlanInput && sellingPlanId) {
      this.refs.sellingPlanInput.value = sellingPlanId;
    }
  }

  /* Accordion
     ========================================================================== */

  #bindAccordion() {
    const headers = this.querySelectorAll('.pdp-buybox__accordion-header');

    for (const header of headers) {
      header.addEventListener('click', () => {
        this.#toggleAccordion(header);
      });
    }
  }

  /** @param {Element} header */
  #toggleAccordion(header) {
    const row = header.closest('.pdp-buybox__accordion-row');

    if (!row) return;

    const isOpen = row.classList.contains('is-open');

    row.classList.toggle('is-open');
    header.setAttribute('aria-expanded', String(!isOpen));
  }

  /* Upsell Quick Add
     ========================================================================== */

  #bindUpsellButtons() {
    const buttons = this.querySelectorAll('.pdp-upsell-card__add-btn');

    for (const btn of buttons) {
      btn.addEventListener('click', async (event) => {
        event.preventDefault();
        await this.#handleUpsellAdd(btn);
      });
    }
  }

  /** @param {HTMLButtonElement} btn */
  async #handleUpsellAdd(btn) {
    const variantId = btn.dataset.variantId;

    if (!variantId) return;

    btn.disabled = true;
    const originalText = btn.textContent;
    btn.textContent = '...';

    try {
      const response = await fetch('/cart/add.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: [{ id: parseInt(variantId, 10), quantity: 1 }]
        })
      });

      if (!response.ok) {
        throw new Error('Failed to add to cart');
      }

      btn.textContent = 'ADDED';

      document.dispatchEvent(new CustomEvent('cart:refresh', { bubbles: true }));

      setTimeout(() => {
        btn.textContent = originalText;
        btn.disabled = false;
      }, 2000);
    } catch (error) {
      btn.textContent = 'ERROR';

      setTimeout(() => {
        btn.textContent = originalText;
        btn.disabled = false;
      }, 2000);
    }
  }

  /* Mobile Gallery Thumbnails
     ========================================================================== */

  #bindThumbnails() {
    const thumbnails = this.querySelectorAll('.pdp-buybox__thumbnail');

    for (const thumb of thumbnails) {
      thumb.addEventListener('click', () => {
        this.#selectThumbnail(thumb, thumbnails);
      });
    }
  }

  /**
   * @param {Element} selectedThumb
   * @param {NodeListOf<Element>} allThumbs
   */
  #selectThumbnail(selectedThumb, allThumbs) {
    for (const thumb of allThumbs) {
      thumb.classList.remove('is-active');
    }
    selectedThumb.classList.add('is-active');

    const fullSrc = selectedThumb.dataset.fullSrc;

    if (this.refs.galleryMainImage && fullSrc) {
      this.refs.galleryMainImage.src = fullSrc;
      this.refs.galleryMainImage.srcset = '';
    }
  }
}

customElements.define('pdp-buybox-component', PdpBuyboxComponent);
