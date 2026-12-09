(function () {
  'use strict';

  var root = document.documentElement;
  var THEME_KEY = 'vallo-dark-mode';
  var UNIT_KEY = 'vallo-unit-system';

  // 1. Dark mode persistence and toggle
  var savedTheme = localStorage.getItem(THEME_KEY);
  var themeToggle = document.getElementById('vr-theme-toggle');

  function applyTheme(isDark) {
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    if (themeToggle) {
      themeToggle.textContent = isDark ? 'Light' : 'Dark';
    }
  }

  applyTheme(savedTheme === 'true');

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var nextDark = !root.classList.contains('dark');
      localStorage.setItem(THEME_KEY, String(nextDark));
      applyTheme(nextDark);
    });
  }

  // 2. Mobile navigation menu toggle
  var mobileToggle = document.getElementById('vr-mobile-toggle');
  var primaryNav = document.getElementById('vr-primary-nav');
  if (mobileToggle && primaryNav) {
    mobileToggle.addEventListener('click', function () {
      var isOpen = primaryNav.classList.toggle('is-open');
      mobileToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  }

  // 2b. "Others" category dropdown toggle
  var othersDropdown = document.getElementById('vr-others-dropdown');
  var othersToggle = document.getElementById('vr-others-toggle');
  if (othersDropdown && othersToggle) {
    var setOthersOpen = function (open) {
      othersDropdown.classList.toggle('is-open', open);
      othersToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    };

    othersToggle.addEventListener('click', function (ev) {
      ev.stopPropagation();
      setOthersOpen(!othersDropdown.classList.contains('is-open'));
    });

    document.addEventListener('click', function (ev) {
      if (!othersDropdown.contains(ev.target)) {
        setOthersOpen(false);
      }
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') {
        setOthersOpen(false);
      }
    });
  }

  // 3. SI <-> Imperial unit toggle
  var unitToggle = document.getElementById('vr-unit-toggle');
  var currentUnit = localStorage.getItem(UNIT_KEY) === 'imperial' ? 'imperial' : 'metric';

  function applyUnitSystem(system) {
    var specNodes = document.querySelectorAll('[data-spec-value]');
    specNodes.forEach(function (el) {
      var val = system === 'imperial' ? el.getAttribute('data-imp-val') : el.getAttribute('data-metric-val');
      var unit = system === 'imperial' ? el.getAttribute('data-imp-unit') : el.getAttribute('data-metric-unit');
      el.textContent = [val || '', unit || ''].join(' ').trim();
    });
    if (unitToggle) {
      unitToggle.textContent = system === 'imperial' ? 'Units: Imperial' : 'Units: SI';
    }
  }

  applyUnitSystem(currentUnit);

  if (unitToggle) {
    unitToggle.addEventListener('click', function () {
      currentUnit = currentUnit === 'metric' ? 'imperial' : 'metric';
      localStorage.setItem(UNIT_KEY, currentUnit);
      applyUnitSystem(currentUnit);
    });
  }

  // 4. Specification Sheet CSV Export
  var exportBtn = document.getElementById('vr-export-csv');
  var specsSheet = document.getElementById('vr-specs-sheet');
  if (exportBtn && specsSheet) {
    exportBtn.addEventListener('click', function () {
      var rows = specsSheet.querySelectorAll('[data-spec-row]');
      if (!rows.length) return;

      var csvEscape = function (s) {
        return '"' + String(s || '').replace(/"/g, '""') + '"';
      };

      var lines = [['Group', 'Parameter', 'SI Value', 'SI Unit', 'Imperial Value', 'Imperial Unit', 'Notes'].map(csvEscape).join(',')];
      rows.forEach(function (row) {
        var valEl = row.querySelector('[data-spec-value]');
        lines.push([
          row.getAttribute('data-spec-group') || '',
          row.getAttribute('data-spec-label') || '',
          valEl ? valEl.getAttribute('data-metric-val') : '',
          valEl ? valEl.getAttribute('data-metric-unit') : '',
          valEl ? valEl.getAttribute('data-imp-val') : '',
          valEl ? valEl.getAttribute('data-imp-unit') : '',
          row.getAttribute('data-spec-note') || ''
        ].map(csvEscape).join(','));
      });

      var blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'vallo-review-specs.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  }

  // 5. Photo Gallery Lightbox
  var lightbox = document.getElementById('vr-lightbox');
  if (lightbox) {
    var lbImg = document.getElementById('vr-lb-img');
    var lbTitle = document.getElementById('vr-lb-title');
    var lbCounter = document.getElementById('vr-lb-counter');
    var lbCaption = document.getElementById('vr-lb-caption');
    var lbExif = document.getElementById('vr-lb-exif');
    var lbPrev = document.getElementById('vr-lb-prev');
    var lbNext = document.getElementById('vr-lb-next');
    var lbClose = document.getElementById('vr-lb-close');

    var activeItems = [];
    var activeIndex = 0;

    var renderSlide = function () {
      if (!activeItems.length) return;
      var item = activeItems[activeIndex];
      lbImg.src = item.src;
      lbImg.alt = item.title;
      lbTitle.textContent = item.title;
      lbCaption.textContent = item.caption;
      lbExif.textContent = item.exif;
      lbCounter.textContent = 'PLATE ' + (activeIndex + 1) + ' OF ' + activeItems.length;
    };

    var openLightbox = function (items, index) {
      activeItems = items;
      activeIndex = index;
      renderSlide();
      lightbox.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    };

    var closeLightbox = function () {
      lightbox.classList.remove('is-open');
      document.body.style.overflow = '';
    };

    document.addEventListener('click', function (ev) {
      var trigger = ev.target.closest('.vr-lightbox-trigger');
      if (!trigger) return;

      var group = trigger.getAttribute('data-lightbox-group') || 'default';
      var triggers = Array.prototype.slice.call(
        document.querySelectorAll('.vr-lightbox-trigger[data-lightbox-group="' + group + '"]')
      );
      var items = triggers.map(function (btn) {
        return {
          src: btn.getAttribute('data-lb-src') || '',
          title: btn.getAttribute('data-lb-title') || '',
          caption: btn.getAttribute('data-lb-caption') || '',
          exif: btn.getAttribute('data-lb-exif') || ''
        };
      });
      var idx = Math.max(0, triggers.indexOf(trigger));
      openLightbox(items, idx);
    });

    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    if (lbPrev) {
      lbPrev.addEventListener('click', function () {
        if (!activeItems.length) return;
        activeIndex = (activeIndex - 1 + activeItems.length) % activeItems.length;
        renderSlide();
      });
    }
    if (lbNext) {
      lbNext.addEventListener('click', function () {
        if (!activeItems.length) return;
        activeIndex = (activeIndex + 1) % activeItems.length;
        renderSlide();
      });
    }

    document.addEventListener('keydown', function (ev) {
      if (!lightbox.classList.contains('is-open')) return;
      if (ev.key === 'Escape') closeLightbox();
      if (ev.key === 'ArrowLeft' && lbPrev) lbPrev.click();
      if (ev.key === 'ArrowRight' && lbNext) lbNext.click();
    });
  }

  // 6. Dynamic Spec Rows on Submit Guest Post Template
  var addSpecBtn = document.getElementById('vr-add-spec-row');
  var specRowsWrap = document.getElementById('vr-spec-rows');
  if (addSpecBtn && specRowsWrap) {
    addSpecBtn.addEventListener('click', function () {
      var first = specRowsWrap.querySelector('.vr-spec-input-row');
      if (!first) return;
      var clone = first.cloneNode(true);
      clone.querySelectorAll('input').forEach(function (inp) {
        inp.value = '';
      });
      specRowsWrap.appendChild(clone);
    });

    specRowsWrap.addEventListener('click', function (ev) {
      var removeBtn = ev.target.closest('.vr-remove-spec-row');
      if (!removeBtn) return;
      var rows = specRowsWrap.querySelectorAll('.vr-spec-input-row');
      if (rows.length <= 1) return;
      var targetRow = removeBtn.closest('.vr-spec-input-row');
      if (targetRow) targetRow.remove();
    });
  }
})();
