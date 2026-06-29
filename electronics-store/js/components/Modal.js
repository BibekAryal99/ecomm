export class Modal {
  _options;
  _overlay;
  _modal;
  _content;
  _previousActiveElement;
  _focusableElements;
  _isOpen;
  _onClose;

  constructor(options = {}) {
    this._options = {
      size: options.size || 'md',
      closeOnOverlay: options.closeOnOverlay !== false,
      closeOnEscape: options.closeOnEscape !== false,
      showCloseButton: options.showCloseButton !== false,
      animate: options.animate !== false,
      className: options.className || '',
    };
    this._overlay = null;
    this._modal = null;
    this._content = null;
    this._previousActiveElement = null;
    this._focusableElements = [];
    this._isOpen = false;
    this._onClose = options.onClose || null;
  }

  render() {
    const wrapper = document.createElement('div');
    wrapper.className = `modal-overlay ${this._options.animate ? 'modal-overlay--animated' : ''}`;
    wrapper.setAttribute('role', 'dialog');
    wrapper.setAttribute('aria-modal', 'true');
    wrapper.setAttribute('aria-hidden', 'true');
    wrapper.setAttribute('tabindex', '-1');

    const modalSizeClass = `modal modal--${this._options.size}`;
    const extraClass = this._options.className ? ` ${this._options.className}` : '';

    wrapper.innerHTML = `
      <div class="${modalSizeClass}${extraClass}" role="document">
        ${this._options.showCloseButton ? `
          <button class="modal__close" aria-label="Close dialog">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        ` : ''}
        <div class="modal__header"></div>
        <div class="modal__body"></div>
        <div class="modal__footer"></div>
      </div>
    `;

    this._overlay = wrapper;
    this._modal = wrapper.querySelector('.modal');
    this._content = {
      header: wrapper.querySelector('.modal__header'),
      body: wrapper.querySelector('.modal__body'),
      footer: wrapper.querySelector('.modal__footer'),
    };

    this._attachEvents();
    return wrapper;
  }

  setContent({ header, body, footer } = {}) {
    if (header !== undefined) {
      if (typeof header === 'string') {
        this._content.header.innerHTML = header;
        this._content.header.style.display = '';
      } else if (header === null) {
        this._content.header.style.display = 'none';
      } else if (header instanceof HTMLElement) {
        this._content.header.innerHTML = '';
        this._content.header.appendChild(header);
      }
    }

    if (body !== undefined) {
      if (typeof body === 'string') {
        this._content.body.innerHTML = body;
      } else if (body instanceof HTMLElement) {
        this._content.body.innerHTML = '';
        this._content.body.appendChild(body);
      }
    }

    if (footer !== undefined) {
      if (typeof footer === 'string') {
        this._content.footer.innerHTML = footer;
        this._content.footer.style.display = '';
      } else if (footer === null) {
        this._content.footer.style.display = 'none';
      } else if (footer instanceof HTMLElement) {
        this._content.footer.innerHTML = '';
        this._content.footer.appendChild(footer);
      }
    }

    if (this._isOpen) {
      this._updateFocusableElements();
    }
  }

  open(content = null) {
    if (content) this.setContent(content);
    if (this._isOpen) return;

    this._previousActiveElement = document.activeElement;

    if (!this._overlay || !this._overlay.parentNode) {
      const rendered = this.render();
      document.body.appendChild(rendered);
    }

    document.body.style.overflow = 'hidden';
    this._overlay.setAttribute('aria-hidden', 'false');
    this._isOpen = true;

    requestAnimationFrame(() => {
      this._overlay.classList.add('modal-overlay--active');
      this._modal.classList.add('modal--active');
      this._updateFocusableElements();
      this._focusFirstElement();
    });
  }

  close() {
    if (!this._isOpen) return;

    this._overlay.classList.remove('modal-overlay--active');
    this._modal.classList.remove('modal--active');
    this._overlay.setAttribute('aria-hidden', 'true');
    this._isOpen = false;

    const onTransitionEnd = () => {
      document.body.style.overflow = '';
      if (this._overlay && this._overlay.parentNode) {
        this._overlay.remove();
      }
      if (this._previousActiveElement && this._previousActiveElement.focus) {
        this._previousActiveElement.focus();
      }
      this._previousActiveElement = null;
    };

    if (this._options.animate) {
      this._modal.addEventListener('transitionend', onTransitionEnd, { once: true });
      setTimeout(onTransitionEnd, 400);
    } else {
      onTransitionEnd();
    }

    if (this._onClose) this._onClose();
  }

  destroy() {
    this.close();
    if (this._overlay && this._overlay.parentNode) {
      this._overlay.remove();
    }
    this._overlay = null;
    this._modal = null;
    this._content = null;
  }

  _attachEvents() {
    if (this._options.closeOnOverlay) {
      this._overlay.addEventListener('click', (e) => {
        if (e.target === this._overlay) this.close();
      });
    }

    this._overlay.querySelector('.modal__close')?.addEventListener('click', () => this.close());
    this._keydownHandler = (e) => this._handleKeydown(e);
    document.addEventListener('keydown', this._keydownHandler);
  }

  _handleKeydown(e) {
    if (!this._isOpen) return;

    if (e.key === 'Escape' && this._options.closeOnEscape) {
      e.preventDefault();
      this.close();
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      this._trapFocus(e);
    }
  }

  _updateFocusableElements() {
    if (!this._modal) return;
    const selector = 'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';
    this._focusableElements = Array.from(this._modal.querySelectorAll(selector));
  }

  _focusFirstElement() {
    if (this._focusableElements.length > 0) {
      this._focusableElements[0].focus();
    } else {
      this._modal.focus();
    }
  }

  _trapFocus(e) {
    if (this._focusableElements.length === 0) return;

    const first = this._focusableElements[0];
    const last = this._focusableElements[this._focusableElements.length - 1];

    if (e.shiftKey) {
      if (document.activeElement === first) {
        last.focus();
      }
    } else {
      if (document.activeElement === last) {
        first.focus();
      }
    }
  }
}

export default Modal;
