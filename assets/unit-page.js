/*
 * The converter on the land unit pages (guntha, cent, marla, ...).
 *
 * The form says what it converts:
 *   data-unit      the unit's name, for the messages ("guntha")
 *   data-out       the units to show, from OUT below, in order, or
 *                  "x20:Marla" / "d20:Kanal" for 20 times or a twentieth
 *                  of the amount (a kanal is 20 marla of either size)
 * and holds #amount, and either #size (a select whose values are square
 * feet per unit, or "other" for #custom) or data-ft2 (one fixed size).
 * With data-size-for="out", the amount has the fixed data-ft2 and #size is
 * the size of an output unit instead: "size:Bigha" in data-out shows the
 * amount in that unit, and data-size-unit names it for the messages.
 * The numbers are those of the land unit converter and the app.
 */
(function () {
  var M2_PER_FT2 = 0.09290304;
  var OUT = {
    ft2: ['Square feet', 1],
    yd2: ['Square yards (gaj)', 9],
    yd2plain: ['Square yards', 9],
    m2: ['Square meters', 1 / M2_PER_FT2],
    acre: ['Acre', 43560],
    ha: ['Hectare', 1e4 / M2_PER_FT2],
    guntha: ['Guntha', 1089],
    cent: ['Cent (decimal)', 435.6],
    centplain: ['Cent', 435.6],
    are: ['Are (100 m²)', 100 / M2_PER_FT2],
    killa: ['Killa', 43560],
    perch: ['Perch', 272.25],
    marla: ['Marla (272.25 ft²)', 272.25],
    kanal: ['Kanal (5,445 ft²)', 5445],
    rood: ['Rood', 10890],
    ground: ['Ground', 2400]
  };

  var form = document.getElementById('converter');
  if (!form) return;
  var unitName = form.getAttribute('data-unit') || 'unit';
  var outKeys = (form.getAttribute('data-out') || 'ft2,yd2,m2,acre,ha').split(',');
  var fixed = Number(form.getAttribute('data-ft2'));
  var sizeForOut = form.getAttribute('data-size-for') === 'out';
  var sizeName = form.getAttribute('data-size-unit') || unitName;
  var amount = document.getElementById('amount');
  var size = document.getElementById('size');
  var customField = document.getElementById('custom-field');
  var custom = document.getElementById('custom');
  var per = document.getElementById('per');
  var results = document.getElementById('results');
  var status = document.getElementById('status');

  // Digits in Devanagari, Bengali, Tamil, Sinhala and Burmese, read as 0-9.
  var DIGIT_ZEROS = [0x0966, 0x09E6, 0x0BE6, 0x0DE6, 0x1040];

  function toLatinDigits(text) {
    return text.replace(/[\u0966-\u096F\u09E6-\u09EF\u0BE6-\u0BEF\u0DE6-\u0DEF\u1040-\u1049]/g, function (c) {
      var code = c.charCodeAt(0);
      for (var i = 0; i < DIGIT_ZEROS.length; i++) {
        if (code >= DIGIT_ZEROS[i] && code <= DIGIT_ZEROS[i] + 9) return String(code - DIGIT_ZEROS[i]);
      }
      return c;
    });
  }

  // As on the land unit converter: grouping commas ("1,00,000") are
  // dropped, and a single other comma is a decimal comma ("2,5").
  function parseAmount(text) {
    var t = toLatinDigits(text).replace(/[\s\u00A0']/g, '');
    if (/^\d{1,3}(,\d{2,3})*,\d{3}(\.\d+)?$/.test(t)) {
      t = t.replace(/,/g, '');
    } else if (/^\d*,\d*$/.test(t)) {
      t = t.replace(',', '.');
    }
    if (!/^(\d+\.?\d*|\.\d+)$/.test(t)) return NaN;
    var value = Number(t);
    return isFinite(value) ? value : NaN;
  }

  function fmt(x) {
    var a = Math.abs(x);
    if (a === 0) return '0';
    if (a < 0.000001) return x.toExponential(3);
    if (a < 1) return x.toLocaleString('en-US', { maximumSignificantDigits: 4 });
    return x.toLocaleString('en-US', { maximumFractionDigits: a >= 1000 ? 2 : 4 });
  }

  // Square feet in one unit of #size, or NaN while a typed size is missing.
  function selectedSize() {
    if (!size) return fixed;
    if (size.value === 'other') return parseAmount(custom.value);
    return Number(size.value);
  }

  // Square feet in one unit of the amount.
  function unitSize() {
    return sizeForOut ? fixed : selectedSize();
  }

  function render() {
    if (customField) customField.hidden = !size || size.value !== 'other';
    var each = unitSize();
    var chosen = selectedSize();
    if (per) {
      per.textContent = isNaN(chosen) || chosen === 0
          ? 'Type the size of a ' + sizeName + ' where your land is, in square feet.'
          : 'One ' + sizeName + ' here is ' + fmt(chosen) + ' ft².';
    }
    results.textContent = '';
    var value = parseAmount(amount.value);
    if (isNaN(value)) {
      status.textContent = amount.value.trim() === ''
          ? 'Type a number of ' + unitName + ', for example 2.5'
          : 'That is not a number. Type it like 2.5 or 1,000';
      return;
    }
    if (isNaN(chosen) || chosen === 0) {
      status.textContent = !custom || custom.value.trim() === '' ? ''
          : chosen === 0 ? 'Type a size bigger than 0' : 'That is not a number. Type the square feet like 1000';
      return;
    }
    status.textContent = '';
    var ft2 = value * each;
    outKeys.forEach(function (key) {
      // "x20:Marla" is the amount times 20 and "d20:Kanal" the amount
      // over 20: a kanal is 20 marla whatever size of marla is used.
      // "size:Bigha" is the amount in units of #size's size.
      var ratio = /^([xd])(\d+):(.+)$/.exec(key);
      var sized = /^size:(.+)$/.exec(key);
      var u = sized ? [sized[1], chosen]
          : ratio ? [ratio[3], ratio[1] === 'x' ? each / Number(ratio[2]) : each * Number(ratio[2])] : OUT[key];
      if (!u) return;
      var li = document.createElement('li');
      var name = document.createElement('span');
      name.textContent = u[0];
      var val = document.createElement('span');
      val.className = 'val';
      val.textContent = fmt(ft2 / u[1]);
      li.appendChild(name);
      li.appendChild(val);
      results.appendChild(li);
    });
  }

  amount.addEventListener('input', render);
  if (size) size.addEventListener('change', render);
  if (custom) custom.addEventListener('input', render);
  render();
})();
